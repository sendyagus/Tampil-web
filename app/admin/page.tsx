import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/auth";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

// Server component: hanya admin dengan sesi aktif yang boleh membuka panel.
export default async function AdminPage() {
  const admin = await getSessionAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  return <AdminDashboard adminName={admin.nama} adminEmail={admin.email} />;
}
