"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
  Mic,
  UserPlus,
} from "lucide-react";

const STATUS_OPTIONS = ["Mahasiswa", "Fresh Graduate", "Pekerja Muda"] as const;

const TUJUAN_OPTIONS = [
  "Percakapan sehari-hari",
  "Diskusi & kerja kelompok",
  "Presentasi",
  "Public speaking & organisasi",
] as const;

const PERCAYA_DIRI_LABELS: Record<number, string> = {
  1: "Sangat tidak percaya diri",
  2: "Kurang percaya diri",
  3: "Cukup percaya diri",
  4: "Percaya diri",
  5: "Sangat percaya diri",
};

const STEP_TITLES = ["Data akun", "Profil & tujuan", "Persetujuan"] as const;

const inputClassName =
  "w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#4F46E5] focus:ring-4 focus:ring-indigo-100";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);

  // Langkah 1 — data akun
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [tahunLahir, setTahunLahir] = useState("");

  // Langkah 2 — profil & tujuan
  const [statusPengguna, setStatusPengguna] = useState<string>("");
  const [tujuanUtama, setTujuanUtama] = useState<string[]>([]);
  const [percayaDiri, setPercayaDiri] = useState<number | null>(null);

  // Langkah 3 — tiga persetujuan terpisah
  const [consentTerms, setConsentTerms] = useState(false);
  const [consentVoice, setConsentVoice] = useState(false);
  const [consentAi, setConsentAi] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggleTujuan(tujuan: string) {
    setTujuanUtama((current) => {
      if (current.includes(tujuan)) {
        return current.filter((item) => item !== tujuan);
      }
      if (current.length >= 2) {
        return current;
      }
      return [...current, tujuan];
    });
  }

  function validateStep(currentStep: number): string | null {
    if (currentStep === 0) {
      if (!nama.trim()) return "Nama wajib diisi.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return "Alamat email tidak valid.";
      }
      if (password.length < 8) return "Kata sandi minimal 8 karakter.";
      const tahun = Number(tahunLahir);
      if (!tahunLahir || !Number.isInteger(tahun)) {
        return "Tahun lahir wajib diisi dengan bilangan bulat, misalnya 2004.";
      }
      if (new Date().getFullYear() - tahun < 18) {
        return "TAMPIL hanya untuk pengguna berusia 18 tahun ke atas, sehingga pendaftaran tidak dapat dilanjutkan dan data kamu tidak disimpan.";
      }
    }
    if (currentStep === 1) {
      if (!statusPengguna) return "Pilih status pengguna terlebih dahulu.";
      if (tujuanUtama.length < 1) {
        return "Pilih minimal 1 tujuan utama (maksimal 2).";
      }
      if (percayaDiri === null) {
        return "Pilih tingkat percaya dirimu saat ini (skala 1–5).";
      }
    }
    if (currentStep === 2) {
      if (!consentTerms || !consentVoice || !consentAi) {
        return "Ketiga persetujuan wajib dicentang untuk dapat mendaftar.";
      }
    }
    return null;
  }

  function handleNext() {
    const validationError = validateStep(step);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setStep((value) => Math.min(value + 1, STEP_TITLES.length - 1));
  }

  function handleBack() {
    setError(null);
    setStep((value) => Math.max(value - 1, 0));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < STEP_TITLES.length - 1) {
      handleNext();
      return;
    }
    const validationError = validateStep(step);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: nama.trim(),
          email: email.trim(),
          password,
          tahunLahir: Number(tahunLahir),
          statusPengguna,
          tujuanUtama,
          percayaDiri,
          consents: {
            terms: consentTerms,
            voice: consentVoice,
            ai: consentAi,
          },
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !payload?.success) {
        setError(
          payload?.message ?? "Pendaftaran gagal. Silakan periksa kembali datamu."
        );
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex-1 w-full bg-[#F8FAFC] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4F46E5] via-[#8B5CF6] to-[#06B6D4] text-white shadow-lg shadow-indigo-200">
            <Mic className="h-7 w-7" aria-hidden />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Buat akun TAMPIL
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Latih kemampuan komunikasimu dengan umpan balik AI. TAMPIL untuk
            pengguna berusia 18 tahun ke atas.
          </p>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-indigo-100/60 sm:p-8">
          {/* Indikator langkah */}
          <ol className="mb-8 flex items-center gap-2" aria-label="Langkah pendaftaran">
            {STEP_TITLES.map((title, index) => {
              const isActive = index === step;
              const isDone = index < step;
              return (
                <li key={title} className="flex flex-1 items-center gap-2">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                      isDone
                        ? "bg-[#06B6D4] text-white"
                        : isActive
                          ? "bg-[#4F46E5] text-white"
                          : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {isDone ? <Check className="h-4 w-4" aria-hidden /> : index + 1}
                  </span>
                  <span
                    className={`hidden text-xs font-semibold sm:block ${
                      isActive ? "text-[#4F46E5]" : "text-slate-400"
                    }`}
                  >
                    {title}
                  </span>
                  {index < STEP_TITLES.length - 1 ? (
                    <span
                      className={`h-0.5 flex-1 rounded-full ${
                        isDone ? "bg-[#06B6D4]" : "bg-slate-200"
                      }`}
                    />
                  ) : null}
                </li>
              );
            })}
          </ol>

          <h2 className="text-lg font-bold text-slate-900">
            Langkah {step + 1} dari {STEP_TITLES.length}: {STEP_TITLES[step]}
          </h2>

          {error ? (
            <div
              role="alert"
              className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5" noValidate>
            {step === 0 ? (
              <>
                <div>
                  <label
                    htmlFor="register-nama"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                  >
                    Nama lengkap
                  </label>
                  <input
                    id="register-nama"
                    type="text"
                    autoComplete="name"
                    value={nama}
                    onChange={(event) => setNama(event.target.value)}
                    placeholder="Nama kamu"
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label
                    htmlFor="register-email"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                  >
                    Email
                  </label>
                  <input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nama@email.com"
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label
                    htmlFor="register-password"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                  >
                    Kata sandi
                  </label>
                  <div className="relative">
                    <input
                      id="register-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Minimal 8 karakter"
                      className={`${inputClassName} pr-12`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={
                        showPassword
                          ? "Sembunyikan kata sandi"
                          : "Tampilkan kata sandi"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:text-[#4F46E5]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" aria-hidden />
                      ) : (
                        <Eye className="h-5 w-5" aria-hidden />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="register-tahun-lahir"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                  >
                    Tahun lahir
                  </label>
                  <input
                    id="register-tahun-lahir"
                    type="number"
                    inputMode="numeric"
                    min={1900}
                    max={new Date().getFullYear()}
                    value={tahunLahir}
                    onChange={(event) => setTahunLahir(event.target.value)}
                    placeholder="Misalnya 2004"
                    className={inputClassName}
                  />
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    Kami hanya menyimpan tahun lahir untuk memastikan kamu
                    berusia 18 tahun ke atas, bukan tanggal lahir lengkap.
                  </p>
                </div>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-slate-700">
                    Status pengguna
                  </legend>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {STATUS_OPTIONS.map((status) => {
                      const selected = statusPengguna === status;
                      return (
                        <label
                          key={status}
                          className={`flex cursor-pointer items-center justify-center rounded-2xl border px-3 py-3 text-center text-sm font-semibold transition ${
                            selected
                              ? "border-[#4F46E5] bg-indigo-50 text-[#4F46E5] ring-4 ring-indigo-100"
                              : "border-slate-300 bg-white text-slate-600 hover:border-[#8B5CF6]"
                          }`}
                        >
                          <input
                            type="radio"
                            name="statusPengguna"
                            value={status}
                            checked={selected}
                            onChange={() => setStatusPengguna(status)}
                            className="sr-only"
                          />
                          {status}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="mb-1 text-sm font-semibold text-slate-700">
                    Tujuan utama
                  </legend>
                  <p className="mb-2.5 text-xs text-slate-500">
                    Pilih 1 sampai 2 tujuan ({tujuanUtama.length}/2 terpilih).
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {TUJUAN_OPTIONS.map((tujuan) => {
                      const selected = tujuanUtama.includes(tujuan);
                      const disabled = !selected && tujuanUtama.length >= 2;
                      return (
                        <label
                          key={tujuan}
                          className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                            selected
                              ? "border-[#4F46E5] bg-indigo-50 text-[#4F46E5] ring-4 ring-indigo-100"
                              : disabled
                                ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400"
                                : "cursor-pointer border-slate-300 bg-white text-slate-600 hover:border-[#8B5CF6]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selected}
                            disabled={disabled}
                            onChange={() => toggleTujuan(tujuan)}
                            className="h-4 w-4 shrink-0 accent-[#4F46E5]"
                          />
                          {tujuan}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="mb-1 text-sm font-semibold text-slate-700">
                    Seberapa percaya diri kamu saat berbicara?
                  </legend>
                  <p className="mb-2.5 text-xs text-slate-500">
                    Skala 1 (sangat tidak percaya diri) sampai 5 (sangat
                    percaya diri).
                  </p>
                  <div className="flex gap-2.5">
                    {[1, 2, 3, 4, 5].map((nilai) => {
                      const selected = percayaDiri === nilai;
                      return (
                        <button
                          key={nilai}
                          type="button"
                          onClick={() => setPercayaDiri(nilai)}
                          aria-pressed={selected}
                          aria-label={`${nilai} — ${PERCAYA_DIRI_LABELS[nilai]}`}
                          className={`flex h-12 flex-1 items-center justify-center rounded-2xl border text-base font-extrabold transition ${
                            selected
                              ? "border-transparent bg-gradient-to-br from-[#4F46E5] to-[#8B5CF6] text-white shadow-lg shadow-indigo-200"
                              : "border-slate-300 bg-white text-slate-600 hover:border-[#06B6D4] hover:text-[#06B6D4]"
                          }`}
                        >
                          {nilai}
                        </button>
                      );
                    })}
                  </div>
                  {percayaDiri !== null ? (
                    <p className="mt-2 text-center text-sm font-semibold text-[#4F46E5]">
                      {percayaDiri} — {PERCAYA_DIRI_LABELS[percayaDiri]}
                    </p>
                  ) : null}
                </fieldset>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <p className="text-sm leading-relaxed text-slate-500">
                  Tiga persetujuan berikut terpisah dan semuanya wajib
                  disetujui agar kamu dapat menggunakan TAMPIL.
                </p>

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-300 bg-white px-4 py-4 transition hover:border-[#8B5CF6] has-checked:border-[#4F46E5] has-checked:bg-indigo-50">
                  <input
                    type="checkbox"
                    checked={consentTerms}
                    onChange={(event) => setConsentTerms(event.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-[#4F46E5]"
                  />
                  <span>
                    <span className="block text-sm font-bold text-slate-800">
                      Syarat layanan &amp; kebijakan privasi
                    </span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-slate-500">
                      Saya menyetujui syarat layanan dan kebijakan privasi
                      TAMPIL, termasuk penyimpanan data akun dan progres
                      latihan saya.
                    </span>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-300 bg-white px-4 py-4 transition hover:border-[#8B5CF6] has-checked:border-[#4F46E5] has-checked:bg-indigo-50">
                  <input
                    type="checkbox"
                    checked={consentVoice}
                    onChange={(event) => setConsentVoice(event.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-[#4F46E5]"
                  />
                  <span>
                    <span className="block text-sm font-bold text-slate-800">
                      Perekaman suara
                    </span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-slate-500">
                      Saya menyetujui perekaman suara saya selama sesi latihan
                      untuk dianalisis (tempo, jeda, kata pengisi, dan
                      struktur bicara).
                    </span>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-300 bg-white px-4 py-4 transition hover:border-[#8B5CF6] has-checked:border-[#4F46E5] has-checked:bg-indigo-50">
                  <input
                    type="checkbox"
                    checked={consentAi}
                    onChange={(event) => setConsentAi(event.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-[#4F46E5]"
                  />
                  <span>
                    <span className="block text-sm font-bold text-slate-800">
                      Pemrosesan AI pihak ketiga
                    </span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-slate-500">
                      Saya menyetujui transkrip dan rekaman latihan saya
                      diproses oleh layanan AI pihak ketiga untuk transkripsi
                      dan umpan balik.
                    </span>
                  </span>
                </label>
              </>
            ) : null}

            <div className="mt-2 flex gap-3">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={submitting}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-[#4F46E5] hover:text-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden />
                  Kembali
                </button>
              ) : null}

              {step < STEP_TITLES.length - 1 ? (
                <button
                  type="submit"
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#4F46E5] to-[#8B5CF6] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:brightness-110"
                >
                  Lanjut
                  <ArrowRight className="h-5 w-5" aria-hidden />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#4F46E5] to-[#8B5CF6] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />
                  ) : (
                    <UserPlus className="h-5 w-5" aria-hidden />
                  )}
                  {submitting ? "Mendaftarkan…" : "Daftar"}
                </button>
              )}
            </div>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="font-bold text-[#4F46E5] hover:text-[#8B5CF6]"
            >
              Masuk di sini
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
