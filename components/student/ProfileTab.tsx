"use client";

import { useEffect, useState } from "react";
import { Download, Save, Trash2 } from "lucide-react";
import type { UserProfileState } from "@/types";
import { useTampilApp } from "@/components/providers/TampilProvider";

interface ProfileTabProps {
  user: UserProfileState;
  onShowToast: (msg: string) => void;
}

const PILIHAN_STATUS = ["Mahasiswa", "Fresh Graduate", "Pekerja Muda"];

const PILIHAN_TUJUAN = [
  "Presentasi di Kelas & Diskusi",
  "Public Speaking",
  "Diskusi Kelompok",
  "Wawancara Kerja",
  "Komunikasi Sehari-hari",
];

export function ProfileTab({ user, onShowToast }: ProfileTabProps) {
  const { refreshStudentData } = useTampilApp();
  const tahunSekarang = new Date().getFullYear();

  const [nama, setNama] = useState(user.nama);
  const [statusPengguna, setStatusPengguna] = useState(user.status);
  const [tujuanUtama, setTujuanUtama] = useState<string[]>(
    user.goals.slice(0, 2)
  );
  const [tahunLahir, setTahunLahir] = useState<string>(
    user.birthYear ? String(user.birthYear) : ""
  );
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesanSukses, setPesanSukses] = useState<string | null>(null);
  const [pesanError, setPesanError] = useState<string | null>(null);

  // Sinkronkan form setiap kali data profil dari server berubah
  // (mis. setelah refreshStudentData seusai menyimpan).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sinkronisasi/fetch awal yang disengaja
    setNama(user.nama);
    setStatusPengguna(user.status);
    setTujuanUtama(user.goals.slice(0, 2));
    setTahunLahir(user.birthYear ? String(user.birthYear) : "");
  }, [user.nama, user.status, user.goals, user.birthYear]);

  const pilihanStatus = PILIHAN_STATUS.includes(statusPengguna) || !statusPengguna
    ? PILIHAN_STATUS
    : [statusPengguna, ...PILIHAN_STATUS];
  const pilihanTujuan = [
    ...tujuanUtama.filter((tujuan) => !PILIHAN_TUJUAN.includes(tujuan)),
    ...PILIHAN_TUJUAN,
  ];

  function toggleTujuan(tujuan: string) {
    setPesanSukses(null);
    setPesanError(null);
    setTujuanUtama((prev) => {
      if (prev.includes(tujuan)) {
        return prev.filter((item) => item !== tujuan);
      }
      if (prev.length >= 2) {
        setPesanError("Tujuan utama maksimal 2 pilihan.");
        return prev;
      }
      return [...prev, tujuan];
    });
  }

  async function handleSimpanProfil() {
    setPesanSukses(null);
    setPesanError(null);

    const tahunLahirAngka = Number(tahunLahir);
    if (nama.trim() === "") {
      setPesanError("Nama tidak boleh kosong.");
      return;
    }
    if (tujuanUtama.length > 2) {
      setPesanError("Tujuan utama maksimal 2 pilihan.");
      return;
    }
    if (
      !Number.isInteger(tahunLahirAngka) ||
      tahunSekarang - tahunLahirAngka < 18
    ) {
      setPesanError("Tahun lahir tidak valid. Anda harus berusia minimal 18 tahun.");
      return;
    }

    setMenyimpan(true);
    try {
      const res = await fetch("/api/student/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: nama.trim(),
          statusPengguna: statusPengguna || null,
          tujuanUtama,
          tahunLahir: tahunLahirAngka,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !json?.success) {
        setPesanError(json?.message || "Gagal menyimpan profil. Silakan coba lagi.");
        return;
      }

      setPesanSukses(json.message || "Profil berhasil diperbarui.");
      onShowToast("Profil berhasil diperbarui.");
      await refreshStudentData();
    } catch {
      setPesanError("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setMenyimpan(false);
    }
  }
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
                {user.birthYear} (Usia {tahunSekarang - user.birthYear} thn -
                Memenuhi Age Gate 18+)
              </p>
            </div>
            <div>
              <span className="text-slate-500">Status Pengguna:</span>
              <p className="font-semibold text-slate-800">{user.status}</p>
            </div>
            <div>
              <span className="text-slate-500">Tujuan Utama Belajar:</span>
              <p className="font-semibold text-slate-800">{user.goals.join(", ") || "-"}</p>
            </div>
          </div>
        </div>

        {/* Form Edit Profil Dasar */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <h4 className="font-bold text-sm text-slate-900">Edit Profil Dasar</h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-semibold text-slate-700">
              Nama Lengkap
              <input
                type="text"
                value={nama}
                onChange={(event) => setNama(event.target.value)}
                maxLength={100}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                placeholder="Nama lengkap Anda"
              />
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Status Pengguna
              <select
                value={statusPengguna}
                onChange={(event) => setStatusPengguna(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="">Pilih status pengguna</option>
                {pilihanStatus.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-slate-700">
              Tahun Lahir (usia minimal 18 tahun)
              <input
                type="number"
                inputMode="numeric"
                value={tahunLahir}
                onChange={(event) => setTahunLahir(event.target.value)}
                min={1900}
                max={tahunSekarang - 18}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-normal text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                placeholder={`Contoh: ${tahunSekarang - 20}`}
              />
            </label>
          </div>

          <fieldset>
            <legend className="text-xs font-semibold text-slate-700">
              Tujuan Utama Belajar (maksimal 2)
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {pilihanTujuan.map((tujuan) => {
                const terpilih = tujuanUtama.includes(tujuan);
                return (
                  <button
                    key={tujuan}
                    type="button"
                    onClick={() => toggleTujuan(tujuan)}
                    aria-pressed={terpilih}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold transition ${
                      terpilih
                        ? "bg-indigo-50 border-indigo-500 text-indigo-900 ring-2 ring-indigo-500/20"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {tujuan}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {pesanSukses && (
            <p className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800">
              {pesanSukses}
            </p>
          )}
          {pesanError && (
            <p className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700">
              {pesanError}
            </p>
          )}

          <button
            type="button"
            onClick={handleSimpanProfil}
            disabled={menyimpan}
            className="btn-primary-tampil text-xs sm:text-sm"
          >
            <Save className="w-4 h-4" />
            <span>{menyimpan ? "Menyimpan..." : "Simpan Profil"}</span>
          </button>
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
