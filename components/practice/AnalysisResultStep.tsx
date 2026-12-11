"use client";

import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import type { CalculatedResult, UserProfileState } from "@/types";

interface AnalysisResultStepProps {
  result: CalculatedResult;
  user: UserProfileState;
  showAiFeedback: boolean;
  onOpenAiFeedback: () => void;
  onFinish: () => void;
}

export function AnalysisResultStep({
  result,
  user,
  showAiFeedback,
  onOpenAiFeedback,
  onFinish,
}: AnalysisResultStepProps) {
  const aspectScores = [
    { label: "1. Kelancaran Jeda (30%)", value: result.metrics.skorJeda },
    { label: "2. Kebersihan Ucapan (25%)", value: result.metrics.skorFiller },
    { label: "3. Cakupan Isi (20%)", value: result.metrics.skorCakupan },
    { label: "4. Tempo Bicara (15%)", value: result.metrics.skorTempo },
    { label: "5. Struktur (10%)", value: result.metrics.skorStruktur },
  ];

  // Bila kuota feedback AI habis, server mengisi aiFeedback hanya dengan
  // catatan jujur (tanpa kekuatan/rekomendasi). Catatan itu ditampilkan
  // apa adanya, bukan sebagai daftar kelemahan dari AI.
  const feedback = result.aiFeedback;
  const hanyaCatatanKuota =
    !!feedback &&
    feedback.strengths.length === 0 &&
    feedback.recommendations.length === 0 &&
    feedback.weaknesses.length > 0;

  return (
    <div className="card-tampil p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Hasil Evaluasi Communication Test
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">
            Communication Index (CI)
          </h2>
        </div>
        <span className="px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-sm">
          Kategori: {result.kategori}
        </span>
      </div>

      {/* CI Main Score Card */}
      <div className="p-6 rounded-3xl bg-slate-900 text-white flex items-center justify-between gap-6 shadow-md">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-tampil-primary-grad flex items-center justify-center font-black text-3xl text-white shadow">
            {result.communicationIndex}
          </div>
          <div>
            <h3 className="text-lg font-bold">
              Skor Akhir: {result.communicationIndex} / 100
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Gabungan 5 aspek: kelancaran-jeda 30%, kebersihan ucapan 25%,
              cakupan isi 20%, tempo 15%, struktur 10%
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1 text-right text-xs text-slate-300">
          <span>
            WPM:{" "}
            <strong className="text-cyan-400 font-mono">
              {result.metrics.wpm}
            </strong>{" "}
            kata/menit
          </span>
          <span>
            Filler:{" "}
            <strong className="text-cyan-400 font-mono">
              {result.metrics.jumlahFiller}
            </strong>{" "}
            kata
          </span>
          <span>
            Jeda &gt;1.5s:{" "}
            <strong className="text-cyan-400 font-mono">
              {result.metrics.jumlahJedaPanjang}
            </strong>{" "}
            kali
          </span>
        </div>
      </div>

      {/* Breakdown 5 Aspek */}
      <div className="space-y-3">
        <h4 className="font-bold text-sm text-slate-900">
          Rincian 5 Aspek Penilaian:
        </h4>
        <div className="grid grid-cols-3 gap-3">
          {aspectScores.map((item) => (
            <div
              key={item.label}
              className="p-4 rounded-2xl bg-white border border-slate-200 space-y-1"
            >
              <div className="flex justify-between text-xs font-semibold">
                <span>{item.label}</span>
                <span className="text-indigo-600 font-bold">
                  {item.value}/100
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full"
                  style={{ width: `${item.value}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Feedback Coach Section */}
      <div className="p-6 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-sm text-purple-900">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span>AI Coach Feedback</span>
          </div>
          {!showAiFeedback && (
            <span className="text-xs font-semibold text-purple-700">
              Sisa Kuota AI: {user.aiLeft}/{user.aiMax}
            </span>
          )}
        </div>

        {!showAiFeedback ? (
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Feedback untuk sesi ini sudah ditentukan saat analisis
              diproses. Menampilkannya tidak memotong kuota lagi.
            </p>
            <button
              onClick={onOpenAiFeedback}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shrink-0 transition shadow-sm"
            >
              Tampilkan Feedback
            </button>
          </div>
        ) : hanyaCatatanKuota ? (
          <div className="space-y-1.5 pt-2">
            {feedback?.weaknesses.map((catatan, i) => (
              <p key={i} className="text-xs text-slate-700 leading-relaxed">
                {catatan}
              </p>
            ))}
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            {(feedback?.strengths.length ?? 0) > 0 && (
              <div className="space-y-1.5">
                <h5 className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
                  ✓ Kekuatan Anda:
                </h5>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                  {feedback?.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {(feedback?.weaknesses.length ?? 0) > 0 && (
              <div className="space-y-1.5">
                <h5 className="text-xs font-bold text-amber-800 uppercase tracking-wide">
                  ⚠ Hal yang Perlu Diperbaiki:
                </h5>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                  {feedback?.weaknesses.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {(feedback?.recommendations.length ?? 0) > 0 && (
              <div className="space-y-1.5">
                <h5 className="text-xs font-bold text-indigo-800 uppercase tracking-wide">
                  🎯 Rekomendasi Latihan Selanjutnya:
                </h5>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                  {feedback?.recommendations.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          onClick={onFinish}
          className="btn-outlined-tampil text-xs sm:text-sm"
        >
          Selesai &amp; Pilih Kasus Lain
        </button>
        <Link
          href="/riwayat"
          className="btn-primary-tampil text-xs sm:text-sm"
        >
          <span>Lihat Perbandingan Retest</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
