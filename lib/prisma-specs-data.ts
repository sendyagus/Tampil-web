export const PRISMA_SCHEMA_FULL_TEXT = `// ============================================================================
// TAMPIL v1.4 — Prisma Schema for PostgreSQL (Next.js App Router)
// ============================================================================

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum AuthProvider {
  CREDENTIALS
  GOOGLE
}

enum ConsentType {
  TERMS_PRIVACY
  VOICE_RECORDING
  THIRD_PARTY_AI
}

enum ConsentStatus {
  GRANTED
  REVOKED
}

enum ContentStatus {
  DRAFT
  PUBLISHED
  UNPUBLISHED
}

enum AspectCI {
  KELANCARAN_JEDA
  KEBERSIHAN_UCAPAN
  TEMPO
  CAKUPAN_ISI
  STRUKTUR
}

enum MaterialType {
  VIDEO
  ARTIKEL
  KUIS
}

enum SessionType {
  ASSESSMENT
  TEST
  RETEST
  DAILY
}

enum SessionStatus {
  DRAFT
  PROCESSING
  COMPLETED
  FAILED
}

model User {
  id                  String              @id @default(cuid())
  nama                String
  email               String              @unique
  passwordHash        String?
  authProvider        AuthProvider        @default(CREDENTIALS)
  tahunLahir          Int                 // Minimisasi data
  isAdult             Boolean             @default(true)
  statusPengguna      String?             // Mahasiswa / Fresh Graduate
  tujuanUtama         String[]            // Array max 2 tujuan
  createdAt           DateTime            @default(now())
  deletedAt           DateTime?

  consents            Consent[]
  stats               UserStats?
  quotas              UserQuota[]
  confidenceLogs      SelfConfidenceLog[]
  progress            UserProgress[]
  dailyChallenges     UserDailyChallenge[]
  xpLogs              XPLog[]
  streakLogs          StreakLog[]
  testSessions        TestSession[]
  feedbackAccesses    FeedbackAccess[]
  feedbackRatings     FeedbackRating[]
  subscriptions       Subscription[]
}

model AdminUser {
  id                  String              @id @default(cuid())
  nama                String
  email               String              @unique
  passwordHash        String
  role                String              @default("admin")
  status              String              @default("active")
  createdAt           DateTime            @default(now())
  lastLoginAt         DateTime?

  unitsCreated        Unit[]              @relation("UnitCreatedBy")
  lessonsCreated      Lesson[]            @relation("LessonCreatedBy")
  casesCreated        CaseStudy[]         @relation("CaseCreatedBy")
}

model Consent {
  id                  String              @id @default(cuid())
  userId              String
  consentType         ConsentType
  docVersion          String              @default("v1.4")
  status              ConsentStatus       @default(GRANTED)
  grantedAt           DateTime            @default(now())
  revokedAt           DateTime?

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@index([userId, consentType])
}

model UserStats {
  userId              String              @id
  totalXp             Int                 @default(0)
  level               String              @default("Pemula")
  currentStreak       Int                 @default(0)
  longestStreak       Int                 @default(0)
  lastActivityDate    String?
  fokusAspek          AspectCI?

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model UserQuota {
  id                  String              @id @default(cuid())
  userId              String
  periode             String              // YYYY-MM-DD
  kuotaFeedbackDasar  Int                 @default(3)
  kuotaFeedbackPakai  Int                 @default(0)
  sesiHarianMaks      Int                 @default(5)
  sesiHarianPakai     Int                 @default(0)

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@unique([userId, periode])
}

model SelfConfidenceLog {
  id                  String              @id @default(cuid())
  userId              String
  nilai               Int
  konteks             String
  tanggal             DateTime            @default(now())

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Unit {
  id                  String              @id @default(cuid())
  nama                String
  konteks             String
  urutan              Int                 @unique
  status              ContentStatus       @default(DRAFT)
  createdById         String?
  createdAt           DateTime            @default(now())
  updatedAt           DateTime            @updatedAt

  createdBy           AdminUser?          @relation("UnitCreatedBy", fields: [createdById], references: [id])
  lessons             Lesson[]
}

model Lesson {
  id                  String              @id @default(cuid())
  unitId              String
  judul               String
  urutan              Int
  targetAspek         AspectCI
  status              ContentStatus       @default(DRAFT)
  createdById         String?
  createdAt           DateTime            @default(now())
  updatedAt           DateTime            @updatedAt

  unit                Unit                @relation(fields: [unitId], references: [id])
  createdBy           AdminUser?          @relation("LessonCreatedBy", fields: [createdById], references: [id])
  materials           LearningMaterial[]
  userProgress        UserProgress[]
  @@unique([unitId, urutan])
}

model LearningMaterial {
  id                  String              @id @default(cuid())
  lessonId            String
  judul               String
  deskripsi           String?
  tipe                MaterialType
  isRequired          Boolean             @default(true)
  xpReward            Int                 @default(5)
  contentUrl          String?
  isiArtikel          String?             @db.Text
  status              ContentStatus       @default(DRAFT)
  createdAt           DateTime            @default(now())
  updatedAt           DateTime            @updatedAt

  lesson              Lesson              @relation(fields: [lessonId], references: [id])
  quizQuestions       QuizQuestion[]
}

model QuizQuestion {
  id                  String              @id @default(cuid())
  materialId          String
  pertanyaan          String
  opsi                Json
  jawabanBenar        Int
  penjelasan          String?
  status              ContentStatus       @default(PUBLISHED)

  material            LearningMaterial    @relation(fields: [materialId], references: [id], onDelete: Cascade)
}

model CaseStudy {
  id                  String              @id @default(cuid())
  judul               String
  konteks             String
  kategori            String
  difficulty          String
  durasiMaks          Int                 @default(120)
  promptBrief         String              @db.Text
  keyPoints           Json
  status              ContentStatus       @default(DRAFT)
  createdById         String?
  createdAt           DateTime            @default(now())
  updatedAt           DateTime            @updatedAt

  createdBy           AdminUser?          @relation("CaseCreatedBy", fields: [createdById], references: [id])
  testSessions        TestSession[]
}

model TestSession {
  id                  String              @id @default(cuid())
  userId              String
  caseId              String?
  tipe                SessionType         @default(TEST)
  parentSessionId     String?
  lessonId            String?
  entryPoint          String              @default("tab_test")
  attemptNo           Int                 @default(1)
  audioPath           String?
  audioDuration       Float
  audioExpiresAt      DateTime
  transcript          String              @db.Text
  isPartial           Boolean             @default(false)
  status              SessionStatus       @default(COMPLETED)
  createdAt           DateTime            @default(now())

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  caseStudy           CaseStudy?          @relation(fields: [caseId], references: [id])
  parentSession       TestSession?        @relation("RetestRelation", fields: [parentSessionId], references: [id])
  retests             TestSession[]       @relation("RetestRelation")
  metrics             SpeechMetrics?
  result              AnalysisResult?
}

model SpeechMetrics {
  id                  String              @id @default(cuid())
  sessionId           String              @unique
  durasiBicara        Float
  jumlahKata          Int
  wpm                 Float
  jumlahFiller        Int
  fillerPerMenit      Float
  jumlahJedaPanjang   Int
  totalDurasiJeda     Float
  rasioJeda           Float
  pauseThresholdUsed  Float               @default(1.5)
  cakupanKeyPoints    Json
  skorStruktur        Float

  session             TestSession         @relation(fields: [sessionId], references: [id], onDelete: Cascade)
}

model AnalysisResult {
  id                  String              @id @default(cuid())
  sessionId           String              @unique
  skorJeda            Float?
  skorFiller          Float
  skorTempo           Float
  skorCakupan         Float?
  skorStruktur        Float
  communicationIndex  Float
  kategori            String
  formulaVersion      String              @default("v1.4")
  isPartial           Boolean             @default(false)
  aiFeedback          Json?
  aiPromptVersion     String?
  aiModelName         String?
  createdAt           DateTime            @default(now())

  session             TestSession         @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  feedbackAccesses    FeedbackAccess[]
  feedbackRating      FeedbackRating?
}

model FeedbackAccess {
  id                  String              @id @default(cuid())
  userId              String
  resultId            String
  status              String              @default("success")
  quotaCharged        Boolean             @default(true)
  createdAt           DateTime            @default(now())

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  result              AnalysisResult      @relation(fields: [resultId], references: [id], onDelete: Cascade)
  @@unique([userId, resultId])
}

model FeedbackRating {
  id                  String              @id @default(cuid())
  resultId            String              @unique
  userId              String
  rating              Int
  komentar            String?
  createdAt           DateTime            @default(now())

  result              AnalysisResult      @relation(fields: [resultId], references: [id], onDelete: Cascade)
  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model UserProgress {
  id                  String              @id @default(cuid())
  userId              String
  lessonId            String
  status              String              @default("unlocked")
  videoWatched        Boolean             @default(false)
  articleRead         Boolean             @default(false)
  scoreKuis           Int?
  completedAt         DateTime?

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  lesson              Lesson              @relation(fields: [lessonId], references: [id])
  @@unique([userId, lessonId])
}

model UserDailyChallenge {
  id                  String              @id @default(cuid())
  userId              String
  challengeId         String
  status              String              @default("completed")
  xpAwarded           Int                 @default(10)
  completedAt         DateTime            @default(now())

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model XPLog {
  id                  String              @id @default(cuid())
  userId              String
  sumberAktivitas     String
  refId               String?
  jumlahXp            Int
  createdAt           DateTime            @default(now())

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model StreakLog {
  id                  String              @id @default(cuid())
  userId              String
  date                String
  activityType        String

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@unique([userId, date])
}

model Subscription {
  id                  String              @id @default(cuid())
  userId              String
  plan                String
  status              String              @default("inactive")
  dailyQuota          Int                 @default(3)
  startedAt           DateTime?
  expiresAt           DateTime?

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
}`;

export const PRISMA_SCHEMA_PREVIEW_TEXT = `// ============================================================================
// TAMPIL v1.4 — Prisma Schema for PostgreSQL (Next.js App Router)
// ============================================================================

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// 1. PENGGUNA APLIKASI UTAMA (Minimisasi Data)
model User {
  id                  String              @id @default(cuid())
  nama                String
  email               String              @unique
  passwordHash        String?
  authProvider        AuthProvider        @default(CREDENTIALS)
  tahunLahir          Int                 // Minimisasi data (Bagian 6.1 & 19.3)
  isAdult             Boolean             @default(true)
  statusPengguna      String?             // Mahasiswa / Fresh Graduate
  tujuanUtama         String[]            // Array max 2 tujuan
  createdAt           DateTime            @default(now())
  deletedAt           DateTime?

  consents            Consent[]
  stats               UserStats?
  quotas              UserQuota[]
  confidenceLogs      SelfConfidenceLog[]
  progress            UserProgress[]
  dailyChallenges     UserDailyChallenge[]
  xpLogs              XPLog[]
  streakLogs          StreakLog[]
  testSessions        TestSession[]
  feedbackAccesses    FeedbackAccess[]
  feedbackRatings     FeedbackRating[]
  subscriptions       Subscription[]
}

// 2. AKUN ADMIN CMS TERPISAH (Bagian 20 & 25.2 - ADM-1, ADM-10)
model AdminUser {
  id                  String              @id @default(cuid())
  nama                String
  email               String              @unique
  passwordHash        String
  role                String              @default("admin")
  status              String              @default("active")
  createdAt           DateTime            @default(now())
  lastLoginAt         DateTime?

  unitsCreated        Unit[]              @relation("UnitCreatedBy")
  lessonsCreated      Lesson[]            @relation("LessonCreatedBy")
  casesCreated        CaseStudy[]         @relation("CaseCreatedBy")
}

// 3. TIGA CONSENT TERPISAH (Bagian 6.2 - AUTH-3, AUTH-4, AUTH-5)
model Consent {
  id                  String              @id @default(cuid())
  userId              String
  consentType         ConsentType
  docVersion          String              @default("v1.4")
  status              ConsentStatus       @default(GRANTED)
  grantedAt           DateTime            @default(now())
  revokedAt           DateTime?

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@index([userId, consentType])
}

// 4. GAMIFIKASI & KUOTA HARIAN (Reset Pukul 01.00 WIB)
model UserStats {
  userId              String              @id
  totalXp             Int                 @default(0)
  level               String              @default("Pemula")
  currentStreak       Int                 @default(0)
  longestStreak       Int                 @default(0)
  lastActivityDate    String?
  fokusAspek          AspectCI?

  user                User                @relation(fields: [userId], references: [id], onDelete: Cascade)
}

// ... Lihat file prisma/schema.prisma untuk entitas lengkap Unit, Lesson, TestSession, SpeechMetrics, AnalysisResult`;
