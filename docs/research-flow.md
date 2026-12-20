# Alur prototipe penelitian — versi aktif

Terverifikasi 20 Desember 2026, main/8d3f247, appVersion research-2026-11-15-v11. Profil aktif **PILOT_D**, USER_APPROVED_V1; instrumen/metodologi APPROVED; materi draft-4; pretest/posttest masing-masing 8 soal A–E. Dokumen ini menggantikan rangkaian pembaruan 12–14 November yang saling bertentangan.

## Pengaturan dan entry

`config/research-allocation.json` adalah sumber aktif: versi allocation-30-participants-final, kind MAIN, profileId PILOT_D, profileApprovedForMain=true, PC1–PC5, 30 kode penelitian dan lima kode pemeriksaan tambahan. File allocation-30-participants.json bukan otomatis konfigurasi aktif. Kode pemeriksaan pada manifest MAIN tidak otomatis dikeluarkan dari ekspor/analisis.

Peneliti mengatur sequence 1–4; peserta hanya memasukkan kode peserta dan PC di /. Backend memvalidasi roster/PC dan mengambil kondisi dari sequence. Tidak ada randomisasi otomatis atau pengikatan peserta ke PC tertentu. Versi/digest alokasi disimpan dalam sesi. Validasi duplikasi hanya lokal per PC.

MAIN memerlukan CLT usable/APPROVED, metodologi APPROVED, profil MAIN disetujui dan RESEARCHER_KEY. RESEARCH_MAIN_PROFILE dapat menjadi override; entry menolak bila berbeda dengan profil manifest. Pilihan profil manual tidak mengganti manifest.

## Urutan kegiatan

1. Entry kode → dashboard; gate menampilkan panduan awal sampai ACK_PROTOCOL disimpan.
2. Buka Mata kuliah → Literasi dan Interpretasi Data → materi tersedia.
3. PRETEST: 8 soal, satu jawaban A–E per soal, wajib lengkap.
4. LEARNING: baca pengantar/empat subbab, diagram, tabel, tooltip dan bantuan. Kamera/FER otomatis pada kedua kondisi, tetap meminta izin browser.
5. Selesai belajar → konfirmasi → hentikan FER, simpan checkpoint, END_LEARNING → POSTTEST.
6. POSTTEST: 8 soal lengkap → konfirmasi submit → CLT.
7. CLT: Bagian 1–3 masing-masing 5 butir, skala 1–9, Kembali/Lanjut mempertahankan jawaban; final setelah 15 terisi.
8. Blok pertama selesai → BREAK → kembali course. Membuka materi kedua mengirim NEXT_BLOCK dan mengulang langkah 3–7.
9. Blok kedua selesai → COMPLETED/endedAt → kembali course, kedua materi selesai.

Status awal internal PRETEST, tetapi gate panduan menahan aktivitas. ACK_PROTOCOL bukan pengganti informed consent penelitian di luar aplikasi. Sesi lama tanpa flowVersion tetap CLT_THEN_POSTTEST; tidak dimigrasikan.

Target materi 15–20 menit, targetLearningMinutes=15, maxSessionMinutes=60 dan automaticTimeLimit=false. Pada 60 menit muncul informasi menghubungi peneliti, bukan penghentian otomatis. BREAK tidak memberi reward atau jeda wajib. Tombol selesai tidak mengecek waktu minimum/seluruh subbab dikunjungi.

## Empat urutan

| Sequence | Blok 1 | Blok 2 |
|---|---|---|
| 1 | Sampling Bias ADAPTIVE | Correlation vs Causation NON_ADAPTIVE |
| 2 | Sampling Bias NON_ADAPTIVE | Correlation vs Causation ADAPTIVE |
| 3 | Correlation vs Causation ADAPTIVE | Sampling Bias NON_ADAPTIVE |
| 4 | Correlation vs Causation NON_ADAPTIVE | Sampling Bias ADAPTIVE |

Setiap peserta mendapat dua materi berbeda dan dua kondisi; materi yang sama tidak diulang pada kondisi lain oleh peserta tersebut. Sumber `protocol.ts:sequenceBlocks`. AUI_EXPERIMENT_CONDITION adalah pengaturan legacy, bukan penentu blok sesi aktif.

## AUI selama belajar

PILOT_D: 10 detik, interval 1 detik, minimum 7 valid, confidence≥0,40, minimum 3 negatif dan rasio≥0,30, satu window. Dialog hanya ADAPTIVE/enabled/DEFAULT/tidak ada dialog/cooldown selesai. Focus dan Assisted dipilih pengguna, tidak bertahap otomatis. Kontrol manual tersedia tanpa trigger. Recovery stable tidak membatalkan mode pilihan. NON_ADAPTIVE tetap DEFAULT, FER/window tetap aktif. Bantuan manual/isi sama tersedia. Lihat [aturan lengkap](aui-rule-base.md) dan [layout](aui-reading-redesign.md).

Kamera hanya fase belajar pada route materi aktif, bukan course/dashboard/tes/CLT/read-only. Tab hidden menghentikan kamera dan membuang window parsial; visible dapat restart dengan window baru.

## CLT dan tes

CLT: krieglstein-2023-table-11, DOI 10.1007/s10648-023-09738-0, versi id-source-approved-1, skema SOURCE. ICL1–5, ECL1–5, GCL1/GCL3/GCL5/GCL6/GCL7. Tiga mean lima butir, tanpa skor total/reverse scoring/FER. ECL outcome utama. Status APPROVED hanya status operasional; bukti peninjauan di luar aplikasi perlu peneliti.

Respons final sekali per blok; retry identik idempotent, jawaban berbeda setelah final ditolak. Skor/kunci tidak dikirim melalui PublicStudy peserta. startedAt/durationMs CLT adalah durasi fase termasuk jeda, bukan waktu aktif menjawab saja. TEST punya fixture jawaban bertanda SIMULATION; MAIN/PILOT menolak respons/sumber SIMULATION. Review bilingual hanya TEST/PILOT selesai dan dicatat terpisah. Kisi-kisi: [assessment-blueprint.md](assessment-blueprint.md).

## Simpan, retry dan resume

- `StudyTransport` menyimpan operasi ke IndexedDB lms-research-outbox-v1/commands, mengirim ke /api/research dengan operationId dan bearer sesi. Event dibagi 100; server membatasi batch 250/satu blok.
- Draft antre tiap perubahan; event RAM dipindahkan sekitar 2 detik. Operasi tetap antre sampai server mengakui. Transisi menunggu flush.
- Store Node menggunakan .research-data atau RESEARCH_DATA_DIR di luar public. JSON melalui .tmp/sync/rename; jurnal JSONL append/sync, satu batch per baris.
- <uuid>.json internal berisi tokenHash/operations/study; format ini berbeda dari JSON ekspor {exportedAt,study,batches}. Jangan menyalin ekspor ke folder runtime.
- SessionStorage lms-active-study-v1 menyimpan kredensial tab. Reload flush/resume mengembalikan fase/draft, bukan window FER parsial. Operator RECOVER merotasi token; antrean browser lain tidak ikut pindah.
- LOG_INTEGRITY melaporkan overflow EventLog kapasitas 10000/episode. Crash masih berisiko kehilangan RAM/antrean belum diakui. JSONL journal dapat memangkas trailing write tanpa newline ketika dibaca; korupsi tengah file tidak diperbaiki otomatis.
- Keluar memanggil checkpoint/flush lalu melepas sesi browser; bukan menghapus disk atau mengirim jawaban kosong. END operator menandai INCOMPLETE.
- Satu proses Node dan satu tab peserta aktif per PC adalah batas operasional; tidak ada lock lintasproses atau sinkronisasi antarPC.

## Event dan ekspor

FER_PREDICTION menyimpan label/confidence/status, bukan foto/video/probabilitas lengkap/metadata detector-model setiap frame. Window D dan eligibility tercatat walau tawaran tidak muncul. MINUTE_SUMMARY mencakup interval parsial, waktu mode tab terlihat dan hiddenMs terpisah; tidak dipakai trigger. Detail log ada di [Konteks Bab IV](THESIS_CHAPTER4_CONTEXT.md).

Peneliti dapat mengunduh JSON, ITEMS, BLOCKS, PAIRED, TESTS, MINUTES, AUI-EVENTS. JSON paling lengkap untuk analisis label/window. CSV ringkasan tidak semuanya data mentah. Dashboard hanya deskriptif/store PC ini. Merge beberapa PC menggunakan scripts/merge-research.cjs, menolak duplikat/campuran cohort dan menulis folder output baru. Tidak melakukan uji hipotesis.

## Rujukan implementasi

`src/features/research/{store,protocol,types,clt,assessments,transport,routing,export}.ts`, `{session-provider,session-gate,material-page,learning,forms,participant-protocol,operator}.tsx`, serta Route Handlers `src/app/api/research/`. Audit hanya statis; prosedur lapangan/hasil pengujian tidak diciptakan dari source.
