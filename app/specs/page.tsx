"use client";

import { useTampilApp } from "@/components/providers/TampilProvider";
import { SpecsArchitectureView } from "@/components/specs/SpecsArchitectureView";

export default function SpecsPage() {
  const { showToast } = useTampilApp();

  return <SpecsArchitectureView onShowToast={showToast} />;
}
