import { NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "../../../../../lib/prisma";
import { getSimilarity } from "@/lib/analysis/similarity";

type RouteContext = {
  params: Promise<{
    ideaId: string;
  }>;
};

const allowedStatuses = new Set([
  "DRAFT",
  "ANALYZING",
  "VALIDATED",
  "REJECTED",
  "SAVED",
]);

export async function GET(_req: Request, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { ideaId: analysisId } = await context.params;

    // Fetch the report from FastAPI
    const fastApiUrl = process.env.FASTAPI_URL || "http://127.0.0.1:8000";
    const fastApiResponse = await fetch(`${fastApiUrl}/api/v1/analyses/${analysisId}/report`);

    if (!fastApiResponse.ok) {
      const errText = await fastApiResponse.text();
      console.error("FastAPI Error:", errText);
      if (fastApiResponse.status === 404) {
        return new NextResponse("Analysis not found", { status: 404 });
      }
      return new NextResponse("Backend Error", { status: 502 });
    }

    const reportData = await fastApiResponse.json();
    return NextResponse.json(reportData);
  } catch (error: unknown) {
    console.error("IDEA_FETCH_ERROR", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function PATCH(req: Request, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { ideaId } = await context.params;
    const payload = await req.json();
    const status =
      typeof payload?.status === "string"
        ? payload.status.trim().toUpperCase()
        : undefined;
    const title =
      typeof payload?.title === "string" ? payload.title.trim() : undefined;
    const description =
      typeof payload?.description === "string"
        ? payload.description.trim()
        : undefined;
    const industry =
      typeof payload?.industry === "string"
        ? payload.industry.trim()
        : undefined;
    const targetAudience =
      typeof payload?.targetAudience === "string"
        ? payload.targetAudience.trim()
        : undefined;

    if (status && !allowedStatuses.has(status)) {
      return new NextResponse("Invalid status", { status: 400 });
    }
    if (title !== undefined && !title) {
      return new NextResponse("Title cannot be empty", { status: 400 });
    }

    const existing = await prisma.idea.findFirst({
      where: {
        id: ideaId,
        userId: session.user.id,
      },
      select: { id: true },
    });

    if (!existing) {
      return new NextResponse("Idea not found", { status: 404 });
    }

    const updatedIdea = await prisma.idea.update({
      where: {
        id: ideaId,
      },
      data: {
        ...(status ? { status } : {}),
        ...(title !== undefined ? { title } : {}),
        ...(description !== undefined ? { description } : {}),
        ...(industry !== undefined ? { industry } : {}),
        ...(targetAudience !== undefined ? { targetAudience } : {}),
      },
    });

    return NextResponse.json(updatedIdea);
  } catch (error: unknown) {
    console.error("IDEA_UPDATE_ERROR", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { ideaId } = await context.params;

    const existing = await prisma.idea.findFirst({
      where: {
        id: ideaId,
        userId: session.user.id,
      },
      select: { id: true },
    });

    if (!existing) {
      return new NextResponse("Idea not found", { status: 404 });
    }

    // Clean up associated backend analyses rows (best-effort)
    try {
      await prisma.$executeRaw`DELETE FROM analyses WHERE idea_id = ${ideaId}`;
    } catch (cleanupErr) {
      console.warn("IDEA_ANALYSES_CLEANUP_SKIPPED", cleanupErr);
    }

    await prisma.idea.delete({
      where: {
        id: ideaId,
      },
    });

    return NextResponse.json({ deleted: true, id: ideaId });
  } catch (error: unknown) {
    console.error("IDEA_DELETE_ERROR", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
