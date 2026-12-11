import type { Prisma, PrismaClient, UserQuota } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Kuota harian TAMPIL (sesi latihan & feedback AI).
 *
 * Periode kuota adalah tanggal zona Asia/Jakarta yang dikurangi 1 jam,
 * sehingga kuota berganti setiap pukul 01.00 WIB (bukan tengah malam):
 * - 00.30 WIB tanggal 12 -> periode tanggal 11 (kuota kemarin masih berlaku)
 * - 01.30 WIB tanggal 12 -> periode tanggal 12 (kuota baru)
 */

export const SESI_HARIAN_MAKS = 5;
export const KUOTA_FEEDBACK_DASAR = 3;

export function periodeKuotaSekarang(now: Date = new Date()): string {
  const digeserSatuJam = new Date(now.getTime() - 60 * 60 * 1000);
  const bagian = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(digeserSatuJam);

  const ambil = (tipe: string): string =>
    bagian.find((b) => b.type === tipe)?.value ?? "";
  return `${ambil("year")}-${ambil("month")}-${ambil("day")}`;
}

type KlienKuota = PrismaClient | Prisma.TransactionClient;

/**
 * Mengambil baris UserQuota pengguna pada periode berjalan, atau membuatnya
 * dengan batas baku (5 sesi, 3 feedback AI) bila belum ada.
 */
export async function ambilAtauBuatKuotaHarian(
  userId: string,
  periode: string = periodeKuotaSekarang(),
  client: KlienKuota = prisma
): Promise<UserQuota> {
  try {
    return await client.userQuota.upsert({
      where: { userId_periode: { userId, periode } },
      update: {},
      create: {
        userId,
        periode,
        sesiHarianMaks: SESI_HARIAN_MAKS,
        sesiHarianPakai: 0,
        kuotaFeedbackDasar: KUOTA_FEEDBACK_DASAR,
        kuotaFeedbackPakai: 0,
      },
    });
  } catch (error) {
    // Dua permintaan bersamaan dapat sama-sama mencoba membuat baris yang
    // sama; yang kalah akan gagal unik. Ambil baris yang sudah dibuat.
    const sudahAda = await client.userQuota.findUnique({
      where: { userId_periode: { userId, periode } },
    });
    if (sudahAda) return sudahAda;
    throw error;
  }
}
