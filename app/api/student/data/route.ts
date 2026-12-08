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

export async function GET(req: NextRequest) {
  const requestPath = req.nextUrl.pathname;
  const requestId = req.headers.get("x-request-id") ?? undefined;

  try {
    // Cari user demo tanpa mengekspos passwordHash
    const user: PublicUser | null = await prisma.user.findFirst({
      where: { email: "putri@mahasiswa.ac.id" },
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
              where: { userId: user?.id ?? "" },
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

    const rawTestSessions = user
      ? await prisma.testSession.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
          include: {
            metrics: true,
            result: true,
            caseStudy: true,
          },
        })
      : [];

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
    if (process.env.ENABLE_MOCK_FALLBACK === "true") {
      console.warn(
        "Database query failed or not migrated yet. Returning fallback seed data:",
        error
      );
      const fallbackUser: PublicUser = {
        id: "usr_demo",
        nama: "Putri Rahmawati",
        email: "putri@mahasiswa.ac.id",
        authProvider: "CREDENTIALS",
        tahunLahir: 2006,
        isAdult: true,
        statusPengguna: "Mahasiswa",
        tujuanUtama: ["Presentasi di Kelas & Diskusi"],
        createdAt: new Date().toISOString(),
        stats: {
          userId: "usr_demo",
          totalXp: 245,
          level: "Menengah",
          currentStreak: 5,
          longestStreak: 7,
          fokusAspek: "CAKUPAN_ISI",
        },
        quotas: [
          {
            id: "quota_demo",
            userId: "usr_demo",
            periode: new Date().toISOString().slice(0, 10),
            sesiHarianMaks: 5,
            sesiHarianPakai: 2,
            kuotaFeedbackDasar: 3,
            kuotaFeedbackPakai: 1,
          },
        ],
        consents: [
          {
            id: "consent_terms_demo",
            userId: "usr_demo",
            consentType: "TERMS_PRIVACY",
            docVersion: "v1.4",
            status: "GRANTED",
            grantedAt: new Date().toISOString(),
          },
          {
            id: "consent_voice_demo",
            userId: "usr_demo",
            consentType: "VOICE_RECORDING",
            docVersion: "v1.4",
            status: "GRANTED",
            grantedAt: new Date().toISOString(),
          },
          {
            id: "consent_ai_demo",
            userId: "usr_demo",
            consentType: "THIRD_PARTY_AI",
            docVersion: "v1.4",
            status: "GRANTED",
            grantedAt: new Date().toISOString(),
          },
        ],
      };

      const fallbackResponse: StudentApiResponse = {
        success: true,
        message: "Data mahasiswa dimuat menggunakan mode fallback.",
        data: {
          user: fallbackUser,
          units: [],
          caseStudies: [],
          testSessions: [],
        },
        meta: {
          isFallback: true,
          path: requestPath,
          ...(requestId ? { requestId } : {}),
        },
      };

      return NextResponse.json(fallbackResponse, { status: 200 });
    }

    console.error("Student DB query failed:", error);
    const errMessage =
      error instanceof Error
        ? error.message
        : "Gagal mengambil data mahasiswa dari database.";
    const errorResponse: StudentApiResponse = {
      success: false,
      message: errMessage,
      data: null,
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
