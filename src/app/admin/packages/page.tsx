'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatRupiah, formatDateShort } from '@/lib/utils';
import type { Package, Vendor } from '@/types';

export default function CMSPackagesPage() {
  const [activeTab, setActiveTab] = useState<'packages' | 'vendors'>('packages');
  const [packages, setPackages] = useState<Package[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states untuk Paket Baru
  const [pkgName, setPkgName] = useState('');
  const [pkgType, setPkgType] = useState<'umroh' | 'haji_khusus'>('umroh');
  const [pkgCategory, setPkgCategory] = useState<'reguler' | 'vip' | 'furoda'>('reguler');
  const [pkgPriceFull, setPkgPriceFull] = useState('');
  const [pkgPriceDP, setPkgPriceDP] = useState('');
  const [pkgQuota, setPkgQuota] = useState('');
  const [pkgDuration, setPkgDuration] = useState('');
  const [pkgDeparture, setPkgDeparture] = useState('');
  const [pkgReturn, setPkgReturn] = useState('');
  const [pkgHotelMakkah, setPkgHotelMakkah] = useState('');
  const [pkgHotelMadinah, setPkgHotelMadinah] = useState('');
  const [pkgAirline, setPkgAirline] = useState('');

  // Form states untuk Vendor Baru
  const [vendorName, setVendorName] = useState('');
  const [vendorCategory, setVendorCategory] = useState<'airline' | 'hotel' | 'visa' | 'vaccine' | 'transport' | 'insurance' | 'other'>('other');
  const [vendorCountry, setVendorCountry] = useState('');
  const [vendorCity, setVendorCity] = useState('');
  const [vendorContactName, setVendorContactName] = useState('');
  const [vendorContactPhone, setVendorContactPhone] = useState('');
  const [vendorContactEmail, setVendorContactEmail] = useState('');
  const [vendorNotes, setVendorNotes] = useState('');

  // Modal / form toggle
  const [showPkgForm, setShowPkgForm] = useState(false);
  const [showVendorForm, setShowVendorForm] = useState(false);

  const supabase = useMemo(() => createClient(), []);

  // Load data
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pkgsRes, vendsRes] = await Promise.all([
        supabase.from('packages').select('*').order('created_at', { ascending: false }),
        supabase.from('vendors').select('*').order('created_at', { ascending: false }),
      ]);

      if (pkgsRes.data) setPackages(pkgsRes.data);
      if (vendsRes.data) setVendors(vendsRes.data);
    } catch (err) {
      console.error('Gagal memuat data CMS:', err);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle submit paket baru
  async function handleAddPackage(e: React.FormEvent) {
    e.preventDefault();

    const priceFullNum = Number(pkgPriceFull);
    const priceDPNum = Number(pkgPriceDP);
    const quotaNum = Number(pkgQuota);
    const durationNum = Number(pkgDuration);

    if (!pkgName || !pkgDeparture || !pkgReturn || !priceFullNum || !priceDPNum || !quotaNum || !durationNum) {
      alert('Mohon lengkapi formulir.');
      return;
    }

    // Buat slug sederhana
    const slug = pkgName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString().slice(-4);

    try {
      const { error } = await supabase.from('packages').insert({
        name: pkgName,
        slug,
        type: pkgType,
        category: pkgCategory,
        price_full: priceFullNum,
        price_dp: priceDPNum,
        quota: quotaNum,
        duration_days: durationNum,
        departure_date: pkgDeparture,
        return_date: pkgReturn,
        hotel_makkah: pkgHotelMakkah || null,
        hotel_madinah: pkgHotelMadinah || null,
        airline: pkgAirline || null,
        is_active: true,
      });

      if (error) {
        alert(`Error: ${error.message}`);
      } else {
        // Reset form
        setPkgName('');
        setPkgPriceFull('');
        setPkgPriceDP('');
        setPkgQuota('');
        setPkgDuration('');
        setPkgDeparture('');
        setPkgReturn('');
        setPkgHotelMakkah('');
        setPkgHotelMadinah('');
        setPkgAirline('');
        setShowPkgForm(false);
        // Reload
        loadData();
      }
    } catch (err) {
      console.error(err);
      alert('Gagal menambahkan paket.');
    }
  }

  // Handle submit vendor baru
  async function handleAddVendor(e: React.FormEvent) {
    e.preventDefault();

    if (!vendorName) {
      alert('Nama vendor diperlukan.');
      return;
    }

    try {
      const { error } = await supabase.from('vendors').insert({
        name: vendorName,
        category: vendorCategory,
        country: vendorCountry || null,
        city: vendorCity || null,
        contact_person: vendorContactName || null,
        contact_phone: vendorContactPhone || null,
        contact_email: vendorContactEmail || null,
        notes: vendorNotes || null,
        status: 'active',
      });

      if (error) {
        alert(`Error: ${error.message}`);
      } else {
        // Reset form
        setVendorName('');
        setVendorCountry('');
        setVendorCity('');
        setVendorContactName('');
        setVendorContactPhone('');
        setVendorContactEmail('');
        setVendorNotes('');
        setShowVendorForm(false);
        // Reload
        loadData();
      }
    } catch (err) {
      console.error(err);
      alert('Gagal menambahkan vendor.');
    }
  }

  // Hitung metrik ringkasan performa paket
  const totalPackages = packages.length;
  const totalSeatsBooked = packages.reduce((sum, p) => sum + (p.booked_count ?? 0), 0);
  const totalSeatsQuota = packages.reduce((sum, p) => sum + (p.quota ?? 0), 0);
  const totalRemainingSeats = totalSeatsQuota - totalSeatsBooked;
  const estimatedRevenue = packages.reduce((sum, p) => sum + ((p.booked_count ?? 0) * Number(p.price_full)), 0);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-6)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
            CMS Paket & Vendor
          </h1>
          <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)' }}>
            Kelola katalog penawaran perjalanan ibadah dan data mitra pihak ketiga.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="detail-tabs">
        <button
          onClick={() => setActiveTab('packages')}
          style={{
            padding: 'var(--space-3) var(--space-4)',
            fontSize: 'var(--text-body-sm)',
            fontWeight: activeTab === 'packages' ? 'var(--font-weight-semibold)' : 'var(--font-weight-regular)',
            color: activeTab === 'packages' ? 'var(--color-forest-800)' : 'var(--color-text-muted)',
            borderTop: 'none',
            borderRight: 'none',
            borderLeft: 'none',
            borderBottom: activeTab === 'packages' ? '2px solid var(--color-forest-800)' : '2px solid transparent',
            cursor: 'pointer',
            background: 'none',
            flexShrink: 0,
          }}
          id="cms-tab-packages"
        >
          Daftar Paket ({packages.length})
        </button>
        <button
          onClick={() => setActiveTab('vendors')}
          style={{
            padding: 'var(--space-3) var(--space-4)',
            fontSize: 'var(--text-body-sm)',
            fontWeight: activeTab === 'vendors' ? 'var(--font-weight-semibold)' : 'var(--font-weight-regular)',
            color: activeTab === 'vendors' ? 'var(--color-forest-800)' : 'var(--color-text-muted)',
            borderTop: 'none',
            borderRight: 'none',
            borderLeft: 'none',
            borderBottom: activeTab === 'vendors' ? '2px solid var(--color-forest-800)' : '2px solid transparent',
            cursor: 'pointer',
            background: 'none',
            flexShrink: 0,
          }}
          id="cms-tab-vendors"
        >
          Kelola Vendor ({vendors.length})
        </button>
      </div>

      {/* TAB 1: PACKAGES */}
      {activeTab === 'packages' && (
        <div>
          {/* Performance Summary Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 'var(--space-4)',
              marginBottom: 'var(--space-6)',
            }}
          >
            <div className="widget-card" style={{ borderTop: '3px solid var(--color-forest-500)', background: 'white' }}>
              <p style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--color-text-muted)', letterSpacing: 'var(--tracking-wide)' }}>Total Paket</p>
              <p style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'bold', color: 'var(--color-forest-800)', marginTop: '4px' }}>{totalPackages}</p>
            </div>
            <div className="widget-card" style={{ borderTop: '3px solid var(--color-success-icon)', background: 'white' }}>
              <p style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--color-text-muted)', letterSpacing: 'var(--tracking-wide)' }}>Total Seat Terisi</p>
              <p style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'bold', color: 'var(--color-success-text)', marginTop: '4px' }}>{totalSeatsBooked} seat</p>
            </div>
            <div className="widget-card" style={{ borderTop: '3px solid var(--color-warning-icon)', background: 'white' }}>
              <p style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--color-text-muted)', letterSpacing: 'var(--tracking-wide)' }}>Total Sisa Seat</p>
              <p style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'bold', color: 'var(--color-warning-text)', marginTop: '4px' }}>{totalRemainingSeats} seat</p>
            </div>
            <div className="widget-card" style={{ borderTop: '3px solid var(--color-gold-500)', background: 'white' }}>
              <p style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--color-text-muted)', letterSpacing: 'var(--tracking-wide)' }}>Estimasi Revenue</p>
              <p style={{ fontSize: 'var(--text-heading-md)', fontWeight: 'bold', color: 'var(--color-gold-600)', marginTop: '4px' }}>{formatRupiah(estimatedRevenue)}</p>
            </div>
          </div>

          {/* Form Tambah Paket */}
          {showPkgForm ? (
            <div className="widget-card" style={{ marginBottom: 'var(--space-6)' }}>
              <div className="widget-card__header">
                <span className="widget-card__title">Buat Paket Perjalanan Baru</span>
                <button onClick={() => setShowPkgForm(false)} className="btn btn--dashboard-outline btn--sm">
                  Batal
                </button>
              </div>

              <form onSubmit={handleAddPackage} className="booking-info-grid" style={{ gap: 'var(--space-4)' }}>
                <div>
                  <label className="input-label" htmlFor="pkg-name">Nama Paket</label>
                  <input id="pkg-name" className="input" type="text" placeholder="Contoh: Umroh Reguler Juni 2025" value={pkgName} onChange={(e) => setPkgName(e.target.value)} required />
                </div>
                <div>
                  <label className="input-label" htmlFor="pkg-type">Tipe Perjalanan</label>
                  <select id="pkg-type" className="input" value={pkgType} onChange={(e) => setPkgType(e.target.value as 'umroh' | 'haji_khusus')}>
                    <option value="umroh">Umroh</option>
                    <option value="haji_khusus">Haji Khusus</option>
                  </select>
                </div>
                <div>
                  <label className="input-label" htmlFor="pkg-cat">Kategori</label>
                  <select id="pkg-cat" className="input" value={pkgCategory} onChange={(e) => setPkgCategory(e.target.value as 'reguler' | 'vip' | 'furoda')}>
                    <option value="reguler">Reguler</option>
                    <option value="vip">VIP</option>
                    <option value="furoda">Furoda</option>
                  </select>
                </div>
                <div>
                  <label className="input-label" htmlFor="pkg-price-full">Harga Penuh (Rupiah)</label>
                  <input id="pkg-price-full" className="input" type="number" placeholder="Contoh: 35000000" value={pkgPriceFull} onChange={(e) => setPkgPriceFull(e.target.value)} required />
                </div>
                <div>
                  <label className="input-label" htmlFor="pkg-price-dp">DP Minimum (Rupiah)</label>
                  <input id="pkg-price-dp" className="input" type="number" placeholder="Contoh: 10000000" value={pkgPriceDP} onChange={(e) => setPkgPriceDP(e.target.value)} required />
                </div>
                <div>
                  <label className="input-label" htmlFor="pkg-quota">Kuota (Seat)</label>
                  <input id="pkg-quota" className="input" type="number" placeholder="Contoh: 45" value={pkgQuota} onChange={(e) => setPkgQuota(e.target.value)} required />
                </div>
                <div>
                  <label className="input-label" htmlFor="pkg-dur">Durasi (Hari)</label>
                  <input id="pkg-dur" className="input" type="number" placeholder="Contoh: 9" value={pkgDuration} onChange={(e) => setPkgDuration(e.target.value)} required />
                </div>
                <div>
                  <label className="input-label" htmlFor="pkg-dep">Tanggal Keberangkatan</label>
                  <input id="pkg-dep" className="input" type="date" value={pkgDeparture} onChange={(e) => setPkgDeparture(e.target.value)} required />
                </div>
                <div>
                  <label className="input-label" htmlFor="pkg-ret">Tanggal Kepulangan</label>
                  <input id="pkg-ret" className="input" type="date" value={pkgReturn} onChange={(e) => setPkgReturn(e.target.value)} required />
                </div>
                <div>
                  <label className="input-label" htmlFor="pkg-hotel-mak">Hotel Makkah</label>
                  <input id="pkg-hotel-mak" className="input" type="text" placeholder="Contoh: Hilton Suites" value={pkgHotelMakkah} onChange={(e) => setPkgHotelMakkah(e.target.value)} />
                </div>
                <div>
                  <label className="input-label" htmlFor="pkg-hotel-mad">Hotel Madinah</label>
                  <input id="pkg-hotel-mad" className="input" type="text" placeholder="Contoh: Pullman Zamzam" value={pkgHotelMadinah} onChange={(e) => setPkgHotelMadinah(e.target.value)} />
                </div>
                <div>
                  <label className="input-label" htmlFor="pkg-airline">Maskapai</label>
                  <input id="pkg-airline" className="input" type="text" placeholder="Contoh: Saudia Airlines" value={pkgAirline} onChange={(e) => setPkgAirline(e.target.value)} />
                </div>
                <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
                  <button type="submit" className="btn btn--dashboard-primary" id="cms-submit-pkg">
                    Buat Paket
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 'var(--space-4)' }}>
              <button onClick={() => setShowPkgForm(true)} className="btn btn--dashboard-primary" id="cms-btn-add-pkg">
                + Tambah Paket Baru
              </button>
            </div>
          )}

          {/* List Paket */}
          <div className="widget-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nama Paket</th>
                    <th>Keberangkatan</th>
                    <th>Durasi</th>
                    <th>Harga Penuh</th>
                    <th>Seat (Terisi/Total)</th>
                    <th>Kategori</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-8)' }}>Memuat data paket...</td>
                    </tr>
                  ) : packages.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-8)' }}>Belum ada paket perjalanan.</td>
                    </tr>
                  ) : (
                    packages.map((pkg) => (
                      <tr key={pkg.id}>
                        <td style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-text-primary)' }}>{pkg.name}</td>
                        <td>{formatDateShort(pkg.departure_date)}</td>
                        <td>{pkg.duration_days} hari</td>
                        <td style={{ fontWeight: 'var(--font-weight-medium)', color: 'var(--color-forest-800)' }}>{formatRupiah(pkg.price_full)}</td>
                        <td>{pkg.booked_count} / {pkg.quota} seat</td>
                        <td>
                          <span className="badge badge--success" style={{ textTransform: 'uppercase' }}>
                            {pkg.category}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VENDORS */}
      {activeTab === 'vendors' && (
        <div>
          {/* Form Tambah Vendor */}
          {showVendorForm ? (
            <div className="widget-card" style={{ marginBottom: 'var(--space-6)' }}>
              <div className="widget-card__header">
                <span className="widget-card__title">Daftarkan Vendor/Mitra Baru</span>
                <button onClick={() => setShowVendorForm(false)} className="btn btn--dashboard-outline btn--sm">
                  Batal
                </button>
              </div>

              <form onSubmit={handleAddVendor} className="booking-info-grid" style={{ gap: 'var(--space-4)' }}>
                <div>
                  <label className="input-label" htmlFor="vend-name">Nama Vendor / Perusahaan</label>
                  <input id="vend-name" className="input" type="text" placeholder="Contoh: Saudia Airlines Cargo" value={vendorName} onChange={(e) => setVendorName(e.target.value)} required />
                </div>
                <div>
                  <label className="input-label" htmlFor="vend-cat">Kategori Vendor</label>
                  <select id="vend-cat" className="input" value={vendorCategory} onChange={(e) => setVendorCategory(e.target.value as typeof vendorCategory)}>
                    <option value="airline">Maskapai Penerbangan (Airline)</option>
                    <option value="hotel">Akomodasi (Hotel)</option>
                    <option value="visa">Layanan Visa</option>
                    <option value="vaccine">Vaksinasi</option>
                    <option value="transport">Darat / Bus (Transport)</option>
                    <option value="insurance">Asuransi Perjalanan</option>
                    <option value="other">Kategori Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="input-label" htmlFor="vend-country">Negara</label>
                  <input id="vend-country" className="input" type="text" placeholder="Contoh: Indonesia" value={vendorCountry} onChange={(e) => setVendorCountry(e.target.value)} />
                </div>
                <div>
                  <label className="input-label" htmlFor="vend-city">Kota</label>
                  <input id="vend-city" className="input" type="text" placeholder="Contoh: Jakarta" value={vendorCity} onChange={(e) => setVendorCity(e.target.value)} />
                </div>
                <div>
                  <label className="input-label" htmlFor="vend-cp">Contact Person (Nama)</label>
                  <input id="vend-cp" className="input" type="text" placeholder="Contoh: Ahmad" value={vendorContactName} onChange={(e) => setVendorContactName(e.target.value)} />
                </div>
                <div>
                  <label className="input-label" htmlFor="vend-phone">Telepon Contact Person</label>
                  <input id="vend-phone" className="input" type="text" placeholder="Contoh: 0812345678" value={vendorContactPhone} onChange={(e) => setVendorContactPhone(e.target.value)} />
                </div>
                <div>
                  <label className="input-label" htmlFor="vend-email">Email Contact Person</label>
                  <input id="vend-email" className="input" type="email" placeholder="Contoh: ahmad@saudia.com" value={vendorContactEmail} onChange={(e) => setVendorContactEmail(e.target.value)} />
                </div>
                <div>
                  <label className="input-label" htmlFor="vend-notes">Catatan Tambahan</label>
                  <input id="vend-notes" className="input" type="text" placeholder="Catatan internal..." value={vendorNotes} onChange={(e) => setVendorNotes(e.target.value)} />
                </div>
                <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: 'var(--space-2)' }}>
                  <button type="submit" className="btn btn--dashboard-primary" id="cms-submit-vendor">
                    Simpan Vendor
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 'var(--space-4)' }}>
              <button onClick={() => setShowVendorForm(true)} className="btn btn--dashboard-primary" id="cms-btn-add-vendor">
                + Daftarkan Vendor Baru
              </button>
            </div>
          )}

          {/* List Vendor */}
          <div className="widget-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nama Vendor</th>
                    <th>Kategori</th>
                    <th>Lokasi</th>
                    <th>Contact Person</th>
                    <th>Hubungi</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-8)' }}>Memuat data vendor...</td>
                    </tr>
                  ) : vendors.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-8)' }}>Belum ada vendor terdaftar.</td>
                    </tr>
                  ) : (
                    vendors.map((vendor) => (
                      <tr key={vendor.id}>
                        <td style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-text-primary)' }}>{vendor.name}</td>
                        <td style={{ textTransform: 'capitalize' }}>{vendor.category}</td>
                        <td>{vendor.city ? `${vendor.city}, ${vendor.country ?? ''}` : vendor.country ?? '-'}</td>
                        <td>{vendor.contact_person ?? '-'}</td>
                        <td>{vendor.contact_phone ?? vendor.contact_email ?? '-'}</td>
                        <td>
                          <span className={`badge ${vendor.status === 'active' ? 'badge--success' : 'badge--neutral'}`}>
                            {vendor.status === 'active' ? 'Aktif' : 'Non-aktif'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
