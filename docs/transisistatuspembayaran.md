# Rencana Implementasi: Perbaikan Transisi Status Pembayaran Penuh (Full Payment)

Rencana ini dibuat untuk memperbaiki bug alur status pemesanan di mana pengguna yang memilih opsi **Pembayaran Penuh (Full Payment)** dipaksa masuk ke status **DP Terverifikasi (`dp_paid`)** setelah pembayaran mereka diverifikasi oleh admin.

## Analisis & Diagnosis Masalah

1. **`dp_amount` pada Full Payment**:
   Pemberian nilai `dp_amount = total_price` saat `payment_type = 'full'` merupakan perilaku yang disengaja dalam arsitektur MVP agar invoice PDF dan kartu instruksi pembayaran di dashboard tetap menampilkan jumlah tagihan awal secara tepat (bukan Rp 0). Hal ini sudah benar.

2. **Bug Status `dp_paid`**:
   Untuk kasus Pembayaran Penuh, status `dp_paid` (DP Terbayar) tidak tepat karena sisa bayar jemaah langsung bernilai Rp 0 (lunas). Jemaah seharusnya langsung diarahkan ke status **Menunggu Dokumen (`docs_pending`)** setelah admin memverifikasi pembayaran penuhnya.

---

## Proposed Changes

### Layer 1: State Machine API

#### [MODIFY] [route.ts](file:///d:/toni/safara/src/app/api/booking/status/route.ts)
- Menambahkan transisi langsung dari `pending_payment` ke `docs_pending` pada kamus transisi yang diizinkan (`VALID_TRANSITIONS`):
  ```typescript
  pending_payment: ['dp_paid', 'docs_pending', 'cancelled']
  ```

### Layer 2: Admin Detail Interface

#### [MODIFY] [page.client.tsx](file:///d:/toni/safara/src/app/admin/bookings/[id]/page.client.tsx)
- Menambahkan logika kondisional pada tombol aksi verifikasi admin. Jika status pemesanan berada pada `pending_payment` dan tipe pembayaran adalah `full`:
  - Tombol aksi yang ditampilkan adalah **"Verifikasi Lunas"** yang menargetkan transisi ke status **`docs_pending`** (bukan "Verifikasi DP" yang menargetkan `dp_paid`).

---

## Verification Plan

1. **TypeScript Check**:
   ```bash
   npx tsc --noEmit
   ```
2. **Manual Test Flow**:
   - Buat booking baru dengan tipe pembayaran **Penuh (Full)**.
   - Masuk sebagai Admin, buka detail booking tersebut.
   - Pastikan tombol yang muncul adalah **"Verifikasi Lunas"** (bukan "Verifikasi DP").
   - Klik tombol tersebut, pastikan status booking berubah langsung menjadi **Menunggu Dokumen (`docs_pending`)**.
   - Masuk kembali sebagai Jemaah, pastikan dashboard langsung menampilkan bagian **Upload Dokumen** tanpa ada reminder pelunasan.

# Rangkuman Penyelesaian Masalah Transisi Pembayaran Penuh:
1. Pembaruan State Machine (route.ts): Rute API status telah memperbolehkan transisi langsung dari pending_payment ke docs_pending. Selain itu, kami menyesuaikan pesan notifikasi in-app ketika transisi ini terjadi agar bernilai "Pembayaran Lunas Terverifikasi! ✓" demi kenyamanan visual jemaah.
2. Pembaruan Tombol Aksi Admin (page.client.tsx): Ketika admin melihat detail booking yang bertipe pembayaran full dan masih berada dalam status pending_payment, tombol aksi akan secara dinamis menampilkan "Verifikasi Lunas" yang menargetkan transisi langsung ke status docs_pending (bukan "Verifikasi DP" yang menargetkan dp_paid).

3. Dokumentasi Hasil: Semua detail perbaikan dan alur pengujian baru telah didokumentasikan di 
Walkthrough Dokumentasi. 

4. Skenario Pengujian yang Dapat Anda Coba Sekarang:
Jalankan kembali testing scenario dengan membuat booking baru dan memilih Pembayaran Penuh (Full Payment).
Masuk sebagai Admin, buka detail booking tersebut. Pastikan tombol yang muncul adalah "Verifikasi Lunas". Klik tombol tersebut, lalu masuk kembali sebagai Jemaah. Anda akan melihat status pemesanan langsung masuk ke "Menunggu Dokumen" (langsung memunculkan checklist dokumen tanpa pengingat/sisa pelunasan Rp 0) dan notifikasi in-app berhasil menampilkan pesan sukses Pembayaran Lunas Terverifikasi.
