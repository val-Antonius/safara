Panduan Testing Safara
Step 1 — Isi .env.local dengan Key Supabase
Buka Supabase Dashboard → Settings → API dan copy:

Variabel	Lokasi di Dashboard
NEXT_PUBLIC_SUPABASE_ANON_KEY	Project API Keys → anon/public
SUPABASE_SERVICE_ROLE_KEY	Project API Keys → service_role ⚠️ Jangan share!
Edit file 

.env.local
dan ganti kedua placeholder tersebut.
Step 2 — Jalankan Migration Database
Buka Supabase SQL Editor dan jalankan kedua file SQL secara berurutan:

Copy-paste isi 

001_initial_schema.sql
 → Run
Copy-paste isi 

002_seed_data.sql
 → Run
Step 3 — Setup Supabase Storage Bucket
Di Supabase Dashboard → Storage:

Buat bucket baru bernama documents
Set ke Private (bukan public)
Step 4 — Restart Dev Server & Test
bash
# Di terminal d:\toni\safara, hentikan server lama lalu:
npm run dev
Step 5 — Alur Test Manual
Buka http://localhost:3000 dan ikuti urutan ini:

🔵 Test sebagai Jemaah:

1. Landing Page → klik "Lihat Paket" → pilih paket → klik "Booking Sekarang"
2. Redirect ke /login (booking intent tersimpan di localStorage)
3. Signup akun baru → otomatis login → redirect ke /dashboard
4. Dashboard menampilkan CountdownCard (3×24 jam batas DP)
5. Klik "Konfirmasi Pembayaran via WhatsApp" → buka WA
6. Klik "Download Invoice PDF" → buka halaman invoice
🔴 Test sebagai Admin:

1. Buat user admin via Supabase SQL Editor:
   UPDATE users SET role = 'admin' WHERE email = 'email-kamu@xxx.com';
2. Login → otomatis redirect ke /admin (bukan /dashboard)
3. Admin Dashboard → lihat KPI cards + tabel booking terbaru
4. Kelola Booking → filter by status → klik "Detail"
5. Di detail → ubah status (misal: "Verifikasi DP")
   → otomatis log masuk ke jamaah_status_log
   → notifikasi terkirim ke jemaah
6. Verifikasi Pembayaran → klik "Verifikasi" → modal muncul
🟡 Test Realtime:

1. Buka 2 browser tab: satu sebagai jemaah, satu admin
2. Admin ubah status booking → jemaah refresh otomatis (realtime)
3. Notifikasi muncul di halaman /dashboard/notifikasi jemaah
⚠️ Yang Perlu Diperhatikan
Issue	Solusi
"relation does not exist"	Jalankan migration SQL dulu di Step 2
API /api/booking error 500	Pastikan SUPABASE_SERVICE_ROLE_KEY sudah diisi di .env.local
Upload dokumen gagal	Buat Storage bucket documents di Step 3
Admin redirect ke /dashboard	Update role user di Supabase: UPDATE users SET role='admin'...
Font tidak muncul	Butuh internet — Google Fonts diload dari CDN