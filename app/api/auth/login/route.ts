import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { setUserSessionCookie } from "@/lib/auth";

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
    const user = await prisma.user.findUnique({ where: { email } });

    if (
      !user ||
      user.deletedAt ||
      !user.passwordHash ||
      !(await verifyPassword(password, user.passwordHash))
    ) {
      return errorResponse("Email atau kata sandi salah.", 401);
    }

    await setUserSessionCookie(user.id);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- membuang passwordHash dari respons
    const { passwordHash: _passwordHash, ...publicUser } = user;
    return NextResponse.json(
      {
        success: true,
        message: "Berhasil masuk. Selamat datang kembali di TAMPIL!",
        data: { user: publicUser },
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Login gagal:", error);
    return errorResponse(
      "Gagal masuk karena kesalahan server. Silakan coba lagi.",
      500
    );
  }
}
