import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Safara — Perjalanan Ibadah Umroh & Haji Khusus Terpercaya',
  description:
    'Safara hadir menemani perjalanan ibadah Umroh dan Haji Khusus Anda dengan pelayanan amanah, transparan, dan penuh perhatian. Temukan paket terbaik untuk perjalanan suci Anda.',
};

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
