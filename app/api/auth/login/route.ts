import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import {
  clearAdminSessionCookie,
  clearUserSessionCookie,
  setAdminSessionCookie,
  setUserSessionCookie,
} from "@/lib/auth";
import { decideLoginRole, loginRedirectForRole } from "@/lib/login-role";

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, message, data: null },
    { status }
  );
}

/**
 * Login satu pintu untuk student dan admin.
 *
 * Kredensial diperiksa ke tabel AdminUser dan User; role terdeteksi
 * otomatis dari akun yang kata sandinya cocok (admin aktif didahulukan
 * bila cocok di kedua tabel). Pesan error selalu generik agar tidak
 * membocorkan email terdaftar di tabel mana.
 */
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
    const [admin, user] = await Promise.all([
      prisma.adminUser.findUnique({ where: { email } }),
      prisma.user.findUnique({ where: { email } }),
    ]);

    const [adminPasswordMatches, studentPasswordMatches] = await Promise.all([
      admin
        ? verifyPassword(password, admin.passwordHash)
        : Promise.resolve(false),
      user?.passwordHash
        ? verifyPassword(password, user.passwordHash)
        : Promise.resolve(false),
    ]);

    const role = decideLoginRole({
      adminMatches:
        Boolean(admin) && admin?.status === "active" && adminPasswordMatches,
      studentMatches:
        Boolean(user) && !user?.deletedAt && studentPasswordMatches,
    });

    if (role === "admin" && admin) {
      const updated = await prisma.adminUser.update({
        where: { id: admin.id },
        data: { lastLoginAt: new Date() },
      });

      await clearUserSessionCookie();
      await setAdminSessionCookie(updated.id);

      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- membuang passwordHash dari respons
      const { passwordHash: _passwordHash, ...publicAdmin } = updated;
      return NextResponse.json(
        {
          success: true,
          message: "Berhasil masuk. Selamat datang kembali di TAMPIL!",
          data: {
            role,
            redirectTo: loginRedirectForRole(role),
            admin: publicAdmin,
          },
        },
        { status: 200 }
      );
    }

    if (role === "student" && user) {
      await clearAdminSessionCookie();
      await setUserSessionCookie(user.id);

      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- membuang passwordHash dari respons
      const { passwordHash: _passwordHash, ...publicUser } = user;
      return NextResponse.json(
        {
          success: true,
          message: "Berhasil masuk. Selamat datang kembali di TAMPIL!",
          data: {
            role,
            redirectTo: loginRedirectForRole(role),
            user: publicUser,
          },
        },
        { status: 200 }
      );
    }

    return errorResponse("Email atau kata sandi salah.", 401);
  } catch (error: unknown) {
    console.error("Login gagal:", error);
    return errorResponse(
      "Gagal masuk karena kesalahan server. Silakan coba lagi.",
      500
    );
  }
}
