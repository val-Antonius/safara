'use client';

import { useState, useEffect, useCallback } from 'react';
import { calculateCountdown, getDPDeadline } from '@/lib/utils';
import type { CountdownValue } from '@/lib/utils';

/**
 * useCountdown — Countdown timer untuk batas bayar DP
 * Sesuai SystemRules.md: batas pembayaran 3×24 jam dari booked_at
 */
export function useCountdown(bookedAt: string): CountdownValue {
  const [countdown, setCountdown] = useState<CountdownValue>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  const updateCountdown = useCallback(() => {
    const deadline = getDPDeadline(bookedAt);
    setCountdown(calculateCountdown(deadline));
  }, [bookedAt]);

  useEffect(() => {
    // Update segera
    updateCountdown();

    // Update setiap detik
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [updateCountdown]);

  return countdown;
}
