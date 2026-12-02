# Panduan Pembaruan Konten & Daftar Data Dummy (Content Update Guide)
**Dokumen:** `docs/07-content-update-guide.md`  
**Proyek:** Revamp Website PT. Indogreen Technology And Management  
**Target Pembaca:** Tim Manajemen / Admin Konten PT. Indogreen  

---

## 1. Tujuan Dokumen
Dokumen ini merangkum **data mana saja yang saat ini masih berstatus dummy / placeholder (`TODO-CONTENT` atau `[Perlu Verifikasi Klien]`)** serta **langkah demi langkah cara memperbaruinya** melalui Panel Admin CMS (`/admin`) maupun aset statis sebelum situs dipublikasikan secara penuh (*go-live*).

---

## 2. Prinsip Penyimpanan Gambar & Berkas
- **Jangan memasukkan gambar ke database secara langsung.** Sistem menyimpan file fisik di disk server (`backend/storage/app/public/...`), sementara database hanya menyimpan path/relasinya.
- **Seluruh pembaruan rutin dilakukan melalui Panel Admin Filament (`/admin`)** menggunakan akun berizin `admin` atau `editor`.
- Pastikan symlink storage (`php artisan storage:link`) aktif di server backend agar gambar yang diupload tampil di halaman publik.

---

## 3. Daftar Data yang Wajib Diperbarui / Diverifikasi Sebelum Go-Live

### A. Konten Berstatus *Release Blocker* (Saat Ini Dinonaktifkan / `is_active = false`)
Item di bawah ini **belum ditayangkan ke publik** (mengembalikan HTTP 404) agar pengunjung tidak melihat halaman kosong atau draf hukum yang belum disahkan:

| No | Jenis Data | Lokasi di Admin (`/admin`) | Kondisi Saat Ini | Aksi yang Harus Dilakukan |
|---|---|---|---|---|
| 1 | **Halaman Tentang Kami** (`/tentang-kami`) | Menu **Halaman (Pages)** | Berisi draf narasi korporat & `TODO-CONTENT` (NIB, Akta, Sertifikasi SNI/ISO/TKDN belum diisi). | Lengkapi sejarah, visi-misi resmi, legalitas, lalu ubah toggle **Aktif (`is_active`)** menjadi **ON**. |
| 2 | **Halaman Kebijakan Privasi** (`/kebijakan-privasi`) | Menu **Halaman (Pages)** | Berisi draf UU PDP No. 27/2022 & `TODO-CONTENT` (retensi data & kontak DPO). | Sahkan naskah hukum bersama manajemen/konsultan hukum, tempel ke editor, lalu ubah **Aktif (`is_active`)** menjadi **ON**. |
| 3 | **Kategori PLTS Residensial** (`plts-residential`) | Menu **Kategori Produk** & **Produk** | Kategori ada, tetapi belum memiliki daftar produk unik (`is_active = false`). | Tambahkan minimal 1 produk di kategori ini, lalu aktifkan kategori (`is_active = true`). |
| 4 | **Kategori Solar Home System** (`solar-home-system`) | Menu **Kategori Produk** & **Produk** | Kategori ada, tetapi belum memiliki daftar produk unik (`is_active = false`). | Tambahkan minimal 1 produk paket SHS di kategori ini, lalu aktifkan kategori. |
| 5 | **Kategori Aksesoris Kelistrikan** (`aksesoris-kelistrikan`) | Menu **Kategori Produk** & **Produk** | Kategori ada, tetapi belum memiliki daftar produk unik (`is_active = false`). | Tambahkan produk inverter, baterai LiFePO4, MPPT, atau mounting bracket, lalu aktifkan kategori. |

---

### B. Data Dummy & Spesifikasi Teknis yang Perlu Verifikasi Klien

| No | Data yang Perlu Diperbarui | Lokasi di Admin (`/admin`) | Kondisi Saat Ini | Spesifikasi File / Format yang Disarankan |
|---|---|---|---|---|
| 1 | **Foto Produk Studio (4 Seri PJU)** | **Produk** → Pilih Produk → Tab **Media** (`featured_image`) | Masih memakai placeholder / flyer cetak A4 (`2480×3508` px). | Foto produk fisik rasio **1:1** (min. `1200×1200` px), format **JPG / PNG / WebP**, maks. **2 MB**. |
| 2 | **Datasheet Teknis PDF (4 Seri PJU)** | **Produk** → Pilih Produk → Tab **Media** (`datasheet_pdf`) | Path tercatat di DB, tetapi berkas PDF resmi belum ada. | Dokumen **PDF** resmi per seri produk, maks. **10 MB** (disarankan ≤ 5 MB). |
| 3 | **Tabel Spesifikasi Teknis PJU** | **Produk** → Pilih Produk → Tab **Spesifikasi** | Hasil transkripsi flyer A4 lama, seluruh nilai bertanda `[Perlu Verifikasi Klien]`. | Periksa dan hapus label `[Perlu Verifikasi Klien]` setelah dikonfirmasi tim *engineering*. |
| 4 | **Banner Hero Beranda** | **Hero Slides** → Edit / Tambah Slide | Masih memakai gambar placeholder SVG. | **Desktop:** rasio 16:9 (rek. `1920×800` px atau `2560×1440` px). **Mobile:** rasio 4:5 (rek. `768×1024` px). Format JPG/PNG/WebP, maks. **2 MB**. |
| 5 | **Diagram Sistem 5 Solusi PLTS** | **Solusi** → Pilih Solusi → **Diagram Image** | Masih memakai flyer cetak A4 (`1,6–1,8 MB`) & `TODO-CONTENT`. | Ilustrasi diagram alur **WebP / PNG / SVG** berbobot ringan (< 150 KB). |
| 6 | **Angka Statistik Beranda (`callout-stat`)** | **Pengaturan Perusahaan / Database** (`company_settings`) | `stats_kwp_installed`, `stats_pju_points`, dan `stats_warranty_years` masih bertanda `TODO-CONTENT`. | Isi dengan angka riil yang terverifikasi (mis. total kWp terpasang, jumlah titik PJU, masa garansi resmi). |
| 7 | **Logo Perusahaan Resmi (Vektor SVG)** | Aset statis frontend: `frontend/static/` | Masih menggunakan `frontend/static/indogreen.png` (raster lama). | Minta file `.SVG` atau `.AI` dari desainer, lalu ganti aset logo di `frontend/static/` (memerlukan *build* ulang frontend). |

---

## 4. Langkah-Langkah Mengupdate Konten via Admin CMS (`/admin`)

1. **Login ke Panel Admin:**
   - Buka URL panel admin (`/admin`) di browser.
   - Masuk menggunakan email dan password akun Administrator.
2. **Mengupdate Foto & Datasheet Produk:**
   - Klik menu **Produk** di sidebar kiri.
   - Klik ikon **Edit** pada salah satu seri produk (misal: *PJU Two-In-One Helios Series*).
   - Buka tab **Media**, unggah foto studio terbaru pada kolom **Gambar Utama Produk** dan dokumen brosur pada kolom **Brosur / Datasheet Teknis (PDF)**.
   - Buka tab **Spesifikasi** untuk memverifikasi nilai teknis dan menghapus catatan `[Perlu Verifikasi Klien]`.
   - Klik **Simpan Perubahan**.
3. **Mengupdate Banner Hero Beranda:**
   - Klik menu **Hero Slides** → **Buat Hero Slide** (atau **Edit**).
   - Isi Judul, Subjudul, Teks Tombol CTA, URL tujuan (misal `/produk`), lalu unggah **Gambar Desktop** dan **Gambar Mobile**.
   - Pastikan status **Aktif** menyala, lalu simpan.
4. **Mengaktifkan Halaman atau Kategori yang Masih Terkunci:**
   - Buka menu **Halaman** (untuk *Tentang Kami* / *Kebijakan Privasi*) atau **Kategori Produk**.
   - Perbarui teks konten dan hapus seluruh penanda `TODO-CONTENT`.
   - Aktifkan toggle **Status Aktif (`is_active`)** dan klik **Simpan**. Halaman akan langsung tayang dan dapat diakses publik tanpa perlu *restart* server.
5. **Memeriksa Data Kontak & Lokasi Kantor:**
   - Menu **Pengaturan Situs** dan **Kantor (Offices)** sudah diisi dengan data resmi:
     - **Telepon:** `(0251) 7541749`
     - **WhatsApp / Hotline:** `+62 817-0092-221`
     - **Email:** `support@indogreen.id`
     - **Koordinat Kantor Bogor:** `-6.561157663567998, 106.76567583941208`
     - **Koordinat Kantor Jakarta:** `-6.241971670973073, 106.78309180409356`
   - Jika suatu saat ada perubahan nomor atau alamat, cukup edit melalui menu **Pengaturan Situs** atau **Kantor** di `/admin`.
