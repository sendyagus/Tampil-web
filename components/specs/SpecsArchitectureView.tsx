"use client";

import { useState } from "react";
import { Copy, Database, Mic, ShieldCheck } from "lucide-react";
import {
  PRISMA_SCHEMA_FULL_TEXT,
  PRISMA_SCHEMA_PREVIEW_TEXT,
} from "@/lib/prisma-specs-data";

interface SpecsArchitectureViewProps {
  onShowToast: (msg: string) => void;
}

export function SpecsArchitectureView({
  onShowToast,
}: SpecsArchitectureViewProps) {
  const [copiedPrisma, setCopiedPrisma] = useState<boolean>(false);

  const handleCopyPrismaSchema = async () => {
    try {
      await navigator.clipboard.writeText(PRISMA_SCHEMA_FULL_TEXT);
      setCopiedPrisma(true);
      onShowToast("Skema Prisma telah disalin ke clipboard!");
      setTimeout(() => setCopiedPrisma(false), 3000);
    } catch {
      onShowToast("Gagal menyalin skema Prisma ke clipboard.");
    }
  };

  return (
    <div className="flex-1 w-full p-6 space-y-6">
      <div className="card-tampil p-6 sm:p-8 space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Arsitektur Teknis Adaptasi PRD v1.4
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Full-Stack Next.js (App Router), Tailwind CSS, PostgreSQL & Prisma
            ORM
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Struktur proyek monorepo yang menggabungkan antarmuka Student Web
            App, Admin CMS, API Route Handlers untuk STT & Rumus CI, serta 20+
            entitas data relasional di PostgreSQL via Prisma.
          </p>
        </div>

        {/* Architecture Highlights */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2">
            <div className="font-bold text-sm text-indigo-700 flex items-center gap-2">
              <Database className="w-4 h-4" />
              <span>1. Skema PostgreSQL Prisma</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Terdiri dari model User, AdminUser, Consent, Unit, Lesson,
              LearningMaterial, QuizQuestion, CaseStudy, TestSession,
              SpeechMetrics, AnalysisResult, dll. Dilengkapi lazy reset 01:00
              WIB dan idempotency FeedbackAccess.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2">
            <div className="font-bold text-sm text-indigo-700 flex items-center gap-2">
              <Mic className="w-4 h-4" />
              <span>2. Web Audio & Rumus CI Server</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Perekaman browser via MediaRecorder API dikirim ke Route Handler{" "}
              <code className="font-mono text-indigo-600">
                /api/test/submit
              </code>
              . Formula Communication Index (0–100) dihitung secara
              deterministik di server.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2">
            <div className="font-bold text-sm text-indigo-700 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>3. Kepatuhan Privasi PRD</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Minimisasi data pengguna (hanya tahun lahir), 3 consent mandiri
              terpisah (AUTH-3/4/5), audio expires otomatis 30 hari, serta
              endpoint ekspor data PRV-3.
            </p>
          </div>
        </div>

        {/* Prisma Schema Viewer */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-slate-900">
                File Skema:{" "}
                <code className="font-mono text-indigo-600">
                  prisma/schema.prisma
                </code>
              </h3>
              <p className="text-xs text-slate-500">
                Skema PostgreSQL aktif yang siap di-migrate atau di-push.
              </p>
            </div>
            <button
              onClick={handleCopyPrismaSchema}
              className="btn-primary-tampil px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedPrisma ? "Tersalin!" : "Salin schema.prisma"}</span>
            </button>
          </div>

          <pre className="p-5 rounded-2xl bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed max-h-[460px] border border-slate-800">
            {PRISMA_SCHEMA_PREVIEW_TEXT}
          </pre>
        </div>
      </div>
    </div>
  );
}
