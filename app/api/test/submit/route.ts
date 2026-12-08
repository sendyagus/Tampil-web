import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type {
  AiFeedback,
  KeyPoint,
  SessionType,
  TestSubmitApiResponse,
  TestSubmitData,
  TestSubmitMetrics,
  TestSubmitRequest,
} from "@/types";
import { isRecord, normalizeKeyPoints } from "@/lib/api-normalizers";

const VALID_SESSION_TYPES: readonly SessionType[] = [
  "ASSESSMENT",
  "TEST",
  "RETEST",
  "DAILY",
];

function isValidSessionType(value: unknown): value is SessionType {
  return (
    typeof value === "string" &&
    VALID_SESSION_TYPES.includes(value as SessionType)
  );
}

interface ComputedAnalysis {
  durasiDetik: number;
  communicationIndex: number;
  kategori: string;
  metrics: TestSubmitMetrics;
  aiFeedback: AiFeedback;
}

function computeSpeechAnalysis(
  transcript: string,
  duration: number,
  caseKeyPoints?: KeyPoint[]
): ComputedAnalysis {
  const durasiDetik = Math.max(20, Math.min(180, duration));
  const textLower = transcript.toLowerCase();
  const words = transcript.trim().split(/\s+/).filter(Boolean);
  const jumlahKata = words.length;

  // 1. Hitung WPM (Tempo)
  const wpm = Math.round((jumlahKata / durasiDetik) * 60);
  let skorTempo = 100;
  if (wpm < 120) {
    skorTempo = Math.max(40, Math.round(50 + (wpm / 120) * 50));
  } else if (wpm > 160) {
    skorTempo = Math.max(50, Math.round(100 - ((wpm - 160) / 40) * 40));
  }

  // 2. Deteksi Filler Words Bahasa Indonesia
  const fillerPatterns = [
    /\b(eee+|eee|eeh|eh+|ahh+|hmm+|anu|apa ya|apaan ya|gitu loh|kayak semacam)\b/gi,
  ];
  let jumlahFiller = 0;
  for (const pat of fillerPatterns) {
    const matches = transcript.match(pat);
    if (matches) jumlahFiller += matches.length;
  }
  const fillerPerMenit = Number(((jumlahFiller / durasiDetik) * 60).toFixed(1));
  let skorFiller = 100;
  if (fillerPerMenit > 1) {
    skorFiller = Math.max(35, Math.round(100 - (fillerPerMenit - 1) * 12));
  }

  // 3. Estimasi Jeda Panjang (Simulasi berbasis tanda baca dan spasi)
  const ellipsesCount = (transcript.match(/\.\.\./g) || []).length;
  const jumlahJedaPanjang = Math.min(
    6,
    Math.max(1, ellipsesCount + (jumlahFiller > 3 ? 2 : 1))
  );
  const totalDurasiJeda = Number((jumlahJedaPanjang * 1.8).toFixed(1));
  const rasioJeda = Number((totalDurasiJeda / durasiDetik).toFixed(3));
  const skorJeda = Math.max(
    45,
    Math.round(100 - (jumlahJedaPanjang - 1) * 14)
  );

  // 4. Deteksi Cakupan Key Points
  let keyPointsDetail: KeyPoint[] = [
    { label: "Poin Inti 1", captured: true },
    { label: "Poin Inti 2", captured: true },
    { label: "Poin Alternatif", captured: true },
  ];
  let skorCakupan = 85;

  if (caseKeyPoints && caseKeyPoints.length > 0) {
    let matchedCount = 0;
    keyPointsDetail = caseKeyPoints.map((kp) => {
      const triggers = kp.triggers ?? [];
      const isMatch = triggers.some((trigger) =>
        textLower.includes(trigger.toLowerCase())
      );
      if (isMatch) matchedCount++;
      return {
        label: kp.label,
        captured: isMatch,
      };
    });
    skorCakupan = Math.round((matchedCount / caseKeyPoints.length) * 100);
  }

  // 5. Skor Struktur (Pembuka, Alur, Penutup)
  const hasPembuka =
    /\b(halo|selamat|pagi|siang|sore|malam|terima kasih|menurut saya|jadi begini|perkenalkan)\b/i.test(
      transcript
    );
  const hasPenghubung =
    /\b(karena|tetapi|namun|selain itu|kemudian|sehingga|maka|oleh karena itu)\b/i.test(
      transcript
    );
  const hasPenutup =
    /\b(terima kasih|sekian|kesimpulannya|intinya|semoga|harapannya|mohon maaf)\b/i.test(
      transcript
    );

  let skorStruktur = 60;
  if (hasPembuka) skorStruktur += 15;
  if (hasPenghubung) skorStruktur += 10;
  if (hasPenutup) skorStruktur += 15;
  skorStruktur = Math.min(100, skorStruktur);

  // 6. Communication Index (Deterministik Berbobot)
  const communicationIndex = Number(
    (
      skorJeda * 0.2 +
      skorFiller * 0.2 +
      skorTempo * 0.2 +
      skorCakupan * 0.25 +
      skorStruktur * 0.15
    ).toFixed(1)
  );

  let kategori = "Perlu Latihan";
  if (communicationIndex >= 85) kategori = "Sangat Baik";
  else if (communicationIndex >= 70) kategori = "Baik";
  else if (communicationIndex >= 55) kategori = "Berkembang";

  // AI Feedback recommendations
  const aiFeedback: AiFeedback = {
    strengths: [
      `Artikulasi tersampaikan dengan ${jumlahKata} kata dalam ${durasiDetik} detik.`,
      skorCakupan >= 75
        ? "Cakupan poin penting tersampaikan dengan baik sesuai konteks situasi."
        : "Struktur kalimat awal sudah cukup lugas.",
    ],
    weaknesses: [
      wpm < 115
        ? `Tempo bicara Anda (${wpm} WPM) masih di bawah standar ideal 120-160 WPM.`
        : jumlahFiller > 3
          ? `Terdeteksi ${jumlahFiller} filler words yang mengganggu kebersihan ucapan.`
          : "Terdapat jeda hening yang dapat dirapikan dengan jeda napas diafragma.",
    ],
    recommendations: [
      "Latih silent pause 0,5 detik saat merangkai kata berikutnya.",
      "Gunakan variasi intonasi untuk menekankan kata kunci argumen Anda.",
    ],
  };

  return {
    durasiDetik,
    communicationIndex,
    kategori,
    metrics: {
      wpm,
      durasiBicara: durasiDetik,
      jumlahKata,
      jumlahFiller,
      fillerPerMenit,
      jumlahJedaPanjang,
      totalDurasiJeda,
      rasioJeda,
      cakupanKeyPoints: keyPointsDetail,
      skorJeda,
      skorFiller,
      skorTempo,
      skorCakupan,
      skorStruktur,
    },
    aiFeedback,
  };
}

function buildTestSubmitData(
  sessionId: string,
  resultId: string,
  analysis: ComputedAnalysis
): TestSubmitData {
  return {
    sessionId,
    resultId,
    communicationIndex: analysis.communicationIndex,
    kategori: analysis.kategori,
    metrics: analysis.metrics,
    aiFeedback: analysis.aiFeedback,
  };
}

export async function POST(req: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    const invalidJsonResponse: TestSubmitApiResponse = {
      success: false,
      message: "Body request harus berupa JSON yang valid.",
      data: null,
    };
    return NextResponse.json(invalidJsonResponse, { status: 400 });
  }

  if (!isRecord(rawBody)) {
    const invalidShapeResponse: TestSubmitApiResponse = {
      success: false,
      message: "Payload request harus berupa objek JSON.",
      data: null,
    };
    return NextResponse.json(invalidShapeResponse, { status: 400 });
  }

  if (
    typeof rawBody.transcript !== "string" ||
    rawBody.transcript.trim().length === 0
  ) {
    const invalidTranscriptResponse: TestSubmitApiResponse = {
      success: false,
      message: "Transkripsi wajib berupa string yang tidak kosong.",
      data: null,
    };
    return NextResponse.json(invalidTranscriptResponse, { status: 400 });
  }

  if (
    rawBody.duration !== undefined &&
    (typeof rawBody.duration !== "number" ||
      !Number.isFinite(rawBody.duration) ||
      rawBody.duration < 0)
  ) {
    const invalidDurationResponse: TestSubmitApiResponse = {
      success: false,
      message: "Durasi harus berupa angka valid >= 0.",
      data: null,
    };
    return NextResponse.json(invalidDurationResponse, { status: 400 });
  }

  if (
    rawBody.caseId !== undefined &&
    rawBody.caseId !== null &&
    typeof rawBody.caseId !== "string"
  ) {
    const invalidCaseResponse: TestSubmitApiResponse = {
      success: false,
      message: "caseId harus berupa string yang valid.",
      data: null,
    };
    return NextResponse.json(invalidCaseResponse, { status: 400 });
  }

  if (
    rawBody.parentSessionId !== undefined &&
    rawBody.parentSessionId !== null &&
    typeof rawBody.parentSessionId !== "string"
  ) {
    const invalidParentResponse: TestSubmitApiResponse = {
      success: false,
      message: "parentSessionId harus berupa string yang valid.",
      data: null,
    };
    return NextResponse.json(invalidParentResponse, { status: 400 });
  }

  if (
    rawBody.sessionType !== undefined &&
    !isValidSessionType(rawBody.sessionType)
  ) {
    const invalidTypeResponse: TestSubmitApiResponse = {
      success: false,
      message:
        "sessionType harus berupa salah satu dari: ASSESSMENT, TEST, RETEST, DAILY.",
      data: null,
    };
    return NextResponse.json(invalidTypeResponse, { status: 400 });
  }

  const payload: TestSubmitRequest = {
    caseId:
      typeof rawBody.caseId === "string" && rawBody.caseId.trim().length > 0
        ? rawBody.caseId.trim()
        : undefined,
    sessionType: rawBody.sessionType ?? "TEST",
    parentSessionId:
      typeof rawBody.parentSessionId === "string" &&
      rawBody.parentSessionId.trim().length > 0
        ? rawBody.parentSessionId.trim()
        : undefined,
    transcript: rawBody.transcript.trim(),
    duration: rawBody.duration ?? 45,
  };

  try {
    let caseKeyPoints: KeyPoint[] | undefined;
    if (payload.caseId) {
      const caseStudy = await prisma.caseStudy.findUnique({
        where: { id: payload.caseId },
      });
      if (caseStudy) {
        caseKeyPoints = normalizeKeyPoints(caseStudy.keyPoints);
      }
    }

    const analysis = computeSpeechAnalysis(
      payload.transcript,
      payload.duration ?? 45,
      caseKeyPoints
    );

    const student = await prisma.user.findFirst({
      where: { email: "putri@mahasiswa.ac.id" },
      select: { id: true },
    });

    let savedSession = null;
    if (student) {
      const cakupanPayload = analysis.metrics.cakupanKeyPoints.map((kp) => ({
        label: kp.label,
        captured: Boolean(kp.captured),
      }));

      const aiFeedbackPayload = {
        strengths: analysis.aiFeedback.strengths,
        weaknesses: analysis.aiFeedback.weaknesses,
        recommendations: analysis.aiFeedback.recommendations,
      };

      savedSession = await prisma.testSession.create({
        data: {
          userId: student.id,
          caseId: payload.caseId ?? null,
          tipe: payload.sessionType ?? "TEST",
          parentSessionId: payload.parentSessionId ?? null,
          audioDuration: analysis.durasiDetik,
          audioExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          transcript: payload.transcript,
          status: "COMPLETED",
          metrics: {
            create: {
              durasiBicara: analysis.metrics.durasiBicara,
              jumlahKata: analysis.metrics.jumlahKata,
              wpm: analysis.metrics.wpm,
              jumlahFiller: analysis.metrics.jumlahFiller,
              fillerPerMenit: analysis.metrics.fillerPerMenit,
              jumlahJedaPanjang: analysis.metrics.jumlahJedaPanjang,
              totalDurasiJeda: analysis.metrics.totalDurasiJeda,
              rasioJeda: analysis.metrics.rasioJeda,
              cakupanKeyPoints: cakupanPayload,
              skorStruktur: analysis.metrics.skorStruktur,
            },
          },
          result: {
            create: {
              skorJeda: analysis.metrics.skorJeda,
              skorFiller: analysis.metrics.skorFiller,
              skorTempo: analysis.metrics.skorTempo,
              skorCakupan: analysis.metrics.skorCakupan,
              skorStruktur: analysis.metrics.skorStruktur,
              communicationIndex: analysis.communicationIndex,
              kategori: analysis.kategori,
              aiFeedback: aiFeedbackPayload,
            },
          },
        },
        include: {
          metrics: true,
          result: true,
        },
      });

      await prisma.userQuota.updateMany({
        where: { userId: student.id },
        data: { sesiHarianPakai: { increment: 1 } },
      });

      await prisma.userStats.upsert({
        where: { userId: student.id },
        update: { totalXp: { increment: 25 } },
        create: { userId: student.id, totalXp: 25 },
      });
    }

    const response: TestSubmitApiResponse = {
      success: true,
      message: "Analisis tes komunikasi berhasil diproses.",
      data: buildTestSubmitData(
        savedSession ? savedSession.id : `ses_${Date.now()}`,
        savedSession?.result ? savedSession.result.id : `res_${Date.now()}`,
        analysis
      ),
      meta: {
        isFallback: false,
        persisted: Boolean(savedSession),
        path: req.nextUrl.pathname,
      },
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error: unknown) {
    if (process.env.ENABLE_MOCK_FALLBACK === "true") {
      console.warn(
        "DB operation failed, returning fallback calculated session:",
        error
      );
      const fallbackAnalysis = computeSpeechAnalysis(
        payload.transcript,
        payload.duration ?? 45
      );
      const fallbackResponse: TestSubmitApiResponse = {
        success: true,
        message: "Analisis tes komunikasi selesai menggunakan mode fallback.",
        data: buildTestSubmitData(
          `ses_${Date.now()}`,
          `res_${Date.now()}`,
          fallbackAnalysis
        ),
        meta: {
          isFallback: true,
          persisted: false,
          path: req.nextUrl.pathname,
        },
      };
      return NextResponse.json(fallbackResponse, { status: 200 });
    }

    console.error("Test submit failed:", error);
    const errMessage =
      error instanceof Error
        ? error.message
        : "Gagal memproses atau menyimpan hasil tes komunikasi.";
    const errorResponse: TestSubmitApiResponse = {
      success: false,
      message: errMessage,
      data: null,
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
