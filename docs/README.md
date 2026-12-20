# Dokumentasi terverifikasi prototipe LMS

Audit: **20 Desember 2026**, branch **main**, commit **8d3f247** (15 November 2026), aplikasi **research-2026-11-15-v11**. Pembaruan hanya dokumentasi; aplikasi, build, lint, unit/browser test, inferensi dan notebook tidak dijalankan.

## Sumber utama untuk GPT web dan Bab IV

Mulai dari **[THESIS_CHAPTER4_CONTEXT.md](THESIS_CHAPTER4_CONTEXT.md)**. Dokumen ini memuat implementasi yang sudah diperiksa, konfigurasi PILOT_D, alur eksperimen, hasil yang tersedia pada output notebook, dan batas klaim.

Model pada branch main adalah **EmotiEffLib 1.1.1 / enet_b0_8_best_vgaf / ONNX Runtime CPU**, detector default Haar Cascade. Model RAF-DB/PyTorch pada branch uas-ml tidak menjadi acuan skripsi di dokumentasi ini. File checkpoint yang kebetulan masih ada pada disk tidak berarti dipakai: pipeline main memuat ONNX dari cache EmotiEffLib.

Path source dalam dokumen relatif terhadap root prototype-lms-skripsi, kecuali tautan Markdown lokal yang relatif terhadap berkas dokumen. Path ../result-analysis merujuk folder saudara dari root proyek.

## Urutan otoritas

1. Untuk hasil eksperimen: ekspor JSON sesi final dan output analisis yang sesuai.
2. Untuk implementasi: source main pada commit yang sesuai, snapshot sesi dan konfirmasi pelaksanaan peneliti.
3. Dokumen terverifikasi di bawah adalah penjelasan turunan source/snapshot.
4. Laporan revisi historis tidak mengalahkan source saat ini.

Daftar prosedur/pengujian yang disarankan bukan bukti sudah dilaksanakan. Flag APPROVED bukan laporan validasi psikometrik. FER bukan pengukuran cognitive load. Metadata appVersion bukan bukti commit/binary yang terpasang pada tiap PC.

## Peta dokumen

| Dokumen | Status dan isi |
|---|---|
| [Konteks Bab IV](THESIS_CHAPTER4_CONTEXT.md) | Sumber utama penulisan implementasi, hasil, batas klaim |
| [Audit dokumentasi](documentation-audit.md) | Daftar koreksi dan sumber pemeriksaan |
| [Rule-based AUI](aui-rule-base.md) | Semua profil, mapping, windowing, aturan, pseudocode |
| [PILOT_D](pilot-d.md) | Profil aktif MAIN dan seluruh snapshot dataset akhir |
| [PILOT_C](pilot-c.md), [PILOT_A/B/C](fer-confidence-pilot.md) | Profil alternatif yang masih tersedia |
| [Pembaca adaptif](aui-reading-redesign.md) | DEFAULT/FOCUS/ASSISTED v11 dan bantuan manual |
| [Alur penelitian](research-flow.md) | Entry, panduan, tes, belajar, CLT, logging dan ekspor |
| [Integrasi FER](fer-integration.md) | Pipeline ONNX pada branch main |
| [Setup lab](lab-setup.md) | Alokasi, environment, model/cache, launcher lokal |
| [Dashboard peneliti](researcher-dashboard.md) | Filter, perhitungan, akses dan ekspor |
| [Kisi-kisi tes](assessment-blueprint.md) | 8 soal A–E per tes, cakupan konsep |
| [Review CLT](pilot-clt-review.md) | Bahan peninjauan bilingual, terpisah dari skor utama |
| [Modul lengkap](learning-modules-draft-4.md) | Salinan isi content.ts versi draft-4 |
| [Laporan revisi materi](material-revision-draft-4.md) | Arsip implementasi revisi, bukan bukti pengujian |
| [Laporan 14 November](revision-2026-11-14.md) | Arsip versi sebelumnya, bukan profil aktif |

Untuk GPT web, unggah Konteks Bab IV dan dokumen teknis yang dibutuhkan. Jika seluruh docs diunggah, pertahankan label ARSIP pada dokumen historis. Jangan menyatakan screenshot, validasi instrumen, atau pengujian lulus jika bukti belum diberikan.
