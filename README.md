# TAMPIL Web

TAMPIL Web adalah versi web dari aplikasi **TAMPIL — AI Communication Coach**:
platform latihan komunikasi berbahasa Indonesia untuk mahasiswa, fresh
graduate, dan pekerja muda. Pengguna berlatih berbicara lewat studi kasus,
merekam suara langsung dari browser, lalu menerima skor Communication Index
(CI) beserta feedback AI. Materi pembelajaran tersusun dalam unit dan lesson
(video, artikel, kuis) dengan sistem XP, level, dan streak untuk menjaga
motivasi belajar.

## Fitur

- **Akun & sesi login** — satu halaman login untuk semua: role terdeteksi
  otomatis dari akun, student diarahkan ke dashboard dan admin ke panel
  pengelola konten. Persetujuan (consent) terpisah untuk syarat layanan,
  perekaman suara, dan pemrosesan AI pihak ketiga.
- **Dashboard siswa** — ringkasan XP, level (Pemula < 200 XP, Menengah
  200–799 XP, Profesional ≥ 800 XP), streak, sisa kuota harian, dan progres
  belajar.
- **Materi (roadmap)** — unit Daily Communication, Peer Communication, dan
  Public Speaking; setiap lesson berisi video, artikel, dan kuis. Menandai
  lesson selesai memberikan XP satu kali per lesson (tidak bisa di-farming
  dengan menekan tombol berulang kali).
- **Latihan / Communication Test** — pilih studi kasus, rekam suara dengan
  mikrofon browser (MediaRecorder), transkripsi otomatis memakai Groq
  Whisper, lalu skor CI dihitung dari lima aspek: kelancaran jeda, kebersihan
  ucapan (filler words), tempo (WPM), cakupan isi, dan struktur. Feedback AI
  diberikan oleh model bahasa Groq.
- **Riwayat** — daftar sesi latihan sebelumnya beserta skor dan feedback-nya.
- **Profil** — edit nama, status pengguna, tujuan utama belajar (maksimal 2),
  dan tahun lahir (minimisasi data: hanya tahun lahir, pengguna harus berusia
  minimal 18 tahun), serta pengelolaan consent.
- **Admin** — pengelolaan unit, lesson, materi, dan studi kasus, serta
  pemantauan pengguna dan sesi latihan.

### Kuota harian

Setiap pengguna mendapat kuota **5 sesi latihan per hari** dan **3 feedback
AI per hari**. Kuota **direset setiap pukul 01.00 WIB**.

### Catatan tentang AI

Transkripsi suara dan feedback AI memakai API Groq. **Tanpa `GROQ_API_KEY`
yang valid, penilaian AI akan menjawab error secara jujur** — aplikasi tidak
mengarang skor atau feedback palsu. Fitur lain (materi, profil, progres, XP)
tetap berjalan tanpa kunci Groq.

## Stack Teknologi

- [Next.js 16](https://nextjs.org) (App Router) + React 19 + TypeScript
- [Tailwind CSS 4](https://tailwindcss.com) untuk styling
- [Prisma 6](https://www.prisma.io) + PostgreSQL untuk database
- [Groq API](https://console.groq.com) — Whisper (`whisper-large-v3`) untuk
  speech-to-text dan `gpt-oss-20b` untuk feedback AI
- lucide-react untuk ikon

## Cara Menjalankan di Windows (Tanpa Docker)

Panduan ini memakai PostgreSQL lokal yang terpasang langsung di Windows,
tanpa Docker.

### 1. Prasyarat

- [Node.js](https://nodejs.org) versi LTS (disarankan 20 atau lebih baru)
  beserta npm.
- [PostgreSQL](https://www.postgresql.org/download/windows/) versi 16 atau
  lebih baru. Saat instalasi, catat **password pengguna `postgres`** yang Anda
  buat, dan pastikan komponen **pgAdmin** ikut terpasang.

### 2. Buat database `tampil_web`

Pilih salah satu cara:

- **Lewat pgAdmin:** buka pgAdmin, hubungkan ke server PostgreSQL lokal,
  klik kanan **Databases → Create → Database…**, isi nama `tampil_web`, lalu
  klik **Save**.
- **Lewat psql:** buka terminal (PowerShell/CMD) lalu jalankan:

  ```powershell
  psql -U postgres -c "CREATE DATABASE tampil_web;"
  ```

  Masukkan password `postgres` bila diminta.

### 3. Siapkan file `.env`

Di folder proyek, salin `.env.example` menjadi `.env`:

```powershell
Copy-Item .env.example .env
```

Lalu buka `.env` dan isi:

- `DATABASE_URL` — sesuaikan password-nya dengan password `postgres` Anda,
  contoh:
  `postgresql://postgres:password@localhost:5432/tampil_web?schema=public`
- `SESSION_SECRET` — string acak yang panjang untuk menandatangani sesi
  login. Buat misalnya dengan perintah PowerShell berikut, lalu tempel
  hasilnya:

  ```powershell
  [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
  ```

  atau dengan Node.js:

  ```powershell
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

- `GROQ_API_KEY` — API key dari [console.groq.com](https://console.groq.com)
  untuk transkripsi dan feedback AI. Boleh dikosongkan bila hanya ingin
  mencoba fitur non-AI (penilaian AI akan menjawab error).
- `GROQ_STT_MODEL` dan `GROQ_LLM_MODEL` — biarkan nilai bawaannya
  (`whisper-large-v3` dan `gpt-oss-20b`) kecuali Anda tahu model penggantinya.

Jangan pernah commit file `.env` ke Git.

### 4. Install dependensi

```powershell
npm install
```

### 5. Buat tabel database (migrasi)

```powershell
npx prisma migrate dev
```

Perintah ini menerapkan migrasi di `prisma/migrations/` ke database
`tampil_web` dan men-generate Prisma Client.

### 6. Isi data awal (seed)

```powershell
npx prisma db seed
```

> **PERINGATAN:** seed **menghapus semua data lama** di database (pengguna,
> materi, sesi latihan, dan sebagainya) lalu mengisinya dengan data contoh
> dari awal. Jangan jalankan seed pada database yang berisi data penting.

### 7. Jalankan server pengembangan

```powershell
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser. Untuk memakai
fitur rekaman suara, izinkan akses mikrofon saat browser memintanya.

## Akun Demo

Setelah seed dijalankan, akun berikut tersedia:

| Peran | Email | Password |
| --- | --- | --- |
| Siswa demo | `putri@mahasiswa.ac.id` | `tampil12345` |
| Admin | `admin@tampil.id` | `admin12345` |

Akun ini hanya untuk pengembangan/demo lokal. Ganti atau hapus sebelum
aplikasi dipakai sungguhan.

## Perintah yang Tersedia

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan di `localhost:3000` |
| `npm run build` | Membuat build produksi |
| `npm run start` | Menjalankan build produksi |
| `npm run lint` | Memeriksa kode dengan ESLint |
| `npx prisma migrate dev` | Menerapkan migrasi database |
| `npx prisma db seed` | Mengisi data awal (**menghapus data lama**) |
| `npx prisma studio` | Membuka antarmuka visual untuk melihat isi database |

## Struktur Proyek

```
app/            Halaman (App Router) dan route API (app/api/...)
components/     Komponen UI: siswa, latihan, admin, layout, provider
lib/            Helper bersama: Prisma client, autentikasi, normalisasi data
prisma/         schema.prisma, migrasi, dan seed.ts
types/          Definisi tipe TypeScript bersama
```

## Pemecahan Masalah

- **`Can't reach database server` / error koneksi Prisma** — pastikan layanan
  PostgreSQL berjalan (cek di `services.msc`, layanan
  `postgresql-x64-…`), database `tampil_web` sudah dibuat, dan password di
  `DATABASE_URL` benar.
- **Penilaian AI menjawab error** — periksa `GROQ_API_KEY` di `.env`; tanpa
  kunci yang valid fitur AI memang tidak berjalan.
- **Mikrofon tidak terdeteksi** — izinkan akses mikrofon untuk
  `localhost:3000` di pengaturan browser, dan pastikan tidak ada aplikasi
  lain yang sedang memakai mikrofon.
- **Data terlihat kosong setelah update kode** — jalankan
  `npx prisma migrate dev` untuk menerapkan migrasi terbaru. Seed hanya bila
  Anda memang ingin mengulang data contoh dari nol (data lama akan hilang).
