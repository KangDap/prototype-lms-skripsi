# Perbandingan confidence PILOT_A/B/C

Terverifikasi 20 Desember 2026 terhadap `src/features/aui/config.ts`. Ketiga profil tersedia sebagai kandidat konfigurasi dengan perbedaan hanya confidence. **Profil dataset utama dan manifest aktif adalah PILOT_D**, lihat [pilot-d.md](pilot-d.md).

| Parameter | PILOT_A | PILOT_B | PILOT_C |
|---|---:|---:|---:|
| Window (ms) | 5000 | 5000 | 5000 |
| Interval konfigurasi (ms) | 1000 | 1000 | 1000 |
| Minimum valid | 4 | 4 | 4 |
| Confidence | 0,60 | 0,50 | 0,40 |
| Rasio negatif | 0,60 | 0,60 | 0,60 |
| Window negatif berurutan | 2 | 2 | 2 |
| Rasio stable | 0,60 | 0,60 | 0,60 |
| Window stable | 2 | 2 | 2 |
| Cooldown (ms) | 30000 | 30000 | 30000 |
| Recovery (ms) | 1000 | 1000 | 1000 |
| Timeout tawaran (ms) | 30000 | 30000 | 30000 |
| Suppression (ms) | 30000 | 30000 | 30000 |

Tidak ada minimum negatif terpisah atau policy accumulation pada A/B/C. Sesi baru mendapat USER_APPROVED_V1 dari overlay store: dua window negatif membuka tawaran, bukan Focus otomatis. Stable recovery mempertahankan mode pengguna.

Sampling pilot memakai snapshot 1000 ms, tidak ditimpa NEXT_PUBLIC_FER_INTERVAL_MS. Request serial sehingga interval capture aktual lebih panjang. BASELINE merupakan referensi 10 detik/minimum 8/confidence 0,60/rasio 0,60/persistence 2, dan interval efektifnya dapat mengikuti environment. Lihat tabel lengkap [aturan AUI](aui-rule-base.md).

Profil dapat dipilih pada Ruang peneliti → konfigurasi alokasi (ubah versi lalu simpan), atau pada sesi manual TEST/PILOT. MAIN memerlukan profil disetujui dan mengikuti konfigurasi server. Pemilihan manual tidak mengubah roster. Perubahan hanya untuk sesi baru.

Nama profil historis tidak cukup: PILOT_A/B/C pernah mempunyai nilai lain. Gunakan study.config, bukan definisi terbaru, saat membaca sesi lama. Tidak ada hasil perbandingan efektivitas A/B/C atau bukti statistik bahwa salah satu optimal yang ditetapkan oleh dokumen ini.
