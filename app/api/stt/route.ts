import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

// ============================================================================
// Speech-to-Text endpoint (PRD Bagian 10.11) — Groq Whisper STT
// Menerima blob audio dari client (MediaRecorder), meneruskannya ke Groq
// Audio Transcriptions API, lalu mengembalikan teks transkrip (id-ID).
// Wajib masuk; kunci Groq hanya ada di server.
// ============================================================================

const GROQ_STT_URL = "https://api.groq.com/openai/v1/audio/transcriptions";

export async function POST(req: NextRequest) {
  try {
    let user: Awaited<ReturnType<typeof getSessionUser>>;
    try {
      user = await getSessionUser();
    } catch (error) {
      console.error("Gagal memeriksa sesi pengguna:", error);
      return NextResponse.json(
        {
          success: false,
          code: "SERVER_ERROR",
          message: "Gagal memeriksa sesi Anda. Coba lagi nanti.",
        },
        { status: 500 }
      );
    }
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          code: "UNAUTHORIZED",
          message:
            "Anda harus masuk terlebih dahulu untuk menggunakan Speech-to-Text.",
        },
        { status: 401 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY?.trim();

    if (!apiKey || apiKey === "gsk_demo_dummy_key") {
      return NextResponse.json(
        {
          success: false,
          code: "MISSING_API_KEY",
          message:
            "Speech-to-Text belum tersedia karena GROQ_API_KEY belum diisi di server. Anda tetap dapat mengetik transkrip secara manual.",
        },
        { status: 503 }
      );
    }

    const formData = await req.formData();
    const audio = formData.get("audio");
    const language = (formData.get("language") as string) || "id";

    if (!audio || !(audio instanceof Blob)) {
      return NextResponse.json(
        { success: false, message: "Berkas audio tidak ditemukan dalam permintaan." },
        { status: 400 }
      );
    }

    // Teruskan audio ke Groq (multipart/form-data)
    const groqForm = new FormData();
    const mime = audio.type || "audio/webm";
    const ext = mime.includes("mp4") ? "mp4" : mime.includes("ogg") ? "ogg" : "webm";
    groqForm.append("file", audio, `recording.${ext}`);
    groqForm.append("model", process.env.GROQ_STT_MODEL?.trim() || "whisper-large-v3");
    groqForm.append("language", language);
    groqForm.append("response_format", "json");
    groqForm.append("temperature", "0");

    let groqRes: Response;
    try {
      groqRes = await fetch(GROQ_STT_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body: groqForm,
        signal: AbortSignal.timeout(60_000),
      });
    } catch (error) {
      const timeout =
        error instanceof Error &&
        (error.name === "TimeoutError" || error.name === "AbortError");
      console.warn("Groq STT tidak terjangkau:", error);
      return NextResponse.json(
        {
          success: false,
          code: "GROQ_UNREACHABLE",
          message: timeout
            ? "Speech-to-Text kehabisan waktu (lebih dari 60 detik). Coba lagi atau ketik transkrip secara manual."
            : "Speech-to-Text tidak dapat dihubungi. Coba lagi atau ketik transkrip secara manual.",
        },
        { status: 502 }
      );
    }

    if (!groqRes.ok) {
      const errText = await groqRes.text().catch(() => "");
      console.warn("Groq STT error:", groqRes.status, errText);
      return NextResponse.json(
        {
          success: false,
          code: "GROQ_ERROR",
          message: `Groq Whisper gagal memproses audio (HTTP ${groqRes.status}). Periksa kunci & kuota API.`,
        },
        { status: 502 }
      );
    }

    const groqJson = (await groqRes.json()) as { text?: string };
    const transcript = (groqJson.text || "").trim();

    if (transcript.length === 0) {
      return NextResponse.json(
        {
          success: false,
          code: "EMPTY_TRANSCRIPT",
          message: "Audio berhasil diproses tetapi tidak ada ucapan yang terdeteksi. Coba rekam lagi sambil berbicara lebih jelas.",
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ success: true, transcript, language });
  } catch (error: unknown) {
    console.error("STT route failed:", error);
    return NextResponse.json(
      {
        success: false,
        code: "SERVER_ERROR",
        message: "Gagal memproses Speech-to-Text. Coba lagi nanti.",
      },
      { status: 500 }
    );
  }
}
