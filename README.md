# SB ID — Satria Business ID

Layanan login & akses produk untuk SB Business Hub. Termasuk **tab Admin** untuk
mengaktifkan / mencabut akses akun.

## Struktur
- `src/` — frontend React (Vite)
- `server/app.ts` — API Express (`/api/health`, `/api/admin/...`)
- `server/vercel-entry.ts` — entry untuk Vercel
- `api/index.js` — **hasil build** dari `server/vercel-entry.ts` (di-commit, dipakai Vercel)
- `server.ts` — server lokal / self-hosted (`npm run dev`)
- `vercel.json` — konfigurasi Vercel

## Deploy ke Vercel
1. Upload isi folder ini ke repo GitHub baru (mis. `sb-id`).
2. Di Vercel: **Add New → Project** → pilih repo itu. Preset akan terdeteksi **Vite**.
3. Sebelum klik Deploy, isi Environment Variables (lihat `.env.example`).
4. Deploy. Lalu buka `https://<domain-kamu>/api/health` — semua nilai harus `true`:
   `supabaseAdminConfigured`, `supabaseConnected`, `authAdminOk`, `productAccessTableOk`,
   `adminSecretConfigured`, `adminEmailsConfigured`.
5. Di Supabase → Authentication → URL Configuration: tambahkan domain Vercel
   ke **Site URL / Redirect URLs**.
6. Login di SB ID memakai email yang ada di `SB_ADMIN_EMAILS` → tab **Admin** muncul.

## Penting: jika mengubah kode server
Vercel memakai `api/index.js` yang sudah jadi. Setelah mengubah `server/` atau
`src/lib/supabaseAdmin.ts` / `src/middleware/adminAuth.ts`, jalankan:

    npm install
    npm run build:api

lalu commit `api/index.js` yang baru.

## Jalan lokal
    npm install
    cp .env.example .env.local   # isi nilainya
    npm run dev
