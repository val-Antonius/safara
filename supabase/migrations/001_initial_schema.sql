-- ============================================================
-- Safara — Database Initial Schema
-- Migration: 001_initial_schema.sql
-- Berdasarkan SystemRules.md §3
-- ============================================================
-- Jalankan via Supabase Dashboard → SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUM TYPES
-- ============================================================

CREATE TYPE user_role AS ENUM ('jamaah', 'admin', 'staff');

CREATE TYPE package_type AS ENUM ('umroh', 'haji_khusus');
CREATE TYPE package_category AS ENUM ('reguler', 'vip', 'furoda');

CREATE TYPE booking_status AS ENUM (
  'pending_payment',
  'dp_paid',
  'docs_pending',
  'docs_in_review',
  'docs_verified',
  'siskopatuh_processing',
  'siskopatuh_registered',
  'ready_to_depart',
  'departed',
  'completed',
  'cancelled'
);

CREATE TYPE payment_type AS ENUM ('dp', 'pelunasan', 'full');
CREATE TYPE payment_status AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE payment_method AS ENUM (
  'transfer_bca',
  'transfer_bni',
  'transfer_mandiri',
  'transfer_bri',
  'other'
);

CREATE TYPE doc_type AS ENUM ('passport', 'ktp', 'kk', 'vaccine_cert', 'foto_3x4', 'other');
CREATE TYPE doc_status AS ENUM ('pending', 'verified', 'revision_needed');

CREATE TYPE vendor_category AS ENUM ('airline', 'hotel', 'visa', 'vaccine', 'transport', 'insurance', 'other');
CREATE TYPE vendor_status AS ENUM ('active', 'inactive');

CREATE TYPE notification_type AS ENUM (
  'payment_verified',
  'document_revision',
  'document_verified',
  'status_update',
  'departure_reminder',
  'general'
);

CREATE TYPE status_log_role AS ENUM ('jamaah', 'admin', 'staff', 'system');

CREATE TYPE gender_type AS ENUM ('L', 'P');

-- ============================================================
-- TABEL users (Public Profile)
-- Berelasi 1:1 dengan auth.users (Supabase Auth)
-- ============================================================
CREATE TABLE public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT NOT NULL,
  phone       TEXT,
  role        user_role NOT NULL DEFAULT 'jamaah',
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_role  ON public.users(role);

-- RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Admin and staff can read all users"
  ON public.users FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role IN ('admin', 'staff')
    )
  );

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- TRIGGER: Auto-create users row saat signup
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, phone)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'phone'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- TABEL jamaah_profiles
-- Data profil lengkap jemaah — diisi bertahap
-- ============================================================
CREATE TABLE public.jamaah_profiles (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id                 UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  nik                     TEXT,
  birth_date              DATE,
  birth_place             TEXT,
  gender                  gender_type,
  address                 TEXT,
  city                    TEXT,
  province                TEXT,
  marital_status          TEXT,
  blood_type              TEXT,
  emergency_contact_name  TEXT,
  emergency_contact_phone TEXT,
  passport_number         TEXT,
  passport_expiry         DATE,
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX idx_jamaah_profiles_user_id ON public.jamaah_profiles(user_id);

-- RLS
ALTER TABLE public.jamaah_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jamaah can read/update own profile"
  ON public.jamaah_profiles FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin and staff can read all profiles"
  ON public.jamaah_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role IN ('admin', 'staff')
    )
  );

-- Trigger: Auto-create jamaah_profile saat user baru dibuat
CREATE OR REPLACE FUNCTION public.handle_new_jamaah_profile()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role = 'jamaah' THEN
    INSERT INTO public.jamaah_profiles (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_user_created_profile
  AFTER INSERT ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_jamaah_profile();

-- ============================================================
-- TABEL packages
-- Semua paket perjalanan
-- ============================================================
CREATE TABLE public.packages (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug             TEXT NOT NULL UNIQUE,
  name             TEXT NOT NULL,
  type             package_type NOT NULL,
  category         package_category NOT NULL DEFAULT 'reguler',
  price_full       BIGINT NOT NULL CHECK (price_full > 0),
  price_dp         BIGINT NOT NULL CHECK (price_dp > 0),
  dp_percentage    SMALLINT NOT NULL DEFAULT 30 CHECK (dp_percentage BETWEEN 1 AND 100),
  duration_days    SMALLINT NOT NULL CHECK (duration_days > 0),
  departure_date   DATE NOT NULL,
  return_date      DATE NOT NULL,
  quota            SMALLINT NOT NULL CHECK (quota > 0),
  booked_count     SMALLINT NOT NULL DEFAULT 0 CHECK (booked_count >= 0),
  hotel_makkah     TEXT,
  hotel_madinah    TEXT,
  airline          TEXT,
  includes_visa    BOOLEAN NOT NULL DEFAULT TRUE,
  includes_vaccine BOOLEAN NOT NULL DEFAULT FALSE,
  description      TEXT,
  itinerary_json   JSONB,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Business rule: booked_count tidak boleh melebihi quota
  CONSTRAINT check_booked_not_exceed_quota CHECK (booked_count <= quota)
);

-- Indexes
CREATE INDEX idx_packages_slug        ON public.packages(slug);
CREATE INDEX idx_packages_type        ON public.packages(type);
CREATE INDEX idx_packages_is_active   ON public.packages(is_active);
CREATE INDEX idx_packages_departure   ON public.packages(departure_date);
CREATE INDEX idx_packages_is_featured ON public.packages(is_featured);

-- RLS
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active packages"
  ON public.packages FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY "Admin and staff can manage packages"
  ON public.packages FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role IN ('admin', 'staff')
    )
  );

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER packages_updated_at
  BEFORE UPDATE ON public.packages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- TABEL bookings
-- Inti transaksi
-- ============================================================
CREATE TABLE public.bookings (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_code     TEXT NOT NULL UNIQUE,
  user_id          UUID NOT NULL REFERENCES public.users(id),
  package_id       UUID NOT NULL REFERENCES public.packages(id),
  payment_type     TEXT NOT NULL CHECK (payment_type IN ('dp', 'full')),
  total_price      BIGINT NOT NULL CHECK (total_price > 0),
  dp_amount        BIGINT NOT NULL CHECK (dp_amount >= 0),
  remaining_amount BIGINT NOT NULL DEFAULT 0 CHECK (remaining_amount >= 0),
  status           booking_status NOT NULL DEFAULT 'pending_payment',
  notes            TEXT,
  admin_notes      TEXT,
  booked_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmed_at     TIMESTAMPTZ,
  cancelled_at     TIMESTAMPTZ
);

-- Indexes
CREATE INDEX idx_bookings_user_id    ON public.bookings(user_id);
CREATE INDEX idx_bookings_package_id ON public.bookings(package_id);
CREATE INDEX idx_bookings_status     ON public.bookings(status);
CREATE INDEX idx_bookings_code       ON public.bookings(booking_code);

-- RLS
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jamaah can read own bookings"
  ON public.bookings FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admin and staff can read all bookings"
  ON public.bookings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role IN ('admin', 'staff')
    )
  );

CREATE POLICY "Admin and staff can update bookings"
  ON public.bookings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role IN ('admin', 'staff')
    )
  );

-- ============================================================
-- TABEL jamaah_status_log
-- Log audit SETIAP perubahan status booking
-- ============================================================
CREATE TABLE public.jamaah_status_log (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id       UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  old_status       booking_status,
  new_status       booking_status NOT NULL,
  changed_by       UUID NOT NULL REFERENCES public.users(id),
  changed_by_role  status_log_role NOT NULL,
  notes            TEXT,
  changed_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX idx_status_log_booking_id ON public.jamaah_status_log(booking_id);
CREATE INDEX idx_status_log_changed_at ON public.jamaah_status_log(changed_at DESC);

-- RLS
ALTER TABLE public.jamaah_status_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jamaah can read own status logs"
  ON public.jamaah_status_log FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin and staff can read all logs"
  ON public.jamaah_status_log FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role IN ('admin', 'staff')
    )
  );

CREATE POLICY "System and admin can insert logs"
  ON public.jamaah_status_log FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role IN ('admin', 'staff')
    )
  );

-- ============================================================
-- DATABASE TRIGGER: Auto-log status changes
-- Setiap perubahan bookings.status → insert ke jamaah_status_log
-- ============================================================
CREATE OR REPLACE FUNCTION public.log_booking_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    -- Ambil role dari user yang melakukan perubahan
    -- Jika tidak ada context user (system), gunakan 'system'
    DECLARE
      changer_role status_log_role;
      changer_id UUID;
    BEGIN
      changer_id := auth.uid();

      IF changer_id IS NULL THEN
        -- Dipanggil dari service role (server)
        changer_id := NEW.user_id; -- fallback
        changer_role := 'system';
      ELSE
        SELECT role::status_log_role INTO changer_role
        FROM public.users WHERE id = changer_id;
      END IF;

      INSERT INTO public.jamaah_status_log (
        booking_id, old_status, new_status, changed_by, changed_by_role
      ) VALUES (
        NEW.id, OLD.status, NEW.status, changer_id, COALESCE(changer_role, 'system')
      );
    END;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER booking_status_changed
  AFTER UPDATE OF status ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.log_booking_status_change();

-- ============================================================
-- TABEL payments
-- Riwayat pembayaran per booking
-- ============================================================
CREATE TABLE public.payments (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id          UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  payment_type        payment_type NOT NULL,
  amount              BIGINT NOT NULL CHECK (amount > 0),
  payment_method      payment_method,
  bank_account_number TEXT,
  bank_account_name   TEXT,
  proof_url           TEXT,
  status              payment_status NOT NULL DEFAULT 'pending',
  rejection_reason    TEXT,
  verified_by         UUID REFERENCES public.users(id),
  verified_at         TIMESTAMPTZ,
  paid_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX idx_payments_booking_id ON public.payments(booking_id);
CREATE INDEX idx_payments_status     ON public.payments(status);

-- RLS
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jamaah can read own payments"
  ON public.payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin and staff can manage payments"
  ON public.payments FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role IN ('admin', 'staff')
    )
  );

-- ============================================================
-- TABEL documents
-- Dokumen jemaah yang diupload
-- ============================================================
CREATE TABLE public.documents (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id  UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES public.users(id),
  doc_type    doc_type NOT NULL,
  file_url    TEXT NOT NULL,
  file_name   TEXT NOT NULL,
  file_size   INTEGER NOT NULL CHECK (file_size > 0),
  status      doc_status NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES public.users(id)
);

-- Index
CREATE INDEX idx_documents_booking_id ON public.documents(booking_id);
CREATE INDEX idx_documents_user_id    ON public.documents(user_id);
CREATE INDEX idx_documents_status     ON public.documents(status);

-- RLS
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jamaah can manage own documents"
  ON public.documents FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admin and staff can manage all documents"
  ON public.documents FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role IN ('admin', 'staff')
    )
  );

-- ============================================================
-- TABEL document_checklist
-- Master list dokumen wajib per tipe paket
-- ============================================================
CREATE TABLE public.document_checklist (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  package_type package_type NOT NULL,
  doc_type     doc_type NOT NULL,
  is_required  BOOLEAN NOT NULL DEFAULT TRUE,
  description  TEXT,
  notes        TEXT,
  UNIQUE (package_type, doc_type)
);

-- RLS
ALTER TABLE public.document_checklist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read document checklist"
  ON public.document_checklist FOR SELECT
  USING (TRUE);

-- ============================================================
-- TABEL vendors
-- Daftar vendor pihak ketiga
-- ============================================================
CREATE TABLE public.vendors (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  category        vendor_category NOT NULL,
  country         TEXT,
  city            TEXT,
  contact_person  TEXT,
  contact_email   TEXT,
  contact_phone   TEXT,
  website         TEXT,
  status          vendor_status NOT NULL DEFAULT 'active',
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin and staff can manage vendors"
  ON public.vendors FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role IN ('admin', 'staff')
    )
  );

-- ============================================================
-- TABEL package_vendors (pivot)
-- Relasi many-to-many Paket ↔ Vendor
-- ============================================================
CREATE TABLE public.package_vendors (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  package_id          UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
  vendor_id           UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  service_description TEXT,
  price_contribution  BIGINT,
  UNIQUE (package_id, vendor_id)
);

-- RLS
ALTER TABLE public.package_vendors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read package vendors"
  ON public.package_vendors FOR SELECT
  USING (TRUE);

CREATE POLICY "Admin and staff can manage package vendors"
  ON public.package_vendors FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role IN ('admin', 'staff')
    )
  );

-- ============================================================
-- TABEL notifications
-- Notifikasi in-app
-- ============================================================
CREATE TABLE public.notifications (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  type       notification_type NOT NULL,
  title      TEXT NOT NULL,
  body       TEXT NOT NULL,
  is_read    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX idx_notifications_user_id  ON public.notifications(user_id);
CREATE INDEX idx_notifications_is_read  ON public.notifications(is_read);
CREATE INDEX idx_notifications_created  ON public.notifications(created_at DESC);

-- RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications (mark read)"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Supabase Realtime: enable untuk notifikasi live
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.jamaah_status_log;

-- ============================================================
-- SUPABASE STORAGE BUCKETS
-- (Jalankan via Dashboard → Storage jika tidak bisa via SQL)
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES
--   ('documents', 'documents', FALSE),
--   ('invoices',  'invoices',  FALSE),
--   ('assets',    'assets',    TRUE)
-- ON CONFLICT DO NOTHING;
