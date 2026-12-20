# Dashboard hasil peneliti

Terverifikasi 20 Desember 2026, main/8d3f247. Route /profile/settings memakai ResearchWorkspace tanpa sidebar mahasiswa, termasuk pada layar password. Akses melalui menu profil atau ikon pengaturan entry; password berasal RESEARCHER_KEY.

## Tampilan dan sumber data

Dashboard hasil menampilkan jumlah sesi/status/pasangan lengkap, mean ICL/ECL/GCL per kondisi, selisih ECL, pre/post dan detail jawaban/event. Tab Pengaturan & responden menyediakan editor alokasi, readiness, sesi manual, recover, end, dan ekspor. Data berasal file .research-data atau RESEARCH_DATA_DIR pada **PC/instance ini**, tidak digabung otomatis dari PC lain.

Refresh sekitar setiap 15 detik saat tab terlihat atau manual. Antrean browser yang belum diakui server belum masuk hasil. Rincian membaca jurnal events.jsonl; file runtime internal berbeda dari format ekspor JSON.

## Aturan ringkasan

- Filter MAIN/PILOT/TEST terpisah; pilihan awal MAIN jika ada.
- Cohort memakai hash kombinasi versi aplikasi, materi, soal, instrumen, metodologi, flow, config dan snapshot konten. Nama versi sama belum tentu isi sama.
- Pencarian kode peserta/PC turut membatasi ringkasan. Periksa filter sebelum menyalin angka.
- completePair memerlukan COMPLETED, dua kondisi, blok selesai, skor CLT/tes tersedia dan total tes positif. Validitas angka diperiksa resultSession.
- CLT SIMULATION tidak disertakan secara default. UNSPECIFIED_LEGACY bukan bukti otomatis respons asli; harus ditinjau.
- Kode peserta duplikat dalam kind/cohort dikeluarkan dari ringkasan, tetapi record tetap terlihat. Ini perilaku dashboard, bukan eksklusi penelitian yang telah disetujui.
- Mean memakai skor dimensi tersimpan; tiga dimensi tidak dijumlahkan. Selisih ECL = Adaptive−Non-Adaptive pada pasangan yang sama.
- Pre/post berupa persentase benar. Dashboard tidak menghitung p-value, effect size, atau menyimpulkan efektivitas.
- ModeMs berasal MINUTE_SUMMARY termasuk interval parsial; hanya waktu tab terlihat, bukan waktu perhatian/pemahaman. HiddenMs berbeda.
- Hitungan offered, shown, choices, manual override dan UI changes adalah kejadian berbeda. Satu peserta dapat mempunyai beberapa tawaran.
- Kode pemeriksaan yang dialokasikan MAIN tidak otomatis ditolak hanya karena namanya CHECK; peneliti harus mengidentifikasi dataset final.

## Akses dan ekspor

Endpoint GET /api/research/results dan ?id=... memerlukan akses peneliti. Cookie httpOnly/sameSite strict bertanda tangan memiliki batas 8 jam; UI mengunci akses ketika keluar. PublicStudy peserta tidak mengirim skor dimensi/skor tes/kunci. API ekspor JSON peneliti berisi study dan batches, tidak berisi tokenHash/operations/token sesi.

| Format | Isi |
|---|---|
| JSON | Seluruh snapshot/jawaban/skor/event; sumber analisis paling lengkap |
| ITEMS | Per butir CLT, dimensi dan sumber Table 11, jawaban/waktu/sumber respons |
| BLOCKS | Per blok, CLT/tes/durasi/kelengkapan dan ringkasan FER/mode |
| PAIRED | Per sesi, kondisi berdampingan dengan materi/order/skor |
| TESTS | Per soal dan fase, indeks jawaban/kunci 0–4, correct |
| MINUTES | Interval penuh/parsial, status, label ringkas dan durasi mode |
| AUI-EVENTS | Trigger/tawaran/pilihan/transisi/override/recovery/eligibility |

AUI-EVENTS bukan seluruh inferensi; untuk distribusi label ambil FER_PREDICTION dari JSON. Pada D, eligibility tercatat meskipun tidak ada tawaran sehingga CSV dapat tidak kosong. Semua CSV UTF-8 BOM dan proteksi formula. Merge lintasPC manual melalui scripts/merge-research.cjs; menolak duplikat/campuran snapshot.

## Sumber dan batas bukti

`src/features/research/{results-model,store,export,access}.ts`, `{results-dashboard,results-detail,operator,settings-gate,workspace}.tsx`, `src/app/api/research/results/route.ts`.

Keberadaan dashboard bukan bukti semua pengujian lulus. Hasil analisis Bab IV berasal dataset/notebook, bukan dari tampilan dashboard saja. Audit docs tidak menjalankan UI/tes atau mengubah data.
