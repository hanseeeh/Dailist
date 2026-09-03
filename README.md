# TE To-Do List

Aplikasi to-do list multi-user: setiap akun punya daftar to-do sendiri. Dibangun sebagai satu aplikasi full-stack Next.js (frontend + backend jadi satu).

## Stack

- **Next.js 16 (App Router)** + **TypeScript**
- **Tailwind CSS** untuk styling
- **PostgreSQL** (via Docker) sebagai database
- **Prisma** sebagai ORM
- **Auth.js (NextAuth v5)** untuk autentikasi (email + password, Credentials provider)
- **Zod** untuk validasi input
- **bcryptjs** untuk hashing password

## Prasyarat

- Node.js 20+
- Docker Desktop (untuk menjalankan PostgreSQL lokal)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Salin `.env.example` ke `.env` dan sesuaikan bila perlu (nilai default sudah cocok dengan `docker-compose.yml`):

   ```bash
   cp .env.example .env
   ```

   Generate `AUTH_SECRET` yang baru untuk production:

   ```bash
   openssl rand -base64 32
   ```

3. Jalankan database PostgreSQL via Docker:

   ```bash
   docker compose up -d
   ```

4. Jalankan migrasi Prisma (membuat tabel `User` dan `Todo`):

   ```bash
   npx prisma migrate dev
   ```

5. Jalankan development server:

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000).

## Struktur Proyek

```
prisma/schema.prisma        Skema database (User, Todo)
src/lib/auth.ts              Konfigurasi Auth.js lengkap (Credentials provider + Prisma)
src/lib/auth.config.ts       Konfigurasi Auth.js edge-safe (dipakai oleh proxy/middleware)
src/lib/prisma.ts            Prisma client singleton
src/app/login                Halaman login
src/app/register             Halaman registrasi
src/app/dashboard            Halaman to-do list (butuh login)
src/app/api/register         Endpoint registrasi akun baru
src/app/api/auth/[...nextauth]  Endpoint Auth.js (login/logout/session)
src/app/api/todos            Endpoint CRUD to-do (scoped per user)
src/proxy.ts                 Proteksi route /dashboard agar hanya bisa diakses saat login
```

## Perintah Berguna

```bash
npx prisma studio        # buka GUI untuk melihat isi database
npx prisma migrate dev   # buat & jalankan migrasi baru setelah mengubah schema.prisma
npm run build            # build production
npm run lint             # jalankan ESLint
```
