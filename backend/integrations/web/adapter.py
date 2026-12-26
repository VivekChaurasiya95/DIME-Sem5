"""
Web Crawl Adapter wrapping Crawl4AI.
Enforces security, caching, robots.txt, and normalization.
"""

import asyncio
import datetime
import hashlib
import logging
import os
from typing import Any

import httpx
from bs4 import BeautifulSoup

from backend.core.cache import cache_manager
from backend.core.config import get_settings
from backend.integrations.web.exceptions import (
    CrawlProviderError,
    CrawlRobotsDeniedError,
)
from backend.integrations.web.robots import RobotsChecker
from backend.integrations.web.security import URLValidator
from backend.schemas.source import SourceDocument

# Try to import crawl4ai safely so tests can mock it if not installed
try:
    from crawl4ai import AsyncWebCrawler
except ImportError:
    AsyncWebCrawler = None

logger = logging.getLogger(__name__)


class CrawlAdapter:
    """
    Adapter for Crawl4AI.
    Coordinates security validation, robots checks, caching, and execution.
    """

    def __init__(self) -> None:
        self.settings = get_settings()

    def _hash_content(self, text: str) -> str:
        """Compute a SHA-256 hash of the content to identify identical pages."""
        return hashlib.sha256(text.encode("utf-8")).hexdigest()

    async def acquire_page(self, url: str) -> SourceDocument | None:
        """
        Acquire a single web page safely.
        1. Validates the URL scheme and SSRF constraints.
        2. Checks cache.
        3. Checks robots.txt.
        4. Executes Crawl4AI.
        5. Normalizes into SourceDocument and caches.
        """
        if not self.settings.crawl4ai_enabled:
            logger.info("Crawl4AI is disabled in configuration.")
            return None

        # 1. URL Validation (throws CrawlInvalidURLError / CrawlSSRFBlockedError)
        URLValidator.validate_url(url)

        cache_key = f"crawl_{self._hash_content(url)}"

        # 2. Check temporary shared intelligence cache
        cached = await cache_manager.get(cache_key)
        if cached:
            try:
                logger.info(f"Using cached web content for {url}")
                # Reconstruct SourceDocument from dict
                doc = SourceDocument.model_validate(cached)
                return doc
            except Exception as e:
                logger.warning(f"Failed to parse cached crawl result for {url}: {e}")

        # 3. Check robots.txt
        async with RobotsChecker() as robots:
            is_allowed = await robots.is_allowed(url)
            if not is_allowed:
                raise CrawlRobotsDeniedError(url)

        # 4. Execute Crawl4AI (use lightweight HTTP extraction on Render 512MB or if Playwright fails)
        use_lightweight = os.getenv("RENDER", "").lower() == "true" or AsyncWebCrawler is None
        title = "Untitled Web Page"
        markdown_text = ""
        extraction_method = "crawl4ai_markdown"

        if not use_lightweight:
            logger.info(f"Executing Crawl4AI acquisition for {url}")
            try:
                async with AsyncWebCrawler(verbose=False) as crawler:
                    result = await asyncio.wait_for(
                        crawler.arun(
                            url=url,
                            word_count_threshold=10,
                            exclude_external_links=True,
                            remove_overlay_elements=True,
                            process_iframes=False,
                        ),
                        timeout=20.0,
                    )
                if not result.success:
                    raise CrawlProviderError(url, f"Crawl failed: {result.error_message}")
                if hasattr(result, "metadata") and result.metadata and "title" in result.metadata:
                    title = result.metadata["title"]
                markdown_text = result.markdown or result.cleaned_html or result.html or ""
            except Exception as crawl_exc:
                logger.warning(f"Crawl4AI failed for {url}, falling back to HTTP extractor: {crawl_exc}")
                use_lightweight = True

        if use_lightweight:
            logger.info(f"Executing lightweight HTTP acquisition for {url}")
            try:
                title, markdown_text = await self._crawl_lightweight_http(url)
                extraction_method = "httpx_bs4"
            except Exception as http_exc:
                raise CrawlProviderError(url, f"HTTP fallback crawl failed: {http_exc}")

        content_hash = self._hash_content(markdown_text)

        # 5. Normalize
        doc = SourceDocument(
            source="web",
            source_id=url,
            entity_type="web_page",
            title=title,
            text=markdown_text,
            url=url,
            retrieved_at=datetime.datetime.now(datetime.timezone.utc),
            metadata={
                "original_url": url,
                "content_hash": content_hash,
                "extraction_method": extraction_method,
            },
        )

        # Store in shared cache
        await cache_manager.set(
            cache_key,
            doc.model_dump(mode="json"),
            ttl_seconds=self.settings.crawl_cache_ttl_seconds,
        )

        return doc

    async def _crawl_lightweight_http(self, url: str) -> tuple[str, str]:
        """Fast, low-memory HTML-to-text extractor for 512MB Render environments."""
        headers = {
            "User-Agent": "Mozilla/5.0 (compatible; DIMEBot/1.0; +https://dime-vivek.vercel.app)"
        }
        async with httpx.AsyncClient(timeout=12.0, follow_redirects=True, headers=headers) as client:
            resp = await client.get(url)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.text, "html.parser")
            for tag in soup(["script", "style", "noscript", "svg"]):
                tag.decompose()
            title_tag = soup.find("title")
            title = title_tag.get_text(strip=True) if title_tag else "Untitled Web Page"
            lines = [line.strip() for line in soup.get_text("\n").splitlines() if line.strip()]
            return title, "\n".join(lines)[:30000]
