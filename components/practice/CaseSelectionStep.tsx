"use client";

import { ArrowRight, ChevronRight } from "lucide-react";
import type { CaseStudy } from "@/types";

interface CaseSelectionStepProps {
  caseStudies: CaseStudy[];
  selectedCaseId: string;
  onSelectCase: (caseId: string) => void;
  onProceed: () => void;
}

export function CaseSelectionStep({
  caseStudies,
  selectedCaseId,
  onSelectCase,
  onProceed,
}: CaseSelectionStepProps) {
  return (
    <div className="card-tampil p-6 sm:p-8 space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          Langkah 1: Pilih Kasus Studi (PRD Bagian 10.5)
        </span>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
          Pilih Skenario Situasi Komunikasi
        </h2>
        <p className="text-xs text-slate-600 mt-1">
          Skenario studi kasus dirancang untuk menguji kelancaran, kontrol
          jeda, tempo WPM, dan pemenuhan poin argumen.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {caseStudies.map((cs) => (
          <div
            key={cs.id}
            onClick={() => onSelectCase(cs.id)}
            className={`p-5 rounded-2xl border cursor-pointer transition ${
              selectedCaseId === cs.id
                ? "bg-indigo-50/70 border-indigo-500 shadow-md ring-2 ring-indigo-500/20"
                : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                {cs.konteks}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {cs.difficulty}
              </span>
            </div>
            <h4 className="font-bold text-sm sm:text-base text-slate-900 mt-2">
              {cs.judul}
            </h4>
            <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
              {cs.promptBrief}
            </p>
            <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500">
              <span>Durasi Maks: {cs.durasiMaks}s</span>
              <span className="font-semibold text-indigo-600 flex items-center gap-1">
                Pilih Kasus <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={onProceed}
          className="btn-primary-tampil px-6 text-sm"
        >
          <span>Lanjut ke Perekaman Suara</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
