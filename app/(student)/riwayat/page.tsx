"use client";

import { useRouter } from "next/navigation";
import { usePracticeFlow } from "@/components/layout/StudentShell";
import { ProgressTab } from "@/components/student/ProgressTab";

export default function RiwayatPage() {
  const router = useRouter();
  const { setSelectedCaseId, setTestStep } = usePracticeFlow();

  return (
    <ProgressTab
      onStartNewCaseTest={() => {
        setSelectedCaseId("case-3");
        setTestStep(1);
        router.push("/latihan");
      }}
    />
  );
}
