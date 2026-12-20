# Paket localhost untuk PC lab — branch main

Terverifikasi 20 Desember 2026 terhadap `scripts/setup-lab.ps1`, `run-lab.cjs`, `package.json`, `config/research-allocation.json`. Panduan ini mendeskripsikan setup, bukan bukti langkah telah dijalankan di setiap PC.

## Konfigurasi bersama

Manifest aktif: allocation-30-participants-final, MAIN, PILOT_D, profileApprovedForMain=true, PC1–PC5. Ada 30 kode penelitian (sequence 8/7/7/8) dan 5 kode pemeriksaan (sequence 1). Jangan menganggap semua record MAIN sebagai sampel final; gunakan daftar pelaksanaan dan dataset akhir yang sudah dipilih peneliti.

Konfigurasi diubah melalui Ruang peneliti → pengaturan/alokasi, naikkan versi lalu simpan. Import JSON hanya memuat draf; perlu Simpan untuk menerapkan ke server. Ekspor draf tidak menyimpan server. Distribusikan berkas yang sama ke tiap PC; tidak ada sinkronisasi otomatis. Sequence/kondisi tidak ditentukan kode PC. Tabel urutan ada di [research-flow.md](research-flow.md).

Metodologi dan CLT pada source sekarang APPROVED. MAIN juga mensyaratkan RESEARCHER_KEY dan profil disetujui. RESEARCH_MAIN_PROFILE boleh kosong jika memakai manifest; override berbeda ditolak entry.

## Prasyarat

Windows, Git bila memakai clone, Node.js yang kompatibel dengan Next.js proyek, pnpm **12.9.1**, Python **3.11**, webcam, browser pendukung getUserMedia/IndexedDB/sessionStorage dan izin tulis disk. Setup mengecek Python 3.11; tidak memasang Git/Node/Python/pnpm. Versi Node aktual seluruh PC tidak disimpan pada dataset. Menyamakan versi runtime merupakan prosedur deployment, bukan fakta yang dapat disimpulkan dari source.

Model **enet_b0_8_best_vgaf.onnx** disediakan lokal di services/fer/models atau melalui -ModelPath/cache pengguna. Model tidak diunduh otomatis saat startup. Runtime main tidak memuat checkpoint RAF-DB meskipun ada file lain pada disk.

## Setup dan launcher

Perintah berikut adalah petunjuk; audit docs tidak menjalankannya.

```powershell
pnpm.cmd lab:setup
pnpm.cmd lab
```

setup-lab.ps1:
1. Memastikan Python 3.11 dan pnpm.cmd tersedia.
2. Membuat services/fer/.venv bila belum ada, mengecek versinya dan pip install requirements.txt.
3. Menyalin model dari lokasi lokal ke paket/cache ~/.emotiefflib, membandingkan SHA-256 dan menolak konflik model, menulis .sha256.
4. Memastikan manifest tersedia; menyalin .env.example ke .env.local hanya jika belum ada.
5. pnpm install --frozen-lockfile dan build kecuali memakai -SkipBuild.

RESEARCHER_KEY harus diisi peneliti. AUI_RESEARCH_MODE=true menyembunyikan debug; produksi juga tidak menampilkan debug. Profil/interval sesi pilot berasal snapshot, bukan override NEXT_PUBLIC_FER_INTERVAL_MS.

run-lab.cjs mengecek venv/model/build produksi, model paket dan cache sama, manifest, serta port 8000/3000 bebas. Uvicorn berjalan pada 127.0.0.1:8000; setelah /health ready/model sesuai, Next start pada 127.0.0.1:3000. lab:dev memakai next dev; sumber REAL tetap default, simulasi perlu diaktifkan eksplisit pada sesi TEST ADAPTIVE yang memenuhi guard debug. Ctrl+C menghentikan proses launcher.

Gunakan origin yang konsisten untuk akses browser dan API. Error “Origin permintaan ditolak” berasal guard kesamaan Origin, bukan password salah. FER mempunyai CORS localhost/127.0.0.1 eksplisit. Kamera membutuhkan localhost/HTTPS. Hanya perintah shell tidak dapat menghilangkan kewajiban izin webcam browser.

## Pemeriksaan dan backup

Sebelum peserta berikutnya, gunakan Keluar agar checkpoint/antrean disimpan. Jangan tutup tab saat status penyimpanan gagal; gunakan retry dan hubungi peneliti. Hasil tiap PC berada pada .research-data atau RESEARCH_DATA_DIR di luar public; backup folder serta ekspor. Data bukan dikirim ke database pusat. Token, password dan data responden tidak disertakan dalam repo.

Pemulihan sesi dari ruang peneliti merotasi token; gunakan browser yang benar jika masih ada antrean lokal. Tidak ada jaminan pemulihan antrean dari browser/profil/PC lain. Duplikasi kode antarPC harus dicegah daftar induk peneliti.

Status instalasi/build/test setiap PC perlu catatan pelaksanaan terpisah. Artefak .next bukan bukti semua tes lulus. Ikuti dokumentasi pada branch main untuk mengulang versi eksperimen, bukan branch tugas lain.
