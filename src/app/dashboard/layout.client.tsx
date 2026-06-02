'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { getInitials } from '@/lib/utils';
import type { User } from '@/types';

const jamaahNavItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/dashboard',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
      </svg>
    ),
  },
  {
    id: 'detail',
    label: 'Detail Paket',
    href: '/dashboard/detail',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
  },
  {
    id: 'dokumen',
    label: 'Dokumen',
    href: '/dashboard/dokumen',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
      </svg>
    ),
  },
  {
    id: 'pembayaran',
    label: 'Invoice & Pembayaran',
    href: '/dashboard/pembayaran',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
      </svg>
    ),
  },
  {
    id: 'notifikasi',
    label: 'Notifikasi',
    href: '/dashboard/notifikasi',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
      </svg>
    ),
  },
];

interface DashboardLayoutClientProps {
  user: User;
  unreadCount: number;
  children: React.ReactNode;
}

export function DashboardLayoutClient({
  user,
  unreadCount,
  children,
}: DashboardLayoutClientProps) {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="dashboard-layout">
      <Sidebar
        user={user}
        unreadCount={unreadCount}
        navItems={jamaahNavItems}
        onLogout={() => router.push('/')}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <main className="dashboard-main">
        {/* Header untuk tampilan Mobile */}
        <header className="dashboard-mobile-header">
          <button
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Buka Menu"
            style={{ color: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            id="mobile-sidebar-toggle"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="18" x2="20" y2="18" />
            </svg>
          </button>
          
          <Link href="/" aria-label="Safara — Kembali ke beranda" style={{ color: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', textDecoration: 'none' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 'bold', lineHeight: '1.1' }}>
              Sa<em style={{ color: 'var(--color-gold-400)', fontStyle: 'italic' }}>fara</em>
            </span>
            <span style={{ fontSize: '8px', color: 'var(--color-text-inverse-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '2px', fontWeight: 'var(--font-weight-regular)', opacity: 0.8 }}>
              Kembali ke Beranda
            </span>
          </Link>

          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: 'var(--color-gold-500)',
              color: 'var(--color-forest-800)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '11px',
              fontWeight: 'bold',
            }}
            aria-hidden="true"
          >
            {getInitials(user.full_name)}
          </div>
        </header>

        <div className="dashboard-content page-enter">
          {children}
        </div>
      </main>
    </div>
  );
}

