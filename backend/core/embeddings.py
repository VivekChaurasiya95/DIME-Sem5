"""
DIME Backend — Embedding Provider.

Provides a clean abstraction for generating deterministic document embeddings.
Uses SentenceTransformers when memory permits and falls back to a lightweight
384-dim normalized feature-hash embedder on constrained runtimes (e.g. Render Free).
"""

import hashlib
import logging
import math
import os
import re
from typing import Protocol, cast

from backend.core.config import get_settings

logger = logging.getLogger(__name__)

_DEFAULT_DIM = 384
_TOKEN_RE = re.compile(r"[a-z0-9]{2,}")


def _is_low_memory_runtime() -> bool:
    return (
        os.getenv("RENDER", "").lower() == "true"
        or os.getenv("LOW_MEMORY_MODE", "").lower() in ("1", "true", "yes")
    )


def _hash_embed(text: str, dim: int = _DEFAULT_DIM) -> list[float]:
    """Deterministic, zero-PyTorch 384-dim normalized n-gram feature hashing."""
    vec = [0.0] * dim
    tokens = _TOKEN_RE.findall(text.lower())
    if not tokens:
        vec[0] = 1.0
        return vec

    features = list(tokens)
    for i in range(len(tokens) - 1):
        features.append(f"{tokens[i]}_{tokens[i + 1]}")

    for feat in features:
        digest = hashlib.blake2b(feat.encode("utf-8"), digest_size=8).digest()
        h = int.from_bytes(digest, "little")
        idx = h % dim
        sign = 1.0 if ((h >> 8) & 1) else -1.0
        vec[idx] += sign

    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [v / norm for v in vec]


class EmbeddingProvider(Protocol):
    """Protocol for generating embeddings for text."""

    def embed(self, text: str) -> list[float]:
        """Embed a single string."""
        ...

    def embed_batch(self, texts: list[str]) -> list[list[float]]:
        """Embed a batch of strings."""
        ...

    @property
    def dimension(self) -> int:
        """Return the vector dimension."""
        ...


class SentenceTransformerProvider:
    """
    EmbeddingProvider implementation using sentence-transformers.
    Automatically uses lightweight 384-dim feature hashing on constrained
    512 MB cloud containers (Render Free) to prevent PyTorch OOM kills.
    """

    def __init__(self) -> None:
        self.settings = get_settings()
        self.model_name = self.settings.embedding_model_name
        self.device = self.settings.embedding_device
        self.batch_size = self.settings.embedding_batch_size
        self.model = None

        if _is_low_memory_runtime():
            logger.info(
                "Low-memory runtime detected; using lightweight 384-dim hash embeddings."
            )
            return

        logger.info(f"Initializing embedding provider: {self.model_name} on {self.device}")
        try:
            import sentence_transformers

            self.model = sentence_transformers.SentenceTransformer(
                model_name_or_path=self.model_name,
                device=self.device,
            )
        except Exception as e:
            logger.warning(
                f"Falling back to lightweight hash embeddings ({self.model_name} unavailable: {e})"
            )
            self.model = None

    def embed(self, text: str) -> list[float]:
        """Generate normalized embedding for a single text."""
        if not text or not text.strip():
            raise ValueError("Cannot embed empty text.")

        if self.model is None:
            return _hash_embed(text, _DEFAULT_DIM)

        vector = self.model.encode(
            text,
            batch_size=1,
            normalize_embeddings=True,
            show_progress_bar=False,
        )
        return vector.tolist()

    def embed_batch(self, texts: list[str]) -> list[list[float]]:
        """Generate normalized embeddings for a batch of texts."""
        if not texts:
            return []

        if self.model is None:
            return [_hash_embed(t or "", _DEFAULT_DIM) for t in texts]

        vectors = self.model.encode(
            texts,
            batch_size=self.batch_size,
            normalize_embeddings=True,
            show_progress_bar=False,
        )
        return cast(list[list[float]], vectors.tolist())

    @property
    def dimension(self) -> int:
        if self.model is None:
            return _DEFAULT_DIM
        return self.model.get_sentence_embedding_dimension() or _DEFAULT_DIM
