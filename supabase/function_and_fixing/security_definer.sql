-- ============================================================
-- FIX: Infinite recursion in RLS policies
-- Jalankan di Supabase SQL Editor
-- ============================================================

-- 1. Buat helper function yang bypass RLS untuk cek role
--    SECURITY DEFINER = berjalan sebagai owner, bypass RLS
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT role::text FROM public.users WHERE id = auth.uid();
$$;

-- ============================================================
-- 2. Fix RLS: users table
-- ============================================================
DROP POLICY IF EXISTS "Admin and staff can read all users" ON public.users;
CREATE POLICY "Admin and staff can read all users"
  ON public.users FOR SELECT
  USING (
    auth.uid() = id
    OR public.get_my_role() IN ('admin', 'staff')
  );

-- ============================================================
-- 3. Fix RLS: packages table
--    Pisahkan FOR ALL menjadi SELECT (public) + write (admin)
-- ============================================================
DROP POLICY IF EXISTS "Admin and staff can manage packages" ON public.packages;

CREATE POLICY "Admin and staff can insert packages"
  ON public.packages FOR INSERT
  WITH CHECK (public.get_my_role() IN ('admin', 'staff'));

CREATE POLICY "Admin and staff can update packages"
  ON public.packages FOR UPDATE
  USING (public.get_my_role() IN ('admin', 'staff'));

CREATE POLICY "Admin and staff can delete packages"
  ON public.packages FOR DELETE
  USING (public.get_my_role() IN ('admin', 'staff'));

-- ============================================================
-- 4. Fix RLS: bookings table
-- ============================================================
DROP POLICY IF EXISTS "Admin and staff can read all bookings" ON public.bookings;
DROP POLICY IF EXISTS "Admin and staff can update bookings" ON public.bookings;

CREATE POLICY "Admin and staff can read all bookings"
  ON public.bookings FOR SELECT
  USING (
    auth.uid() = user_id
    OR public.get_my_role() IN ('admin', 'staff')
  );

CREATE POLICY "Admin and staff can update bookings"
  ON public.bookings FOR UPDATE
  USING (public.get_my_role() IN ('admin', 'staff'));

-- ============================================================
-- 5. Fix RLS: jamaah_status_log table
-- ============================================================
DROP POLICY IF EXISTS "Admin and staff can read all logs" ON public.jamaah_status_log;
DROP POLICY IF EXISTS "System and admin can insert logs" ON public.jamaah_status_log;

CREATE POLICY "Admin and staff can read all logs"
  ON public.jamaah_status_log FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.user_id = auth.uid()
    )
    OR public.get_my_role() IN ('admin', 'staff')
  );

CREATE POLICY "System and admin can insert logs"
  ON public.jamaah_status_log FOR INSERT
  WITH CHECK (public.get_my_role() IN ('admin', 'staff'));

-- ============================================================
-- 6. Fix RLS: payments table
-- ============================================================
DROP POLICY IF EXISTS "Admin and staff can manage payments" ON public.payments;

CREATE POLICY "Admin and staff can read all payments"
  ON public.payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_id AND b.user_id = auth.uid()
    )
    OR public.get_my_role() IN ('admin', 'staff')
  );

CREATE POLICY "Admin and staff can update payments"
  ON public.payments FOR UPDATE
  USING (public.get_my_role() IN ('admin', 'staff'));

CREATE POLICY "Admin and staff can insert payments"
  ON public.payments FOR INSERT
  WITH CHECK (public.get_my_role() IN ('admin', 'staff'));

-- ============================================================
-- 7. Fix RLS: documents table
-- ============================================================
DROP POLICY IF EXISTS "Admin and staff can manage all documents" ON public.documents;

CREATE POLICY "Admin and staff can manage all documents"
  ON public.documents FOR ALL
  USING (public.get_my_role() IN ('admin', 'staff'));

-- ============================================================
-- 8. Fix RLS: jamaah_profiles table
-- ============================================================
DROP POLICY IF EXISTS "Admin and staff can read all profiles" ON public.jamaah_profiles;

CREATE POLICY "Admin and staff can read all profiles"
  ON public.jamaah_profiles FOR SELECT
  USING (
    auth.uid() = user_id
    OR public.get_my_role() IN ('admin', 'staff')
  );

-- ============================================================
-- 9. Fix RLS: vendors & package_vendors table
-- ============================================================
DROP POLICY IF EXISTS "Admin and staff can manage vendors" ON public.vendors;

CREATE POLICY "Admin and staff can manage vendors"
  ON public.vendors FOR ALL
  USING (public.get_my_role() IN ('admin', 'staff'));

DROP POLICY IF EXISTS "Admin and staff can manage package vendors" ON public.package_vendors;

CREATE POLICY "Admin and staff can manage package vendors"
  ON public.package_vendors FOR ALL
  USING (public.get_my_role() IN ('admin', 'staff'));
