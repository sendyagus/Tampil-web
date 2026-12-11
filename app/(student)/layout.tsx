import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { StudentShell } from "@/components/layout/StudentShell";
import { getSessionUser } from "@/lib/auth";

export default async function StudentLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  return <StudentShell>{children}</StudentShell>;
}
