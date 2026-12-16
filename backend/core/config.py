"""
DIME Backend — Application Configuration.

Loads all settings from environment variables using Pydantic Settings.
"""

from __future__ import annotations

from functools import lru_cache
from typing import Literal
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from pydantic import Field, computed_field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Central configuration loaded from environment / .env file."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ── Environment ───────────────────────────────────────────
    environment: Literal["development", "staging", "production"] = "development"
    log_level: str = "INFO"

    # ── Backend ───────────────────────────────────────────────
    backend_secret_key: str = "change-me-in-production"
    backend_cors_origins: str = "http://localhost:3000"

    # ── Database (PostgreSQL) ─────────────────────────────────
    database_url_raw: str = Field(alias="DATABASE_URL", default="postgresql://dime:dime@localhost:5433/dime")

    @computed_field  # type: ignore[prop-decorator]
    @property
    def database_url(self) -> str:
        """The async URL for SQLAlchemy (asyncpg-compatible SSL query params)."""
        url = self.database_url_raw
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql+asyncpg://", 1)
        elif url.startswith("postgresql://"):
            url = url.replace("postgresql://", "postgresql+asyncpg://", 1)

        parts = urlsplit(url)
        if parts.query:
            params = []
            for key, value in parse_qsl(parts.query, keep_blank_values=True):
                lower_key = key.lower()
                if lower_key == "sslmode":
                    # asyncpg expects `ssl` rather than libpq's `sslmode`
                    params.append(("ssl", "disable" if value.lower() == "disable" else "require"))
                elif lower_key == "channel_binding":
                    # asyncpg does not accept channel_binding as a connect() kwarg
                    continue
                else:
                    params.append((key, value))
            url = urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(params), parts.fragment))
        return url

    # ── Redis ─────────────────────────────────────────────────
    redis_url: str = "redis://localhost:6381/0"

    # ── Qdrant ────────────────────────────────────────────────
    qdrant_url: str = "http://localhost:6333"
    qdrant_api_key: str = ""
    qdrant_collection_name: str = "dime_chunks"

    # ── GitHub ────────────────────────────────────────────────
    github_token: str = ""
    github_api_url: str = "https://api.github.com"
    github_api_version: str = "2022-11-28"
    github_request_timeout_seconds: float = 10.0
    github_max_search_results: int = 30
    github_max_repository_details: int = 10
    github_max_readmes: int = 5
    github_max_pages: int = 2
    github_max_retries: int = 3
    github_concurrency: int = 3
    github_cache_ttl_seconds: int = 86400

    # ── Research APIs ─────────────────────────────────────────
    # Semantic Scholar
    semantic_scholar_api_key: str = ""
    semantic_scholar_base_url: str = "https://api.semanticscholar.org/graph/v1"
    semantic_scholar_timeout_seconds: float = 10.0
    semantic_scholar_max_results: int = 20
    semantic_scholar_max_retries: int = 3
    semantic_scholar_concurrency: int = 3

    # Crossref
    crossref_base_url: str = "https://api.crossref.org"
    crossref_mailto: str = ""
    crossref_timeout_seconds: float = 10.0
    crossref_max_results: int = 15
    crossref_max_retries: int = 3
    crossref_concurrency: int = 3

    # IEEE Xplore
    ieee_xplore_api_key: str = ""
    ieee_xplore_base_url: str = "https://ieeexploreapi.ieee.org/api/v1/search"
    ieee_xplore_timeout_seconds: float = 10.0
    ieee_xplore_max_results: int = 10
    ieee_xplore_max_retries: int = 3
    ieee_xplore_concurrency: int = 3

    openai_api_key: str = ""
    anthropic_api_key: str = ""
    google_api_key: str = ""
    groq_api_key: str = ""
    nvidia_api_key: str = ""

    # ── Web Acquisition (Crawl4AI) ────────────────────────────
    crawl4ai_enabled: bool = True
    crawl_request_timeout_seconds: float = 15.0
    crawl_max_redirects: int = 3
    crawl_max_pages_per_job: int = 5
    crawl_max_content_size: int = 5242880  # 5MB
    crawl_max_concurrent_requests: int = 3
    crawl_request_delay_seconds: float = 1.0
    crawl_robots_cache_ttl_seconds: int = 86400
    crawl_cache_ttl_seconds: int = 86400

    # ── Document Intelligence Pipeline (Phase 6) ──────────────
    document_ttl_hours: int = 24
    chunk_size_chars: int = 1000
    chunk_overlap_chars: int = 200

    # ── Object Storage ────────────────────────────────────────
    s3_endpoint: str = "http://localhost:9000"
    s3_access_key: str = "minioadmin"
    s3_secret_key: str = "minioadmin"
    s3_bucket_name: str = "dime-artifacts"

    # ── Embedding (Phase 7) ───────────────────────────────────
    embedding_model_name: str = "BAAI/bge-small-en-v1.5"
    embedding_batch_size: int = 32
    embedding_device: str = "cpu"

    # ── Retrieval & Reranking (Phase 8) ───────────────────────
    retrieval_dense_top_k: int = 50
    retrieval_sparse_top_k: int = 50
    retrieval_hybrid_limit: int = 60
    retrieval_final_top_k: int = 15
    reranker_model_name: str = "BAAI/bge-reranker-base"
    reranker_batch_size: int = 32
    reranker_device: str = "cpu"

    # ── AI Agents & Centralized Multi-Provider LLM Failover ───
    llm_provider_name: str = "groq"
    llm_model_name: str = "qwen/qwen3.8-27b"
    llm_temperature: float = 0.0

    # Multi-provider routing & automatic failover
    llm_primary_provider: str = "groq"
    llm_fallback_providers: str = "gemini,nvidia"
    llm_fallback_enabled: bool = True
    llm_max_retries_per_provider: int = 2
    llm_default_timeout_seconds: float = 60.0
    llm_provider_cooldown_seconds: int = 60
    llm_circuit_breaker_enabled: bool = True
    llm_circuit_breaker_threshold: int = 3
    llm_circuit_breaker_recovery_seconds: int = 60
    llm_provider_concurrency_limit: int = 5

    # Provider-specific model defaults
    groq_model_name: str = "qwen/qwen3.8-27b"
    gemini_model_name: str = "gemini-3.5-flash"
    nvidia_model_name: str = "nvidia/nemotron-3.5-lightning:free"
    openai_model_name: str = "gpt-4o-mini"
    
    agent_max_research_questions: int = 3
    agent_max_competitor_questions: int = 2
    agent_retrieval_top_k: int = 15

    # ── Pipeline Overhaul: Relevance Thresholds ───────────────
    github_min_relevance: float = 0.55
    paper_min_relevance: float = 0.50
    web_min_relevance: float = 0.55
    github_max_candidate_pool: int = 150
    paper_max_candidate_pool: int = 80
    web_max_candidate_pool: int = 30

    # ── Computed ──────────────────────────────────────────────
    @computed_field  # type: ignore[prop-decorator]
    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.backend_cors_origins.split(",") if origin.strip()]

    @computed_field  # type: ignore[prop-decorator]
    @property
    def is_development(self) -> bool:
        return self.environment == "development"

    @computed_field  # type: ignore[prop-decorator]
    @property
    def sync_database_url(self) -> str:
        """Synchronous database URL for Alembic / psycopg2."""
        url = self.database_url_raw
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql://", 1)
        return url


@lru_cache
def get_settings() -> Settings:
    """Return cached settings singleton."""
    return Settings()
