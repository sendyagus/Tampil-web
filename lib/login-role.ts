/**
 * Deteksi role untuk login satu pintu.
 *
 * Role ditentukan murni dari kredensial yang cocok:
 * - admin aktif yang kata sandinya cocok -> "admin"
 * - student aktif yang kata sandinya cocok -> "student"
 * - bila email ada di kedua tabel dan kata sandi cocok untuk keduanya,
 *   admin didahulukan
 * - selain itu null (login ditolak dengan pesan generik)
 */

export type LoginRole = "admin" | "student";

export interface LoginCandidates {
  /** Akun admin ditemukan, berstatus active, dan kata sandi cocok. */
  adminMatches: boolean;
  /** Akun student ditemukan, tidak terhapus, dan kata sandi cocok. */
  studentMatches: boolean;
}

export function decideLoginRole(candidates: LoginCandidates): LoginRole | null {
  if (candidates.adminMatches) {
    return "admin";
  }
  if (candidates.studentMatches) {
    return "student";
  }
  return null;
}

export function loginRedirectForRole(role: LoginRole): string {
  return role === "admin" ? "/admin" : "/dashboard";
}
