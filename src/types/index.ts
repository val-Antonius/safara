/**
 * Safara — TypeScript Type Definitions
 * Source of truth: SystemRules.md §3
 *
 * ATURAN: Semua types dan interfaces harus didefinisikan di sini.
 * Tidak ada `any` — gunakan `unknown` jika tipe tidak diketahui.
 */

// ============================================================
// ENUMS
// ============================================================

export type UserRole = 'jamaah' | 'admin' | 'staff';

export type PackageType = 'umroh' | 'haji_khusus';
export type PackageCategory = 'reguler' | 'vip' | 'furoda';

export type BookingStatus =
  | 'pending_payment'
  | 'dp_paid'
  | 'docs_pending'
  | 'docs_in_review'
  | 'docs_verified'
  | 'siskopatuh_processing'
  | 'siskopatuh_registered'
  | 'ready_to_depart'
  | 'departed'
  | 'completed'
  | 'cancelled';

export type PaymentType = 'dp' | 'pelunasan' | 'full';
export type PaymentStatus = 'pending' | 'verified' | 'rejected';
export type PaymentMethod =
  | 'transfer_bca'
  | 'transfer_bni'
  | 'transfer_mandiri'
  | 'transfer_bri'
  | 'other';

export type DocType =
  | 'passport'
  | 'ktp'
  | 'kk'
  | 'vaccine_cert'
  | 'foto_3x4'
  | 'other';

export type DocStatus = 'pending' | 'verified' | 'revision_needed';

export type VendorCategory =
  | 'airline'
  | 'hotel'
  | 'visa'
  | 'vaccine'
  | 'transport'
  | 'insurance'
  | 'other';

export type VendorStatus = 'active' | 'inactive';

export type NotificationType =
  | 'payment_verified'
  | 'document_revision'
  | 'document_verified'
  | 'status_update'
  | 'departure_reminder'
  | 'general';

export type StatusLogChangedByRole = 'jamaah' | 'admin' | 'staff' | 'system';

export type Gender = 'L' | 'P';

// ============================================================
// DATABASE INTERFACES
// ============================================================

/** Public profile — berelasi 1:1 dengan auth.users */
export interface User {
  id: string; // UUID, FK ke auth.users
  email: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
}

/** Data profil lengkap jemaah — diisi bertahap */
export interface JamaahProfile {
  id: string;
  user_id: string; // FK ke users, unique
  nik: string | null;
  birth_date: string | null;
  birth_place: string | null;
  gender: Gender | null;
  address: string | null;
  city: string | null;
  province: string | null;
  marital_status: string | null;
  blood_type: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  passport_number: string | null;
  passport_expiry: string | null;
  updated_at: string;
}

/** Paket perjalanan — dikelola admin */
export interface Package {
  id: string;
  slug: string;
  name: string;
  type: PackageType;
  category: PackageCategory;
  price_full: number; // dalam rupiah
  price_dp: number;
  dp_percentage: number;
  duration_days: number;
  departure_date: string;
  return_date: string;
  quota: number;
  booked_count: number;
  hotel_makkah: string | null;
  hotel_madinah: string | null;
  airline: string | null;
  includes_visa: boolean;
  includes_vaccine: boolean;
  description: string | null;
  itinerary_json: ItineraryDay[] | null;
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

/** Detail hari per hari dalam itinerary */
export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  location?: string;
}

/** Booking — inti transaksi */
export interface Booking {
  id: string;
  booking_code: string; // format: PMD-2025-0042
  user_id: string;
  package_id: string;
  payment_type: 'dp' | 'full';
  total_price: number;
  dp_amount: number;
  remaining_amount: number;
  status: BookingStatus;
  notes: string | null; // catatan dari jemaah
  admin_notes: string | null; // catatan internal admin
  booked_at: string;
  confirmed_at: string | null;
  cancelled_at: string | null;
}

/** Booking dengan relasi yang di-join */
export interface BookingWithRelations extends Booking {
  user?: User;
  package?: Package;
  payments?: Payment[];
  documents?: Document[];
}

/** Riwayat pembayaran */
export interface Payment {
  id: string;
  booking_id: string;
  payment_type: PaymentType;
  amount: number;
  payment_method: PaymentMethod | null;
  bank_account_number: string | null;
  bank_account_name: string | null;
  proof_url: string | null;
  status: PaymentStatus;
  rejection_reason: string | null;
  verified_by: string | null; // user_id admin
  verified_at: string | null;
  paid_at: string | null;
  created_at: string;
}

/** Dokumen jemaah */
export interface Document {
  id: string;
  booking_id: string;
  user_id: string;
  doc_type: DocType;
  file_url: string;
  file_name: string;
  file_size: number;
  status: DocStatus;
  admin_notes: string | null;
  uploaded_at: string;
  verified_at: string | null;
  verified_by: string | null;
}

/** Master checklist dokumen wajib per tipe paket */
export interface DocumentChecklist {
  id: string;
  package_type: PackageType;
  doc_type: DocType;
  is_required: boolean;
  description: string | null;
  notes: string | null;
}

/** Log audit perubahan status booking */
export interface JamaahStatusLog {
  id: string;
  booking_id: string;
  old_status: BookingStatus | null;
  new_status: BookingStatus;
  changed_by: string; // user_id
  changed_by_role: StatusLogChangedByRole;
  notes: string | null;
  changed_at: string;
}

/** Vendor pihak ketiga */
export interface Vendor {
  id: string;
  name: string;
  category: VendorCategory;
  country: string | null;
  city: string | null;
  contact_person: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  website: string | null;
  status: VendorStatus;
  notes: string | null;
  created_at: string;
}

/** Relasi many-to-many Paket ↔ Vendor */
export interface PackageVendor {
  id: string;
  package_id: string;
  vendor_id: string;
  service_description: string | null;
  price_contribution: number | null;
}

/** Notifikasi in-app */
export interface Notification {
  id: string;
  user_id: string;
  booking_id: string | null;
  type: NotificationType;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

// ============================================================
// UI / COMPONENT TYPES
// ============================================================

/** Variant untuk StatusBadge component */
export type StatusVariant = 'success' | 'warning' | 'urgent' | 'info' | 'neutral';

/** Variant untuk Button component */
export type ButtonVariant =
  | 'primary'
  | 'ghost'
  | 'dashboard-primary'
  | 'dashboard-outline'
  | 'danger';

/** Struktur booking intent yang disimpan di localStorage */
export interface BookingIntent {
  package_id: string;
  departure_date: string;
  timestamp: number; // untuk validasi kadaluarsa
}

/** KPI Card data */
export interface KPICardData {
  label: string;
  value: number | string;
  sub_label?: string;
  variant: StatusVariant;
  icon?: string;
}

/** Event dalam kalender admin */
export interface CalendarEvent {
  id: string;
  date: string; // ISO format
  title: string;
  type: 'jamaah' | 'internal';
  booking_id?: string;
  description?: string;
}

// ============================================================
// API RESPONSE TYPES
// ============================================================

export interface ApiResponse<T = unknown> {
  data: T | null;
  error: string | null;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
}
