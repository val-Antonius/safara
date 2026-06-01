import { redirect, notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { BookingDetailClient } from './page.client';
import type { Booking, Package, User, Payment, Document, JamaahStatusLog } from '@/types';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `Detail Booking ${id.slice(0, 8)}...` };
}

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) redirect('/login');

  const { data: currentUserData } = await supabase
    .from('users')
    .select('role')
    .eq('id', authUser.id)
    .single();

  if (!currentUserData || currentUserData.role === 'jamaah') redirect('/dashboard');

  // Fetch booking dengan semua relasi
  const { data: booking, error } = await supabase
    .from('bookings')
    .select(`
      *,
      user:users(*),
      package:packages(*),
      payments(*),
      documents(*),
      status_log:jamaah_status_log(*)
    `)
    .eq('id', id)
    .single();

  if (error || !booking) notFound();

  return (
    <BookingDetailClient
      booking={booking as Booking & {
        user: User;
        package: Package;
        payments: Payment[];
        documents: Document[];
        status_log: JamaahStatusLog[];
      }}
      currentUserId={authUser.id}
      currentUserRole={currentUserData.role}
    />
  );
}
