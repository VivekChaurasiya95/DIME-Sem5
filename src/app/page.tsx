import React from "react";
import { auth } from "../../auth";
import { LandingPageClient } from "@/components/landing/LandingPageClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let isAuthenticated = false;
  let userName: string | null = null;

  try {
    const session = await auth();
    if (session?.user) {
      isAuthenticated = true;
      userName = session.user.name ?? null;
    }
  } catch {
    // Gracefully fall back to public landing state if auth check is unavailable
  }

  return <LandingPageClient isAuthenticated={isAuthenticated} userName={userName} />;
}
