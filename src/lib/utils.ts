/**
 * Safara — Utility Functions
 * Helper functions yang dipakai di seluruh aplikasi
 */

import type { BookingStatus, StatusVariant } from '@/types';

// ============================================================
// FORMATTING
// ============================================================

/**
 * Format angka ke format Rupiah Indonesia.
 * Sesuai DesignRules.md: semua angka harga via Intl.NumberFormat.
 * @example formatRupiah(15000000) → "Rp 15.000.000"
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format angka ke format singkat Rupiah.
 * @example formatRupiahShort(15000000) → "Rp 15 Jt"
 */
export function formatRupiahShort(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1).replace('.0', '')} M`;
  }
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1).replace('.0', '')} Jt`;
  }
  if (amount >= 1_000) {
    return `Rp ${(amount / 1_000).toFixed(0)} Rb`;
  }
  return formatRupiah(amount);
}

/**
 * Format tanggal ke format Indonesia.
 * @example formatDate('2025-03-15') → "15 Maret 2025"
 */
export function formatDate(
  date: string | Date,
  options?: Intl.DateTimeFormatOptions
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  });
}

/**
 * Format tanggal singkat.
 * @example formatDateShort('2025-03-15') → "15 Mar 2025"
 */
export function formatDateShort(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// ============================================================
// BOOKING CODE GENERATOR
// ============================================================

/**
 * Generate booking code unik berbasis tipe paket dan tanggal keberangkatan.
 * Format: SFR-[PREFIX]-[YEAR]-[4-digit-random]
 * @example generateBookingCode('umroh', '2025-03-01') → "SFR-UMR-2025-0042"
 */
export function generateBookingCode(packageType: string, departureDate: string): string {
  const prefix = packageType === 'umroh' ? 'UMR' : 'HAJ';
  const year = new Date(departureDate).getFullYear() || new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000); // 4-digit random
  return `SFR-${prefix}-${year}-${rand}`;
}

// ============================================================
// STATUS HELPERS
// ============================================================

/** Label Bahasa Indonesia untuk setiap status booking */
const STATUS_LABELS: Record<BookingStatus, string> = {
  pending_payment: 'Menunggu Pembayaran',
  dp_paid: 'DP Terverifikasi',
  docs_pending: 'Menunggu Dokumen',
  docs_in_review: 'Dokumen Sedang Diverifikasi',
  docs_verified: 'Dokumen Terverifikasi',
  siskopatuh_processing: 'Sedang Diproses SISKOPATUH',
  siskopatuh_registered: 'Terdaftar SISKOPATUH',
  ready_to_depart: 'Siap Berangkat',
  departed: 'Sudah Berangkat',
  completed: 'Perjalanan Selesai',
  cancelled: 'Dibatalkan',
};

export function getStatusLabel(status: BookingStatus): string {
  return STATUS_LABELS[status] ?? status;
}

/** Return variant visual untuk StatusBadge berdasarkan status booking */
export function getStatusVariant(status: BookingStatus): StatusVariant {
  const variantMap: Record<BookingStatus, StatusVariant> = {
    pending_payment: 'warning',
    dp_paid: 'info',
    docs_pending: 'warning',
    docs_in_review: 'info',
    docs_verified: 'success',
    siskopatuh_processing: 'info',
    siskopatuh_registered: 'success',
    ready_to_depart: 'success',
    departed: 'neutral',
    completed: 'neutral',
    cancelled: 'urgent',
  };
  return variantMap[status] ?? 'neutral';
}

// ============================================================
// WHATSAPP URL GENERATOR
// ============================================================

/**
 * Generate URL WhatsApp dengan pre-filled text.
 * Sesuai SystemRules.md §5.2
 */
export function generateWAUrl(packageName?: string): string {
  const number = process.env.NEXT_PUBLIC_WA_CS_NUMBER ?? '6281389168818';
  const text = packageName
    ? `Halo Safara, saya tertarik dengan paket ${packageName}`
    : 'Halo Safara, saya ingin konsultasi mengenai perjalanan ibadah';
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

// ============================================================
// COUNTDOWN HELPERS
// ============================================================

export interface CountdownValue {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

/**
 * Hitung sisa waktu dari sekarang ke target deadline.
 * Dipakai di CountdownCard untuk batas bayar DP (3×24 jam).
 */
export function calculateCountdown(targetDate: string | Date): CountdownValue {
  const target = typeof targetDate === 'string' ? new Date(targetDate) : targetDate;
  const now = new Date();
  const diff = target.getTime() - now.getTime();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { days, hours, minutes, seconds, isExpired: false };
}

/**
 * Hitung deadline DP (3×24 jam dari waktu booking).
 */
export function getDPDeadline(bookedAt: string): Date {
  const booked = new Date(bookedAt);
  return new Date(booked.getTime() + 3 * 24 * 60 * 60 * 1000);
}

// ============================================================
// MISC UTILS
// ============================================================

/** Hitung sisa seat paket */
export function getRemainingSeats(quota: number, booked: number): number {
  return Math.max(0, quota - booked);
}

/** Cek apakah paket masih bisa dibooking */
export function isPackageAvailable(quota: number, booked: number): boolean {
  return booked < quota;
}

/** Format ukuran file */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Truncate teks dengan ellipsis */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}…`;
}

/** Get inisial dari nama lengkap (untuk avatar) */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n.charAt(0).toUpperCase())
    .join('');
}
