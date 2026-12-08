"use client";

import { useTampilApp } from "@/components/providers/TampilProvider";
import { ProfileTab } from "@/components/student/ProfileTab";

export default function ProfilPage() {
  const { user, showToast } = useTampilApp();

  return <ProfileTab user={user} onShowToast={showToast} />;
}
