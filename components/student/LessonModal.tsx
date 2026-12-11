"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Play, Volume2, X } from "lucide-react";
import type { Lesson, LessonSubTab } from "@/types";
import { useTampilApp } from "@/components/providers/TampilProvider";

interface LessonModalProps {
  lesson: Lesson | null;
  subTab: LessonSubTab;
  quizSelected: number | null;
  quizSubmitted: boolean;
  onClose: () => void;
  onChangeSubTab: (tab: LessonSubTab) => void;
  onSelectQuizOption: (index: number) => void;
  onSubmitQuiz: () => void;
}

const QUIZ_OPTIONS = [
  "0,3 hingga 1,0 detik (Jeda alami)",
  "3 hingga 5 detik (Keheningan panjang)",
  "Tidak boleh ada jeda sama sekali",
  "Di atas 10 detik",
];

export function LessonModal({
  lesson,
  subTab,
  quizSelected,
  quizSubmitted,
  onClose,
  onChangeSubTab,
  onSelectQuizOption,
  onSubmitQuiz,
}: LessonModalProps) {
  const { refreshStudentData, showToast } = useTampilApp();
  const [menyelesaikan, setMenyelesaikan] = useState(false);
  const [sudahSelesai, setSudahSelesai] = useState(false);
  const [pesanSelesai, setPesanSelesai] = useState<string | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);

  const lessonId = lesson?.id;
  const lessonCompleted = lesson?.completed ?? false;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sinkronisasi/fetch awal yang disengaja
    setMenyelesaikan(false);
    setSudahSelesai(lessonCompleted);
    setPesanSelesai(
      lessonCompleted ? "Lesson ini sudah selesai." : null
    );
    setPesanError(null);
  }, [lessonId, lessonCompleted]);

  if (!lesson) return null;

  async function handleTandaiSelesai() {
    if (!lesson || menyelesaikan || sudahSelesai) return;
    setMenyelesaikan(true);
    setPesanError(null);
    try {
      const res = await fetch("/api/student/lesson-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          ...(typeof lesson.quizScore === "number"
            ? { scoreKuis: lesson.quizScore }
            : {}),
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        xpDiberikan?: number;
        totalXp?: number;
        data?: { xpDiberikan?: number; totalXp?: number };
      } | null;

      if (!res.ok || !json?.success) {
        setPesanError(
          json?.message || "Gagal menandai lesson selesai. Silakan coba lagi."
        );
        return;
      }

      const xpDiberikan = json.data?.xpDiberikan ?? json.xpDiberikan ?? 0;
      const totalXp = json.data?.totalXp ?? json.totalXp;
      setSudahSelesai(true);
      setPesanSelesai(
        xpDiberikan > 0
          ? `Lesson selesai! Anda mendapatkan +${xpDiberikan} XP${
              typeof totalXp === "number" ? ` (total ${totalXp} XP)` : ""
            }.`
          : "Lesson ini sudah pernah diselesaikan, XP tidak ditambah lagi."
      );
      showToast(
        xpDiberikan > 0
          ? `Lesson selesai! +${xpDiberikan} XP`
          : "Lesson sudah selesai sebelumnya."
      );
      await refreshStudentData();
    } catch {
      setPesanError("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setMenyelesaikan(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="card-tampil max-w-4xl w-full p-6 sm:p-8 space-y-6 my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
              Unit {lesson.unitId.replace("u", "")} • Lesson {lesson.urutan}
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-2">
              {lesson.judul}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Target Aspek CI: {lesson.targetAspek}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tabs: Video, Artikel, Kuis */}
        <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-2xl text-xs font-bold">
          <button
            onClick={() => onChangeSubTab("video")}
            className={`py-2 px-3 rounded-xl transition ${
              subTab === "video"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600"
            }`}
          >
            1. Video Wajib (≤3m)
          </button>
          <button
            onClick={() => onChangeSubTab("article")}
            className={`py-2 px-3 rounded-xl transition ${
              subTab === "article"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600"
            }`}
          >
            2. Artikel (+5 XP)
          </button>
          <button
            onClick={() => onChangeSubTab("quiz")}
            className={`py-2 px-3 rounded-xl transition ${
              subTab === "quiz"
                ? "bg-white text-indigo-600 shadow-sm"
                : "text-slate-600"
            }`}
          >
            3. Kuis (Lulus ≥60%)
          </button>
        </div>

        {/* Sub-view: Video */}
        {subTab === "video" && (
          <div className="space-y-4">
            <div className="aspect-video rounded-2xl bg-slate-900 text-white p-6 flex flex-col justify-between relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-cyan-400" /> Audio Stereo
                </span>
                <span className="px-2 py-0.5 rounded bg-white/20 font-mono text-[10px]">
                  HD 1080p
                </span>
              </div>
              <div className="flex flex-col items-center justify-center my-auto">
                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center cursor-pointer hover:scale-105 transition">
                  <Play className="w-7 h-7 fill-white text-white ml-1" />
                </div>
                <p className="text-xs text-slate-300 mt-3 font-medium">
                  Klik untuk memutar materi video (02:45)
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-800/80 backdrop-blur text-center text-xs text-slate-200">
                &quot;Jeda 0,5 hingga 1 detik memberi waktu otak menyusun kalimat
                tanpa filler words...&quot;
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => onChangeSubTab("article")}
                className="btn-primary-tampil text-xs"
              >
                <span>Lanjut ke Bacaan Artikel</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Sub-view: Artikel */}
        {subTab === "article" && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-sm text-slate-800 leading-relaxed">
              <h4 className="font-bold text-base text-slate-900">
                Ringkasan Konsep &amp; Penerapan:
              </h4>
              <p>{lesson.artikel}</p>
              <p className="text-xs text-slate-600">
                Tips Praktis: Saat berbicara dalam forum, letakkan tangan di
                atas meja secara rileks dan tarik napas halus melalui hidung
                saat berpindah ke poin kalimat berikutnya.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => onChangeSubTab("quiz")}
                className="btn-primary-tampil text-xs"
              >
                <span>Lanjut ke Kuis Pemahaman</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Sub-view: Kuis */}
        {subTab === "quiz" && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
              <h4 className="font-bold text-sm text-slate-900">
                Pertanyaan 1 dari 1: Berapa durasi jeda alami yang efektif
                dalam komunikasi santai?
              </h4>

              <div className="space-y-2">
                {QUIZ_OPTIONS.map((opt, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      if (!quizSubmitted) onSelectQuizOption(idx);
                    }}
                    className={`p-3.5 rounded-xl border text-xs sm:text-sm cursor-pointer transition ${
                      quizSelected === idx
                        ? "bg-indigo-50 border-indigo-500 font-semibold text-indigo-900 ring-2 ring-indigo-500/20"
                        : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700"
                    }`}
                  >
                    {opt}
                  </div>
                ))}
              </div>

              {!quizSubmitted ? (
                <button
                  onClick={onSubmitQuiz}
                  disabled={quizSelected === null}
                  className="btn-primary-tampil w-full text-xs sm:text-sm mt-2"
                >
                  Kirim Jawaban Kuis
                </button>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-center justify-between">
                  <span className="font-semibold">
                    Selamat! Anda lulus modul ini dengan nilai 100%.
                  </span>
                  <button
                    onClick={onClose}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs"
                  >
                    Selesai
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tandai lesson selesai & klaim XP (sekali saja per lesson) */}
        <div className="border-t border-slate-200 pt-4 space-y-3">
          {pesanSelesai && (
            <p className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{pesanSelesai}</span>
            </p>
          )}
          {pesanError && (
            <p className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700">
              {pesanError}
            </p>
          )}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleTandaiSelesai}
              disabled={menyelesaikan || sudahSelesai}
              className="btn-primary-tampil text-xs sm:text-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {menyelesaikan
                  ? "Menyimpan..."
                  : sudahSelesai
                    ? "Sudah selesai"
                    : "Tandai selesai"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
