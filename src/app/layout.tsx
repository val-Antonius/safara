import type { Metadata } from 'next';
import '@/styles/global.css';

export const metadata: Metadata = {
  title: {
    default: 'Safara — Perjalanan Ibadah Umroh & Haji Khusus',
    template: '%s | Safara',
  },
  description:
    'Safara hadir untuk menemani setiap langkah perjalanan ibadah Umroh dan Haji Khusus Anda — dengan pelayanan amanah, transparan, dan penuh perhatian.',
  keywords: [
    'umroh',
    'haji khusus',
    'perjalanan ibadah',
    'PPIU',
    'travel umroh terpercaya',
    'safara',
  ],
  authors: [{ name: 'Safara' }],
  creator: 'Safara',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Safara',
    title: 'Safara — Perjalanan Ibadah Umroh & Haji Khusus',
    description:
      'Safara hadir untuk menemani setiap langkah perjalanan ibadah Umroh dan Haji Khusus Anda.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
