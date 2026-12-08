"use client";

import { CheckCircle2 } from "lucide-react";

interface ProgressTabProps {
  onStartNewCaseTest: () => void;
}

export function ProgressTab({ onStartNewCaseTest }: ProgressTabProps) {
  return (
    <div className="space-y-6">
      <div className="card-tampil p-6 sm:p-8 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Evaluasi Peningkatan (PRD Bagian 12 &amp; 14)
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Perbandingan Test Awal vs Retest (Delta Improvement)
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Mengevaluasi efektivitas latihan dengan mengukur perubahan skor CI,
            efisiensi tempo, dan penurunan filler words.
          </p>
        </div>

        {/* Comparative Cards */}
        <div className="grid grid-cols-2 gap-4">
          {/* Test Awal */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Sesi 1 • Test Awal
              </span>
              <span className="text-xs font-semibold text-slate-400">
                4 hari lalu
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center font-extrabold text-2xl text-slate-800">
                68.2
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">
                  Kategori: Berkembang
                </h4>
                <p className="text-xs text-slate-500">
                  Kasus: Menolak Ajakan Teman
                </p>
              </div>
            </div>
            <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex justify-between">
                <span>Tempo Bicara:</span>
                <strong>84.7 WPM (Lambat)</strong>
              </div>
              <div className="flex justify-between">
                <span>Filler Words:</span>
                <strong>5 kata (5.7/min)</strong>
              </div>
              <div className="flex justify-between">
                <span>Jeda Panjang (&gt;1.5s):</span>
                <strong>4 kali</strong>
              </div>
            </div>
          </div>

          {/* Retest */}
          <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Sesi 2 • Retest Setara
              </span>
              <span className="text-xs font-semibold text-emerald-600">
                Hari ini
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-extrabold text-2xl shadow">
                90.4
              </div>
              <div>
                <h4 className="font-bold text-sm text-indigo-900">
                  Kategori: Sangat Baik
                </h4>
                <p className="text-xs text-indigo-700">
                  Kasus: Meminta Maaf Terlambat
                </p>
              </div>
            </div>
            <div className="space-y-1.5 text-xs text-slate-700 pt-2 border-t border-indigo-200/60">
              <div className="flex justify-between">
                <span>Tempo Bicara:</span>
                <strong className="text-emerald-700">
                  128.5 WPM (Optimal)
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Filler Words:</span>
                <strong className="text-emerald-700">
                  2 kata (2.7/min)
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Jeda Panjang (&gt;1.5s):</span>
                <strong className="text-emerald-700">1 kali</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Delta Improvement Banner */}
        <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-emerald-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Peningkatan Signifikan (+22.2 Poin CI)</span>
            </h4>
            <p className="text-xs text-emerald-800 leading-relaxed">
              Anda berhasil menaikkan tempo bicara sebesar +43.8 WPM dan menekan
              filler words hingga 60%.
            </p>
          </div>
          <button
            onClick={onStartNewCaseTest}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition"
          >
            Uji Kasus Baru (+XP)
          </button>
        </div>
      </div>
    </div>
  );
}
