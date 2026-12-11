/**
 * Login admin kini satu pintu di /api/auth/login (role terdeteksi
 * otomatis). Endpoint lama ini diteruskan ke handler yang sama agar
 * tautan/klien lama tetap berfungsi.
 */
export { POST } from "@/app/api/auth/login/route";
