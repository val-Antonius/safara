# SystemRules.md
# Safara — Source of Truth Project

> Dokumen ini adalah **referensi mutlak** untuk seluruh keputusan arsitektur, fitur, alur bisnis, dan implementasi teknis. Setiap keputusan development harus konsisten dengan dokumen ini. Jika ada konflik antara instruksi baru dan dokumen ini, **tanyakan dulu sebelum mengubah**.

---

## 1. IDENTITAS PROYEK

| Atribut | Nilai |
|---|---|
| Nama Aplikasi | Safara |
| Jenis Bisnis | Agen Perjalanan Ibadah Umroh & Haji Khusus (PPIU) |
| Target Pengguna | Calon jemaah umroh & haji, admin/staf internal |
| Fase Saat Ini | MVP — untuk presentasi awal ke klien |
| Bahasa Antarmuka | Bahasa Indonesia |
| Zona Waktu Default | Asia/Jakarta (WIB, UTC+7) |

---

## 2. ARSITEKTUR TEKNIS

### 2.1 Tech Stack

| Layer | Teknologi | Catatan |
|---|---|---|
| Framework | Next.js 15 (App Router) | Satu repo untuk landing page + dashboard |
| Language | TypeScript | Wajib di seluruh codebase |
| Styling | Pure CSS Custom (`global.css`) | **Tidak ada Tailwind. Tidak ada CSS framework lain.** Semua token, variabel, dan utilitas ada di `src/styles/global.css` |
| Database | Supabase (PostgreSQL) | Free tier untuk MVP |
| Auth | Supabase Auth | Email+password + Google OAuth |
| File Storage | Supabase Storage | Upload dokumen jemaah |
| PDF Generation | `@react-pdf/renderer` | Generate invoice di server (API Route) |
| Email | Resend | Notifikasi perubahan status, konfirmasi booking |
| Animation | GSAP + ScrollTrigger + Lenis | Khusus landing page |
| Smooth Scroll | Lenis | Hanya di landing page |
| Deployment | Vercel | Free tier, auto-deploy dari GitHub |
| Realtime | Supabase Realtime | Untuk update status jemaah live |

### 2.2 Struktur Direktori

```
safara/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (public)/                 # Route group: halaman publik
│   │   │   ├── page.tsx              # Landing page (/)
│   │   │   ├── paket/
│   │   │   │   └── [slug]/page.tsx   # Detail paket
│   │   │   └── layout.tsx
│   │   ├── (auth)/                   # Route group: auth flow
│   │   │   ├── login/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   └── layout.tsx
│   │   ├── dashboard/                # Dashboard jemaah (protected)
│   │   │   ├── page.tsx              # Overview / status utama
│   │   │   ├── detail/page.tsx       # Detail paket yang dibooking
│   │   │   ├── dokumen/page.tsx      # Upload & status dokumen
│   │   │   ├── pembayaran/page.tsx   # Invoice & riwayat bayar
│   │   │   ├── notifikasi/page.tsx
│   │   │   └── layout.tsx
│   │   ├── admin/                    # Panel admin (protected, role: admin/staff)
│   │   │   ├── page.tsx              # Dashboard overview + KPI
│   │   │   ├── jemaah/
│   │   │   │   ├── page.tsx          # Tabel semua jemaah
│   │   │   │   └── [id]/page.tsx     # Detail satu jemaah
│   │   │   ├── kalendarium/page.tsx  # Kalender interaktif
│   │   │   ├── paket/page.tsx        # CMS paket & vendor
│   │   │   └── layout.tsx
│   │   └── api/                      # API Routes
│   │       ├── invoice/route.ts      # Generate PDF invoice
│   │       ├── booking/route.ts      # Buat booking baru
│   │       └── webhook/route.ts      # Webhook Supabase (opsional)
│   ├── components/
│   │   ├── landing/                  # Komponen khusus landing page
│   │   │   ├── Hero.tsx
│   │   │   ├── PackageGrid.tsx
│   │   │   ├── Ticker.tsx
│   │   │   ├── Testimonial.tsx
│   │   │   └── ...
│   │   ├── dashboard/                # Komponen shared dashboard
│   │   │   ├── Sidebar.tsx
│   │   │   ├── KPICard.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   ├── CalendarWidget.tsx
│   │   │   ├── CountdownCard.tsx
│   │   │   ├── DocumentCard.tsx
│   │   │   └── ...
│   │   └── shared/                   # Komponen yang dipakai keduanya
│   │       ├── Button.tsx
│   │       ├── Modal.tsx
│   │       └── ...
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts             # Supabase browser client
│   │   │   ├── server.ts             # Supabase server client (SSR)
│   │   │   └── middleware.ts         # Auth middleware
│   │   ├── pdf/
│   │   │   └── generateInvoice.ts    # Logic generate PDF invoice
│   │   ├── email/
│   │   │   └── sendNotification.ts   # Kirim email via Resend
│   │   └── utils.ts                  # Helper functions
│   ├── hooks/
│   │   ├── useBookingIntent.ts       # Simpan & restore booking intent
│   │   ├── useRealtimeStatus.ts      # Subscribe Supabase Realtime
│   │   └── useCountdown.ts
│   ├── types/
│   │   └── index.ts                  # Semua TypeScript types & interfaces
│   └── styles/
│       └── global.css                # SATU-SATUNYA file CSS global
│                                     # Semua variables, tokens, utilities ada di sini
├── public/
│   └── assets/                       # Images, icons, font files
│       ├── images/
│       ├── icons/
│       └── fonts/
├── middleware.ts                     # Next.js middleware (auth protection)
└── ...config files
```

### 2.3 Rendering Strategy

| Halaman | Strategy | Alasan |
|---|---|---|
| Landing page (`/`) | SSG / ISR | SEO kritis, konten jarang berubah |
| Detail paket (`/paket/[slug]`) | ISR (revalidate 1 jam) | SEO + konten semi-dinamis |
| Auth pages | Client Component | Interaksi form |
| Dashboard jemaah | Client Component + Server Component hybrid | Data personal, butuh auth |
| Panel admin | Client Component + Server Component hybrid | Data real-time |

---

## 3. DATABASE BLUEPRINT

> Cursor bertugas menerjemahkan deskripsi ini ke SQL / Supabase migrations. Jangan ubah nama tabel dan kolom kunci tanpa memperbarui dokumen ini.

### 3.1 Tabel `users`
Akun semua pengguna sistem. Dikelola oleh Supabase Auth (`auth.users`). Tabel ini adalah **public profile** yang berelasi ke `auth.users`.

**Kolom penting:** `id` (UUID, FK ke auth.users), `email`, `full_name`, `phone`, `role` (enum: `jamaah` | `admin` | `staff`), `avatar_url`, `created_at`.

**Relasi:** Satu user bisa punya satu `jamaah_profiles`, dan banyak `bookings`.

**Catatan:** Trigger otomatis membuat row di tabel ini setiap kali user baru mendaftar via Supabase Auth.

---

### 3.2 Tabel `jamaah_profiles`
Data profil lengkap khusus jemaah. Dipisah dari `users` karena pengisiannya bertahap — tidak wajib diisi saat signup.

**Kolom penting:** `id`, `user_id` (FK ke users, unique), `nik`, `birth_date`, `birth_place`, `gender` (enum: `L` | `P`), `address`, `city`, `province`, `marital_status`, `blood_type`, `emergency_contact_name`, `emergency_contact_phone`, `passport_number`, `passport_expiry`, `updated_at`.

**Relasi:** Belongs to satu `users`.

---

### 3.3 Tabel `packages`
Sumber kebenaran untuk semua paket perjalanan. Dikelola admin via CMS.

**Kolom penting:** `id`, `slug` (unique, untuk URL), `name`, `type` (enum: `umroh` | `haji_khusus`), `category` (enum: `reguler` | `vip` | `furoda`), `price_full` (integer, dalam rupiah), `price_dp` (integer), `dp_percentage`, `duration_days`, `departure_date`, `return_date`, `quota` (total seat), `booked_count` (increment otomatis saat booking confirmed), `hotel_makkah`, `hotel_madinah`, `airline`, `includes_visa` (boolean), `includes_vaccine` (boolean), `description`, `itinerary_json` (JSONB — detail hari per hari), `is_active` (boolean), `is_featured` (boolean), `created_at`, `updated_at`.

**Relasi:** Satu paket punya banyak `bookings`, dan berelasi many-to-many dengan `vendors` via `package_vendors`.

**Business rule:** `booked_count >= quota` → paket tidak bisa dibooking lagi. Sistem harus enforce ini di level API, bukan hanya frontend.

---

### 3.4 Tabel `bookings`
Inti transaksi. Setiap baris adalah satu booking satu jemaah untuk satu paket.

**Kolom penting:** `id`, `booking_code` (generated: format `PMD-[YEAR]-[4-digit-sequence]`, contoh: `PMD-2025-0042`), `user_id` (FK), `package_id` (FK), `payment_type` (enum: `dp` | `full`), `total_price`, `dp_amount`, `remaining_amount`, `status` (enum — lihat status flow di bawah), `notes` (catatan dari jemaah saat booking), `admin_notes` (catatan internal admin), `booked_at`, `confirmed_at`, `cancelled_at`.

**Status Flow (field `status`):**
```
pending_payment       → Booking dibuat, belum ada pembayaran
dp_paid               → DP sudah diverifikasi admin
docs_pending          → DP lunas, menunggu upload dokumen
docs_in_review        → Dokumen sudah diupload, admin sedang verifikasi
docs_verified         → Semua dokumen valid
siskopatuh_processing → Admin sedang input ke SISKOPATUH
siskopatuh_registered → Nomor registrasi SISKOPATUH sudah didapat
ready_to_depart       → Semua proses selesai, siap berangkat
departed              → Sudah berangkat
completed             → Sudah pulang
cancelled             → Dibatalkan
```

**Relasi:** Belongs to `users` dan `packages`. Punya banyak `payments`, `documents`, `jamaah_status_log`.

---

### 3.5 Tabel `payments`
Riwayat pembayaran per booking. Satu booking bisa punya lebih dari satu record (DP + pelunasan).

**Kolom penting:** `id`, `booking_id` (FK), `payment_type` (enum: `dp` | `pelunasan` | `full`), `amount`, `payment_method` (enum: `transfer_bca` | `transfer_bni` | `transfer_mandiri` | `transfer_bri` | `other`), `bank_account_number`, `bank_account_name`, `proof_url` (URL ke Supabase Storage), `status` (enum: `pending` | `verified` | `rejected`), `rejection_reason`, `verified_by` (user_id admin), `verified_at`, `paid_at`, `created_at`.

**Relasi:** Belongs to `bookings`.

**Business rule:** Saat `status` diupdate ke `verified` oleh admin, sistem otomatis mengupdate `bookings.status` ke status berikutnya (lihat status flow di atas).

---

### 3.6 Tabel `documents`
Dokumen yang diupload jemaah. Satu booking punya beberapa dokumen (paspor, KTP, KK, vaksin, dll).

**Kolom penting:** `id`, `booking_id` (FK), `user_id` (FK), `doc_type` (enum: `passport` | `ktp` | `kk` | `vaccine_cert` | `foto_3x4` | `other`), `file_url` (URL ke Supabase Storage), `file_name`, `file_size`, `status` (enum: `pending` | `verified` | `revision_needed`), `admin_notes` (catatan jika butuh revisi, wajib diisi jika `revision_needed`), `uploaded_at`, `verified_at`, `verified_by` (user_id admin).

**Relasi:** Belongs to `bookings` dan `users`.

**Business rule:** Ketika semua dokumen wajib untuk suatu paket berstatus `verified`, sistem otomatis mengupdate `bookings.status` ke `docs_verified`.

---

### 3.7 Tabel `document_checklist`
Master list dokumen wajib per tipe paket. Ini yang menentukan dokumen apa saja yang harus diupload jemaah.

**Kolom penting:** `id`, `package_type` (enum: `umroh` | `haji_khusus`), `doc_type`, `is_required` (boolean), `description` (penjelasan untuk jemaah), `notes`.

**Catatan:** Tabel ini diisi seed data awal dan jarang berubah.

---

### 3.8 Tabel `jamaah_status_log`
Log audit setiap perubahan status booking. Ini adalah sumber data untuk "Aktivitas Real-time" di dashboard admin.

**Kolom penting:** `id`, `booking_id` (FK), `old_status`, `new_status`, `changed_by` (user_id), `changed_by_role` (siapa yang mengubah: jamaah/admin/system), `notes`, `changed_at`.

**Catatan:** Setiap perubahan pada `bookings.status` harus membuat satu record baru di tabel ini. Implementasi via database trigger atau di level aplikasi (konsisten pilih salah satu — rekomendasikan database trigger untuk keandalan).

---

### 3.9 Tabel `vendors`
Daftar vendor pihak ketiga (maskapai, hotel, visa provider, vaksin, dll).

**Kolom penting:** `id`, `name`, `category` (enum: `airline` | `hotel` | `visa` | `vaccine` | `transport` | `insurance` | `other`), `country`, `city`, `contact_person`, `contact_email`, `contact_phone`, `website`, `status` (enum: `active` | `inactive`), `notes`, `created_at`.

**Relasi:** Many-to-many dengan `packages` via `package_vendors`.

---

### 3.10 Tabel `package_vendors`
Tabel pivot relasi many-to-many antara paket dan vendor.

**Kolom penting:** `id`, `package_id` (FK), `vendor_id` (FK), `service_description` (deskripsi layanan spesifik vendor dalam paket ini), `price_contribution` (opsional, berapa biaya vendor ini dalam paket).

---

### 3.11 Tabel `notifications`
Notifikasi in-app untuk jemaah dan admin.

**Kolom penting:** `id`, `user_id` (FK — penerima notifikasi), `booking_id` (FK, opsional), `type` (enum: `payment_verified` | `document_revision` | `document_verified` | `status_update` | `departure_reminder` | `general`), `title`, `body`, `is_read` (boolean, default false), `created_at`.

**Catatan:** Setiap perubahan status yang relevan otomatis membuat record di tabel ini. Supabase Realtime subscribe ke tabel ini untuk notifikasi live.

---

### 3.12 Relasi Ringkas

```
auth.users (1) ────────── (1) users [public profile]
users (1) ──────────────── (1) jamaah_profiles
users (1) ──────────────── (N) bookings
packages (1) ──────────── (N) bookings
bookings (1) ──────────── (N) payments
bookings (1) ──────────── (N) documents
bookings (1) ──────────── (N) jamaah_status_log
bookings (1) ──────────── (N) notifications
packages (N) ──────────── (N) vendors  [via package_vendors]
```

---

## 4. FITUR MVP — SCOPE & PRIORITAS

### 4.1 Fitur Wajib (Must Have)

#### F1: Public Landing Page
- Halaman utama dengan hero section, katalog paket, section keunggulan, testimonial
- Katalog paket diambil dinamis dari database (bukan hardcode)
- Setiap kartu paket menampilkan: nama, tipe, durasi, harga mulai dari, tanggal keberangkatan, sisa seat
- CTA "Booking" dan "Konsultasi via WhatsApp" (buka `wa.me` dengan pre-filled text)
- Halaman detail paket (`/paket/[slug]`) dengan itinerary lengkap

#### F2: Booking Intent Preservation
- Jemaah klik "Booking" tanpa login → `package_id` dan `departure_date` disimpan di `localStorage` dengan key `booking_intent`
- Redirect ke `/signup` atau `/login`
- Setelah auth berhasil, middleware/hook mengecek `booking_intent` di localStorage
- Jika ada: langsung redirect ke `/dashboard/detail?booking=new&package_id=[id]` (halaman konfirmasi paket)
- Jika tidak ada: redirect ke `/dashboard`
- Hook `useBookingIntent` mengelola logika ini secara terpusat

#### F3: Auth Flow
- Signup: `full_name`, `email`, `password`, `phone` — minimal, tidak memaksa data lengkap
- Login: email + password, atau Google OAuth
- Setelah signup berhasil: trigger otomatis membuat row di `users` dan `jamaah_profiles` (kosong)
- Session management via Supabase Auth + Next.js middleware
- Route protection: `/dashboard/*` hanya untuk role `jamaah`, `/admin/*` hanya untuk role `admin` dan `staff`

#### F4: Dashboard Jemaah — Status Sentris
Konten dashboard berbeda berdasarkan `bookings.status` jemaah aktif:

| Status | Konten yang Ditampilkan |
|---|---|
| Tidak ada booking | Katalog paket + CTA booking |
| `pending_payment` | Countdown timer batas bayar DP + card invoice + instruksi pembayaran |
| `dp_paid` | Card notifikasi "Segera lengkapi dokumen" + checklist dokumen |
| `docs_pending` / `docs_in_review` | Card upload dokumen dengan status per dokumen (✓ verified / ⚠ revision / — belum upload) |
| `docs_verified` | Card tracking progress SISKOPATUH |
| `siskopatuh_processing` | Card status "Sedang diproses admin" dengan estimasi waktu |
| `siskopatuh_registered` | Card nomor registrasi + tanggal keberangkatan + nomor penerbangan |
| `ready_to_depart` | Card lengkap: nomor reg, tanggal, hotel, penerbangan + card jadwal manasik |

**Jika `payment_type = dp`:** Tambahkan card reminder pelunasan di semua status mulai dari `dp_paid`.

Menu navigasi dashboard jemaah: Dashboard, Detail Paket, Dokumen, Invoice & Pembayaran, Notifikasi, Riwayat.

#### F5: Generate Invoice PDF Otomatis
- Setelah booking dibuat (status `pending_payment`), invoice DP otomatis bisa didownload
- Invoice berisi: nomor booking, nama jemaah, detail paket, tanggal keberangkatan, nominal DP, rekening tujuan transfer, batas waktu pembayaran, nomor WA CS untuk konfirmasi
- Dibuat via API Route `/api/invoice` menggunakan `@react-pdf/renderer`
- Invoice tersimpan di Supabase Storage dan link-nya disimpan di tabel `payments` (sebagai draft)

#### F6: Upload Dokumen Jemaah
- Jemaah upload dokumen dari dashboard (drag & drop atau klik)
- Tipe file: JPG, PNG, PDF, maksimal 5MB per file
- File disimpan di Supabase Storage bucket `documents` dengan path: `[user_id]/[booking_id]/[doc_type].[ext]`
- Status per dokumen ditampilkan: pending (abu) / verified (hijau) / revision (kuning + catatan admin)
- Jika `revision_needed`: tampilkan `admin_notes` sebagai pesan feedback di bawah card dokumen

#### F7: Panel Admin — Dashboard Overview
- KPI cards: Sudah Bayar, Berkas Belum Lengkap, Menunggu Berangkat, Menunggu Registrasi SISKOPATUH
- Tabel aktivitas jemaah real-time (dari `jamaah_status_log` via Supabase Realtime)
- Filter tabel: "Menunggu Bayar" dan "Menunggu Verifikasi Dokumen"
- Tabel ketersediaan seat per paket (2 minggu ke depan)

#### F8: Panel Admin — Pengelolaan Jemaah
- Tabel semua jemaah dengan kolom: nama, paket, status, tanggal booking, aksi
- Filter by status
- Halaman detail per jemaah: data profil, status timeline, daftar dokumen + tombol verify/request revision, riwayat pembayaran + tombol verify pembayaran
- Update status manual oleh admin (dengan catatan opsional)

#### F9: Panel Admin — Kalendarium
- Kalender interaktif default bulan ini
- Setiap tanggal bisa memiliki dua indikator garis di bawah angka:
  - Garis **hijau** (forest): aktivitas jemaah (keberangkatan, vaksin, kedatangan)
  - Garis **emas** (gold): aktivitas internal admin (penyerahan berkas, penetapan paket, dll)
- Intensitas warna gradient berdasarkan jumlah aktivitas pada tanggal tersebut (lebih banyak = lebih gelap)
- Klik tanggal → muncul panel detail di bawah kalender dengan card-card aktivitas, diurutkan berdasarkan prioritas
- Admin bisa tambah event internal dari kalender

#### F10: Panel Admin — CMS Paket & Vendor (simplified)
- Tab Paket: CRUD paket (nama, tipe, harga, kuota, tanggal, itinerary, vendor yang dipakai)
- Tab Vendor: CRUD vendor (nama, kategori, kontak, status)
- Card performa paket: booking count, sisa seat, revenue dari paket tersebut

#### F11: Notifikasi In-App
- Badge notifikasi di sidebar dengan jumlah unread
- Halaman notifikasi dengan list semua notifikasi
- Notifikasi otomatis dibuat saat: status booking berubah, dokumen diverifikasi/butuh revisi, mendekati batas bayar DP
- Supabase Realtime subscribe ke tabel `notifications` untuk update live tanpa refresh

### 4.2 Fitur Post-Deal (Setelah MVP Diterima)
- Integrasi Midtrans payment gateway
- CRM follow-up & testimonial management
- Manajemen vendor komplex dengan tracking performa
- Pewarisan porsi haji
- Chart & analytics lanjutan
- Fitur manasik digital (materi, absensi)

---

## 5. ALUR BISNIS KRITIS

### 5.1 Booking Flow Lengkap
```
1. Jemaah buka landing page → lihat katalog paket
2. Klik "Booking" pada paket
   a. Belum login: simpan booking_intent ke localStorage → redirect /login
   b. Sudah login: langsung ke step 3
3. Setelah auth: cek booking_intent → redirect ke halaman konfirmasi paket
4. Jemaah review detail paket → pilih payment_type (DP / Full)
5. Submit booking → API /api/booking:
   a. Validasi: package.booked_count < package.quota
   b. Buat record di tabel bookings (status: pending_payment)
   c. Buat record draft di tabel payments
   d. Generate invoice PDF → simpan ke Storage
   e. Buat notifikasi untuk jemaah
   f. Kirim email konfirmasi via Resend
   g. Increment package.booked_count
6. Redirect ke dashboard jemaah → tampil countdown + invoice
7. Jemaah transfer → upload bukti (atau konfirmasi via WA ke admin)
8. Admin verifikasi pembayaran → update payments.status = verified
   → Otomatis: bookings.status = dp_paid, buat entry jamaah_status_log, buat notifikasi jemaah
9. Jemaah upload dokumen satu per satu
10. Admin verifikasi dokumen → verified / revision_needed (dengan catatan)
11. Semua dokumen verified → bookings.status = docs_verified
12. Admin proses SISKOPATUH manual (di aplikasi Siskopatuh eksternal)
13. Admin input nomor registrasi ke sistem → bookings.status = siskopatuh_registered
14. Jemaah tampil info lengkap: nomor reg, tanggal berangkat, hotel, penerbangan
```

### 5.2 Konsultasi Flow
- Tombol "Konsultasi via WhatsApp" tersedia di: navbar landing page, setiap card paket, dan footer
- Format URL: `https://wa.me/[NOMOR_WA_CS]?text=Halo%20Safara%20saya%20tertarik%20dengan%20paket%20[NAMA_PAKET]`
- Tidak ada chat engine internal di MVP

### 5.3 Perbedaan Umroh vs Haji Khusus di Sistem
- Haji Khusus: field tambahan di `packages` untuk kuota haji pemerintah, tidak ada fitur booking mandiri (jemaah harus konsultasi dulu)
- Di landing page: kartu Haji Khusus CTA-nya "Daftar Minat" bukan "Booking" langsung
- Dokumen wajib berbeda (sesuai `document_checklist`)

---

## 6. BUSINESS RULES & VALIDASI

- `package.booked_count` tidak boleh melebihi `package.quota` — enforce di API, bukan hanya frontend
- `bookings.status` hanya bisa maju, tidak bisa mundur (kecuali ke `cancelled`)
- Perubahan `bookings.status` **selalu** membuat entry baru di `jamaah_status_log`
- Perubahan status yang relevan **selalu** membuat notifikasi di tabel `notifications`
- Dokumen yang sudah `verified` tidak bisa diupload ulang kecuali admin mengubahnya ke `revision_needed`
- Admin tidak bisa menghapus booking yang statusnya sudah `dp_paid` ke atas — hanya bisa `cancelled` dengan catatan
- Booking `pending_payment` yang melebihi batas waktu (default 3×24 jam) otomatis bisa dikandidatkan untuk cancellation — tapi tidak otomatis di MVP (admin yang putuskan)
- Invoice hanya bisa digenerate setelah booking berhasil dibuat

---

## 7. ENVIRONMENT & KONFIGURASI

### 7.1 Environment Variables (`.env.local`)

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Resend (email)
RESEND_API_KEY=
RESEND_FROM_EMAIL=noreply@safara.com

# WhatsApp CS
NEXT_PUBLIC_WA_CS_NUMBER=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_BRAND_NAME=Safara
```

### 7.2 Supabase Storage Buckets

| Bucket | Akses | Isi |
|---|---|---|
| `documents` | Private (authenticated only) | Dokumen jemaah (paspor, KTP, dll) |
| `invoices` | Private (authenticated only) | PDF invoice |
| `assets` | Public | Gambar paket, logo, dll |

---

## 8. KONVENSI KODE

### 8.1 Umum
- TypeScript strict mode aktif
- Named exports untuk semua komponen, kecuali page components (default export)
- Semua tipe data ada di `src/types/index.ts`
- Tidak ada `any` — gunakan `unknown` jika tipe tidak diketahui
- Server Components adalah default; gunakan `'use client'` hanya jika perlu

### 8.2 Naming Convention

| Entitas | Konvensi | Contoh |
|---|---|---|
| Komponen | PascalCase | `PackageCard.tsx` |
| Hooks | camelCase dengan prefix `use` | `useBookingIntent.ts` |
| Utility functions | camelCase | `formatRupiah.ts` |
| CSS class names | kebab-case | `.package-card__price` |
| Database table | snake_case | `jamaah_profiles` |
| Env variables | SCREAMING_SNAKE_CASE | `NEXT_PUBLIC_SUPABASE_URL` |

### 8.3 CSS Convention
- Semua styling melalui `src/styles/global.css`
- Class naming menggunakan BEM-lite: `.block__element--modifier`
- Tidak ada inline style (`style={...}`) kecuali untuk nilai dinamis yang tidak bisa dilakukan via CSS variables
- Tidak ada CSS Modules — semua class global tapi terstruktur dengan BEM
- Animasi GSAP hanya di komponen landing page, tidak di dashboard

### 8.4 Supabase Client Usage
- `src/lib/supabase/client.ts` → untuk Client Components (browser)
- `src/lib/supabase/server.ts` → untuk Server Components dan API Routes
- Jangan pernah menggunakan `service_role` key di client-side

---

## 9. ASSET MANAGEMENT

- Semua gambar ada di `public/assets/`
- AI menentukan asset mana yang digunakan dari folder yang tersedia

---

## 10. CATATAN SISKOPATUH

- SISKOPATUH tidak memiliki API eksternal yang bisa diintegrasikan
- Semua proses SISKOPATUH dilakukan **manual** oleh staf di aplikasi SISKOPATUH Kemenag
- Peran sistem Safara terhadap SISKOPATUH:
  1. Mengumpulkan dan memvalidasi data jemaah sebelum diserahkan ke staf
  2. Admin menginput nomor registrasi hasil SISKOPATUH ke dalam sistem
  3. Sistem mengupdate status jemaah berdasarkan input manual admin
- Jangan pernah membuat fitur yang mengklaim integrasi langsung dengan SISKOPATUH

---

*Dokumen ini terakhir diperbarui: [tanggal diisi otomatis oleh Cursor saat pertama kali digunakan]*
*Versi: 1.0.0 — MVP*
