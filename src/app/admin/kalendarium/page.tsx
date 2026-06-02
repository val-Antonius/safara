'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatDate } from '@/lib/utils';


interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  type: 'jamaah' | 'internal'; // jamaah = hijau, internal = emas
  description?: string;
}

export default function KalendariumPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);

  // Form state untuk event baru
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [newEventType, setNewEventType] = useState<'jamaah' | 'internal'>('internal');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Load database events & local storage events
  useEffect(() => {
    const supabase = createClient();
    async function loadEvents() {
      setLoading(true);
      try {
        const [packagesRes, bookingsRes] = await Promise.all([
          supabase.from('packages').select('*').eq('is_active', true),
          supabase.from('bookings').select('*, user:users(full_name), package:packages(name)').not('status', 'eq', 'cancelled'),
        ]);

        const dbEvents: CalendarEvent[] = [];

        // 1. Tambahkan data keberangkatan & kepulangan paket (aktivitas jemaah - Hijau)
        if (packagesRes.data) {
          packagesRes.data.forEach((pkg) => {
            if (pkg.departure_date) {
              dbEvents.push({
                id: `pkg-dep-${pkg.id}`,
                date: pkg.departure_date,
                title: `Keberangkatan: ${pkg.name}`,
                type: 'jamaah',
                description: `Paket ${pkg.type === 'umroh' ? 'Umroh' : 'Haji Khusus'} · Kuota ${pkg.quota} seat`,
              });
            }
            if (pkg.return_date) {
              dbEvents.push({
                id: `pkg-ret-${pkg.id}`,
                date: pkg.return_date,
                title: `Kepulangan: ${pkg.name}`,
                type: 'jamaah',
                description: `Batas akhir kepulangan jemaah`,
              });
            }
          });
        }

        // 2. Tambahkan data batas bayar DP (aktivitas internal - Emas)
        if (bookingsRes.data) {
          bookingsRes.data.forEach((booking) => {
            if (booking.status === 'pending_payment') {
              const bookedDate = new Date(booking.booked_at);
              // Batas bayar DP 3 hari setelah booking
              const limitDate = new Date(bookedDate.getTime() + 3 * 24 * 60 * 60 * 1000);
              const limitStr = limitDate.toISOString().split('T')[0];

              dbEvents.push({
                id: `bk-limit-${booking.id}`,
                date: limitStr,
                title: `Batas Bayar DP: ${booking.booking_code}`,
                type: 'internal',
                description: `Jemaah: ${booking.user?.full_name ?? '-'} · Paket: ${booking.package?.name ?? '-'}`,
              });
            }
          });
        }

        // 3. Tambahkan custom local events
        const localData = localStorage.getItem('safara_custom_events');
        const customEvents: CalendarEvent[] = localData ? JSON.parse(localData) : [];

        setEvents([...dbEvents, ...customEvents]);
      } catch (err) {
        console.error('Gagal memuat event kalender:', err);
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, []);

  // Simpan custom event
  function handleAddEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!newEventTitle.trim()) return;

    const newEvent: CalendarEvent = {
      id: `custom-${Date.now()}`,
      date: selectedDate,
      title: newEventTitle,
      type: newEventType,
      description: newEventDesc || undefined,
    };

    const updatedEvents = [...events, newEvent];
    setEvents(updatedEvents);

    // Save to local storage
    const localData = localStorage.getItem('safara_custom_events');
    const customEvents: CalendarEvent[] = localData ? JSON.parse(localData) : [];
    customEvents.push(newEvent);
    localStorage.setItem('safara_custom_events', JSON.stringify(customEvents));

    // Clear form
    setNewEventTitle('');
    setNewEventDesc('');
  }

  // Hapus custom event
  function handleDeleteEvent(id: string) {
    if (!confirm('Apakah Anda yakin ingin menghapus aktivitas ini?')) return;
    setEvents(events.filter((ev) => ev.id !== id));

    const localData = localStorage.getItem('safara_custom_events');
    if (localData) {
      const customEvents: CalendarEvent[] = JSON.parse(localData);
      const filtered = customEvents.filter((ev) => ev.id !== id);
      localStorage.setItem('safara_custom_events', JSON.stringify(filtered));
    }
  }

  // Navigasi bulan
  function prevMonth() {
    setCurrentDate(new Date(year, month - 1, 1));
  }

  function nextMonth() {
    setCurrentDate(new Date(year, month + 1, 1));
  }

  // Hitung tanggal kalender
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7; // index 0 = Senin, 6 = Minggu
  const prevDaysInMonth = new Date(year, month, 0).getDate();

  const calendarCells = [];

  // Padding hari bulan sebelumnya
  for (let i = firstDayIndex; i > 0; i--) {
    const day = prevDaysInMonth - i + 1;
    const dateStr = new Date(year, month - 1, day).toISOString().split('T')[0];
    calendarCells.push({ day, currentMonth: false, dateStr });
  }

  // Hari bulan sekarang
  for (let i = 1; i <= daysInMonth; i++) {
    const d = new Date(year, month, i);
    // Hindari pergeseran zona waktu
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    calendarCells.push({ day: i, currentMonth: true, dateStr });
  }

  // Padding hari bulan berikutnya (menggenapi total grid menjadi 42 sel)
  const remainingCells = 42 - calendarCells.length;
  for (let i = 1; i <= remainingCells; i++) {
    const dateStr = new Date(year, month + 1, i).toISOString().split('T')[0];
    calendarCells.push({ day: i, currentMonth: false, dateStr });
  }

  // Filter event hari terpilih
  const selectedEvents = events
    .filter((e) => e.date === selectedDate)
    .sort((a, b) => {
      if (a.type === b.type) return 0;
      return a.type === 'jamaah' ? -1 : 1;
    });

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
          Kalendarium Operasional
        </h1>
        <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)' }}>
          Kelola jadwal keberangkatan, batas pembayaran, dan agenda internal Safara.
        </p>
      </div>

      <div className="booking-detail-grid">
        {/* Main Calendar Card */}
        <div className="widget-card" style={{ padding: 'var(--space-4)' }}>
          {/* Calendar Controller */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-5)' }}>
            <h2 style={{ fontSize: 'var(--text-heading-md)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)' }}>
              {currentDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
            </h2>
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <button onClick={prevMonth} className="btn btn--dashboard-outline btn--sm" id="cal-prev-month">
                ←
              </button>
              <button onClick={() => setCurrentDate(new Date())} className="btn btn--dashboard-outline btn--sm" id="cal-today">
                Bulan Ini
              </button>
              <button onClick={nextMonth} className="btn btn--dashboard-outline btn--sm" id="cal-next-month">
                →
              </button>
            </div>
          </div>

          {/* Days Name Header */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', textAlign: 'center', marginBottom: '8px' }}>
            {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day) => (
              <span key={day} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                {day}
              </span>
            ))}
          </div>

          {/* Calendar Day Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
            {calendarCells.map(({ day, currentMonth, dateStr }, index) => {
              const cellEvents = events.filter((e) => e.date === dateStr);
              const hasJamaah = cellEvents.some((e) => e.type === 'jamaah');
              const hasInternal = cellEvents.some((e) => e.type === 'internal');
              const isSelected = selectedDate === dateStr;
              const isToday = new Date().toISOString().split('T')[0] === dateStr;

              return (
                <button
                  key={index}
                  onClick={() => setSelectedDate(dateStr)}
                  style={{
                    height: '60px',
                    padding: '6px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    background: isSelected
                      ? 'var(--color-forest-50)'
                      : currentMonth
                      ? 'white'
                      : 'var(--color-ivory-warm)',
                    border: isSelected
                      ? '1px solid var(--color-forest-500)'
                      : '1px solid var(--color-border-light)',
                    borderRadius: 'var(--radius-sm)',
                    opacity: currentMonth ? 1 : 0.4,
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'all 0.15s ease',
                  }}
                  id={`cal-cell-${dateStr}`}
                >
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: isToday || isSelected ? 'bold' : 'normal',
                      color: isToday
                        ? 'white'
                        : isSelected
                        ? 'var(--color-forest-800)'
                        : 'var(--color-text-primary)',
                      background: isToday ? 'var(--color-forest-800)' : 'transparent',
                      width: isToday ? '20px' : 'auto',
                      height: isToday ? '20px' : 'auto',
                      borderRadius: isToday ? '50%' : '0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {day}
                  </span>

                  {/* Indicators */}
                  <div style={{ display: 'flex', gap: '2px', width: '100%', height: '3px', marginTop: '2px' }}>
                    {hasJamaah && (
                      <div
                        style={{
                          flex: 1,
                          background: 'var(--color-success-icon)',
                          borderRadius: '1px',
                        }}
                        title="Aktivitas Jemaah"
                      />
                    )}
                    {hasInternal && (
                      <div
                        style={{
                          flex: 1,
                          background: 'var(--color-gold-500)',
                          borderRadius: '1px',
                        }}
                        title="Aktivitas Internal"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sidebar: Detail & Tambah Event */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Detail Event Card */}
          <div className="widget-card">
            <div className="widget-card__header">
              <span className="widget-card__title">Agenda {formatDate(selectedDate)}</span>
            </div>

            {loading ? (
              <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)' }}>Memuat agenda...</p>
            ) : selectedEvents.length === 0 ? (
              <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)', padding: 'var(--space-2) 0' }}>
                Tidak ada agenda kegiatan pada tanggal ini.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {selectedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      padding: 'var(--space-3)',
                      background: 'white',
                      borderLeft: `4px solid ${
                        ev.type === 'jamaah' ? 'var(--color-success-icon)' : 'var(--color-gold-500)'
                      }`,
                      borderRadius: 'var(--radius-sm)',
                      boxShadow: 'var(--shadow-xs)',
                      position: 'relative',
                    }}
                  >
                    <p style={{ fontWeight: 'var(--font-weight-semibold)', fontSize: 'var(--text-body-sm)', color: 'var(--color-text-primary)' }}>
                      {ev.title}
                    </p>
                    {ev.description && (
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                        {ev.description}
                      </p>
                    )}
                    {ev.id.startsWith('custom-') && (
                      <button
                        onClick={() => handleDeleteEvent(ev.id)}
                        style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          color: 'var(--color-urgent-icon)',
                          fontSize: '10px',
                          cursor: 'pointer',
                        }}
                        title="Hapus event"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tambah Event Card */}
          <div className="widget-card">
            <div className="widget-card__header">
              <span className="widget-card__title">Tambah Agenda</span>
            </div>

            <form onSubmit={handleAddEvent} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div>
                <label className="input-label" htmlFor="ev-title">Judul Kegiatan</label>
                <input
                  id="ev-title"
                  type="text"
                  className="input"
                  placeholder="Nama kegiatan..."
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="input-label" htmlFor="ev-desc">Deskripsi</label>
                <textarea
                  id="ev-desc"
                  className="input"
                  placeholder="Catatan tambahan..."
                  rows={2}
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                />
              </div>

              <div>
                <label className="input-label" htmlFor="ev-type">Jenis Kegiatan</label>
                <select
                  id="ev-type"
                  className="input"
                  value={newEventType}
                  onChange={(e) => setNewEventType(e.target.value as 'jamaah' | 'internal')}
                >
                  <option value="internal">Aktivitas Internal (Emas)</option>
                  <option value="jamaah">Aktivitas Jemaah (Hijau)</option>
                </select>
              </div>

              <button type="submit" className="btn btn--dashboard-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 'var(--space-2)' }}>
                Simpan Agenda
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
