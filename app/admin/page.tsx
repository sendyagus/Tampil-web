"use client";

import { useTampilApp } from "@/components/providers/TampilProvider";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export default function AdminPage() {
  const { caseStudies, showToast } = useTampilApp();

  return <AdminDashboard caseStudies={caseStudies} onShowToast={showToast} />;
}
