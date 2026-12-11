import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Kamu belum masuk. Silakan masuk terlebih dahulu.",
          data: null,
        },
        { status: 401 }
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- membuang passwordHash dari respons
    const { passwordHash: _passwordHash, ...publicUser } = user;
    return NextResponse.json(
      {
        success: true,
        message: "Sesi pengguna aktif.",
        data: { user: publicUser },
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Gagal membaca sesi pengguna:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Gagal membaca sesi karena kesalahan server.",
        data: null,
      },
      { status: 500 }
    );
  }
}
