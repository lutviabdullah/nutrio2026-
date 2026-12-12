<div align="center">

  <h1>🥗 Nutrio — Kemenkes 2026</h1>
  <p>
    Aplikasi web progresif (PWA) pemantauan gizi harian berbasis pedoman <b>Isi Piringku</b> Kementerian Kesehatan RI, dilengkapi <b>AI Food Photo Scanner</b>, katalog pangan lokal & <b>ESG Indonesia</b>, serta kurikulum gizi interaktif dengan ekspor PDF.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-Vite-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React Vite" />
    <img src="https://img.shields.io/badge/Firebase-Firestore_%26_Hosting-FFCA28?style=flat-square&logo=firebase&logoColor=black" alt="Firebase" />
    <img src="https://img.shields.io/badge/PWA-Ready-5A0FC8?style=flat-square&logo=pwa&logoColor=white" alt="PWA" />
    <img src="https://img.shields.io/badge/Standard-Isi_Piringku_Kemenkes-2E7D32?style=flat-square" alt="Isi Piringku" />
    <img src="https://img.shields.io/badge/i18n-Multibahasa-0288D1?style=flat-square" alt="i18n" />
  </p>

  <p>
    <a href="#-fitur-utama">Fitur Utama</a> •
    <a href="#-arsitektur--struktur-proyek">Struktur Proyek</a> •
    <a href="#-cara-menjalankan-lokal">Quick Start</a> •
    <a href="#-konfigurasi-firebase--environment">Konfigurasi</a> •
    <a href="#-roadmap-pengembangan">Roadmap</a>
  </p>

</div>

---

## 🎯 Tentang Proyek

**Nutrio Kemenkes 2026** dirancang untuk membantu mahasiswa dan masyarakat Indonesia memilih serta memantau makanan harian yang seimbang secara gizi, terjangkau, dan ramah lingkungan. Aplikasi ini menggabungkan pencatatan makanan berbasis foto AI, visualisasi porsi **Isi Piringku**, edukasi gizi terstruktur, dan sinkronisasi data cloud melalui Firebase.

---

## ✨ Fitur Utama

| Fitur | Komponen / Modul | Deskripsi |
| :--- | :--- | :--- |
| 📸 **AI Food Photo Scanner** | `FoodPhotoScanner.jsx`, `aiFoodAnalyzer.js` | Analisis foto makanan untuk estimasi nama hidangan, porsi, kalori, dan makronutrien dengan dukungan input manual. |
| 🍽️ **Visualisasi Isi Piringku** | `IsiPiringkuPlate.jsx` | Pemetaan proporsi makanan pokok, lauk pauk, sayur, dan buah secara visual sesuai pedoman Kemenkes RI. |
| 🌾 **Katalog Pangan Lokal & ESG** | `foodCatalog.js`, `esgIndonesia.js` | Basis data pangan lokal Indonesia lengkap dengan informasi gizi dan indikator keberlanjutan (ESG). |
| 📚 **Kurikulum Interaktif & PDF** | `InteractiveCurriculum.jsx`, `kemenkesCurriculum.js`, `curriculumModules.js`, `curriculumPdf.js` | Modul pembelajaran gizi interaktif dengan pelacakan progres serta fitur ekspor materi ke dokumen PDF. |
| ☁️ **Sinkronisasi Cloud & Keamanan** | `firebaseClient.js`, `firebaseService.js`, `firestore.rules` | Penyimpanan log harian dan progres belajar pengguna di Cloud Firestore sesuai skema pada `FIREBASE_DATA_MODEL.md`. |
| 🌐 **Multibahasa & PWA** | `i18n.js`, `manifest.webmanifest` | Dukungan pengalihan bahasa dan instalasi langsung ke layar utama (*Add to Home Screen*) pada perangkat mobile. |

---

## 📁 Arsitektur & Struktur Proyek

```text
nutrio-kemenkes-2026/
├── public/
│   └── manifest.webmanifest          # Konfigurasi Progressive Web App (PWA)
├── src/
│   ├── components/
│   │   ├── FoodPhotoScanner.jsx      # Antarmuka pemindai foto makanan berbasis AI
│   │   ├── InteractiveCurriculum.jsx # Modul pembelajaran gizi interaktif
│   │   └── IsiPiringkuPlate.jsx      # Visualisasi piring gizi Isi Piringku
│   ├── data/
│   │   ├── curriculumModules.js      # Struktur modul kurikulum
│   │   ├── esgIndonesia.js           # Data dampak lingkungan & ESG pangan lokal
│   │   ├── foodCatalog.js            # Katalog makanan & nilai gizi
│   │   ├── i18n.js                   # Kamus terjemahan multibahasa
│   │   └── kemenkesCurriculum.js     # Konten edukasi gizi Kemenkes
│   ├── services/
│   │   └── firebaseService.js        # Operasi baca/tulis Cloud Firestore
│   ├── utils/
│   │   ├── aiFoodAnalyzer.js         # Utilitas analisis foto makanan AI
│   │   └── curriculumPdf.js          # Generator ekspor kurikulum ke PDF
│   ├── App.jsx                       # Komponen utama aplikasi
│   ├── firebaseClient.js             # Inisialisasi Firebase SDK
│   ├── main.jsx                      # Entry point React
│   └── styles.css                    # Stylesheet global
├── .env.example                      # Contoh variabel environment
├── .firebaserc                       # Alias proyek Firebase
├── FIREBASE_DATA_MODEL.md            # Dokumentasi skema koleksi Firestore
├── firebase.json                     # Konfigurasi Firebase Hosting & Firestore
├── firestore.indexes.json            # Definisi indeks komposit Firestore
├── firestore.rules                   # Aturan keamanan akses Cloud Firestore
├── index.html                        # Template HTML Vite
├── package.json                      # Dependensi & skrip npm
└── vite.config.js                    # Konfigurasi bundler Vite
```

---

## 🚀 Cara Menjalankan Lokal

### Prasyarat
- **Node.js** v18+ dan **npm**
- Akun **Firebase** (Firestore & Auth aktif)

### Instalasi & Menjalankan Dev Server
```bash
# 1. Clone repositori
git clone https://github.com/lutviabdullah/nutrio-kemenkes-2026.git
cd nutrio-kemenkes-2026

# 2. Install dependensi
npm install

# 3. Salin template environment dan isi kredensial Anda
cp .env.example .env

# 4. Jalankan server pengembangan Vite
npm run dev
```

### Build Produksi
```bash
npm run build
npm run preview
```

---

## 🔐 Konfigurasi Firebase & Environment

1. Buka file `.env` dan isi seluruh variabel yang tercantum di `.env.example` (seperti konfigurasi `VITE_FIREBASE_*` dan konfigurasi layanan AI jika digunakan).
2. Pastikan aturan keamanan Firestore dan indeks sudah di-deploy ke proyek Firebase Anda:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```
3. Untuk deploy aplikasi ke Firebase Hosting:
   ```bash
   npm run build
   firebase deploy --only hosting
   ```
4. Lihat detail struktur koleksi dan dokumen pada [`FIREBASE_DATA_MODEL.md`](./FIREBASE_DATA_MODEL.md).

> **Catatan Keamanan:** Jangan pernah melakukan *commit* file `.env` ke Git. Untuk API key AI yang bersifat rahasia, disarankan menggunakan *backend proxy* / *serverless function* agar tidak terekspos di bundle sisi klien.

---

## 🗺️ Roadmap Pengembangan

- [ ] **Audit Keamanan:** Verifikasi `firestore.rules` dan pemindahan panggilan API AI sensitif ke *serverless proxy*.
- [ ] **Optimasi Performa:** Pemecahan `src/App.jsx` menjadi rute/halaman modular serta *lazy loading* untuk `foodCatalog.js` dan `curriculumPdf.js`.
- [ ] **Pengujian Otomatis:** Menambahkan *unit test* untuk kalkulasi gizi *Isi Piringku* dan *smoke test* alur utama.