# GempaEdu — Web Profil Dosen & Platform Mitigasi Gempa Bumi

Frontend statis untuk **profil dosen**, **modul edukasi fisika kebencanaan**, **simulasi kelas virtual 3D**, dan **dashboard CMS admin**. Dibuat berdasarkan dokumen PRD `product_requirement_document_prd_web_profil_mitigasi_gempa_bumi.md`.

![Pratinjau kelas virtual 3D](assets/img/kelas-preview.svg)

## Demo Online

Website ini sudah terpasang dan bisa diakses publik di:

**https://ilhamws7-blip.github.io/gempaedu-web/**

Repository: https://github.com/ilhamws7-blip/gempaedu-web

## Fitur

- **Profil dosen** — hero, statistik, tentang, keahlian, riwayat pendidikan, publikasi, testimoni, dan form kontak demo.
- **Materi edukasi** — 8 modul fisika & mitigasi, filter kategori, pencarian, daftar isi, navigasi materi sebelumnya/berikutnya, progres belajar, serta tombol cetak dan salin tautan.
- **Simulasi kelas 3D** — ruang kelas Three.js dengan guru dan lima siswa, efek guncangan, debu, animasi *Drop, Cover, Hold On*, evakuasi, dan formasi titik kumpul.
- **Dialog interaktif** — 26 langkah skenario, pilihan tindakan, auto-play, ulangi, daftar karakter, dan pintasan keyboard (`→` lanjut, `R` ulang).
- **Login admin** — validasi form, tampilkan/sembunyikan password, dan sesi demo 8 jam.
- **Dashboard CMS** — ringkasan statistik, CRUD materi, CRUD & urutan langkah dialog, kartu karakter, pengaturan sesi, reset data demo, dan logout.
- **Penyimpanan demo** — perubahan CMS langsung tercermin di halaman publik melalui `localStorage`.

## Halaman

| Halaman | Fungsi |
| --- | --- |
| `index.html` | Profil dosen dan beranda |
| `materi.html` | Daftar materi dan detail modul |
| `simulasi.html` | Simulasi kelas virtual 3D + dialog |
| `login.html` | Login admin |
| `dashboard.html` | Dashboard CMS |

## Menjalankan

Tidak perlu build atau instalasi dependensi.

**Cara tercepat:** buka `index.html` langsung di browser.

**Disarankan — jalankan server statis lokal** agar semua fitur dan path aset berjalan optimal:

```bash
# Python
python -m http.server 8080

# Node.js
npx serve .
```

Lalu buka `http://localhost:8080/`.

> Koneksi internet diperlukan karena Tailwind CSS, Lucide Icons, dan Three.js dimuat melalui CDN.

## Akun Demo Admin

- **Username:** `admin` atau `ilhmwjy13@gmail.com`
- **Password:** `admin123`

Login demo disimulasikan di browser. Sesi disimpan selama 8 jam.

## Struktur Project

```text
.
├── index.html
├── materi.html
├── simulasi.html
├── login.html
├── dashboard.html
├── assets/
│   ├── css/styles.css
│   ├── img/
│   └── js/
│       ├── data.js          # Konten demo: profil, materi, dialog, karakter
│       ├── store.js         # Cache data, auth, progres, CRUD
│       ├── supabase-config.js # Konfigurasi koneksi Supabase (URL & anon key)
│       ├── supabase-client.js # Integrasi PostgreSQL + Supabase Auth
│       ├── layout.js        # Navigasi, footer, toast, form kontak
│       ├── ui.js            # Helper kategori dan kartu materi
│       ├── main.js          # Beranda
│       ├── materi.js        # Routing materi & detail
│       ├── simulasi.js      # Mesin dialog & kontrol simulasi
│       ├── simulasi-scene.js# Scene Three.js
│       ├── login.js         # Login admin
│       └── admin.js         # Dashboard CMS
└── product_requirement_document_prd_web_profil_mitigasi_gempa_bumi.md
```

## Data Demo

Data disimpan di `localStorage` browser sebagai **cache cermin** dari database PostgreSQL (Supabase):

- `gempa_materials_v1` — materi
- `gempa_dialogues_v1` — langkah dialog
- `gempa_progress_v1` — progres belajar
- `gempa_auth_v1` — sesi admin
- `gempa_device_v1` — ID perangkat untuk progres anonim

Reset materi, dialog, dan progres melalui **Dashboard → Pengaturan**.

## Backend: Supabase PostgreSQL

Backend memakai **Supabase** (PostgreSQL + Auth + REST otomatis). Tabel utama:

| Tabel | Fungsi |
| --- | --- |
| `materials` | Materi edukasi (CRUD via CMS) |
| `dialogues` | Langkah dialog simulasi 3D |
| `characters` | Karakter kelas virtual |
| `lesson_progress` | Progres belajar per perangkat |
| `contact_messages` | Pesan dari form kontak |
| `app_settings` | Pengaturan aplikasi (key/value) |

Keamanan memakai **Row Level Security**: publik hanya bisa membaca materi/dialog/karakter, sedangkan tulis hanya untuk admin yang login lewat Supabase Auth.

### Cara mengaktifkan

1. Buat project di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, jalankan seluruh isi [`supabase/schema.sql`](supabase/schema.sql).
3. Buka **Authentication → Users → Add user**, buat akun admin (email + password).
4. Buka **Project Settings → API**, salin *Project URL* dan *anon public key*.
5. Edit `assets/js/supabase-config.js`:

   ```js
   window.GEMPA_SUPABASE = {
     url: "https://xxxxx.supabase.co",
     anonKey: "eyJhbGciOi…",
     enabled: true
   };
   ```

6. Selesai. Saat admin pertama kali login, data demo otomatis disalin ke PostgreSQL (`seedAll`).

> Selama Supabase belum dikonfigurasi, situs tetap berjalan penuh dalam **mode demo offline** memakai `localStorage`.

## Teknologi

- HTML5, CSS3, JavaScript (vanilla, tanpa framework)
- [Tailwind CSS Play CDN](https://tailwindcss.com/docs/installation/play-cdn)
- [Lucide Icons](https://lucide.dev/)
- [Three.js](https://threejs.org/) 0.160 (ES modules + OrbitControls)
- [Supabase](https://supabase.com/) — PostgreSQL, Auth, dan REST API otomatis

## Batasan Versi Saat Ini

- Autentikasi memakai Supabase Auth (email + password); peran admin diatur lewat metadata user.
- Konten profil, materi, publikasi, dan dialog bawaan merupakan data demo/placeholder.
- Editor CMS belum mendukung unggah gambar/PDF atau embed video YouTube.
- Seluruh halaman membutuhkan koneksi internet untuk CDN.

## Rencana Pengembangan

Storage Supabase untuk unggah media/PDF, Edge Functions untuk kuis otomatis dan notifikasi email, serta editor konten yang lebih lengkap.

---

Dibuat sebagai prototipe frontend untuk media edukasi mitigasi gempa bumi.
