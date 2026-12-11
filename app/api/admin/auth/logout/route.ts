import { NextResponse } from "next/server";
import { clearAdminSessionCookie } from "@/lib/auth";

export async function POST() {
  await clearAdminSessionCookie();
  return NextResponse.json(
    { success: true, message: "Berhasil keluar dari akun admin.", data: null },
    { status: 200 }
  );
}
