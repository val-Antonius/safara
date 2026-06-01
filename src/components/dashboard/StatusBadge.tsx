import type { StatusVariant } from '@/types';
import { getStatusLabel, getStatusVariant } from '@/lib/utils';
import type { BookingStatus } from '@/types';

interface StatusBadgeProps {
  status: BookingStatus;
  className?: string;
}

interface BadgeProps {
  variant: StatusVariant;
  label: string;
  className?: string;
}

/**
 * Badge — Komponen dasar untuk semua badge status
 * Sesuai DesignRules.md §9.5: pill shape, 10-11px bold
 */
export function Badge({ variant, label, className = '' }: BadgeProps) {
  return (
    <span className={`badge badge--${variant} ${className}`} role="status">
      {label}
    </span>
  );
}

/**
 * StatusBadge — Badge khusus untuk booking status
 * Auto-mapping dari BookingStatus ke label + variant
 */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const label = getStatusLabel(status);
  const variant = getStatusVariant(status);

  return <Badge variant={variant} label={label} className={className} />;
}
