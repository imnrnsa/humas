# SIRHUMAS

## Menyiapkan MySQL dengan Laragon

1. Jalankan Laragon, lalu pilih **Start All**. Pastikan MySQL aktif.
2. Buka phpMyAdmin dari Laragon.
3. Pilih tab **Import**, pilih `database/schema.sql`, lalu jalankan import. Skrip akan membuat database `sirhumas`, tabel berita, kegiatan, publikasi, kategori, dan file Word draft.
4. Salin `.env.example` menjadi `.env`. Sesuaikan `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, dan `DB_NAME` bila konfigurasi Laragon berbeda. Untuk instalasi Laragon standar, pengguna biasanya `root` dengan password kosong.
5. Instal dependensi bila belum dilakukan:

   ```sh
   npm install
   ```

6. Jalankan API dan aplikasi React bersama-sama:

   ```sh
   npm run dev
   ```

7. Buka alamat Vite yang ditampilkan (biasanya `http://localhost:5173`). Periksa koneksi backend dan database di `http://localhost:5173/api/health`; respons `{"status":"ok"}` menandakan koneksi berhasil. Tekan `Ctrl+C` untuk menghentikan keduanya.

Vite meneruskan request `/api` ke backend lokal pada port `3001`. Jika port backend diubah, samakan nilai `PORT` pada `.env` dengan target proxy di `vite.config.js`.

## Penyimpanan data

- `berita`: data berita dan status draft/publish.
- `berita_word_files`: file Word draft disimpan sebagai BLOB di MySQL.
- `kegiatan`: data kegiatan dan maksimal lima foto dokumentasi dalam kolom JSON.
- `publikasi`: data publikasi.
- `kategori_berita`: tiga kategori berita yang dipakai form dan rekap.

CRUD berita, kegiatan, publikasi, dashboard, pencarian, dan rekap membaca/menulis melalui API MySQL. Kesalahan koneksi atau penyimpanan ditampilkan di aplikasi, bukan diganti dengan data contoh.

Data yang sudah tersimpan di `localStorage` atau IndexedDB sebelum konfigurasi ini **tidak otomatis dipindahkan** ke MySQL. Simpan salinannya sebelum mulai menggunakan database baru. Login saat ini masih memakai akun demo `admin` / `admin123`; autentikasi belum disimpan di database.

## Deploy ke Vercel

Vercel menjalankan frontend Vite sebagai static site dan endpoint di `api/[...path].js` sebagai serverless function. Fungsi ini menggunakan API Express yang sama dengan development.

1. Hubungkan repository ke Vercel dan deploy dengan pengaturan Vite yang terdeteksi otomatis.
2. Sediakan MySQL yang dapat diakses dari internet, lalu impor `database/schema.sql` ke database tersebut. MySQL Laragon di komputer lokal tidak dapat digunakan oleh deployment Vercel.
3. Tambahkan environment variables di **Vercel → Project → Settings → Environment Variables**: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, dan `DB_NAME`. Gunakan kredensial database yang hanya memiliki akses ke database aplikasi.
4. Redeploy setelah mengubah environment variables. Verifikasi API di `/api/health`; respons `{"status":"ok"}` menandakan API dan koneksi database berhasil.

Backend ini juga tetap dapat dijalankan secara lokal dengan Laragon seperti langkah di atas. Login saat ini masih memakai akun demo `admin` / `admin123`; autentikasi belum disimpan di database.
