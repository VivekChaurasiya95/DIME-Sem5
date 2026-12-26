"""
DIME Backend — Reranker.

Utilizes a CrossEncoder model to re-score and re-order hybrid candidate pools
for maximum relevance, with a zero-PyTorch lexical fallback on constrained
cloud runtimes (e.g. Render Free 512 MB).
"""

import logging
import os
import re

from backend.core.config import get_settings
from backend.core.retrieval.models import RetrievalQuery, RetrievalResult

logger = logging.getLogger(__name__)
_TOKEN_RE = re.compile(r"[a-z0-9]{2,}")


def _is_low_memory_runtime() -> bool:
    return (
        os.getenv("RENDER", "").lower() == "true"
        or os.getenv("LOW_MEMORY_MODE", "").lower() in ("1", "true", "yes")
    )


class CrossEncoderReranker:
    """Reranks candidate lists using a cross-encoder model or lightweight lexical fallback."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self.model_name = self.settings.reranker_model_name
        self.device = self.settings.reranker_device
        self.batch_size = self.settings.reranker_batch_size
        self.model = None

        if _is_low_memory_runtime():
            logger.info("Low-memory runtime detected; using lightweight lexical reranker.")
            return

        logger.info(f"Initializing CrossEncoder reranker: {self.model_name} on {self.device}")
        try:
            from sentence_transformers import CrossEncoder

            self.model = CrossEncoder(self.model_name, device=self.device)
        except Exception as e:
            logger.warning(
                f"Falling back to lightweight lexical reranker ('{self.model_name}' unavailable: {e})"
            )
            self.model = None

    def rerank(
        self, query: RetrievalQuery, candidates: list[RetrievalResult], top_k: int | None = None
    ) -> list[RetrievalResult]:
        """
        Re-score and re-order candidates based on query-document relevance.
        Truncates the final list to `top_k`.
        """
        limit = top_k or query.top_k or self.settings.retrieval_final_top_k

        if not candidates:
            return []

        if self.model is None:
            q_tokens = set(_TOKEN_RE.findall(query.query_text.lower()))
            for candidate in candidates:
                c_tokens = set(_TOKEN_RE.findall((candidate.text or "").lower()))
                overlap = (len(q_tokens & c_tokens) / len(q_tokens)) if q_tokens else 0.0
                base = float(
                    getattr(candidate, "hybrid_score", 0.0)
                    or getattr(candidate, "dense_score", 0.0)
                    or getattr(candidate, "bm25_score", 0.0)
                    or 0.0
                )
                score = 0.65 * base + 0.35 * overlap
                candidate.rerank_score = score
                candidate.final_score = score
            sorted_candidates = sorted(candidates, key=lambda x: x.final_score, reverse=True)
            return sorted_candidates[:limit]

        try:
            # Prepare pairs: (query_text, candidate_text)
            # Empty text falls back to empty string to prevent crashing
            pairs = [(query.query_text, c.text or "") for c in candidates]

            # Generate cross-encoder logits
            scores = self.model.predict(
                pairs, batch_size=self.batch_size, show_progress_bar=False
            )

            # Apply scores to candidates
            for candidate, score in zip(candidates, scores):
                candidate.rerank_score = float(score)
                candidate.final_score = float(score)

            # Sort descending by final_score
            sorted_candidates = sorted(candidates, key=lambda x: x.final_score, reverse=True)
            final_list = sorted_candidates[:limit]
            
            logger.info(f"Reranker yielded top {len(final_list)} results from {len(candidates)} candidates.")
            return final_list

        except Exception as e:
            logger.error(f"Reranking failed: {e}")
            raise RuntimeError(f"Reranking failed: {e}") from e
