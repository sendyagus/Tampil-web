"use client";

import { Download, Trash2 } from "lucide-react";
import type { UserProfileState } from "@/types";

interface ProfileTabProps {
  user: UserProfileState;
  onShowToast: (msg: string) => void;
}

export function ProfileTab({ user, onShowToast }: ProfileTabProps) {
  const consentsList = [
    {
      title: "1. Syarat Ketentuan & Kebijakan Privasi",
      description: "Wajib untuk akses platform pembelajaran dasar.",
      granted: user.consents.terms,
    },
    {
      title: "2. Izin Perekaman Suara (Microphone)",
      description:
        "Dibutuhkan untuk Communication Test & evaluasi rumus CI.",
      granted: user.consents.voice,
    },
    {
      title: "3. Pemrosesan AI Pihak Ketiga (Groq Whisper & LLaMA)",
      description: "Transkripsi STT dan feedback mendalam AI coach.",
      granted: user.consents.ai,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="card-tampil p-6 sm:p-8 space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Manajemen Akun &amp; Hak Privasi Pengguna (PRD Bagian 19)
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Profil &amp; Privasi Pengguna
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Kepatuhan terhadap UU PDP &amp; Google Play Policy: minimisasi data
            (hanya tahun lahir), 3 consent terpisah, dan retensi audio 30 hari.
          </p>
        </div>

        {/* Profil Minimisasi Data */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3">
          <h4 className="font-bold text-sm text-slate-900">
            Data Pengguna Tersimpan
          </h4>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500">Nama Lengkap:</span>
              <p className="font-semibold text-slate-800">{user.nama}</p>
            </div>
            <div>
              <span className="text-slate-500">
                Tahun Lahir (Minimisasi Data):
              </span>
              <p className="font-semibold text-slate-800">
                {user.birthYear} (Usia {2026 - user.birthYear} thn - Memenuhi Age
                Gate 18+)
              </p>
            </div>
            <div>
              <span className="text-slate-500">Status Pengguna:</span>
              <p className="font-semibold text-slate-800">{user.status}</p>
            </div>
            <div>
              <span className="text-slate-500">Tujuan Utama Belajar:</span>
              <p className="font-semibold text-slate-800">{user.goal}</p>
            </div>
          </div>
        </div>

        {/* 3 Consents Management */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <h4 className="font-bold text-sm text-slate-900">
            Kelola 3 Persetujuan Mandiri (Consent):
          </h4>

          {consentsList.map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200"
            >
              <div>
                <p className="font-bold text-xs text-slate-800">{item.title}</p>
                <p className="text-[11px] text-slate-500">
                  {item.description}
                </p>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  item.granted
                    ? "text-emerald-600 bg-emerald-100"
                    : "text-amber-700 bg-amber-100"
                }`}
              >
                {item.granted ? "Diberikan" : "Dicabut"}
              </span>
            </div>
          ))}
        </div>

        {/* Actions: Download Data & Account Deletion */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            onClick={() =>
              onShowToast(
                "File JSON arsip metrik berhasil diunduh (PRD PRV-3)."
              )
            }
            className="btn-outlined-tampil text-xs sm:text-sm flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Data Saya (PRV-3)</span>
          </button>

          <button
            onClick={() =>
              onShowToast(
                "Permintaan penghapusan akun diverifikasi. Data akan dibersihkan dalam 30 hari."
              )
            }
            className="px-4 py-2.5 rounded-2xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition"
          >
            <Trash2 className="w-4 h-4" />
            <span>Hapus Akun &amp; Data (PRV-2)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
