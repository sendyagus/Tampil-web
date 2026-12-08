"use client";

import { useRouter } from "next/navigation";
import { HomeTab } from "@/components/student/HomeTab";
import { useTampilApp } from "@/components/providers/TampilProvider";
import { usePracticeFlow } from "@/components/layout/StudentShell";

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useTampilApp();
  const { setSelectedCaseId, setTestStep } = usePracticeFlow();

  return (
    <HomeTab
      user={user}
      onStartDailyChallenge={() => {
        setSelectedCaseId("case-1");
        setTestStep(2);
        router.push("/latihan");
      }}
    />
  );
}
