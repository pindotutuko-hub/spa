# Penilaian Studio Perancangan Arsitektur (SPA I–VI)

Aplikasi penilaian karya Showcase Studio Perancangan Arsitektur, Program Studi Arsitektur UNMER Malang.
Berjalan di **https://pindotutuko.id/spa/** (aplikasi mandiri, bukan bagian Aplikasi Khusus; alamat lama /khusus/spa/ dialihkan).

Dibuat oleh Pindo Tutuko.

## Alur
1. Dosen pengampu menetapkan **kode unggah** kelas (menu Pengaturan) dan membagikannya ke mahasiswa.
2. Mahasiswa (tanpa login) memilih nama, mengisi kode, lalu **mengunggah karya per aspek**.
3. Dosen pengampu (= reviewer, login WordPress berperan *Penilaian SPA — Dosen*) menilai 15 aspek dengan skala Likert 1–10 + 1 aspek terbuka + komentar opsional. Aspek tanpa karya terkunci dan tercatat **susulan**.
4. Berkas karya disimpan di server dan diteruskan ke **Google Drive prodi arsitektur@unmer.ac.id**: `Folder induk / SPA II / NIM - Nama / A05 - aspek - berkas`.

Nilai angka = rata-rata skor × 10; huruf mengikuti Panduan Rentang Nilai FORM.LADS.PSA.02 (80–100 A+, 76–79 A-, 71–75 B+, 66–70 B, 63–65 B-, 60–62 C+, 56–59 C, 45–55 D).
Daftar kelas, peserta, dan dosen pengampu: form Showcase (Drive) dan SIAKAD Data Kelas Sebaran periode 20261 (dicek 11-12-2026).

## Isi repo
| Berkas | Fungsi |
|---|---|
| `index.html` | Antarmuka hasil rakitan (jangan disunting langsung) |
| `src/shell.html`, `src/data.js`, `src/app.js` | Sumber antarmuka; rakit dengan `python3 build.py` |
| `inc-spa.php` | Modul server untuk tema WordPress pindotutuko (rute `/spa/`, API, peran `spa_dosen`) |
| `gas/Code.gs` | Google Apps Script jembatan Drive (dipasang di akun arsitektur@unmer.ac.id) |
| `tests/uji.js` | Uji jsdom (mode coba, mahasiswa, dosen, konflik simpan) |

Tanpa server (mis. membuka `index.html` langsung) aplikasi berjalan dalam **mode coba**: data hanya di peramban.

## Pemasangan di pindotutuko.id
1. Tambahkan `inc-spa.php` ke tema pindotutuko (dimuat dari `functions.php`).
2. Buka `https://pindotutuko.id/spa/` sebagai administrator → unggah `index.html` (layar pemasangan muncul otomatis bila belum terpasang; pembaruan berikutnya lewat `api/pasang`).
3. Data: `~/khusus-data/spa/` (penilaian.json dengan riwayat 30 revisi, karya.json, berkas karya), di luar `public_html`.
4. Beri akun dosen peran **Penilaian SPA — Dosen** di WP Admin → Pengguna.

## Jembatan Google Drive (sekali, di akun arsitektur@unmer.ac.id)
1. Buka https://script.google.com → *New project* → tempel isi `gas/Code.gs`.
2. Jalankan `siapkan()` sekali: membuat folder induk, SPA I–VI dan 117 folder mahasiswa, serta `ROOT_ID` dan `SECRET` (lihat Log eksekusi).
3. Jalankan `izinkanDrive()` dan **centang izin Google Drive** (baca+tulis) di jendela persetujuan. Log harus menampilkan "Drive OK (baca+tulis)".
4. *Deploy → New deployment → Web app*: **Execute as: Me (arsitektur@unmer.ac.id)**, **Who has access: Anyone** → salin URL `…/exec`. Setiap mengubah kode: *Manage deployments → Edit → New version* (URL tetap).
5. Di aplikasi (login administrator) → Pengaturan → Jembatan Google Drive prodi: isi URL dan kata rahasia → **Simpan dan uji koneksi**.

Struktur Drive (v1.6.0): `Penilaian SPA Arsitektur UNMER / Penilaian SPA <periode> / SPA <I–VI> / <NIM - Nama>`. Pemasangan lama (folder induk "Penilaian SPA Gasal 2026-2027") disusun ulang sekali dengan `aturFolderPeriode()`, lalu ID folder induk baru diisi di aplikasi (Pengaturan → Jembatan Google Drive prodi → Folder induk).

Periode semester: menu Pengaturan → Periode semester & dosen pengampu (buat periode baru dari kode SIAKAD, salin kelas/dosen, tempel daftar mahasiswa, jadikan aktif). Periode bawaan 20261 tertanam di `src/data.js`; periode lain disimpan di `config.periode`, dan kunci penilaian/karya/kode diberi awalan periode.

Catatan: bila Chrome berisi banyak akun Google, lakukan langkah 2–3 di jendela Incognito yang hanya masuk sebagai arsitektur@unmer.ac.id (jendela izin gagal dibuka pada multi-akun).

## Pengembangan
```bash
python3 build.py
npm i jsdom && node tests/uji.js
php -l inc-spa.php
```
