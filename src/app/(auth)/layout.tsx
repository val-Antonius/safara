import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Masuk atau Daftar',
  description: 'Masuk ke akun Safara Anda atau daftar untuk mulai merencanakan perjalanan ibadah.',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-layout">
      {children}
    </div>
  );
}
