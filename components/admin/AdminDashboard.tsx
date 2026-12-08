"use client";

import { useEffect, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import type { AdminApiResponse, AdminData, CaseStudy } from "@/types";
import {
  INITIAL_ADMIN_CURRICULUM_ROWS,
  INITIAL_ADMIN_STATS,
} from "@/lib/mock-data";

interface AdminDashboardProps {
  caseStudies: CaseStudy[];
  onShowToast: (msg: string) => void;
}

export function AdminDashboard({
  caseStudies,
  onShowToast,
}: AdminDashboardProps) {
  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState<number>(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchAdminData() {
      try {
        const res = await fetch("/api/admin/data", {
          signal: controller.signal,
        });
        const json = (await res.json()) as AdminApiResponse;

        if (res.ok && json.success && json.data) {
          setAdminData(json.data);
          setError(null);
        } else {
          setError(json.message || "Gagal memuat data admin dari server.");
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : "Tidak dapat terhubung ke server admin.";
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void fetchAdminData();

    return () => {
      controller.abort();
    };
  }, [reloadCount]);

  const handleRetry = () => {
    setIsLoading(true);
    setError(null);
    setReloadCount((prev) => prev + 1);
  };

  const stats = adminData?.stats ?? INITIAL_ADMIN_STATS;
  const displayedCases =
    adminData && adminData.caseStudies.length > 0
      ? adminData.caseStudies
      : caseStudies;

  const liveLessonRows =
    adminData?.units.flatMap((u) =>
      (u.lessons ?? []).map((lesson) => ({
        id: lesson.id,
        judul: lesson.judul,
        targetAspek: String(lesson.targetAspek),
        komponen: "Video + Artikel + Kuis",
        status: lesson.status === "PUBLISHED" ? "Published" : (lesson.status ?? "Published"),
      }))
    ) ?? [];

  const curriculumRows =
    liveLessonRows.length > 0
      ? liveLessonRows
      : INITIAL_ADMIN_CURRICULUM_ROWS;

  const recentSessions = adminData?.recentSessions ?? [];

  return (
    <div className="flex-1 w-full p-6 space-y-6">
      <div className="card-tampil p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600">
              Panel Pengelola Konten &amp; Kebijakan
            </span>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Admin Web CMS (ADM-1 s/d ADM-10)
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Pengelolaan kurikulum mikro, bank kasus studi, monitoring API
              Groq, dan retensi data audio.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isLoading && (
              <span className="px-3 py-1 bg-indigo-50 text-indigo-700 font-semibold text-xs rounded-full">
                Memuat data...
              </span>
            )}
            <span className="px-3 py-1 bg-purple-100 text-purple-800 font-bold text-xs rounded-full">
              Role: Super Admin
            </span>
          </div>
        </div>

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Menampilkan data pratinjau lokal karena server database belum
                terhubung ({error}).
              </span>
            </div>
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Muat Ulang</span>
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 font-medium">
              Total Mahasiswa
            </span>
            <h3 className="text-2xl font-black text-slate-900 mt-1">
              {stats.totalUsers}
            </h3>
            <span className="text-[10px] text-emerald-600 font-bold">
              +12 minggu ini
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 font-medium">
              Total Sesi Latihan
            </span>
            <h3 className="text-2xl font-black text-slate-900 mt-1">
              {stats.totalSessions}
            </h3>
            <span className="text-[10px] text-indigo-600 font-bold">
              Rata-rata 4.2/mhs
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 font-medium">
              Modul Pembelajaran
            </span>
            <h3 className="text-2xl font-black text-slate-900 mt-1">
              {stats.totalLessons} Lesson
            </h3>
            <span className="text-[10px] text-purple-600 font-bold">
              {stats.totalUnits} Unit Aktif
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-500 font-medium">
              Retensi Audio Aktif
            </span>
            <h3 className="text-2xl font-black text-slate-900 mt-1">30 Hari</h3>
            <span className="text-[10px] text-cyan-600 font-bold">
              Auto-Purge Aktif
            </span>
          </div>
        </div>

        {/* Units & Lessons Manager */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900">
              Manajemen Konten Kurikulum (ADM-3)
            </h3>
            <button
              onClick={() => onShowToast("Form tambah materi baru siap dibuka.")}
              className="btn-primary-tampil px-3.5 py-1.5 text-xs"
            >
              + Tambah Lesson
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                  <th className="py-2.5 px-3">Kode</th>
                  <th className="py-2.5 px-3">Judul Lesson</th>
                  <th className="py-2.5 px-3">Target Aspek</th>
                  <th className="py-2.5 px-3">Komponen</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {curriculumRows.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5 px-3 font-mono font-bold text-indigo-600">
                      {row.id}
                    </td>
                    <td className="py-2.5 px-3 font-semibold">{row.judul}</td>
                    <td className="py-2.5 px-3">{row.targetAspek}</td>
                    <td className="py-2.5 px-3">{row.komponen}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Case Studies Manager */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900">
              Bank Kasus Studi Test &amp; Retest (ADM-8)
            </h3>
            <button
              onClick={() =>
                onShowToast("Dialog buat kasus studi baru siap.")
              }
              className="btn-outlined-tampil px-3.5 py-1.5 text-xs"
            >
              + Tambah Kasus
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            {displayedCases.map((cs) => (
              <div
                key={cs.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
              >
                <div className="flex justify-between font-semibold">
                  <span className="text-indigo-600">{cs.konteks}</span>
                  <span className="text-slate-500">{cs.difficulty}</span>
                </div>
                <h5 className="font-bold text-slate-900">{cs.judul}</h5>
                <p className="text-slate-600 line-clamp-2">{cs.promptBrief}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Sessions (Ditampilkan saat tersedia dari API) */}
        {recentSessions.length > 0 && (
          <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
            <h3 className="font-bold text-base text-slate-900">
              Sesi Tes Terbaru
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2.5 px-3">Mahasiswa</th>
                    <th className="py-2.5 px-3">Kasus Studi</th>
                    <th className="py-2.5 px-3">Skor CI</th>
                    <th className="py-2.5 px-3">Kategori</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {recentSessions.map((session) => (
                    <tr key={session.id}>
                      <td className="py-2.5 px-3 font-semibold">
                        {session.user?.nama ?? "Pengguna"}
                      </td>
                      <td className="py-2.5 px-3">
                        {session.caseStudy?.judul ?? "Latihan Bebas"}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-indigo-600">
                        {session.result?.communicationIndex ?? "-"}
                      </td>
                      <td className="py-2.5 px-3">
                        {session.result?.kategori ?? "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
