"""
Redis caching utility.
Provides defensive connection management, instantaneous socket probing, and in-memory fallback.
"""

from __future__ import annotations

import json
import logging
import socket
from typing import Any
from urllib.parse import urlparse

try:
    import redis.asyncio as redis
except ImportError:
    redis = None  # type: ignore

from backend.core.config import get_settings

logger = logging.getLogger("dime.core.cache")


class CacheManager:
    """Wrapper for Redis cache with instantaneous socket probing and local memory fallback."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self.redis: Any = None
        self._memory_cache: dict[str, str] = {}
        self._connection_failed: bool = False

    def _can_connect_socket(self) -> bool:
        """Fast probe to check if Redis port is reachable without DNS hanging."""
        try:
            parsed = urlparse(self.settings.redis_url)
            host = parsed.hostname or "127.0.0.1"
            if host == "localhost":
                host = "127.0.0.1"
            port = parsed.port or 6379
            timeout = 0.1 if host in ("127.0.0.1", "::1") else 2.0
            sock = socket.create_connection((host, port), timeout=timeout)
            sock.close()
            return True
        except Exception as exc:
            logger.debug("Redis socket probe failed: %s", exc)
            return False

    async def connect(self) -> None:
        if self._connection_failed:
            return

        if self.redis is None and redis is not None:
            if not self._can_connect_socket():
                self._connection_failed = True
                self.redis = None
                return

            try:
                url = self.settings.redis_url.replace("localhost", "127.0.0.1")
                is_local = "127.0.0.1" in url or "::1" in url
                timeout = 0.2 if is_local else 3.0
                self.redis = redis.from_url(
                    url,
                    decode_responses=True,
                    socket_connect_timeout=timeout,
                    socket_timeout=timeout,
                )
            except Exception as e:
                logger.debug(f"Redis unavailable ({e}); using local memory cache.")
                self.redis = None
                self._connection_failed = True

    async def close(self) -> None:
        if self.redis is not None:
            try:
                await self.redis.aclose()
            except Exception:
                pass
            self.redis = None

    async def get(self, key: str) -> dict[str, Any] | None:
        await self.connect()
        if self.redis is not None:
            try:
                val = await self.redis.get(key)
                if val:
                    return json.loads(val)
                return None
            except Exception as e:
                logger.debug(f"Redis get failed for {key}: {e}")
                self._connection_failed = True
        
        # Local memory fallback
        val = self._memory_cache.get(key)
        if val:
            try:
                return json.loads(val)
            except Exception:
                pass
        return None

    async def set(self, key: str, value: dict[str, Any], ttl_seconds: int = 300) -> None:
        await self.connect()
        serialized = json.dumps(value)
        if self.redis is not None:
            try:
                await self.redis.set(key, serialized, ex=ttl_seconds)
                return
            except Exception as e:
                logger.debug(f"Redis set failed for {key}: {e}")
                self._connection_failed = True
        
        # Local memory fallback
        self._memory_cache[key] = serialized


# Global instance
cache_manager = CacheManager()


async def get_redis_client() -> Any:
    await cache_manager.connect()
    return cache_manager.redis
