import type { StatusVariant } from '@/types';

interface KPICardProps {
  label: string;
  value: number | string;
  subLabel?: string;
  variant: StatusVariant;
  icon?: React.ReactNode;
  id?: string;
}

const variantColors: Record<StatusVariant, string> = {
  success: 'var(--color-success-icon)',
  warning: 'var(--color-warning-icon)',
  urgent:  'var(--color-urgent-icon)',
  info:    'var(--color-info-icon)',
  neutral: 'var(--color-ivory-stone)',
};

const variantTextColors: Record<StatusVariant, string> = {
  success: 'var(--color-success-text)',
  warning: 'var(--color-warning-text)',
  urgent:  'var(--color-urgent-text)',
  info:    'var(--color-info-text)',
  neutral: 'var(--color-text-secondary)',
};

/**
 * KPICard — Sesuai DesignRules.md §9.3
 * - Accent bar 3px di atas card (bukan border penuh)
 * - Angka KPI 28px bold, warna mengikuti status
 */
export function KPICard({ label, value, subLabel, variant, icon, id }: KPICardProps) {
  const accentColor = variantColors[variant];
  const valueColor = variantTextColors[variant];

  return (
    <div className="kpi-card" id={id} role="region" aria-label={label}>
      {/* Accent bar */}
      <div className="kpi-card__accent" style={{ background: accentColor }} aria-hidden="true" />

      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <p className="kpi-card__label">{label}</p>
        {icon && (
          <span style={{ color: accentColor, opacity: 0.8, marginTop: 'var(--space-1)' }} aria-hidden="true">
            {icon}
          </span>
        )}
      </div>

      {/* Value */}
      <p className="kpi-card__value" style={{ color: valueColor }}>
        {value}
      </p>

      {/* Sub-label */}
      {subLabel && <p className="kpi-card__sublabel">{subLabel}</p>}
    </div>
  );
}
