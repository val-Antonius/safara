import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { DashboardLayoutClient } from './layout.client';
import type { User } from '@/types';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    redirect('/login');
  }

  // Ambil profil user
  const { data: userData } = await supabase
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .single();

  if (!userData) {
    redirect('/login');
  }

  const user = userData as User;

  // Jika admin/staff mencoba akses dashboard jemaah, redirect ke admin
  if (user.role === 'admin' || user.role === 'staff') {
    redirect('/admin');
  }

  // Hitung unread notifications
  const { count: unreadCount } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', authUser.id)
    .eq('is_read', false);

  return (
    <DashboardLayoutClient user={user} unreadCount={unreadCount ?? 0}>
      {children}
    </DashboardLayoutClient>
  );
}
