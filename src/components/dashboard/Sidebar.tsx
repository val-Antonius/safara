'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { getInitials } from '@/lib/utils';
import type { User } from '@/types';

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
}

interface SidebarProps {
  user: User;
  unreadCount?: number;
  navItems: NavItem[];
  onLogout?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

/**
 * Sidebar Dashboard — Background solid forest-800 (bukan glass)
 * Sesuai DesignRules.md §9.1
 */
export function Sidebar({ user, unreadCount = 0, navItems, onLogout, isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    if (onLogout) onLogout();
    window.location.href = '/';
  }

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.4)',
            zIndex: 99,
          }}
          role="presentation"
        />
      )}
      <aside className={`sidebar${isOpen ? ' sidebar--mobile-open' : ''}`} role="navigation" aria-label="Navigasi dashboard">
      {/* Brand */}
      <div className="sidebar__brand" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
        <Link href="/" aria-label="Safara — Kembali ke beranda" style={{ display: 'block', textDecoration: 'none' }}>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.5rem',
              color: 'var(--color-text-inverse)',
              letterSpacing: 'var(--tracking-wide)',
              display: 'block',
              lineHeight: '1.1',
            }}
          >
            Sa<em style={{ color: 'var(--color-gold-400)', fontStyle: 'italic' }}>fara</em>
          </span>
          <span
            style={{
              display: 'block',
              fontSize: '10px',
              color: 'var(--color-text-inverse-muted)',
              letterSpacing: 'var(--tracking-wide)',
              textTransform: 'uppercase',
              marginTop: '4px',
              fontWeight: 'var(--font-weight-regular)',
              opacity: 0.8,
            }}
          >
            ← Kembali ke Beranda
          </span>
        </Link>
      </div>

      {/* User row */}
      <div className="sidebar__user">
        <div className="sidebar__avatar" aria-label={`Avatar ${user.full_name}`}>
          {getInitials(user.full_name)}
        </div>
        <div style={{ overflow: 'hidden' }}>
          <p className="sidebar__user-name" title={user.full_name}>
            {user.full_name}
          </p>
          <p className="sidebar__user-role">
            {user.role === 'jamaah' ? 'Jemaah' : user.role === 'admin' ? 'Admin' : 'Staf'}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar__nav" aria-label="Menu utama">
        {navItems.map((item) => {
          const isActive = pathname === item.href ||
            (item.href !== '/dashboard' && item.href !== '/admin' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.id}
              href={item.href}
              className={`sidebar__nav-item${isActive ? ' sidebar__nav-item--active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              id={`nav-${item.id}`}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span className="sidebar__nav-badge" aria-label={`${item.badge} belum dibaca`}>
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              ) : null}
              {item.label === 'Notifikasi' && unreadCount > 0 ? (
                <span className="sidebar__nav-badge" aria-label={`${unreadCount} notifikasi belum dibaca`}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* Footer — Logout */}
      <div className="sidebar__footer">
        <button
          onClick={handleLogout}
          className="sidebar__nav-item"
          id="sidebar-logout-btn"
          style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}
        >
          <span aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </span>
          <span>Keluar</span>
        </button>
      </div>
    </aside>
    </>
  );
}
