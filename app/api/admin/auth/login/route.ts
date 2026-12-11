import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { setAdminSessionCookie } from "@/lib/auth";

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, message, data: null },
    { status }
  );
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return errorResponse("Body permintaan harus berupa JSON yang valid.", 400);
  }

  const input = (body ?? {}) as Record<string, unknown>;
  const email =
    typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (!email || !password) {
    return errorResponse("Email dan kata sandi wajib diisi.", 400);
  }

  try {
    const admin = await prisma.adminUser.findUnique({ where: { email } });

    if (
      !admin ||
      !(await verifyPassword(password, admin.passwordHash))
    ) {
      return errorResponse("Email atau kata sandi admin salah.", 401);
    }

    if (admin.status !== "active") {
      return errorResponse(
        "Akun admin ini tidak aktif. Hubungi pengelola TAMPIL untuk mengaktifkannya kembali.",
        403
      );
    }

    const updated = await prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    await setAdminSessionCookie(updated.id);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- membuang passwordHash dari respons
    const { passwordHash: _passwordHash, ...publicAdmin } = updated;
    return NextResponse.json(
      {
        success: true,
        message: "Berhasil masuk sebagai admin TAMPIL.",
        data: { admin: publicAdmin },
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Login admin gagal:", error);
    return errorResponse(
      "Gagal masuk sebagai admin karena kesalahan server. Silakan coba lagi.",
      500
    );
  }
}
