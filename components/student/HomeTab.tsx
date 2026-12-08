"use client";

import Link from "next/link";
import { Award, BookOpen, Mic, Sliders, TrendingUp, Zap } from "lucide-react";
import type { UserProfileState } from "@/types";

interface HomeTabProps {
  user: UserProfileState;
  onStartDailyChallenge: () => void;
}

export function HomeTab({ user, onStartDailyChallenge }: HomeTabProps) {
  const levelLabel =
    user.xp >= 800
      ? "Level Profesional"
      : user.xp >= 200
        ? "Level Menengah"
        : "Level Pemula";

  return (
    <div className="space-y-6">
      {/* Hero / Daily Motivation Banner */}
      <div className="card-tampil p-6 sm:p-8 bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white relative overflow-hidden">
        <div className="relative z-10 space-y-4 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-cyan-300">
            <Zap className="w-3.5 h-3.5 fill-cyan-300" />
            <span>Streak {user.streak} Hari Berturut-turut!</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Selamat Datang Kembali, {user.nama.split(" ")[0]}!
          </h1>
          <p className="text-sm text-indigo-100 leading-relaxed">
            Hari ini target latihanmu adalah menjaga tempo 120–160 WPM dan
            eliminasi filler words. Selesaikan tantangan harian untuk
            mengumpulkan XP.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/latihan"
              className="px-5 py-2.5 rounded-2xl bg-white text-indigo-700 font-bold text-xs sm:text-sm hover:bg-indigo-50 shadow transition flex items-center gap-2"
            >
              <Mic className="w-4 h-4" />
              <span>Mulai Latihan Bicara</span>
            </Link>
            <Link
              href="/materi"
              className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm transition flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              <span>Lanjut Roadmap</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Grid Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card-tampil p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">
              Tingkat Kemampuan
            </p>
            <h3 className="text-lg font-bold text-slate-900">{levelLabel}</h3>
            <p className="text-[11px] text-indigo-600 font-semibold">
              {user.xp} Total XP
            </p>
          </div>
        </div>

        <div className="card-tampil p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-50 flex items-center justify-center text-cyan-600 font-bold">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">
              Skor CI Terakhir
            </p>
            <h3 className="text-lg font-bold text-slate-900">90.4 / 100</h3>
            <p className="text-[11px] text-cyan-600 font-semibold">
              Kategori: Sangat Baik
            </p>
          </div>
        </div>

        <div className="card-tampil p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 font-bold">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">
              Fokus Aspek PRD
            </p>
            <h3 className="text-lg font-bold text-slate-900">Cakupan Isi</h3>
            <p className="text-[11px] text-purple-600 font-semibold">
              4/4 Poin Utama Tercakup
            </p>
          </div>
        </div>
      </div>

      {/* Daily Challenge Card */}
      <div className="card-tampil p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Tantangan Harian (PRD Bagian 10.12)
            </span>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
              Latihan 30 Detik: Penolakan Asertif Teman Sebaya
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Sampaikan penolakan sopan ajakan nongkrong karena harus menyiapkan
              ujian besok pagi tanpa menggunakan filler &quot;eee&quot;.
            </p>
          </div>
          <span className="inline-flex px-3 py-1 bg-amber-100 text-amber-800 rounded-full font-bold text-xs">
            +10 XP
          </span>
        </div>
        <button
          onClick={onStartDailyChallenge}
          className="btn-primary-tampil w-auto text-xs sm:text-sm"
        >
          <Mic className="w-4 h-4" />
          <span>Mulai Rekam Tantangan Harian (≥20 Detik)</span>
        </button>
      </div>
    </div>
  );
}
