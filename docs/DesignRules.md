# DesignRules.md
# Safara — Design Source of Truth

> Dokumen ini mengatur **seluruh keputusan visual dan UX** sistem safara. Setiap komponen, halaman, dan elemen UI harus mengikuti aturan di sini. Tidak ada keputusan visual yang dibuat ad-hoc di luar dokumen ini.

---

## 1. FILOSOFI DESAIN

**Landing Page** — *"Sacred Journey — Editorial Luxury"*
Mengadopsi estetika editorial luxury travel (referensi: Flyward, Bluemore Yachting, Awwwards-tier) yang difilter melalui lens spiritual dan agamis. Nuansa bukan kemewahan duniawi, melainkan kemewahan yang tenang dan bermartabat — seperti perjalanan menuju tempat yang paling mulia.

**Dashboard** — *"Sanctum Admin — Glass Harmony"*
Light-themed glassmorphism dengan modular card-based layout. Setiap widget adalah unit mandiri yang jelas. Tujuan utama: mengurangi beban kognitif, memudahkan admin dan jemaah memahami status dalam sekali lihat, tanpa noise visual.

**Prinsip Universal:**
- Ketenangan di atas segalanya — tidak ada elemen yang berteriak atau berebut perhatian
- Setiap piksel harus punya tujuan — dekorasi hanya jika bermakna
- Konsistensi token warna dan spacing adalah harga mati
- Tidak ada layout yang terlihat seperti "template Bootstrap/Tailwind"

---

## 2. COLOR SYSTEM

Semua warna didefinisikan sebagai CSS custom properties di `src/styles/global.css`.
**Tidak ada warna hardcode di komponen manapun.**

### 2.1 Brand Colors

```css
/* === BRAND COLORS === */

/* Forest Green Family */
--color-forest-900: #0D2B1E;    /* Terdalam, bayangan */
--color-forest-800: #1B4332;    /* Primary — CTA, heading utama, nav */
--color-forest-700: #1B4D3E;    /* Varian primer yang sedikit hangat */
--color-forest-600: #2D6A4F;    /* Hover states, gradient depth */
--color-forest-500: #40916C;    /* Active states, icon accent */
--color-forest-400: #74C69D;    /* Borders aktif, elemen ringan */
--color-forest-300: #B7E4C7;    /* Subtle fills */
--color-forest-200: #D8F3DC;    /* Pale backgrounds */
--color-forest-100: #E8F5E9;    /* Sage mist — hover light */
--color-forest-50:  #F0FAF4;    /* Forest mist — background section */

/* Ivory Family */
--color-ivory-pure:  #FAF9F6;   /* Canvas utama landing page */
--color-ivory-warm:  #F7F5F0;   /* Background dashboard */
--color-ivory-soft:  #F5F0E8;   /* Surface cards */
--color-ivory-deep:  #EDE4D4;   /* Dividers, pressed state */
--color-ivory-stone: #D4CFC6;   /* Border ringan */

/* Gold / Accent Family */
--color-gold-600: #A07830;      /* Gold gelap — teks pada gold bg */
--color-gold-500: #C4A35A;      /* Gold utama — highlight, badge, divider */
--color-gold-400: #D4B87A;      /* Gold medium */
--color-gold-300: #E8D5A3;      /* Gold light */
--color-gold-100: #FDF6E3;      /* Gold pale — background subtle */
```

### 2.2 Semantic / Status Colors

```css
/* === SEMANTIC COLORS === */

/* Success — untuk status verified, lunas, completed */
--color-success-bg:     #E8F5E9;
--color-success-border: #74C69D;
--color-success-text:   #1B4332;
--color-success-icon:   #40916C;

/* Warning / Attention — untuk status pending, menunggu */
--color-warning-bg:     #FDF6E3;
--color-warning-border: #E8D5A3;
--color-warning-text:   #7A5C00;
--color-warning-icon:   #C4A35A;

/* Urgent / Error — untuk revisi, batas waktu, error */
--color-urgent-bg:     #FDF0EB;
--color-urgent-border: #F0B8A0;
--color-urgent-text:   #8C3010;
--color-urgent-icon:   #E07B54;

/* Info / Neutral — untuk informasi keberangkatan, netral */
--color-info-bg:     #EEF2FC;
--color-info-border: #B8C8F0;
--color-info-text:   #2A3F8C;
--color-info-icon:   #5B7FD4;
```

### 2.3 Text Colors

```css
/* === TEXT COLORS === */
--color-text-primary:   #1A1A1A;   /* Body text utama */
--color-text-secondary: #4A4A4A;   /* Teks pendukung */
--color-text-muted:     #8C8C8C;   /* Caption, metadata, placeholder */
--color-text-disabled:  #B8B8B8;   /* Elemen tidak aktif */
--color-text-inverse:   #FAF9F6;   /* Teks di atas background gelap */
--color-text-inverse-muted: rgba(250, 249, 246, 0.6);
```

### 2.4 Surface & Background

```css
/* === SURFACES === */
--color-bg-page:        #F7F5F0;   /* Background halaman dashboard */
--color-bg-canvas:      #FAF9F6;   /* Canvas putih gading (landing) */
--color-bg-card:        rgba(250, 249, 246, 0.70);  /* Card glass */
--color-bg-card-solid:  #FFFFFF;                     /* Card solid (non-glass) */
--color-bg-sidebar:     #1B4332;   /* Sidebar dashboard */
--color-bg-overlay:     rgba(27, 67, 50, 0.85);     /* Modal overlay */

/* === BORDERS === */
--color-border-light:  rgba(212, 232, 212, 0.5);    /* Border glass card */
--color-border-normal: #D4E8D4;                      /* Border normal */
--color-border-strong: #B7C8B7;                      /* Border tegas */
--color-border-focus:  #40916C;                      /* Focus ring */
```

---

## 3. TYPOGRAPHY SYSTEM

### 3.1 Font Families

```css
/* === FONTS === */
/* Self-hosted di public/assets/fonts/ */

/* Display & Editorial (landing page headlines, section titles) */
--font-display: 'Instrument Serif', 'Georgia', serif;

/* UI & Body (semua teks di dashboard, body copy) */
--font-body: 'Inter', 'Plus Jakarta Sans', system-ui, sans-serif;

/* Accent (tagline italic, quotes, nama destinasi) */
--font-accent: 'Instrument Serif', serif;  /* dipakai dalam italic style */
```

### 3.2 Type Scale

```css
/* === TYPE SCALE === */

/* Landing Page Display */
--text-display-xl: 4.5rem;    /* 72px — Hero headline utama */
--text-display-lg: 3.5rem;    /* 56px — Hero headline mobile / section besar */
--text-display-md: 2.5rem;    /* 40px — Section title utama */
--text-display-sm: 2rem;      /* 32px — Section title sekunder */

/* Dashboard & UI */
--text-heading-xl: 1.75rem;   /* 28px — Page title */
--text-heading-lg: 1.375rem;  /* 22px — Widget title besar */
--text-heading-md: 1.125rem;  /* 18px — Card title */
--text-heading-sm: 0.9375rem; /* 15px — Sub-heading */

/* Body */
--text-body-lg:  1.125rem;    /* 18px — Body landing page */
--text-body-md:  1rem;        /* 16px — Body standar */
--text-body-sm:  0.875rem;    /* 14px — Body kecil, label dashboard */
--text-caption:  0.8125rem;   /* 13px — Caption, metadata */
--text-xs:       0.75rem;     /* 12px — Label micro */
--text-label:    0.6875rem;   /* 11px — Tag, badge label */
```

### 3.3 Font Weights

```css
--font-weight-regular:   400;
--font-weight-medium:    500;
--font-weight-semibold:  600;  /* Digunakan di dashboard saja */
--font-weight-bold:      700;  /* Digunakan untuk angka KPI dan CTA */
```

### 3.4 Line Heights

```css
--line-height-tight:   1.2;   /* Headline besar */
--line-height-snug:    1.35;  /* Heading medium */
--line-height-normal:  1.5;   /* UI text */
--line-height-relaxed: 1.65;  /* Body copy landing page */
--line-height-loose:   1.8;   /* Paragraf panjang */
```

### 3.5 Letter Spacing

```css
--tracking-tight:  -0.02em;  /* Headline besar display */
--tracking-normal: 0;
--tracking-wide:   0.05em;   /* Eyebrow labels, caption */
--tracking-wider:  0.1em;    /* Ticker text, badge */
--tracking-widest: 0.2em;    /* Section divider ornament */
```

---

## 4. SPACING SYSTEM

```css
/* === SPACING — skala 4px base === */
--space-1:  0.25rem;    /* 4px */
--space-2:  0.5rem;     /* 8px */
--space-3:  0.75rem;    /* 12px */
--space-4:  1rem;       /* 16px */
--space-5:  1.25rem;    /* 20px */
--space-6:  1.5rem;     /* 24px */
--space-8:  2rem;       /* 32px */
--space-10: 2.5rem;     /* 40px */
--space-12: 3rem;       /* 48px */
--space-16: 4rem;       /* 64px */
--space-20: 5rem;       /* 80px */
--space-24: 6rem;       /* 96px */
--space-32: 8rem;       /* 128px */
```

---

## 5. BORDER RADIUS

```css
/* === BORDER RADIUS === */
--radius-sm:   0.375rem;   /* 6px — Badge, tag kecil */
--radius-md:   0.625rem;   /* 10px — Input, button kecil */
--radius-lg:   0.875rem;   /* 14px — Card dashboard, widget */
--radius-xl:   1.25rem;    /* 20px — Card paket landing */
--radius-2xl:  1.75rem;    /* 28px — Card hero, modal */
--radius-pill: 9999px;     /* Pill — CTA button, badge status */
```

---

## 6. SHADOW SYSTEM

```css
/* === SHADOWS === */
--shadow-xs:   0 1px 3px rgba(27, 67, 50, 0.06);
--shadow-sm:   0 2px 8px rgba(27, 67, 50, 0.08);
--shadow-md:   0 4px 16px rgba(27, 67, 50, 0.10);
--shadow-lg:   0 8px 32px rgba(27, 67, 50, 0.12);
--shadow-xl:   0 16px 48px rgba(27, 67, 50, 0.15);

/* Card glass shadow */
--shadow-glass: 0 4px 24px rgba(27, 67, 50, 0.06),
                0 1px 4px rgba(27, 67, 50, 0.04);

/* Glow — untuk active states */
--shadow-glow-forest: 0 0 0 3px rgba(64, 145, 108, 0.25);
--shadow-glow-gold:   0 0 0 3px rgba(196, 163, 90, 0.25);
```

---

## 7. GLASSMORPHISM SPEC

Digunakan **hanya di dashboard** (bukan landing page). Implementasi konsisten:

```css
/* === GLASS CARD (dashboard) === */
.glass-card {
  background: rgba(250, 249, 246, 0.70);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(212, 232, 212, 0.50);
  box-shadow: var(--shadow-glass);
}

/* Hover state */
.glass-card:hover {
  background: rgba(250, 249, 246, 0.85);
  border-color: rgba(212, 232, 212, 0.75);
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
  transition: all 0.25s ease;
}
```

**Aturan penggunaan glassmorphism:**
- Hanya pada card widget dashboard (bukan sidebar, bukan navbar)
- Background di belakang card harus cukup kontras untuk efek blur terlihat
- Jangan stack dua glass element langsung di atas satu sama lain — minimal ada satu solid layer di antaranya
- Di landing page: tidak ada glassmorphism — gunakan solid fills saja

---

## 8. LANDING PAGE VISUAL RULES

### 8.1 Layout

- **Asymmetric editorial grid** — bukan 12-kolom standar simetris
- Hero section: full-viewport (`100svh`), dengan cinematic video/image background
- Scroll-driven narrative: setiap section terbuka seperti membuka lembaran — tidak ada hard cut antar section
- Maximum content width: `1280px`, di-center
- Section padding horizontal: `clamp(1.5rem, 5vw, 6rem)`
- Section padding vertical: `clamp(4rem, 8vw, 8rem)`

### 8.2 Hero Section

- Background: video looping muted (pemandangan tanah suci, arsitektur islami, panorama Madinah/Mekkah) dengan overlay gradient:
  ```css
  background: linear-gradient(
    180deg,
    rgba(27, 67, 50, 0.85) 0%,
    rgba(27, 67, 50, 0.60) 50%,
    rgba(27, 67, 50, 0.90) 100%
  );
  ```
- Jika video tidak tersedia: solid `--color-forest-800` dengan radial gradient subtle
- Headline: Instrument Serif, min `3rem`, italic pada kata kunci
- Sub-headline: Inter, max `1.125rem`, `--color-text-inverse-muted`
- CTA primary button: gold pill (`--color-gold-500` bg, `--color-forest-800` text)
- CTA secondary: ghost button (border ivory translucent)

### 8.3 Ticker / Marquee

- Background: `--color-gold-500`
- Teks: 11px, `--tracking-wider`, uppercase, `--color-forest-800`
- Separator: karakter `✦` dengan `--color-forest-600`
- Animasi: CSS `animation: marquee linear infinite` — tidak menggunakan JS

### 8.4 Package Cards

- Border radius: `--radius-xl`
- Image area: height `160px` minimum — gunakan gradient overlay jika foto tidak tersedia
- Sudut geometri: bisa menggunakan `clip-path` diagonal pada image area untuk variasi
- Tag badge: pill shape, `--color-gold-500` untuk Umroh, ivory untuk Haji Khusus
- Price: bold, `--color-forest-800`
- CTA card: outline pill, `--color-forest-500`

### 8.5 Section Eyebrow Labels

Format konsisten di semua section:
```
[garis 30px] LABEL UPPERCASE TRACKING-WIDEST
```
Warna: `--color-gold-500` untuk garis dan teks eyebrow.

### 8.6 Ornamental Dividers

Antara section: karakter `✦ ✦ ✦` atau motif arabesque sederhana dengan opacity 30-40%.
Warna: `--color-gold-500`.

### 8.7 Testimoni

- Background: `--color-forest-800`
- Quote besar: Instrument Serif Italic, min `1.25rem`, `--color-text-inverse`
- Author: avatar inisial dengan bg `--color-gold-500`

### 8.8 Footer

- Background: `--color-forest-900`
- Logo: Ivory, gold accent
- Teks: `--color-text-inverse-muted`
- Links: `--color-text-inverse` dengan hover `--color-gold-400`

---

## 9. DASHBOARD VISUAL RULES

### 9.1 Sidebar

```
Background: --color-forest-800 (solid, bukan glass)
Width: 240px (desktop), collapsible ke 64px (tablet)
Border-right: 1px solid rgba(255,255,255,0.06)
```

- Brand logo: atas sidebar, Ivory text, Gold accent
- User row: avatar (inisial + bg gold), nama user, role
- Nav items: 14px, `--color-text-inverse-muted` default, `--color-gold-300` saat active
- Active nav item: background `rgba(201,168,76, 0.12)`, border-left `3px solid --color-gold-500`
- Nav section label: 11px, `--tracking-wider`, uppercase, opacity 35%
- Badge count: pill `--color-gold-500` bg, `--color-forest-800` text, 10px bold

### 9.2 Top Bar / Header Dashboard

- Background: transparan (warna dari halaman) atau `rgba(247, 245, 240, 0.85)` + backdrop blur
- Height: 64px
- Page title: `--font-body`, `--text-heading-md`, `--color-forest-800`; italic em untuk sub-judul

### 9.3 KPI Cards

```
Background: --color-bg-card-solid (#FFFFFF)
Border: 1px solid rgba(212, 232, 212, 0.6)
Border-radius: --radius-lg
Padding: --space-4 --space-5
Box-shadow: --shadow-sm
```

- Accent bar 3px di atas card (`border-top: 3px solid [warna status]`) — bukan border penuh
- Label: 11px, uppercase, `--tracking-wide`, `--color-text-muted`
- Angka KPI: `--text-heading-xl` (28px), bold, warna mengikuti status card
- Sub-label: 12px, `--color-text-muted`

### 9.4 Widget Cards (glass)

```css
background: var(--color-bg-card);           /* rgba glass */
backdrop-filter: blur(12px);
border: 1px solid var(--color-border-light);
border-radius: var(--radius-lg);
padding: var(--space-4) var(--space-5);
box-shadow: var(--shadow-glass);
```

- Widget header: label 12px semibold `--color-text-secondary`, optional secondary action 11px `--color-forest-500`
- Widget body: spacing internal 12px antar item

### 9.5 Status Badges

Format pill, font 10-11px bold, semua lowercase kecuali huruf pertama:

| Status | Background | Text |
|---|---|---|
| Lunas / Verified | `--color-success-bg` | `--color-success-text` |
| Menunggu / Pending | `--color-warning-bg` | `--color-warning-text` |
| Revisi / Urgent | `--color-urgent-bg` | `--color-urgent-text` |
| Info / Keberangkatan | `--color-info-bg` | `--color-info-text` |

### 9.6 Data Tables

```
Header row: background --color-ivory-soft, text 12px semibold --color-text-muted, uppercase tracking-wide
Body row: background white, border-bottom 1px solid --color-border-light
Hover row: background --color-forest-50
Row height: 52px minimum
Cell padding: --space-3 --space-4
```

- Sticky header saat scroll
- Status column menggunakan StatusBadge component
- Action column: icon button, tidak ada teks label

### 9.7 Countdown Card (dashboard jemaah)

- Background: `--color-forest-800`
- Package name: 13px bold, `--color-text-inverse`
- Label countdown: 11px, `--color-text-inverse-muted`
- Angka: 24px bold, `--color-gold-400`
- Unit label: 9px, `--color-text-inverse-muted`, uppercase

### 9.8 Document Card

- Background: `--color-bg-card-solid`
- Status indicator: border-left 3px dengan warna status
- Status verified: `--color-success-icon` dengan ikon ✓
- Status revision: `--color-urgent-icon` dengan ikon ⚠, admin note tampil dalam 11px italic `--color-urgent-text`
- Status pending: dashed border `--color-border-normal`, background `--color-ivory-warm`

### 9.9 Kalender Admin

- Default tampil bulan berjalan
- Header: navigasi bulan dengan panah prev/next, nama bulan bold `--color-forest-800`
- Grid: 7 kolom (Sen–Min), nama hari 9px uppercase `--color-text-muted`
- Cell tanggal: 
  - Default: 10px, `--color-text-secondary`, hover bg `--color-forest-50`
  - Hari ini: background `--color-forest-800`, teks ivory, border-radius 50%
  - Ada event: dua garis di bawah angka, height 2.5px, border-radius 1px:
    - Garis hijau (`--color-forest-500`): aktivitas jemaah
    - Garis emas (`--color-gold-500`): aktivitas internal
    - Jika hanya satu tipe: satu garis penuh
    - Jika keduanya: garis dibagi dua (kiri hijau, kanan emas)
  - Intensitas warna: makin banyak event → warna garis makin gelap (implementasi via opacity atau warna stop yang lebih tinggi)
- Click panel: muncul di bawah kalender, card-card per event diurutkan prioritas

---

## 10. ANIMATION RULES

### 10.1 Landing Page (GSAP + Lenis)

| Elemen | Animasi | Konfigurasi |
|---|---|---|
| Headline hero | Char-by-char reveal | GSAP SplitText, stagger 0.02s, blur-fade-up |
| Sub-headline | Word-by-word fade up | GSAP SplitText, stagger 0.04s, delay 0.4s |
| CTA buttons | Fade up | delay 0.8s, ease: `power2.out` |
| Section content | Scroll-triggered blur-fade-up | ScrollTrigger, start: "top 80%" |
| Package cards | Staggered entrance | stagger 0.08s dari kiri/kanan bergantian |
| Parallax gambar | Subtle Y movement | ScrollTrigger, scrub: true, yPercent: ±15 |
| CTA button hover | Magnetic effect | mousemove-based translate subtle (max 6px) |
| Ticker | CSS marquee infinite | Tidak menggunakan JS |
| Angka stats | Counter up | Saat elemen masuk viewport, 1.5s duration |

### 10.2 Dashboard (Framer Motion — opsional, atau CSS transition saja)

- **Prinsip:** Subtle, jangan mengganggu produktivitas
- Transisi halaman antar route: fade 150ms
- Card entrance: `opacity: 0 → 1`, `translateY: 8px → 0`, 200ms ease-out, stagger 50ms
- Status badge update: pulse sekali saat nilai berubah (Supabase Realtime update)
- Notifikasi badge: bounce sekali saat muncul notif baru
- Modal/drawer: slide up 250ms ease-out
- Hover card: `translateY(-2px)`, `box-shadow` lebih dalam, 200ms ease
- Loading skeleton: pulse animasi `--color-ivory-deep` ↔ `--color-ivory-stone`

### 10.3 DO NOT

- Jangan animasi yang membuat konten tidak bisa dibaca selama proses animasi
- Jangan loop animation yang tidak punya tujuan (purely decorative infinite loops)
- Jangan animasi lebih dari 400ms untuk interaksi langsung (hover, klik)
- Jangan GSAP di dalam komponen dashboard

---

## 11. BUTTON SYSTEM

### 11.1 Variant

```css
/* Primary — CTA utama landing page */
.btn--primary {
  background: var(--color-gold-500);
  color: var(--color-forest-800);
  font-weight: var(--font-weight-bold);
  border: none;
  border-radius: var(--radius-pill);
  padding: 0.75rem 1.75rem;
  font-size: var(--text-body-sm);
  letter-spacing: var(--tracking-wide);
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.15s ease;
}
.btn--primary:hover {
  background: var(--color-gold-400);
  transform: translateY(-1px);
}
.btn--primary:active {
  transform: scale(0.98);
}

/* Ghost — secondary landing page */
.btn--ghost {
  background: transparent;
  color: var(--color-text-inverse);
  border: 1px solid rgba(250, 249, 246, 0.35);
  border-radius: var(--radius-pill);
  /* padding & font sama dengan primary */
}
.btn--ghost:hover {
  background: rgba(250, 249, 246, 0.08);
  border-color: rgba(250, 249, 246, 0.6);
}

/* Dashboard Primary */
.btn--dashboard-primary {
  background: var(--color-forest-800);
  color: var(--color-text-inverse);
  border: none;
  border-radius: var(--radius-md);
  padding: 0.6rem 1.25rem;
  font-size: var(--text-body-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: background 0.2s ease;
}
.btn--dashboard-primary:hover {
  background: var(--color-forest-700);
}

/* Dashboard Outline */
.btn--dashboard-outline {
  background: transparent;
  color: var(--color-forest-600);
  border: 1px solid var(--color-forest-400);
  border-radius: var(--radius-md);
  /* padding & font sama */
}
.btn--dashboard-outline:hover {
  background: var(--color-forest-100);
}

/* Danger */
.btn--danger {
  background: var(--color-urgent-bg);
  color: var(--color-urgent-text);
  border: 1px solid var(--color-urgent-border);
  border-radius: var(--radius-md);
}
```

---

## 12. FORM & INPUT SYSTEM

```css
/* Input dasar */
.input {
  background: var(--color-bg-card-solid);
  border: 1px solid var(--color-border-normal);
  border-radius: var(--radius-md);
  padding: 0.625rem 0.875rem;
  font-size: var(--text-body-sm);
  color: var(--color-text-primary);
  width: 100%;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.input::placeholder {
  color: var(--color-text-disabled);
}
.input:focus {
  outline: none;
  border-color: var(--color-forest-500);
  box-shadow: var(--shadow-glow-forest);
}
.input:hover:not(:focus) {
  border-color: var(--color-border-strong);
}

/* Label */
.input-label {
  font-size: var(--text-caption);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-secondary);
  margin-bottom: var(--space-1);
  display: block;
}

/* Error state */
.input--error {
  border-color: var(--color-urgent-icon);
  box-shadow: 0 0 0 3px rgba(224, 123, 84, 0.15);
}
.input-error-message {
  font-size: var(--text-xs);
  color: var(--color-urgent-text);
  margin-top: var(--space-1);
}
```

---

## 13. DO's & DON'Ts

### ✅ DO

- Gunakan selalu CSS variable — tidak pernah hardcode hex di komponen
- Gunakan Instrument Serif italic untuk kata kunci emosional di landing page
- Berikan whitespace yang generous — lebih baik terlalu lapang daripada terlalu sempit
- Gunakan gold hanya sebagai accent, bukan warna dominan
- Pastikan semua teks memiliki contrast ratio minimal 4.5:1 (WCAG AA)
- Gunakan border-left accent (3px berwarna) untuk card yang memiliki status
- Semua angka yang ditampilkan (harga, jumlah) diformat dengan `Intl.NumberFormat` Indonesia
- Setiap section landing page punya eyebrow label dengan format `[garis] UPPERCASE`
- Sidebar dashboard selalu solid forest — bukan glass

### ❌ DON'T

- Jangan gunakan Tailwind utility class
- Jangan hardcode warna seperti `color: #1B4332` di komponen — selalu via variable
- Jangan gunakan gradients yang berlebihan — maksimal 2 stops, 1 gradient per komponen
- Jangan gunakan `box-shadow` multiple yang membuat komponen tampak "melayang" berlebihan
- Jangan campur Instrument Serif di dashboard (dashboard hanya Inter/Plus Jakarta Sans)
- Jangan gunakan warna merah untuk status apapun — gunakan terracotta/urgent palette
- Jangan animasi lebih dari 3 elemen secara bersamaan tanpa stagger
- Jangan gunakan glassmorphism di landing page
- Jangan gunakan font size di bawah 11px di manapun
- Jangan gunakan semua caps (uppercase) kecuali untuk eyebrow label dan badge
- Jangan taruh background gelap di atas background gelap lain tanpa separator yang jelas
- Jangan gunakan imagery yang menampilkan wajah manusia secara close-up — gunakan siluet, arsitektur, atau pemandangan

---

## 14. ICONOGRAPHY

- Icon set utama: Phosphor Icons atau Lucide React (outline style)
- Ukuran: 16px (inline), 20px (dashboard nav & action), 24px (feature section)
- Warna icon: inherit dari text color parent, atau semantic color sesuai konteks
- Icon dekoratif islami (Ka'bah, bulan, dst): gunakan SVG custom berbasis line-art, bukan emoji
- Tidak ada filled icon di landing page
- Tidak ada icon di dalam teks paragraph

---

## 15. RESPONSIVE BREAKPOINTS

```css
/* === BREAKPOINTS === */
--breakpoint-sm:  480px;   /* Mobile landscape */
--breakpoint-md:  768px;   /* Tablet */
--breakpoint-lg:  1024px;  /* Desktop kecil */
--breakpoint-xl:  1280px;  /* Desktop standar */
--breakpoint-2xl: 1536px;  /* Desktop besar */
```

**Mobile-first approach** untuk dashboard. **Desktop-first** untuk landing page (karena animasi kompleks GSAP lebih relevan di desktop).

---

*Dokumen ini terakhir diperbarui: [tanggal diisi otomatis oleh model AI saat pertama kali digunakan]*
*Versi: 1.0.0 — MVP*
