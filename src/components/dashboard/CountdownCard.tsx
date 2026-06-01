'use client';

import { useCountdown } from '@/hooks/useCountdown';

interface CountdownCardProps {
  packageName: string;
  bookedAt: string;
  bookingCode: string;
}

/**
 * CountdownCard — Sesuai DesignRules.md §9.7
 * Background: forest-800
 * Angka: gold-400
 * Label: text-inverse-muted
 */
export function CountdownCard({ packageName, bookedAt, bookingCode }: CountdownCardProps) {
  const countdown = useCountdown(bookedAt);

  return (
    <div className="countdown-card" role="timer" aria-label="Waktu tersisa untuk pembayaran">
      <p className="countdown-card__package">{packageName}</p>
      <p className="countdown-card__label">
        {countdown.isExpired
          ? 'Batas waktu pembayaran telah berakhir'
          : 'Batas waktu pembayaran DP'
        }
      </p>

      {!countdown.isExpired ? (
        <div className="countdown-card__timer" aria-live="polite">
          <div className="countdown-card__unit">
            <p className="countdown-card__value" aria-label={`${countdown.days} hari`}>
              {String(countdown.days).padStart(2, '0')}
            </p>
            <p className="countdown-card__unit-label">Hari</p>
          </div>

          <span className="countdown-card__separator" aria-hidden="true">:</span>

          <div className="countdown-card__unit">
            <p className="countdown-card__value" aria-label={`${countdown.hours} jam`}>
              {String(countdown.hours).padStart(2, '0')}
            </p>
            <p className="countdown-card__unit-label">Jam</p>
          </div>

          <span className="countdown-card__separator" aria-hidden="true">:</span>

          <div className="countdown-card__unit">
            <p className="countdown-card__value" aria-label={`${countdown.minutes} menit`}>
              {String(countdown.minutes).padStart(2, '0')}
            </p>
            <p className="countdown-card__unit-label">Menit</p>
          </div>

          <span className="countdown-card__separator" aria-hidden="true">:</span>

          <div className="countdown-card__unit">
            <p className="countdown-card__value" aria-label={`${countdown.seconds} detik`}>
              {String(countdown.seconds).padStart(2, '0')}
            </p>
            <p className="countdown-card__unit-label">Detik</p>
          </div>
        </div>
      ) : (
        <div
          style={{
            padding: 'var(--space-3) var(--space-4)',
            background: 'rgba(224,123,84,0.15)',
            borderRadius: 'var(--radius-md)',
            color: '#F0B8A0',
            fontSize: 'var(--text-body-sm)',
            marginTop: 'var(--space-2)',
          }}
        >
          Hubungi admin untuk informasi lebih lanjut mengenai booking Anda.
        </div>
      )}

      <p
        style={{
          fontSize: 'var(--text-label)',
          color: 'var(--color-text-inverse-muted)',
          marginTop: 'var(--space-4)',
          textTransform: 'uppercase',
          letterSpacing: 'var(--tracking-wide)',
        }}
      >
        Kode: {bookingCode}
      </p>
    </div>
  );
}
