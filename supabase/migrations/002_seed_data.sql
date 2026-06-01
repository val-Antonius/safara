-- ============================================================
-- Safara — Seed Data
-- Migration: 002_seed_data.sql
-- ============================================================
-- Jalankan SETELAH 001_initial_schema.sql
-- ============================================================

-- ============================================================
-- DOCUMENT CHECKLIST — Dokumen wajib per tipe paket
-- ============================================================

-- Umroh
INSERT INTO public.document_checklist (package_type, doc_type, is_required, description, notes) VALUES
  ('umroh', 'passport',      TRUE,  'Paspor aktif minimal 6 bulan sebelum keberangkatan', 'Pastikan nama sesuai dengan tiket penerbangan'),
  ('umroh', 'ktp',           TRUE,  'KTP asli yang masih berlaku', NULL),
  ('umroh', 'kk',            TRUE,  'Kartu Keluarga asli', NULL),
  ('umroh', 'foto_3x4',      TRUE,  'Foto terbaru ukuran 3x4 cm, background putih, berpakaian sopan', 'Minimal 4 lembar'),
  ('umroh', 'vaccine_cert',  TRUE,  'Sertifikat vaksinasi Meningitis yang valid', 'Wajib sertifikat resmi dari fasilitas kesehatan'),
  ('umroh', 'other',         FALSE, 'Dokumen tambahan jika diperlukan', NULL)
ON CONFLICT (package_type, doc_type) DO NOTHING;

-- Haji Khusus
INSERT INTO public.document_checklist (package_type, doc_type, is_required, description, notes) VALUES
  ('haji_khusus', 'passport',      TRUE,  'Paspor aktif minimal 6 bulan, khusus haji pastikan masa berlaku s.d. minimal tahun berikutnya', 'Paspor khusus haji sangat disarankan'),
  ('haji_khusus', 'ktp',           TRUE,  'KTP asli yang masih berlaku', NULL),
  ('haji_khusus', 'kk',            TRUE,  'Kartu Keluarga asli', NULL),
  ('haji_khusus', 'foto_3x4',      TRUE,  'Foto terbaru ukuran 3x4 cm, background putih, berpakaian sopan', 'Minimal 6 lembar untuk dokumen haji'),
  ('haji_khusus', 'vaccine_cert',  TRUE,  'Sertifikat vaksinasi Meningitis dan vaksin lain yang dipersyaratkan', 'Meningitis + influenza wajib'),
  ('haji_khusus', 'other',         TRUE,  'Surat kesehatan dari dokter, akta nikah (untuk suami-istri), surat mahram (untuk wanita tanpa mahram)', 'Sesuaikan dengan kondisi jemaah')
ON CONFLICT (package_type, doc_type) DO NOTHING;

-- ============================================================
-- PACKAGES — Paket demo untuk presentasi MVP
-- ============================================================

-- Paket Umroh Reguler
INSERT INTO public.packages (
  slug, name, type, category,
  price_full, price_dp, dp_percentage,
  duration_days, departure_date, return_date,
  quota, booked_count,
  hotel_makkah, hotel_madinah, airline,
  includes_visa, includes_vaccine,
  description, itinerary_json,
  is_active, is_featured
) VALUES (
  'umroh-ramadhan-2025',
  'Umroh Ramadhan Penuh Keberkahan',
  'umroh', 'reguler',
  28500000, 8550000, 30,
  12, '2025-03-01', '2025-03-13',
  35, 28,
  'Hilton Makkah Convention Hotel', 'Madinah Hilton Hotel', 'Garuda Indonesia',
  TRUE, FALSE,
  'Paket umroh istimewa di bulan Ramadhan dengan akomodasi bintang 5 dan pendampingan muthawwif profesional berpengalaman. Nikmati pengalaman ibadah di bulan penuh berkah dengan fasilitas terbaik.',
  '[
    {"day": 1, "title": "Keberangkatan dari Jakarta", "description": "Berkumpul di Bandara Soekarno-Hatta Terminal 3, check-in dan penerbangan menuju Madinah via Jeddah", "location": "Jakarta → Madinah"},
    {"day": 2, "title": "Tiba di Madinah", "description": "Tiba di Bandara Amir Muhammad bin Abdul Aziz, transfer ke hotel, sholat di Masjid Nabawi, ziarah makam Nabi SAW", "location": "Madinah"},
    {"day": 3, "title": "Ziarah Madinah", "description": "Ziarah ke makam Baqi, Masjid Quba, Masjid Qiblatain, Jabal Uhud dan berbagai situs bersejarah", "location": "Madinah"},
    {"day": 4, "title": "Madinah — Makkah", "description": "Miqat Bir Ali, berpakaian ihram dan niat umroh, berangkat ke Makkah", "location": "Madinah → Makkah"},
    {"day": 5, "title": "Pelaksanaan Umroh", "description": "Thawaf, Sa''i antara Shafa dan Marwa, dan Tahallul. Ibadah umroh dilaksanakan!", "location": "Makkah"},
    {"day": 6, "title": "Ibadah di Masjidil Haram", "description": "Bebas beribadah di Masjidil Haram, sholat berjamaah, membaca Al-Qur''an", "location": "Makkah"},
    {"day": 7, "title": "Ziarah Makkah", "description": "Ziarah ke Jabal Nur, Jabal Tsur, Arafah, Mina, Muzdalifah, dan tempat bersejarah lainnya", "location": "Makkah"},
    {"day": 8, "title": "Makkah — Ibadah Intensif", "description": "Hari bebas untuk ibadah intensif di Masjidil Haram, tadarus dan itikaf", "location": "Makkah"},
    {"day": 9, "title": "Makkah — Persiapan Pulang", "description": "Ibadah terakhir di Masjidil Haram, packing dan persiapan kepulangan", "location": "Makkah"},
    {"day": 10, "title": "Makkah — Malam Terakhir", "description": "Thawaf wada'' (thawaf perpisahan), doa bersama", "location": "Makkah"},
    {"day": 11, "title": "Kepulangan ke Jakarta", "description": "Transfer ke Bandara King Abdulaziz Jeddah, penerbangan Jakarta", "location": "Makkah → Jeddah → Jakarta"},
    {"day": 12, "title": "Tiba di Jakarta", "description": "Tiba di Bandara Soekarno-Hatta, disambut keluarga tercinta", "location": "Jakarta"}
  ]'::jsonb,
  TRUE, TRUE
),
(
  'umroh-vip-mei-2025',
  'Umroh VIP Executive — Mei 2025',
  'umroh', 'vip',
  48000000, 14400000, 30,
  9, '2025-05-10', '2025-05-19',
  20, 12,
  'Swissotel Al Maqam Makkah', 'The Oberoi Madinah', 'Emirates',
  TRUE, FALSE,
  'Pengalaman umroh paling eksklusif dengan akomodasi ultra-premium, muthawwif pribadi, dan layanan concierge 24 jam. Jarak hotel ke Masjidil Haram kurang dari 200 meter.',
  '[
    {"day": 1, "title": "Keberangkatan VIP", "description": "Penjemputan dari rumah, lounge khusus Bandara Soekarno-Hatta, penerbangan bisnis class Emirates via Dubai", "location": "Jakarta → Dubai → Jeddah"},
    {"day": 2, "title": "Tiba di Makkah", "description": "Transfer VIP dengan mobil mewah, check-in Swissotel Al Maqam, welcome dinner, orientasi program", "location": "Makkah"},
    {"day": 3, "title": "Pelaksanaan Umroh", "description": "Miqat, ihram, thawaf, sa''i, dan tahallul dengan pendampingan muthawwif pribadi", "location": "Makkah"},
    {"day": 4, "title": "Ziarah Makkah Premium", "description": "Ziarah eksklusif dengan kendaraan pribadi ke seluruh situs bersejarah Makkah", "location": "Makkah"},
    {"day": 5, "title": "Makkah → Madinah", "description": "Perjalanan nyaman dengan kendaraan VIP ke Madinah, check-in The Oberoi Madinah", "location": "Madinah"},
    {"day": 6, "title": "Ziarah Madinah", "description": "Ziarah eksklusif ke makam Nabi, Masjid Quba, Baqi, dan situs bersejarah", "location": "Madinah"},
    {"day": 7, "title": "Ibadah di Masjid Nabawi", "description": "Ibadah intensif di Masjid Nabawi, sholat berjamaah, kajian singkat", "location": "Madinah"},
    {"day": 8, "title": "Persiapan Kepulangan", "description": "Hari bebas, belanja oleh-oleh, packing, thawaf wada''", "location": "Madinah → Jeddah"},
    {"day": 9, "title": "Tiba di Jakarta", "description": "Penerbangan kembali ke Jakarta, dijemput di bandara", "location": "Jakarta"}
  ]'::jsonb,
  TRUE, TRUE
),
(
  'umroh-reguler-juni-2025',
  'Umroh Reguler Bintang 4 — Juni 2025',
  'umroh', 'reguler',
  22000000, 6600000, 30,
  9, '2025-06-15', '2025-06-24',
  40, 15,
  'Hotel Al Massa Makkah', 'Hotel Anwar Madinah', 'Saudia Airlines',
  TRUE, FALSE,
  'Paket umroh ekonomis tapi tidak murahan. Akomodasi bintang 4 dengan pelayanan maksimal. Cocok untuk jemaah yang ingin merasakan ibadah nyaman dengan harga terjangkau.',
  '[
    {"day": 1, "title": "Keberangkatan dari Jakarta", "description": "Berkumpul di Bandara Soekarno-Hatta, penerbangan menuju Jeddah via Saudia Airlines", "location": "Jakarta → Jeddah"},
    {"day": 2, "title": "Tiba Jeddah → Madinah", "description": "Tiba di Jeddah, langsung transfer ke Madinah dengan bus ber-AC", "location": "Jeddah → Madinah"},
    {"day": 3, "title": "Ziarah Madinah", "description": "Sholat Arbain (40 waktu) di Masjid Nabawi, ziarah Baqi dan situs Madinah", "location": "Madinah"},
    {"day": 4, "title": "Madinah — Ibadah Sunnah", "description": "Lanjut Arbain, ziarah Masjid Quba, Jabal Uhud, dan kebun kurma", "location": "Madinah"},
    {"day": 5, "title": "Madinah → Makkah", "description": "Miqat Bir Ali, ihram, dan perjalanan ke Makkah", "location": "Madinah → Makkah"},
    {"day": 6, "title": "Pelaksanaan Umroh", "description": "Thawaf qudum, sa''i, dan tahallul. Alhamdulillah umroh selesai!", "location": "Makkah"},
    {"day": 7, "title": "Ziarah Makkah", "description": "Ziarah ke Jabal Nur, Jabal Tsur, Arafah, dan situs bersejarah Makkah", "location": "Makkah"},
    {"day": 8, "title": "Ibadah Terakhir", "description": "Ibadah bebas di Masjidil Haram, thawaf wada'', belanja oleh-oleh", "location": "Makkah"},
    {"day": 9, "title": "Kepulangan ke Jakarta", "description": "Transfer ke Jeddah, penerbangan kembali ke Jakarta", "location": "Makkah → Jeddah → Jakarta"}
  ]'::jsonb,
  TRUE, FALSE
),
(
  'haji-khusus-furoda-2025',
  'Haji Khusus Furoda — Visa Mujamalah 2025',
  'haji_khusus', 'furoda',
  195000000, 58500000, 30,
  25, '2025-06-01', '2025-06-26',
  15, 8,
  'Sheraton Makkah Jabal Al Kaaba', 'Anwar Al Madinah Mövenpick Hotel', 'Garuda Indonesia',
  TRUE, TRUE,
  'Program haji eksklusif menggunakan visa mujamalah (undangan) tanpa antrian bertahun-tahun. Akomodasi bintang 5 sangat dekat dengan Masjidil Haram. Layanan full-service dengan pendampingan tim profesional.',
  '[
    {"day": 1, "title": "Keberangkatan dari Jakarta", "description": "Penjemputan dari rumah, lounge VIP Bandara Soekarno-Hatta, penerbangan Garuda kelas bisnis", "location": "Jakarta → Madinah"},
    {"day": 2, "title": "Tiba di Madinah", "description": "Check-in Mövenpick Hotel Madinah, istirahat dan sholat di Masjid Nabawi", "location": "Madinah"},
    {"day": 3, "title": "Madinah — Arbain", "description": "Memulai sholat Arbain, ziarah Raudhah (area khusus di Masjid Nabawi)", "location": "Madinah"},
    {"day": 5, "title": "Madinah — Ziarah", "description": "Ziarah Baqi, Masjid Quba, Masjid Qiblatain, Jabal Uhud, dan situs bersejarah", "location": "Madinah"},
    {"day": 8, "title": "Madinah → Makkah", "description": "Miqat Bir Ali, ihram, dan perjalanan ke Makkah dengan bus VIP", "location": "Madinah → Makkah"},
    {"day": 9, "title": "Tiba Makkah — Umroh Wajib", "description": "Thawaf qudum, sa''i, dan tamattu. Persiapan haji dimulai", "location": "Makkah"},
    {"day": 15, "title": "8 Dzulhijjah — Tarwiyah", "description": "Bergerak ke Mina, bermalam di tenda haji dengan fasilitas premium", "location": "Mina"},
    {"day": 16, "title": "9 Dzulhijjah — Wukuf di Arafah", "description": "Wukuf di Padang Arafah, puncak ibadah haji yang mulia", "location": "Arafah"},
    {"day": 17, "title": "Mabit di Muzdalifah & Mina", "description": "Mabit di Muzdalifah, ambil batu kerikil, lempar jumroh Aqabah, tahallul awal", "location": "Muzdalifah → Mina"},
    {"day": 18, "title": "Lempar Jumroh & Thawaf Ifadah", "description": "Lempar 3 jumroh, thawaf ifadah di Masjidil Haram, sa''i, tahallul tsani", "location": "Mina → Makkah"},
    {"day": 22, "title": "Hari Tasyriq Terakhir", "description": "Lempar jumroh hari terakhir, nafar tsani, bersiap kepulangan", "location": "Mina → Makkah"},
    {"day": 24, "title": "Thawaf Wada''", "description": "Thawaf perpisahan yang menyentuh hati, doa terakhir di Masjidil Haram", "location": "Makkah"},
    {"day": 25, "title": "Kepulangan ke Jakarta", "description": "Transfer ke Jeddah, penerbangan kembali ke tanah air", "location": "Makkah → Jeddah → Jakarta"}
  ]'::jsonb,
  TRUE, TRUE
)
ON CONFLICT (slug) DO NOTHING;
