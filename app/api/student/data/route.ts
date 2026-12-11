import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type {
  CaseStudy,
  PublicUser,
  StudentApiResponse,
  TestSession,
  Unit,
} from "@/types";
import {
  normalizeAiFeedback,
  normalizeCakupanKeyPoints,
  normalizeKeyPoints,
  normalizeStringArray,
} from "@/lib/api-normalizers";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const requestPath = req.nextUrl.pathname;
  const requestId = req.headers.get("x-request-id") ?? undefined;

  let sessionUser: Awaited<ReturnType<typeof getSessionUser>>;
  try {
    sessionUser = await getSessionUser();
  } catch (error: unknown) {
    console.error("Student session lookup failed:", error);
    const errorResponse: StudentApiResponse = {
      success: false,
      message: "Gagal mengambil data mahasiswa dari database.",
      data: null,
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }

  if (!sessionUser) {
    const unauthorizedResponse: StudentApiResponse = {
      success: false,
      message: "Kamu belum masuk. Silakan masuk terlebih dahulu.",
      data: null,
    };
    return NextResponse.json(unauthorizedResponse, { status: 401 });
  }

  try {
    // Pengguna dari sesi login, tanpa mengekspos passwordHash
    const user: PublicUser | null = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: {
        id: true,
        nama: true,
        email: true,
        authProvider: true,
        tahunLahir: true,
        isAdult: true,
        statusPengguna: true,
        tujuanUtama: true,
        createdAt: true,
        deletedAt: true,
        stats: true,
        quotas: {
          orderBy: { periode: "desc" },
          take: 1,
        },
        consents: true,
        confidenceLogs: {
          orderBy: { tanggal: "asc" },
        },
      },
    });

    if (!user) {
      const unauthorizedResponse: StudentApiResponse = {
        success: false,
        message: "Kamu belum masuk. Silakan masuk terlebih dahulu.",
        data: null,
      };
      return NextResponse.json(unauthorizedResponse, { status: 401 });
    }

    const rawUnits = await prisma.unit.findMany({
      orderBy: { urutan: "asc" },
      include: {
        lessons: {
          orderBy: { urutan: "asc" },
          include: {
            materials: {
              include: {
                quizQuestions: true,
              },
            },
            userProgress: {
              where: { userId: user.id },
            },
          },
        },
      },
    });

    const units: Unit[] = rawUnits.map((unit) => ({
      ...unit,
      lessons: unit.lessons.map((lesson) => ({
        ...lesson,
        materials: lesson.materials.map((material) => ({
          ...material,
          quizQuestions: material.quizQuestions.map((question) => ({
            ...question,
            opsi: normalizeStringArray(question.opsi),
          })),
        })),
      })),
    }));

    const rawCaseStudies = await prisma.caseStudy.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "asc" },
    });

    const caseStudies: CaseStudy[] = rawCaseStudies.map((cs) => ({
      ...cs,
      keyPoints: normalizeKeyPoints(cs.keyPoints),
    }));

    const rawTestSessions = await prisma.testSession.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        metrics: true,
        result: true,
        caseStudy: true,
      },
    });

    const testSessions: TestSession[] = rawTestSessions.map((session) => ({
      ...session,
      metrics: session.metrics
        ? {
            ...session.metrics,
            cakupanKeyPoints: normalizeCakupanKeyPoints(
              session.metrics.cakupanKeyPoints
            ),
          }
        : null,
      result: session.result
        ? {
            ...session.result,
            aiFeedback: normalizeAiFeedback(session.result.aiFeedback),
          }
        : null,
      caseStudy: session.caseStudy
        ? {
            ...session.caseStudy,
            keyPoints: normalizeKeyPoints(session.caseStudy.keyPoints),
          }
        : null,
    }));

    const response: StudentApiResponse = {
      success: true,
      message: "Data mahasiswa berhasil dimuat.",
      data: {
        user,
        units,
        caseStudies,
        testSessions,
      },
      meta: {
        isFallback: false,
        path: requestPath,
        ...(requestId ? { requestId } : {}),
      },
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error: unknown) {
    console.error("Student DB query failed:", error);
    const errorResponse: StudentApiResponse = {
      success: false,
      message: "Gagal mengambil data mahasiswa dari database.",
      data: null,
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
