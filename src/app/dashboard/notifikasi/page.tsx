'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRealtimeNotifications } from '@/hooks/useRealtimeStatus';
import type { Notification, NotificationType } from '@/types';

const TYPE_ICON: Record<NotificationType, React.ReactNode> = {
  payment_verified: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
    </svg>
  ),
  document_revision: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    </svg>
  ),
  document_verified: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  ),
  status_update: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  departure_reminder: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21 4 19.5 2.5c-1.5-1.5-3.5-1.5-5 0L11 6 2.8 4.2l-2 1.9L6 11 4 13l-3-1-1 1 4 5 5 4 1-1-1-3 2-2 4.9 5.2 1.9-2z"/>
    </svg>
  ),
  general: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
};

const TYPE_BG: Record<NotificationType, string> = {
  payment_verified:  'var(--color-success-bg)',
  document_revision: 'var(--color-urgent-bg)',
  document_verified: 'var(--color-success-bg)',
  status_update:     'var(--color-info-bg)',
  departure_reminder:'var(--color-warning-bg)',
  general:           'var(--color-ivory-soft)',
};

const TYPE_COLOR: Record<NotificationType, string> = {
  payment_verified:  'var(--color-success-icon)',
  document_revision: 'var(--color-urgent-icon)',
  document_verified: 'var(--color-success-icon)',
  status_update:     'var(--color-info-icon)',
  departure_reminder:'var(--color-warning-icon)',
  general:           'var(--color-text-muted)',
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Baru saja';
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return `${days} hari lalu`;
}

export default function NotifikasiPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    setUserId(user.id);

    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    setNotifications((data as Notification[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  // Realtime subscription
  useRealtimeNotifications(userId, fetchNotifications);

  async function markAllRead() {
    const supabase = createClient();
    if (!userId) return;
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    fetchNotifications();
  }

  async function markRead(id: string) {
    const supabase = createClient();
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-6)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
            Notifikasi
          </h1>
          {unreadCount > 0 && (
            <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)' }}>
              {unreadCount} notifikasi belum dibaca
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="btn btn--dashboard-outline btn--sm"
            id="mark-all-read-btn"
          >
            Tandai Semua Dibaca
          </button>
        )}
      </div>

      {/* List */}
      <div
        className="widget-card"
        style={{ padding: 0, overflow: 'hidden' }}
        role="feed"
        aria-label="Daftar notifikasi"
        aria-busy={loading}
      >
        {loading ? (
          <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
            <div className="skeleton" style={{ height: '60px', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-3)' }} />
            <div className="skeleton" style={{ height: '60px', borderRadius: 'var(--radius-md)' }} />
          </div>
        ) : notifications.length === 0 ? (
          <div style={{ padding: 'var(--space-10)', textAlign: 'center' }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-body-sm)' }}>
              Belum ada notifikasi
            </p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              className={`notification-item${!notif.is_read ? ' notification-item--unread' : ''}`}
              onClick={() => !notif.is_read && markRead(notif.id)}
              role="article"
              aria-label={notif.title}
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') markRead(notif.id); }}
            >
              {/* Icon */}
              <div
                className="notification-item__icon"
                style={{
                  background: TYPE_BG[notif.type] ?? 'var(--color-ivory-soft)',
                  color: TYPE_COLOR[notif.type] ?? 'var(--color-text-muted)',
                }}
                aria-hidden="true"
              >
                {TYPE_ICON[notif.type]}
              </div>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p className="notification-item__title">
                  {notif.title}
                  {!notif.is_read && (
                    <span
                      aria-hidden="true"
                      style={{
                        display: 'inline-block',
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        background: 'var(--color-gold-500)',
                        marginLeft: 'var(--space-2)',
                        verticalAlign: 'middle',
                      }}
                    />
                  )}
                </p>
                <p className="notification-item__body">{notif.body}</p>
                <p className="notification-item__time">{timeAgo(notif.created_at)}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
