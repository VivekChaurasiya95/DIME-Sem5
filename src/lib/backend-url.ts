const DEFAULT_PRODUCTION_BACKEND_URL = "https://dime-pto4.onrender.com";
const DEFAULT_LOCAL_BACKEND_URL = "http://localhost:8000";

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

/**
 * Resolve the FastAPI backend base URL for browser (Client Component) requests.
 * Prefers NEXT_PUBLIC_FASTAPI_URL / NEXT_PUBLIC_API_URL when set, otherwise
 * uses localhost:8000 locally and the deployed Render backend in production.
 */
export function getClientBackendUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_FASTAPI_URL ||
    process.env.NEXT_PUBLIC_API_URL;

  if (configured && configured.trim()) {
    return stripTrailingSlash(configured.trim());
  }

  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return DEFAULT_LOCAL_BACKEND_URL;
    }
    return DEFAULT_PRODUCTION_BACKEND_URL;
  }

  return process.env.NODE_ENV === "production"
    ? DEFAULT_PRODUCTION_BACKEND_URL
    : DEFAULT_LOCAL_BACKEND_URL;
}
