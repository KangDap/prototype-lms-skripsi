# Audit dokumentasi — 20 Desember 2026

Scope final: **branch main**, commit **8d3f247**, appVersion **research-2026-11-15-v11**. Pemeriksaan branch uas-ml pada awal percakapan dibatalkan setelah peneliti berpindah main; hasilnya tidak diterapkan sebagai implementasi main. File checkpoint .pt yang tidak dilacak Git dibiarkan, bukan dianggap model aktif.

## Cara verifikasi

Source AUI/FER/research/UI/API, package/requirements, script setup/launcher/merge/test dan seluruh Markdown docs dibaca. Metadata/isi snapshot 30 ekspor akhir pada ../result-analysis/data-results dibandingkan dalam memori dengan source; output notebook dibaca tanpa menjalankan cell. Tidak ada aplikasi, build, lint, tes, simulasi, inferensi atau training yang dijalankan. Tidak ada perubahan kode/data, eksklusi baru, commit atau push.

## Koreksi utama

| Topik | Masalah dokumen lama | Hasil verifikasi |
|---|---|---|
| Profil aktif | C atau alokasi PILOT sementara | D, MAIN, allocation-30-participants-final |
| A/B/C | Window 20s/min12 atau C confidence 0,60/min3 | A/B/C 5s/min4, confidence 0,60/0,50/0,40; D 10s/min7/minneg3/rasio0,30 |
| State machine | Focus otomatis lalu Assisted; recovery ke Default | Dialog memilih Focus/Assisted/TIDAK; kontrol manual; recovery sinyal mempertahankan mode |
| Model | Petunjuk lama environment/branch bercampur | main EmotiEffLib 1.1.1, enet_b0_8_best_vgaf, ONNX CPU, Haar default |
| Layout | Sidebar ikon, max76ch, Previous/Next atas | Sidebar tutup penuh, lebar sebanding, Focus terpusat, pagination bawah Pengantar/1–4 |
| Bantuan | Hanya glossary atau konten eksklusif Assisted | Panel istilah/contoh/ringkasan per bagian, tersedia manual pada Default/Non-Adaptive |
| Tes | Empat soal pada sebagian panduan | Delapan per pre/post, lima opsi, 32 total bank |
| CLT | DRAFT/satu halaman pada sebagian dokumen | id-source-approved-1/APPROVED, tiga bagian, tetap 15 butir |
| Panduan | Tidak ada guide | Protokol awal ACK_PROTOCOL dan route panduan |
| Logging | RAM saja atau AUI-EVENTS kosong tanpa trigger | Outbox/disk; D mencatat eligibility tiap window |
| Dataset | Store lokal campuran dianggap hasil akhir | 30 ekspor MAIN lengkap dengan snapshot seragam |
| Pengujian | Catatan kelulusan lama dianggap versi final | Tidak ada klaim tes final lulus tanpa bukti baru |

## Sumber yang menjadi dasar

- AUI: src/features/aui/config.ts, affective-mapper.ts, emotion-aggregator.ts, user-approved-engine.ts, rule-engine.ts, adaptive-session.ts, adaptive-provider.tsx, adaptation-offer.tsx.
- FER: services/fer/pipeline.py, app.py, requirements.txt; src/features/fer/session.ts, client.ts, face-indicator.tsx.
- Alur/instrumen: src/features/research/protocol.ts, clt.ts, assessments.ts, types.ts, store.ts, session-provider.tsx, material-page.tsx, forms.tsx, learning.tsx.
- UI/konten: material-reader.tsx, reading-position.tsx, lesson-section-body.tsx, learning-terms.tsx, contextual-help.tsx, content.ts, contextual-content.ts; lms/student-shell.tsx, seed-data.ts.
- Data/dashboard: transport.ts, export.ts, results-model.ts, results-dashboard.tsx, API research, allocation-store.ts, access.ts.
- Operasional: scripts/setup-lab.ps1, run-lab.cjs, merge-research.cjs, source tes; config/research-allocation.json.
- Hasil: ../result-analysis/data-results/*.json dan output tersimpan ../result-analysis/main.ipynb.

Audit isi snapshot terhadap source menemukan 0 perbedaan materi+bantuan, redaksi CLT, pertanyaan/kunci empat paket. Konfigurasi, materi, asesmen dan kuesioner masing-masing satu varian dalam 30 ekspor. Event 32154, duplikat event 0, source SIMULATION 0. Hasil statistik dibaca dari output lama, tidak dihitung ulang.

## Status dokumen

Panduan operasional/AUI/layout/FER/profil/flow/dashboard/tes/review CLT diperbarui. Modul lengkap diselaraskan dari content.ts tanpa mengubah konten aplikasi. revision-2026-11-14.md dan material-revision-draft-4.md dipertahankan sebagai arsip dengan penjelasan status. README menjadi indeks; THESIS_CHAPTER4_CONTEXT.md menjadi sumber utama GPT web.

## Informasi yang tetap perlu bukti peneliti

Informed consent dan prosedur luar aplikasi, demografi/rekrutmen, proses penerjemahan/validasi instrumen, hasil pengujian formal versi final, runtime/checksum per PC. Penggunaan Haar mengikuti default source dan konfirmasi peneliti tidak mengubah detector, bukan field ekspor. Daftar pending dan label PARALLEL_DRAFT pada source tetap dicatat, tidak disunting seolah menjadi keputusan penelitian baru.

Dua temuan source juga tetap dicatat: source tidak memaksa membaca seluruh subbab sebelum selesai; journal() dapat memangkas potongan trailing JSONL saat dibaca. Snapshot SVG hanya menyimpan path/metadata, bukan hash byte asset. Audit docs tidak mengubah perilaku tersebut.
