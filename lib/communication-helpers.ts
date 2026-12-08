import type {
  CalculatedResult,
  Lesson,
  PublicUser,
  Unit,
  UserProfileState,
} from "@/types";
import { INITIAL_LESSONS, INITIAL_UNITS } from "./mock-data";

/**
 * Memformat durasi detik menjadi string MM:SS.
 */
export function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = (totalSeconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

/**
 * Memilih MIME audio MediaRecorder yang didukung oleh browser.
 */
export function pickSupportedAudioMime(): string {
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/mp4",
  ];
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return "";
  }
  for (const type of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(type)) return type;
    } catch {
      // Abaikan MIME yang tidak didukung browser
    }
  }
  return "";
}

/**
 * Menghasilkan objek kalkulasi deterministik fallback saat server offline.
 */
export function createDeterministicFallbackResult(): CalculatedResult {
  return {
    communicationIndex: 88.5,
    kategori: "Sangat Baik",
    metrics: {
      wpm: 132,
      jumlahKata: 48,
      jumlahFiller: 1,
      jumlahJedaPanjang: 1,
      skorJeda: 85,
      skorFiller: 90,
      skorTempo: 95,
      skorCakupan: 100,
      skorStruktur: 85,
    },
    aiFeedback: {
      strengths: [
        "Tempo artikulasi ideal 132 WPM berada di zona kenyamanan audiens.",
        "Semua poin penolakan asertif tersampaikan dengan sopan dan jelas.",
      ],
      weaknesses: [
        "Perhatikan intonasi pada kalimat penutup agar terdengar semakin hangat.",
      ],
      recommendations: [
        "Pertahankan konsistensi berbicara dengan variasi intonasi vokal.",
      ],
    },
  };
}

/**
 * Mengonversi PublicUser dari API /api/student/data ke state profil UI.
 */
export function mapStudentDataToUserProfile(
  publicUser: PublicUser,
  fallback: UserProfileState
): UserProfileState {
  const latestQuota = publicUser.quotas?.[0];
  const sessionsMax = latestQuota?.sesiHarianMaks ?? fallback.sessionsMax;
  const sessionsLeft = Math.max(
    0,
    sessionsMax - (latestQuota?.sesiHarianPakai ?? 0)
  );
  const aiMax = latestQuota?.kuotaFeedbackDasar ?? fallback.aiMax;
  const aiLeft = Math.max(0, aiMax - (latestQuota?.kuotaFeedbackPakai ?? 0));

  const consentMap = new Map(
    (publicUser.consents ?? []).map((c) => [c.consentType, c.status === "GRANTED"])
  );

  return {
    nama: publicUser.nama || fallback.nama,
    status: publicUser.statusPengguna || fallback.status,
    goal: publicUser.tujuanUtama?.[0] || fallback.goal,
    birthYear: publicUser.tahunLahir || fallback.birthYear,
    isAdult: publicUser.isAdult ?? fallback.isAdult,
    xp: publicUser.stats?.totalXp ?? fallback.xp,
    streak: publicUser.stats?.currentStreak ?? fallback.streak,
    confidenceInitial:
      publicUser.confidenceLogs?.[0]?.nilai ?? fallback.confidenceInitial,
    confidenceCurrent:
      publicUser.confidenceLogs?.[publicUser.confidenceLogs.length - 1]?.nilai ??
      fallback.confidenceCurrent,
    sessionsLeft,
    sessionsMax,
    aiLeft,
    aiMax,
    consents: {
      terms: consentMap.get("TERMS_PRIVACY") ?? fallback.consents.terms,
      voice: consentMap.get("VOICE_RECORDING") ?? fallback.consents.voice,
      ai: consentMap.get("THIRD_PARTY_AI") ?? fallback.consents.ai,
    },
  };
}

/**
 * Menyatukan deskripsi unit dari mock jika unit dari DB belum memiliki deskripsi.
 */
export function normalizeUnitsWithDefaults(apiUnits: Unit[]): Unit[] {
  const defaultById = new Map(INITIAL_UNITS.map((u) => [u.id, u]));
  return apiUnits.map((unit) => ({
    ...unit,
    deskripsi: unit.deskripsi ?? defaultById.get(unit.id)?.deskripsi ?? "",
  }));
}

/**
 * Mengekstrak daftar Lesson dari relasi Unit API ke format tampilan Roadmap.
 */
export function mapUnitsToLessons(apiUnits: Unit[]): Lesson[] {
  const fallbackById = new Map(INITIAL_LESSONS.map((l) => [l.id, l]));
  const result: Lesson[] = [];

  for (const unit of apiUnits) {
    for (const lesson of unit.lessons ?? []) {
      const progress = lesson.userProgress?.[0];
      const articleMat = lesson.materials?.find((m) => m.tipe === "ARTIKEL");
      const fallback = fallbackById.get(lesson.id);

      result.push({
        ...lesson,
        completed: progress ? progress.status === "completed" : fallback?.completed ?? false,
        videoWatched: progress?.videoWatched ?? fallback?.videoWatched ?? false,
        articleRead: progress?.articleRead ?? fallback?.articleRead ?? false,
        quizScore: progress?.scoreKuis ?? fallback?.quizScore ?? null,
        artikel: articleMat?.isiArtikel ?? fallback?.artikel ?? "",
      });
    }
  }

  return result;
}
