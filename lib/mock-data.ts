import type {
  AdminStats,
  CaseStudy,
  Lesson,
  Unit,
  UserProfileState,
} from "@/types";

export const INITIAL_USER_PROFILE: UserProfileState = {
  nama: "Putri Rahmawati",
  status: "Mahasiswa",
  goals: ["Presentasi di Kelas & Diskusi"],
  birthYear: 2006,
  isAdult: true,
  xp: 245,
  streak: 5,
  confidenceInitial: 2,
  confidenceCurrent: 4,
  sessionsLeft: 3,
  sessionsMax: 5,
  aiLeft: 2,
  aiMax: 3,
  consents: {
    terms: true,
    voice: true,
    ai: true,
  },
};

export const INITIAL_UNITS: Unit[] = [
  {
    id: "u1",
    urutan: 1,
    nama: "Unit 1: Daily Communication",
    konteks: "Daily Communication",
    deskripsi:
      "Komunikasi santai sehari-hari, menolak ajakan dengan sopan, dan menyampaikan pendapat pribadi.",
  },
  {
    id: "u2",
    urutan: 2,
    nama: "Unit 2: Peer Communication",
    konteks: "Peer Communication",
    deskripsi:
      "Diskusi kelompok kuliah, kerja tim kepanitiaan, dan menyampaikan ketidaksetujuan secara konstruktif.",
  },
  {
    id: "u3",
    urutan: 3,
    nama: "Unit 3: Public Speaking",
    konteks: "Public Speaking",
    deskripsi:
      "Presentasi tugas akhir/kelas, memimpin rapat organisasi, dan berbicara runtut di depan audiens.",
  },
];

export const INITIAL_LESSONS: Lesson[] = [
  // Unit 1
  {
    id: "u1-l1",
    unitId: "u1",
    urutan: 1,
    judul: "Mengatur Jeda Napas Saat Bicara Santai",
    targetAspek: "Kelancaran jeda",
    completed: true,
    videoWatched: true,
    articleRead: true,
    quizScore: 100,
    artikel:
      "Jeda 0,3 hingga 1 detik adalah jeda alami yang membantu pendengar mencerna kalimatmu. Hindari terburu-buru menyambung kalimat tanpa bernapas.",
  },
  {
    id: "u1-l2",
    unitId: "u1",
    urutan: 2,
    judul: "Mengurangi Filler Words (Eee, Anu, Hmm)",
    targetAspek: "Kebersihan ucapan",
    completed: true,
    videoWatched: true,
    articleRead: false,
    quizScore: 67,
    artikel:
      "Filler words seperti 'eee', 'anu', atau 'apa ya' muncul ketika mulut berbicara lebih cepat daripada pikiran. Ganti kebiasaan mengucapkan 'eee' dengan diam sejenak 0,5 detik.",
  },
  {
    id: "u1-l3",
    unitId: "u1",
    urutan: 3,
    judul: "Menjaga Tempo Bicara 120–160 WPM",
    targetAspek: "Tempo",
    completed: false,
    videoWatched: false,
    articleRead: false,
    quizScore: null,
    artikel:
      "Tempo ideal Bahasa Indonesia berada di kisaran 120 hingga 160 kata per menit (WPM). Terlalu cepat (>180 WPM) membuat artikulasi kabur.",
  },
  {
    id: "u1-l4",
    unitId: "u1",
    urutan: 4,
    judul: "Menyampaikan Poin Inti Penolakan Sopan",
    targetAspek: "Cakupan isi",
    completed: false,
    videoWatched: false,
    articleRead: false,
    quizScore: null,
    artikel:
      "Saat menolak ajakan teman, pastikan 4 poin kunci terpenuhi: apresiasi ajakan, alasan jelas, kalimat penolakan tegas namun sopan, dan tawaran waktu alternatif.",
  },
  {
    id: "u1-l5",
    unitId: "u1",
    urutan: 5,
    judul: "Struktur Pembuka & Penutup Percakapan",
    targetAspek: "Struktur",
    completed: false,
    videoWatched: false,
    articleRead: false,
    quizScore: null,
    artikel:
      "Gunakan kata pembuka seperti 'Menurut saya' atau 'Jadi begini', kata penghubung 'karena/selanjutnya', serta penutup 'Intinya/Terima kasih'.",
  },
  // Unit 2
  {
    id: "u2-l1",
    unitId: "u2",
    urutan: 1,
    judul: "Jeda Strategis dalam Diskusi Kelompok",
    targetAspek: "Kelancaran jeda",
    completed: true,
    videoWatched: true,
    articleRead: true,
    quizScore: 100,
    artikel:
      "Dalam diskusi kelompok, jeda sejenak sebelum menanggapi teman menunjukkan bahwa kamu mendengarkan dengan saksama dan mempertimbangkan masukannya.",
  },
  {
    id: "u2-l2",
    unitId: "u2",
    urutan: 2,
    judul: "Menyampaikan Ketidaksetujuan Tanpa Konflik",
    targetAspek: "Cakupan isi",
    completed: false,
    videoWatched: false,
    articleRead: false,
    quizScore: null,
    artikel:
      "Gunakan teknik Sandwich: (1) Validasi niat baik rekan, (2) Kemukakan kendala data/anggaran/waktu secara objektif, (3) Berikan opsi solusi alternatif.",
  },
  {
    id: "u2-l3",
    unitId: "u2",
    urutan: 3,
    judul: "Artikulasi Bersih Tanpa Gumaman di Rapat",
    targetAspek: "Kebersihan ucapan",
    completed: false,
    videoWatched: false,
    articleRead: false,
    quizScore: null,
    artikel:
      "Saat gugup di rapat organisasi, catat 3 kata kunci di kertas kecil agar tidak kehilangan alur dan menggumam.",
  },
  {
    id: "u2-l4",
    unitId: "u2",
    urutan: 4,
    judul: "Mengatur Ritme Saat Menjelaskan Data",
    targetAspek: "Tempo",
    completed: false,
    videoWatched: false,
    articleRead: false,
    quizScore: null,
    artikel:
      "Perlambat tempo bicaramu saat menyebutkan angka penting, persentase, atau kesimpulan utama dalam rapat tim.",
  },
  {
    id: "u2-l5",
    unitId: "u2",
    urutan: 5,
    judul: "Merangkai Argumen Sebab-Akibat yang Runtut",
    targetAspek: "Struktur",
    completed: false,
    videoWatched: false,
    articleRead: false,
    quizScore: null,
    artikel:
      "Gunakan kerangka PREP: Point (Poin utama), Reason (Alasan), Example (Contoh/Bukti), Point (Penegasan ulang).",
  },
  // Unit 3
  {
    id: "u3-l1",
    unitId: "u3",
    urutan: 1,
    judul: "Mengatasi Blank & Jeda Panjang Saat Presentasi",
    targetAspek: "Kelancaran jeda",
    completed: false,
    videoWatched: false,
    articleRead: false,
    quizScore: null,
    artikel:
      "Jika tiba-tiba lupa materi saat presentasi kelas, ulangi poin terakhir secara singkat sambil melihat transisi slide untuk me-reset fokus.",
  },
  {
    id: "u3-l2",
    unitId: "u3",
    urutan: 2,
    judul: "Eliminasi Filler Saat Menjawab Dosen Penguji",
    targetAspek: "Kebersihan ucapan",
    completed: false,
    videoWatched: false,
    articleRead: false,
    quizScore: null,
    artikel:
      "Ucapkan 'Terima kasih atas pertanyaannya' untuk memberi waktu 2 detik bagi otak menyusun struktur jawaban.",
  },
  {
    id: "u3-l3",
    unitId: "u3",
    urutan: 3,
    judul: "Kontrol Tempo Public Speaking di Ruang Kelas",
    targetAspek: "Tempo",
    completed: false,
    videoWatched: false,
    articleRead: false,
    quizScore: null,
    artikel:
      "Adrenalin membuat kita bicara 30% lebih cepat saat di depan kelas. Sadari napas dan jaga di 130–150 WPM.",
  },
  {
    id: "u3-l4",
    unitId: "u3",
    urutan: 4,
    judul: "Menjawab Seluruh Poin Pertanyaan Audiens",
    targetAspek: "Cakupan isi",
    completed: false,
    videoWatched: false,
    articleRead: false,
    quizScore: null,
    artikel:
      "Pastikan setiap elemen pertanyaan audiens terjawab dengan memecahnya menjadi poin terpisah.",
  },
  {
    id: "u3-l5",
    unitId: "u3",
    urutan: 5,
    judul: "Opening Hook & Call-to-Action Penutup",
    targetAspek: "Struktur",
    completed: false,
    videoWatched: false,
    articleRead: false,
    quizScore: null,
    artikel:
      "Buka presentasi dengan fakta mengejutkan atau cerita relevan (Hook), dan tutup dengan kesimpulan serta ajakan bertindak.",
  },
];

export const INITIAL_CASES: CaseStudy[] = [
  {
    id: "case-1",
    judul: "Menolak Ajakan Teman karena Bentrok Jadwal Kuliah",
    konteks: "Daily Communication",
    kategori: "Percakapan Teman",
    difficulty: "Mudah",
    durasiMaks: 90,
    promptBrief:
      "Teman dekatmu mengajak ikut kegiatan kepanitiaan luar kampus sore ini, tetapi jadwalnya bentrok dengan kelas pengganti kuliahmu. Bagaimana kamu menolak dengan sopan tanpa merusak hubungan pertemanan?",
    keyPoints: [
      {
        label: "Menghargai ajakan teman",
        triggers: ["terima kasih", "makasih", "senang diajak", "sayang banget", "apresiasi"],
      },
      {
        label: "Menyebut alasan bentrok jadwal",
        triggers: ["jadwal", "ada kuliah", "ada kelas", "bentrok", "kebetulan ada"],
      },
      {
        label: "Menolak dengan jelas dan sopan",
        triggers: [
          "tidak bisa ikut",
          "nggak bisa ikut",
          "belum bisa",
          "maaf aku tidak bisa",
          "maaf belum bisa",
        ],
      },
      {
        label: "Menawarkan alternatif waktu lain",
        triggers: ["lain kali", "next time", "minggu depan", "kapan-kapan", "kabari lagi"],
      },
    ],
  },
  {
    id: "case-2",
    judul: "Meminta Maaf Terlambat Hadir Kerja Kelompok",
    konteks: "Daily Communication",
    kategori: "Percakapan Teman",
    difficulty: "Mudah",
    durasiMaks: 90,
    promptBrief:
      "Kamu terlambat 20 menit datang ke pertemuan kerja kelompok karena kendala transportasi. Sampaikan permintaan maaf yang tulus, jelaskan alasan singkat tanpa mencari alasan berlebihan, dan tawarkan kontribusi pengganti.",
    keyPoints: [
      {
        label: "Meminta maaf secara langsung",
        triggers: ["maaf", "minta maaf", "mohon maaf", "sorry"],
      },
      {
        label: "Menjelaskan kendala secara singkat",
        triggers: ["terlambat", "macet", "kendala", "ban bocor", "hujan", "transportasi"],
      },
      {
        label: "Menghargai waktu teman yang menunggu",
        triggers: ["terima kasih sudah menunggu", "makasih udah nunggu", "menghargai waktu"],
      },
      {
        label: "Menawarkan kontribusi/solusi tugas",
        triggers: ["bagianku", "aku kerjakan", "bantu rangkum", "lanjutkan", "siap kerjakan"],
      },
    ],
  },
  {
    id: "case-3",
    judul: "Menyampaikan Pendapat Berbeda saat Rapat Organisasi",
    konteks: "Peer Communication",
    kategori: "Rapat Organisasi",
    difficulty: "Sedang",
    durasiMaks: 120,
    promptBrief:
      "Dalam rapat kepanitiaan kampus, ketua divisi mengusulkan konsep acara outdoor yang berisiko terkendala cuaca hujan dan melebihi anggaran. Sampaikan pendapatmu secara objektif dan tawarkan opsi cadangan.",
    keyPoints: [
      {
        label: "Mengapresiasi ide awal rekan",
        triggers: ["ide bagus", "menarik", "apresiasi", "setuju konsepnya"],
      },
      {
        label: "Menyebutkan risiko anggaran atau cuaca",
        triggers: ["anggaran", "budget", "cuaca", "hujan", "risiko"],
      },
      {
        label: "Mengusulkan alternatif tempat/solusi",
        triggers: ["alternatif", "semi indoor", "aula", "opsi cadangan", "plan b"],
      },
    ],
  },
  {
    id: "case-4",
    judul: "Presentasi Singkat Usulan Topik Tugas Akhir di Kelas",
    konteks: "Public Speaking",
    kategori: "Presentasi Kelas",
    difficulty: "Sulit",
    durasiMaks: 120,
    promptBrief:
      "Presentasikan usulan topik penelitian atau proyek kelompokmu di depan dosen dan teman sekelas dalam waktu 60–90 detik. Jelaskan latar belakang masalah, solusi yang ditawarkan, dan manfaat utamanya.",
    keyPoints: [
      {
        label: "Membuka presentasi & menyebut topik",
        triggers: ["selamat pagi", "perkenalkan", "topik", "proyek kami"],
      },
      {
        label: "Menjelaskan latar belakang masalah",
        triggers: ["masalah", "latar belakang", "kendala", "fenomena"],
      },
      {
        label: "Menjelaskan solusi atau metode",
        triggers: ["solusi", "metode", "aplikasi", "pendekatan"],
      },
      {
        label: "Menutup dengan manfaat & kesimpulan",
        triggers: ["manfaat", "kesimpulannya", "intinya", "terima kasih"],
      },
    ],
  },
];

export const INITIAL_ADMIN_STATS: AdminStats = {
  totalUsers: 148,
  totalSessions: 512,
  totalUnits: 3,
  totalLessons: 15,
  totalCases: 4,
};

export interface AdminCurriculumRow {
  id: string;
  judul: string;
  targetAspek: string;
  komponen: string;
  status: string;
}

export const INITIAL_ADMIN_CURRICULUM_ROWS: AdminCurriculumRow[] = [
  {
    id: "u1-l1",
    judul: "Mengatur Jeda Napas Saat Bicara Santai",
    targetAspek: "Kelancaran jeda",
    komponen: "Video + Artikel + Kuis",
    status: "Published",
  },
  {
    id: "u2-l2",
    judul: "Menyampaikan Ketidaksetujuan Tanpa Konflik",
    targetAspek: "Cakupan isi",
    komponen: "Video + Kuis",
    status: "Published",
  },
  {
    id: "u3-l3",
    judul: "Kontrol Tempo Public Speaking di Ruang Kelas",
    targetAspek: "Tempo",
    komponen: "Video + Artikel + Kuis",
    status: "Published",
  },
];
