"use client";

import { Sparkles } from "lucide-react";

interface GlobalToastProps {
  message: string | null;
}

export function GlobalToast({ message }: GlobalToastProps) {
  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-4 z-50 px-4 py-3 bg-slate-900 text-white text-xs sm:text-sm font-semibold rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 transition transform animate-bounce">
      <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
