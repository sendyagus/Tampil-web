import { redirect } from "next/navigation";

// Login kini satu pintu di /login; role student/admin terdeteksi otomatis.
export default function AdminLoginPage() {
  redirect("/login");
}
