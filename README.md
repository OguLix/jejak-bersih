# Jejak Bersih: Aksi Pilah & PHBS

Game web edukasi **2D pixel-art side-scrolling** bergaya HD-2D tentang pemilahan sampah (**Organik** dan **Anorganik**) serta **Perilaku Hidup Bersih dan Sehat (PHBS)**, khususnya **Cuci Tangan Pakai Sabun (CTPS)**. Dirancang untuk kegiatan sosialisasi di sekolah maupun program Kuliah Kerja Nyata (KKN).

---

## Fitur Utama

- **14 Variasi Sampah Edukatif (24 Item per Ronde)**
  - **Organik (Tong Hijau):** Kulit Pisang, Daun Kering, Sisa Nasi, Tulang Ikan, Kulit Telur, Sayur Layu, Ampas Teh.
  - **Anorganik (Tong Kuning):** Botol Plastik, Bungkus Snack, Kantong Kresek, Kaleng Minuman, Sedotan Plastik, Gelas Plastik, Kotak Styrofoam.
- **4 Zona Lingkungan Desa & Sekolah**
  - *Gerbang Desa Asri*, *Halaman SD Nusantara*, *Balai Desa & Posyandu*, dan *Taman Sehat & Kantin* sepanjang arena `3400px`.
- **Mekanik Tas & Kapasitas**
  - Tas memuat maksimal **3 item**. Semakin penuh tas, semakin lambat kecepatan gerak pemain, sehingga pemain terdorong untuk aktif menyetor sampah ke pos tong terdekat.
  - Pemain dapat menukar item aktif yang dipegang di tangan menggunakan tombol `Q` atau klik slot tas di HUD.
- **Mekanik PHBS & Wastafel Sabun**
  - Kebersihan tangan berkurang setiap kali memungut sampah dan berstatus kotor setelah 3 kali pungut.
  - Terdapat **3 Wastafel Sabun** di sepanjang jalan. Mencuci tangan memulihkan kebersihan ke `100%`, memberi poin bonus, dan menampilkan tips **6 Langkah CTPS** melalui karakter pendamping **Lina**.
- **Kartu Edukasi Otomatis saat Salah Tong**
  - Salah memasukkan sampah ke tong mengurangi 1 nyawa (maksimal 3 nyawa) dan menampilkan jeda edukasi singkat berisi alasan mengapa sampah tersebut masuk ke kategori Organik atau Anorganik.
- **Mode Kontrol Ganda (Laptop & HP)**
  - Otomatis mendeteksi perangkat sentuh dan menyediakan tombol ganti mode (**HP** / **Laptop**) langsung di layar judul maupun HUD.
- **Grafis & Audio Prosedural Ringan**
  - Seluruh sprite karakter, sampah, latar paralaks, pencahayaan, dan efek suara retro chiptune dibuat secara prosedural menggunakan **HTML5 Canvas 2D** dan **Web Audio API** (tanpa ketergantungan file gambar/audio eksternal).
  - Skor tertinggi (`jejak_bersih_high_score`) dan preferensi suara (`jejak_bersih_muted`) disimpan secara lokal di `localStorage`.

---

## Cara Bermain

1. Jelajahi jalanan desa dan halaman sekolah dalam waktu **90 detik**.
2. Pungut sampah yang berserakan (maksimal 3 item di tas).
3. Pilah dan buang sampah ke tong yang sesuai:
   - **Tong Hijau** untuk sampah **Organik**
   - **Tong Kuning** untuk sampah **Anorganik**
4. Jika tangan mulai kotor (setelah 3 kali memungut sampah), kunjungi **Wastafel Sabun** terdekat untuk mencuci tangan dan memperoleh bonus PHBS.
5. Raih skor setinggi mungkin dengan menjaga kombo pilahan yang tepat sebelum waktu atau nyawa habis.

### Kontrol

| Aksi | Mode Laptop (Keyboard) | Mode HP (Layar Sentuh) |
| --- | --- | --- |
| Jalan Kiri / Kanan | `A` / `D` atau `ArrowLeft` / `ArrowRight` | D-Pad `KIRI` / `KANAN` |
| Lari Cepat (Dash) | Tahan `Shift` | Tahan tombol `B` (LARI) |
| Ambil / Buang / Cuci Tangan | `E` atau `Spasi` | Tombol `A` (`AMBIL` / `BUANG` / `CUCI`) |
| Ganti Item Aktif di Tas | `Q` | Ketuk slot tas di HUD |
| Lewati Jeda Edukasi Lebih Cepat | `E` / `Spasi` / `Enter` | Ketuk *Lanjut sekarang* |

---

## Teknologi yang Digunakan

- **Frontend:** React 19, TypeScript
- **Build Tool & Styling:** Vite, Tailwind CSS v4 (`@tailwindcss/vite`)
- **Ikon:** `lucide-react`
- **Rendering & Audio:** HTML5 Canvas 2D, Web Audio API
- **Tipografi (via Google Fonts):** `Silkscreen`, `Plus Jakarta Sans`, `JetBrains Mono`

---

## Struktur Proyek

```text
jejak-bersih/
├── index.html                    # Entry HTML & metadata halaman
├── package.json                  # Konfigurasi paket & skrip npm
├── tsconfig.json                 # Konfigurasi TypeScript
├── vite.config.ts                # Konfigurasi Vite & plugin Tailwind/React
└── src/
    ├── main.tsx                  # Mount aplikasi React
    ├── App.tsx                   # State fase game, binding kontrol, integrasi engine
    ├── index.css                 # Gaya global, font helper, & style panel pixel
    ├── components/
    │   ├── TitleScreen.tsx       # Layar judul, aturan main, & pilihan kontrol
    │   ├── GameHud.tsx           # HUD nyawa, skor, timer, tas, & meter PHBS
    │   ├── MobileGamepad.tsx     # Gamepad sentuh multi-touch untuk HP
    │   ├── EduPauseModal.tsx     # Modal edukasi saat salah memilah sampah
    │   └── ResultsModal.tsx      # Ringkasan akhir ronde, peringkat, & fakta PHBS
    └── game/
        ├── types.ts              # Definisi tipe data game & HUD
        ├── data.ts               # Katalog 14 sampah, 6 langkah CTPS, tips Lina, & zona
        ├── sprites.ts            # Generator sprite pixel-art prosedural
        ├── worldRenderer.ts      # Renderer latar paralaks, bangunan desa/sekolah, & atmosfer
        ├── audio.ts              # Engine efek suara retro berbasis Web Audio API
        └── engine.ts             # Loop game utama, fisika, interaksi, skor, & rendering
```

---

## Menjalankan Proyek Secara Lokal

### Prasyarat

- [Node.js](https://nodejs.org/) (disarankan versi LTS) dan `npm`

### Langkah Instalasi & Menjalankan

1. **Instal dependensi:**
   ```bash
   npm install
   ```

2. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Aplikasi dapat diakses melalui `http://localhost:3000` (atau melalui alamat jaringan lokal yang ditampilkan Vite karena menggunakan `--host=0.0.0.0`).

### Skrip Tersedia

| Perintah | Keterangan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Vite pada port `3000` |
| `npm run lint` | Memeriksa tipe TypeScript menggunakan `tsc --noEmit` |
| `npm run build` | Membangun bundle produksi ke folder `dist/` |
| `npm run preview` | Menjalankan pratinjau hasil build produksi secara lokal |
