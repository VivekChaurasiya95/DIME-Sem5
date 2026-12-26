"""
DIME Backend — Analyses API Endpoints.

Handles creating and retrieving analyses.
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
from collections.abc import AsyncGenerator
from datetime import datetime, timezone
from typing import Any
from uuid import UUID

logger = logging.getLogger(__name__)

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse

from backend.core.database import AsyncSession, async_session_factory, get_db
from backend.core.cache import get_redis_client
from backend.models.analysis import Analysis, AnalysisStatus
from backend.worker.tasks import run_analysis_pipeline
from backend.models.scoring import AnalysisScore
from backend.models.evidence import Evidence, Finding
from backend.models.analysis import AgentActivity, SourceIngestion
from backend.services.overview_intelligence_service import OverviewIntelligenceService
from backend.services.market_intelligence_service import MarketIntelligenceService
from sqlalchemy import select

# This will be replaced with real NextAuth validation later.
# For now, we mock auth to allow frontend integration.

router = APIRouter()


@router.get("")
async def list_analyses(
    idea_id: str | None = None,
    user_id: str | None = None,
    limit: int = 50,
    db: AsyncSession = Depends(get_db)
) -> dict[str, Any]:
    """List analyses, optionally filtered by idea_id or user_id."""
    query = select(Analysis).order_by(Analysis.created_at.desc())
    if idea_id:
        query = query.where(Analysis.idea_id == idea_id)
    if user_id and user_id != "anonymous":
        query = query.where(Analysis.user_id == user_id)
    query = query.limit(limit)

    result = await db.execute(query)
    analyses = result.scalars().all()

    items = []
    for a in analyses:
        scores_res = await db.execute(
            select(AnalysisScore).where(AnalysisScore.analysis_id == a.id)
        )
        scores_list = scores_res.scalars().all()
        scores_dict = {
            s.metric_name: {
                "score": s.score,
                "status": s.status,
                "explanation": s.explanation,
            }
            for s in scores_list
        }

        items.append({
            "id": a.id,
            "idea_id": a.idea_id,
            "user_id": a.user_id,
            "title": a.title,
            "description": a.description,
            "domain": a.domain,
            "target_audience": a.target_audience,
            "status": a.status,
            "current_stage": a.current_stage or "PENDING",
            "progress": a.progress or 0,
            "sources_attempted": a.sources_attempted or 0,
            "sources_succeeded": a.sources_succeeded or 0,
            "started_at": a.started_at.isoformat() if a.started_at else None,
            "completed_at": a.completed_at.isoformat() if a.completed_at else None,
            "created_at": a.created_at.isoformat() if a.created_at else None,
            "scores": scores_dict,
        })

    return {"analyses": items, "total": len(items)}


def _use_in_process_pipeline() -> bool:
    return (
        os.getenv("RENDER", "").lower() == "true"
        or os.getenv("IN_PROCESS_PIPELINE", "").lower() in ("1", "true", "yes")
    )


def _dispatch_analysis_pipeline(analysis_id: str) -> None:
    """Run pipeline in-process on memory-constrained Render, else enqueue Celery."""
    from backend.worker.tasks import _active_in_process_tasks, _run_analysis_pipeline_async

    if _use_in_process_pipeline():
        if analysis_id not in _active_in_process_tasks:
            logger.info(f"Dispatching analysis {analysis_id} in-process (Render low-memory mode)")
            asyncio.create_task(_run_analysis_pipeline_async(UUID(analysis_id), dispose_engine=False))
        return

    try:
        run_analysis_pipeline.delay(analysis_id)
    except Exception as exc:
        logger.error(f"Failed to enqueue Celery task for analysis {analysis_id}: {exc}; running in-process fallback.")
        if analysis_id not in _active_in_process_tasks:
            asyncio.create_task(_run_analysis_pipeline_async(UUID(analysis_id), dispose_engine=False))


@router.post("")
async def create_analysis(
    payload: dict[str, Any],
    db: AsyncSession = Depends(get_db)
) -> dict[str, Any]:
    """
    Create a new analysis.
    
    In Phase 1, this just returns a mock response so the frontend
    can be wired up to the FastAPI backend.
    """
    # Extract fields (matching existing Next.js logic)
    title = payload.get("title", "").strip()
    description = payload.get("description", "").strip()
    target_audience = payload.get("targetAudience", "").strip().lower()
    
    industry = payload.get("industry")
    if not industry:
        industry = payload.get("domain")
    industry = str(industry).strip() if industry else ""
    
    if not title or not description or not target_audience or not industry:
        raise HTTPException(status_code=400, detail="Missing fields")
        
    if len(title) < 4 or len(description) < 30:
        raise HTTPException(
            status_code=400,
            detail="Title or description is too short for meaningful analysis"
        )
        
    user_id = payload.get("userId") or payload.get("user_id") or "anonymous"
    idea_id = payload.get("ideaId") or payload.get("idea_id") or "dummy-idea-id"

    # Phase 2: Create Analysis in DB and queue Celery task
    analysis = Analysis(
        title=title,
        description=description,
        target_audience=target_audience,
        domain=industry,
        user_id=user_id,
        idea_id=idea_id,
        status=AnalysisStatus.PENDING
    )
    
    db.add(analysis)
    await db.commit()
    await db.refresh(analysis)
    
    # Dispatch pipeline (in-process on Render 512MB, Celery elsewhere)
    _dispatch_analysis_pipeline(analysis.id)
    
    return {
        "id": analysis.id,
        "status": analysis.status,
        "message": "Analysis queued successfully"
    }


async def _resolve_analysis(db: AsyncSession, identifier: str) -> Analysis | None:
    """Resolve analysis by primary key id or by idea_id fallback."""
    analysis = await db.get(Analysis, identifier)
    if not analysis:
        res = await db.execute(
            select(Analysis).where(Analysis.idea_id == identifier).order_by(Analysis.created_at.desc())
        )
        analysis = res.scalars().first()
    return analysis


@router.get("/{analysis_id}")
async def get_analysis(
    analysis_id: str,
    db: AsyncSession = Depends(get_db)
) -> dict[str, Any]:
    """Get status and result of a specific analysis."""
    analysis = await _resolve_analysis(db, analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    # Self-heal: if an analysis is stuck in PENDING with no worker having started it,
    # resume execution automatically when polled in in-process mode.
    if (
        _use_in_process_pipeline()
        and analysis.status == AnalysisStatus.PENDING
        and analysis.started_at is None
        and analysis.created_at is not None
    ):
        created = analysis.created_at
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        if (datetime.now(timezone.utc) - created).total_seconds() > 8:
            _dispatch_analysis_pipeline(analysis.id)
        
    return {
        "id": analysis.id,
        "status": analysis.status,
        "title": analysis.title,
        "description": analysis.description,
        "domain": analysis.domain,
        "target_audience": analysis.target_audience,
        "current_stage": analysis.current_stage or "PENDING",
        "progress": analysis.progress or 0,
        "error_message": analysis.error_message,
        "sources_attempted": analysis.sources_attempted,
        "sources_succeeded": analysis.sources_succeeded,
        "started_at": analysis.started_at.isoformat() if analysis.started_at else None,
        "completed_at": analysis.completed_at.isoformat() if analysis.completed_at else None,
        "created_at": analysis.created_at.isoformat() if analysis.created_at else None,
    }


@router.get("/{analysis_id}/events")
async def get_analysis_events(
    analysis_id: str,
    request: Request,
    db: AsyncSession = Depends(get_db)
) -> StreamingResponse:
    """
    Server-Sent Events endpoint for streaming analysis progress.
    """
    # 1. Read the current Analysis state from PostgreSQL
    analysis = await _resolve_analysis(db, analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
        
    resolved_id = analysis.id

    async def event_generator() -> AsyncGenerator[str, None]:
        # 2. Send an initial state/progress event
        initial_payload = {
            "type": "analysis_status",
            "analysis_id": analysis.id,
            "status": analysis.status,
            "stage": analysis.current_stage or "PENDING",
            "progress": analysis.progress,
        }
        if analysis.error_message:
            initial_payload["error"] = analysis.error_message
            
        yield f"data: {json.dumps(initial_payload)}\n\n"
        
        # Terminate immediately if already done
        if analysis.status in (AnalysisStatus.COMPLETED, AnalysisStatus.FAILED):
            return

        # 3. Subscribe to Redis Pub/Sub for new events (or fall back to DB polling if Redis is unavailable)
        redis = await get_redis_client()
        if redis is None:
            logger.warning("redis_unavailable_using_db_polling_for_sse analysis_id=%s", resolved_id)
            last_state = (analysis.status, analysis.current_stage, analysis.progress)
            while True:
                if await request.is_disconnected():
                    break
                await asyncio.sleep(1.5)
                try:
                    async with async_session_factory() as poll_db:
                        res = await poll_db.execute(
                            select(Analysis).where(Analysis.id == resolved_id)
                        )
                        current = res.scalar_one_or_none()
                    if current is None:
                        break
                    state = (current.status, current.current_stage, current.progress)
                    if state != last_state:
                        last_state = state
                        payload: dict[str, Any] = {
                            "type": "analysis_status",
                            "analysis_id": current.id,
                            "status": current.status,
                            "stage": current.current_stage or "PENDING",
                            "progress": current.progress,
                        }
                        if current.error_message:
                            payload["error"] = current.error_message
                        yield f"data: {json.dumps(payload)}\n\n"
                    else:
                        yield ": keepalive\n\n"
                    if current.status in (AnalysisStatus.COMPLETED, AnalysisStatus.FAILED):
                        break
                except Exception as poll_exc:
                    logger.debug("sse_db_poll_error error=%s", poll_exc)
            return

        pubsub = redis.pubsub()
        channel = f"analysis:events:{resolved_id}"
        await pubsub.subscribe(channel)

        try:
            while True:
                if await request.is_disconnected():
                    break
                    
                message = await pubsub.get_message(ignore_subscribe_messages=True, timeout=1.0)
                if message and message["type"] == "message":
                    data_str = message["data"] if isinstance(message["data"], str) else message["data"].decode("utf-8")
                    yield f"data: {data_str}\n\n"
                    
                    # 4. Terminate on COMPLETED or FAILED
                    try:
                        data = json.loads(data_str)
                        if data.get("status") in (AnalysisStatus.COMPLETED.value, AnalysisStatus.FAILED.value):
                            break
                    except json.JSONDecodeError:
                        pass
                
                await asyncio.sleep(0.1)
        finally:
            await pubsub.unsubscribe(channel)
            await pubsub.close()

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@router.get("/{analysis_id}/report")
async def get_analysis_report(
    analysis_id: str,
    db: AsyncSession = Depends(get_db)
) -> dict[str, Any]:
    """Get the structured analysis report including scores."""
    analysis = await _resolve_analysis(db, analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
        
    resolved_id = analysis.id
    result = await db.execute(
        select(AnalysisScore).where(AnalysisScore.analysis_id == resolved_id)
    )
    scores = result.scalars().all()
    
    finding_result = await db.execute(
        select(Finding).where(Finding.analysis_id == resolved_id)
    )
    findings = finding_result.scalars().all()

    evidence_result = await db.execute(
        select(Evidence).where(Evidence.analysis_id == resolved_id)
    )
    evidence_list = evidence_result.scalars().all()
    
    # Synthesize contextual, idea-isolated overview intelligence
    overview_data = await OverviewIntelligenceService.get_or_synthesize_overview(
        analysis=analysis,
        db_scores=scores,
        findings=findings,
        evidence_list=evidence_list,
        db=db,
    )
        
    formatted_findings = [
        {
            "category": f.category,
            "title": f.title,
            "description": f.description,
            "confidence": f.confidence,
            "evidence_count": f.evidence_count,
            "evidence_ids": json.loads(f.evidence_ids) if f.evidence_ids else list()
        }
        for f in findings
    ]
    
    return {
        "id": analysis.id,
        "status": analysis.status,
        "title": analysis.title,
        "description": analysis.description,
        "domain": analysis.domain,
        "target_audience": analysis.target_audience,
        "created_at": analysis.created_at.isoformat() if analysis.created_at else None,
        "completed_at": analysis.completed_at.isoformat() if analysis.completed_at else None,
        "scores": overview_data["scores"],
        "findings": formatted_findings,
        "competitors": overview_data["competitors"],
        "strategic_gaps": overview_data["strategic_gaps"],
        "mvp_focus": overview_data["mvp_focus"],
    }


@router.get("/{analysis_id}/market-intelligence")
async def get_analysis_market_intelligence(
    analysis_id: str,
    db: AsyncSession = Depends(get_db)
) -> dict[str, Any]:
    """Get the dynamic, evidence-backed market intelligence package for an analysis."""
    analysis = await _resolve_analysis(db, analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    resolved_id = analysis.id
    result = await db.execute(
        select(AnalysisScore).where(AnalysisScore.analysis_id == resolved_id)
    )
    scores = result.scalars().all()

    finding_result = await db.execute(
        select(Finding).where(Finding.analysis_id == resolved_id)
    )
    findings = finding_result.scalars().all()

    evidence_result = await db.execute(
        select(Evidence).where(Evidence.analysis_id == resolved_id)
    )
    evidence_list = evidence_result.scalars().all()

    market_data = await MarketIntelligenceService.get_or_synthesize_market_intelligence(
        analysis=analysis,
        db_scores=scores,
        findings=findings,
        evidence_list=evidence_list,
        db=db,
    )

    return market_data


@router.get("/{analysis_id}/evidence")
async def get_analysis_evidence(
    analysis_id: str,
    db: AsyncSession = Depends(get_db)
) -> dict[str, Any]:
    """Get evidence used in this analysis."""
    analysis = await _resolve_analysis(db, analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
        
    resolved_id = analysis.id
    result = await db.execute(
        select(Evidence).where(Evidence.analysis_id == resolved_id)
    )
    evidence_list = result.scalars().all()
    
    formatted = [
        {
            "id": e.id,
            "evidence_type": e.evidence_type,
            "claim": e.claim,
            "supporting_text": e.supporting_text,
            "source_url": e.source_url,
            "source_title": e.source_title,
            "confidence": e.confidence,
            "relevance_score": e.relevance_score,
            "chunk_id": e.chunk_id,
            "document_id": e.document_id,
        }
        for e in evidence_list
    ]
    
    return {
        "analysis_id": resolved_id,
        "evidence": formatted
    }

@router.get("/{analysis_id}/agents")
async def get_analysis_agents(
    analysis_id: str,
    db: AsyncSession = Depends(get_db)
) -> dict[str, Any]:
    """Get agent activities for this analysis."""
    analysis = await _resolve_analysis(db, analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
        
    resolved_id = analysis.id
    result = await db.execute(
        select(AgentActivity)
        .where(AgentActivity.analysis_id == resolved_id)
        .order_by(AgentActivity.created_at.asc())
    )
    activities = result.scalars().all()
    
    formatted = [
        {
            "id": a.id,
            "agent_name": a.agent_name,
            "action": a.action,
            "details": json.loads(a.details) if a.details else None,
            "status": a.status,
            "timestamp": a.created_at.isoformat()
        }
        for a in activities
    ]
    
    return {
        "analysis_id": resolved_id,
        "agents": formatted
    }


@router.get("/{analysis_id}/sources")
async def get_analysis_sources(
    analysis_id: str,
    db: AsyncSession = Depends(get_db)
) -> dict[str, Any]:
    """Get source ingestions for this analysis."""
    analysis = await _resolve_analysis(db, analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
        
    resolved_id = analysis.id
    result = await db.execute(
        select(SourceIngestion)
        .where(SourceIngestion.analysis_id == resolved_id)
        .order_by(SourceIngestion.created_at.asc())
    )
    sources = result.scalars().all()
    
    formatted = [
        {
            "id": s.id,
            "source_name": s.source_name,
            "status": s.status,
            "records_found": s.records_found,
            "records_indexed": s.records_indexed,
            "error": s.error_message,
            "timestamp": s.created_at.isoformat()
        }
        for s in sources
    ]
    
    return {
        "analysis_id": resolved_id,
        "sources": formatted
    }

