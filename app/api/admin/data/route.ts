import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { AdminApiResponse, CaseStudy, RecentSessionItem } from "@/types";
import { normalizeAiFeedback, normalizeKeyPoints } from "@/lib/api-normalizers";

export async function GET(req: NextRequest) {
  const requestPath = req.nextUrl.pathname;
  const requestId = req.headers.get("x-request-id") ?? undefined;

  try {
    const [totalUsers, totalSessions, totalUnits, totalLessons, totalCases] =
      await Promise.all([
        prisma.user.count(),
        prisma.testSession.count(),
        prisma.unit.count(),
        prisma.lesson.count(),
        prisma.caseStudy.count(),
      ]);

    const units = await prisma.unit.findMany({
      orderBy: { urutan: "asc" },
      include: {
        lessons: {
          orderBy: { urutan: "asc" },
        },
      },
    });

    const rawCaseStudies = await prisma.caseStudy.findMany({
      orderBy: { createdAt: "desc" },
    });

    const caseStudies: CaseStudy[] = rawCaseStudies.map((cs) => ({
      ...cs,
      keyPoints: normalizeKeyPoints(cs.keyPoints),
    }));

    const rawRecentSessions = await prisma.testSession.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { nama: true, email: true } },
        caseStudy: { select: { judul: true } },
        result: true,
      },
    });

    const recentSessions: RecentSessionItem[] = rawRecentSessions.map((session) => ({
      id: session.id,
      createdAt: session.createdAt,
      user: session.user,
      caseStudy: session.caseStudy,
      result: session.result
        ? {
            ...session.result,
            aiFeedback: normalizeAiFeedback(session.result.aiFeedback),
          }
        : null,
    }));

    const response: AdminApiResponse = {
      success: true,
      message: "Data admin berhasil dimuat.",
      data: {
        stats: {
          totalUsers,
          totalSessions,
          totalUnits,
          totalLessons,
          totalCases,
        },
        units,
        caseStudies,
        recentSessions,
      },
      meta: {
        isFallback: false,
        path: requestPath,
        ...(requestId ? { requestId } : {}),
      },
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error: unknown) {
    if (process.env.ENABLE_MOCK_FALLBACK === "true") {
      console.warn("Admin DB query fallback:", error);
      const fallbackResponse: AdminApiResponse = {
        success: true,
        message: "Data admin dimuat menggunakan mode fallback.",
        data: {
          stats: {
            totalUsers: 148,
            totalSessions: 512,
            totalUnits: 3,
            totalLessons: 15,
            totalCases: 4,
          },
          units: [],
          caseStudies: [],
          recentSessions: [],
        },
        meta: {
          isFallback: true,
          path: requestPath,
          ...(requestId ? { requestId } : {}),
        },
      };
      return NextResponse.json(fallbackResponse, { status: 200 });
    }

    console.error("Admin DB query failed:", error);
    const errMessage =
      error instanceof Error
        ? error.message
        : "Gagal mengambil data admin dari database.";
    const errorResponse: AdminApiResponse = {
      success: false,
      message: errMessage,
      data: null,
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
