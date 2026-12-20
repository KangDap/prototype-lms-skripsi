# Konteks utama Bab IV — implementasi dan evaluasi prototipe

**Diverifikasi 20 Desember 2026, branch main, commit 8d3f247a1f9e85975ab49a9397141fa3756c5ddc.** Dokumen ini adalah sumber konteks utama untuk GPT web. Dokumen pendamping dijelaskan di [README](README.md). Audit hanya membaca source/dataset/output yang tersimpan dan mengedit dokumentasi; aplikasi, build, lint, pengujian, inferensi serta cell notebook tidak dijalankan.

## 1. Aturan penggunaan untuk penulisan skripsi

Tuliskan implementasi sebagai hasil yang dapat dibuktikan dari source dan snapshot. Bedakan hasil implementasi, data penggunaan nyata, hasil uji statistik, dan kemungkinan penjelasan. Jangan mengubah temuan tidak signifikan menjadi klaim berhasil menurunkan ECL. Jangan mengarang hasil pengujian lulus, demografi, validitas instrumen, prosedur informed consent atau screenshot.

Scope adalah **main / eksperimen November**. Model RAF-DB/PyTorch pada branch uas-ml bukan bagian implementasi yang dirujuk di sini. Keberadaan file model lain di disk tidak berarti dipakai oleh pipeline main. Metadata appVersion cocok dengan source main, tetapi record tidak menyimpan commit/hash model tiap PC; bukti versi tetap memiliki batas tersebut.

## 2. Identitas sistem dan dataset

| Komponen | Nilai terverifikasi |
|---|---|
| Nama aplikasi | Ruang Belajar, prototipe LMS |
| APP_VERSION | research-2026-11-15-v11 |
| MATERIAL_VERSION | statistics-id-draft-4 |
| ASSESSMENT_VERSION | statistics-tests-draft-2 |
| Metodologi | within-subject-approved-1 / APPROVED |
| Flow | POSTTEST_THEN_CLT |
| CLT | id-source-approved-1 / APPROVED / SOURCE |
| Penyajian CLT | three-sections-id-1 |
| Protokol peserta | participant-guide-id-1 |
| AUI | PILOT_D / USER_APPROVED_V1 / OCCURRENCE_ACCUMULATION |
| Manifest aktif | allocation-30-participants-final / MAIN / profil disetujui |
| Dataset akhir | ../result-analysis/data-results/, 30 ekspor JSON |
| Tanggal pembuatan sesi | 16–18 November 2026 |

Seluruh 30 ekspor berstatus MAIN/COMPLETED, mempunyai dua kondisi lengkap dan menggunakan satu snapshot config, materi, instrumen dan asesmen yang sama. Perbandingan source main dengan snapshot pada audit ini menemukan **0 perbedaan isi materi/bantuan, 0 perbedaan pertanyaan/kunci empat paket tes, dan 0 perbedaan redaksi 15 butir CLT**. Jadi kesesuaian tidak hanya berdasarkan nama versi.

Pemeriksaan dataset sebelumnya dalam sesi ini juga menemukan 0 duplikat ID sesi/kode peserta; audit ulang event menemukan 0 duplikat ID event. Dataset tidak otomatis diganti dengan isi .research-data lokal, yang dapat berisi data developer/parsial.

## 3. Hasil implementasi LMS

Teknologi: Next.js 16.3.8 App Router, React/React DOM 19.2.8, TypeScript ^5, Tailwind ^4, shadcn ^4.21.3 gaya base-nova dengan Base UI ^1.8.0; pnpm 12.9.1. Backend penelitian adalah Node Route Handlers dalam Next.js. FER menggunakan FastAPI 0.162.0/Uvicorn 0.54.0 dan Python 3.11 pada script setup. Versi ini berasal deklarasi source, bukan inventaris terukur semua PC. Sumber: package.json, components.json, requirements.txt, setup-lab.ps1.

Struktur:
- src/features/lms: shell, header/sidebar, course/progress, tugas/kalender.
- src/features/fer: webcam, HTTP client, validator, provider dan indikator.
- src/features/aui: mapping, windowing, engine, sesi/log, dialog dan debug.
- src/features/research: materi, asesmen, CLT, alur, transport, store, hasil dan ekspor.
- src/app/api/research: API lokal sesi/akses/alokasi/hasil.
- services/fer: service inferensi Python; scripts: setup/launcher/merge/test source.
- public/images/lessons: delapan SVG utama.

Route / adalah entry kode peserta dan PC; /dashboard, /courses, /courses/literasi-data, /courses/literasi-data/materials/[materialId], /profile, /protocol, /saved. /profile/settings adalah ruang peneliti tanpa sidebar mahasiswa dan dilindungi password. /study dan /research pintasan kompatibilitas. Komponen tugas/kalender tersedia tetapi seed penelitian hanya satu course, assignments=[], recentActivities=[], meetings=[]; tidak ada eksperimen pengumpulan tugas atau akun akademik penuh. Bookmark adalah state UI, bukan data asesmen.

Alur aktual: kode → panduan/ACK_PROTOCOL → dashboard/course → pretest 8 soal → belajar → posttest 8 soal → CLT 15 butir/3 bagian → course → blok kedua → selesai. Gate menahan aktivitas sebelum panduan dikonfirmasi. Sesi awal internal PRETEST, tidak melalui consent form penelitian baru. Konfirmasi panduan bukan bukti informed consent di luar aplikasi.

Materi selesai dapat dibaca ulang tanpa FER. Kamera aktif hanya pada fase LEARNING di route materi blok aktif, termasuk NON_ADAPTIVE. Izin browser tetap diperlukan. Keluar/refresh/retry/recover tersedia. Tidak ada waktu minimum membaca atau kewajiban semua subbab dikunjungi sebelum Selesai belajar; tombol tidak terbatas subbab terakhir. BREAK adalah batas blok, bukan reward/jeda wajib. Target 15–20 menit dan informasi setelah 60 menit bukan durasi paksa.

Sumber: seed-data.ts, routing.ts, protocol.ts, store.ts:mutateStudy, session-provider.tsx, session-gate.tsx, material-page.tsx, forms.tsx, participant-protocol.tsx, learning.tsx.

## 4. Materi, bantuan dan evaluasi pembelajaran

Sampling Bias: (1) Populasi dan Sampel; (2) Teknik Sampling dan Sumber Bias; (3) Dampak Sampling Bias terhadap Hasil Penelitian; (4) Evaluasi Hasil Survei.
Correlation vs Causation: (1) Variabel dan Scatter Plot; (2) Korelasi dan Kausalitas; (3) Confounding dan Desain Studi; (4) Interpretasi Hasil Studi.

Setiap subbab memuat paragraf formal, SVG/alt/caption, contoh dan refleksi. Tabel dipakai pada contoh komposisi responden, random sampling/assignment dan perbandingan langkah. Delapan SVG memakai folder sampling-bias dan correlation-vs-causation di public/images/lessons; renderer LessonSectionBody menempatkan tabel sebelum gambar jika afterParagraph sama. Semua mode/kondisi memakai isi yang sama. Bantuan ditentukan materialId+sectionId dan tersedia manual pada Default/Non-Adaptive, tanpa AI generatif.

Referensi yang tercantum: OpenStax Introductory Statistics 2e bagian 1.1, 1.2 untuk Sampling; 12.2, 12.3, 1.4 untuk Correlation. Narasi Indonesia dan contoh kampus disusun untuk modul, bukan salinan langsung. Rincian teks/ref ada di [modul lengkap](learning-modules-draft-4.md), source content.ts/contextual-content.ts.

Empat paket tes, masing-masing 8 soal A–E, total 32 soal dalam bank. Bobot satu, skor benar 0–8, indeks internal 0–4, jawaban lengkap wajib sebelum submit. Pre/post memakai kasus berbeda dengan cakupan konsep sejajar. Kesetaraan kesulitan empiris belum dibuktikan source. Tidak ada feedback/kunci selama eksperimen. Versi masih menyebut draft-2/PARALLEL_DRAFT meskipun metodologi APPROVED. Sumber assessments.ts dan [blueprint](assessment-blueprint.md).

## 5. FER yang digunakan

**Detector:** OpenCV Haar Cascade frontal face default, haarcascade_frontalface_default.xml, scaleFactor=1.1, minNeighbors=5, minSize=(60,60). Peneliti mengonfirmasi tidak mengubah detector pada PC lab. Karena detector tidak disimpan per prediksi pada ekspor, klaim penggunaan Haar didukung default source dan konfirmasi pelaksanaan, bukan bukti field detector dari JSON.

**Classifier:** EmotiEffLib 1.1.1, model pralatih enet_b0_8_best_vgaf.onnx, ONNX Runtime CPU. Source ini tidak melakukan training ulang. Jangan mengarang akurasi/dataset pelatihan spesifik hanya dari nama model.

Alur:
1. getUserMedia video ideal 640×480, audio=false, video tersembunyi.
2. Canvas menghasilkan JPEG 640×480 kualitas 0,85; timestamp capture ISO/monotonic dicatat.
3. Browser POST langsung ke FastAPI lokal /predict; Next.js tidak memproses foto.
4. JPEG dibatasi 1.000.000 byte dan input maksimum 1920×1080; decode OpenCV dan resize 640×480.
5. Deteksi grayscale; bounding box dipotong batas frame, wajah terbesar dipilih jika ada beberapa.
6. Crop BGR→RGB, library resize 224×224, /255, mean ImageNet [0.485,0.456,0.406]/std [0.229,0.224,0.225], float32 NCHW.
7. logits=False menghasilkan softmax; argmax memberi label, confidence probabilitas maksimum. Backend dan browser memeriksa validitas distribusi.

Label: Anger, Contempt, Disgust, Fear, Happiness, Neutral, Sadness, Surprise. HTTP /predict memuat status, face_detected/count, label/confidence/probabilities, timestamp, latency_ms, model dan detector. no_face/invalid_prediction tidak dilabel Neutral. Error menghentikan stream dan dapat dicoba ulang.

Jeda 1000 ms dimulai **setelah request selesai**, jadi interval aktual tidak tepat 1 Hz. Timeout 10000 ms, request serial, lock backend. Tab hidden/route berubah/tes/CLT menghentikan capture dan window parsial. Kamera tidak otomatis aktif di seluruh halaman hanya karena indikator tersedia.

Badge satu baris menampilkan label/confidence perkiraan pada satu wajah/prediksi ok yang usia capture dan received ≤5 detik; stale tidak mempertahankan label lama. Threshold tampil bukan threshold agregasi: prediksi confidence rendah masih bisa tampil tetapi tidak valid untuk window. Multi-face diproses wajah terbesar; mapper tidak otomatis menolaknya walau indikator memberi status beberapa wajah.

Model harus sudah tersedia dalam cache ~/.emotiefflib; pipeline gagal bila tidak ada, tidak mengunduh saat startup. Setup menyamakan model paket/cache dan checksum. Tidak ada rekaman foto/video/audio yang disimpan oleh jalur yang diaudit.

Sumber: services/fer/pipeline.py, app.py; src/features/fer/{session,client,config,types}.ts, fer-provider.tsx, face-indicator.tsx. Detail: [fer-integration.md](fer-integration.md).

## 6. Konfigurasi dan mekanisme AUI eksperimen

| Parameter | PILOT_D |
|---|---:|
| Window | 10000 ms |
| Sampling konfigurasi | 1000 ms |
| Minimum valid | 7 |
| Confidence | 0,40 |
| Minimum negatif | 3 |
| Rasio negatif | 0,30 |
| Persistence negatif | 1 window |
| Rasio stable | 0,60 |
| Persistence stable | 2 window |
| Cooldown | 30000 ms |
| Recovery delay | 1000 ms |
| Dialog timeout | 30000 ms |
| Offer suppression | 30000 ms |
| negativeWindowPolicy | OCCURRENCE_ACCUMULATION |
| interactionPolicy | USER_APPROVED_V1 |

Negatif: Anger, Contempt, Disgust, Fear, Sadness. Stable: Neutral/Happiness. Surprise ambiguous tetapi valid. no_face/error/invalid/low confidence UNKNOWN dan tidak masuk penyebut. valid=negative+stable+ambiguous; rasio=jumlah kategori/valid.

Window capture-time [awal,akhir) non-overlapping. valid<7 → INVALID; cukup valid dan negatif≥3/rasio≥0,30 → NEGATIVE; jika tidak negatif tetapi stable≥0,60 → STABLE; lain OTHER. NEGATIVE diprioritaskan jika juga stable. Negatif tidak perlu label sama/berurutan dan tidak dibawa antarwindow. Hasil terlambat tidak dipindahkan ke window berikutnya.

Window negatif memeriksa ADAPTIVE, enabled, mode DEFAULT, dialog belum terbuka, cooldown selesai, window current/nonduplikat. Jika layak, buka tawaran, **mode tetap Default**. AlertDialog berisi Focus, Assisted, TIDAK dan penjelasan ketidakpastian prediksi. Mode berubah setelah pilihan. Kontrol manual dapat memilih mode tanpa trigger baru. Penolakan/penutupan/timeout menunda tawaran 30s. Recovery stable mereset sinyal setelah delay, **mempertahankan mode pengguna**. NON_ADAPTIVE mencatat FER/window tanpa tawaran atau mode adaptif.

Partial window dibuang saat manual override/input berhenti. Invalid/other/gap memutus persistence. Cooldown/suppression berbagi satu tenggat. Engine masih memiliki cabang legacy Focus otomatis→Assisted dan recovery ke normal; cabang itu bukan kebijakan dataset akhir. A/B/C dan Baseline tetap ada tetapi bukan profil hasil utama. Semua profil dan pseudocode: [aui-rule-base.md](aui-rule-base.md).

Tiga mode:
- DEFAULT: sidebar utama dan artikel semua subbab scroll; rail kanan sticky berisi Lihat bantuan, outline, glossary.
- FOCUS: sidebar utama ditutup, satu bagian, artikel terpusat bila panel ditutup; pagination bawah Pengantar/1–4/prev/next; bantuan manual tetap tersedia.
- ASSISTED: satu bagian dengan rail bantuan kontekstual istilah/contoh/ringkasan; pagination bawah.
- Header/indikator tetap sticky, notifikasi/metadata sekunder berkurang pada mode adaptif, navigasi dapat dibuka kembali. Tooltip ?, underline putus-putus lembut dan kemunculan awal istilah; teks justify. Anchor menjaga posisi baca, bukan jaminan pixel identik.

Perlakuan tidak menjamin tawaran atau durasi adaptasi seragam. Membuka bantuan manual Non-Adaptive tidak berarti engine masuk Assisted. Tujuan desain mengurangi ECL harus diuji dari CLT; fitur yang berjalan tidak membuktikan penurunan ECL.

## 7. CLT, penskoran dan privasi hasil

Instrumen konfigurasi: Krieglstein et al. (2023), Table 11, DOI 10.1007/s10648-023-09738-0. 15 butir, 5/dimensi, integer 1–9: 1 Sangat tidak sesuai, 9 Sepenuhnya sesuai. UI tiga langkah diberi label Bagian 1–3 dari 3. ECL outcome utama; ICL/GCL pendukung.

| Kode | Dimensi | Redaksi aktual |
|---|---|---|
| ICL1 | ICL | Isi materi pembelajaran sulit saya pahami. |
| ICL2 | ICL | Penjelasan mengenai isi materi pembelajaran sulit saya pahami. |
| ICL3 | ICL | Isi materi pembelajaran memiliki tingkat kompleksitas yang tinggi. |
| ICL4 | ICL | Materi pembelajaran memuat banyak informasi yang kompleks. |
| ICL5 | ICL | Tanpa pengetahuan sebelumnya, informasi dalam materi pembelajaran sulit saya pahami. |
| ECL1 | ECL | Saya kesulitan memperoleh gambaran umum mengenai struktur materi pembelajaran. |
| ECL2 | ECL | Desain penyajian materi pembelajaran membuat saya sulit memahami hubungan antara bagian-bagian informasi. |
| ECL3 | ECL | Desain materi pembelajaran terasa kurang nyaman digunakan. |
| ECL4 | ECL | Desain penyajian materi pembelajaran menyulitkan saya menemukan informasi yang relevan dengan cepat. |
| ECL5 | ECL | Akibat desain penyajian materi pembelajaran, saya merasa sulit berkonsentrasi pada isi materi. |
| GCL1 | GCL | Saya secara aktif memikirkan isi materi yang dipelajari. |
| GCL3 | GCL | Saya berusaha memahami isi materi pembelajaran. |
| GCL5 | GCL | Saya memperoleh pemahaman yang menyeluruh tentang isi materi pembelajaran. |
| GCL6 | GCL | Saya dapat memperluas pengetahuan yang sudah saya miliki melalui materi pembelajaran. |
| GCL7 | GCL | Saya dapat menerapkan pengetahuan yang diperoleh dari materi pembelajaran dengan cepat dan tepat. |


ICL=mean(ICL1–5), ECL=mean(ECL1–5), GCL=mean(GCL1,GCL3,GCL5,GCL6,GCL7). Tidak ada total ketiga dimensi, reverse scoring, imputasi, atau input FER. Final hanya setelah 15 jawaban lengkap; retry identik tidak menduplikasi, perubahan setelah final ditolak. Setiap peserta dua set CLT. Waktu CLT adalah waktu fase sampai submit, termasuk jeda. PublicStudy peserta menghapus skor/kunci; peneliti dapat melihatnya.

Status APPROVED tidak membuktikan proses validasi terjemahan. Review bilingual hanya TEST/PILOT selesai dan feedback di lembar terpisah. Prosedur terjemahan/persetujuan/consent harus berasal keterangan penelitian, bukan ditebak dari source.

## 8. Arsitektur data, logging dan ekspor

Browser webcam → FastAPI FER → JSON → FERSession → AdaptiveSession/mapper/aggregator/engine → dialog/pilihan → UI. Jawaban dan event → IndexedDB outbox → /api/research Next.js Node → JSON sesi dan JSONL pada PC lokal. Tidak ada database pusat atau sinkronisasi otomatis antarPC.

Store .research-data/<uuid>.json internal: tokenHash, operations, study; study memuat identitas berkode, station/kind/sequence, phaseTimes, jawaban/skor, config dan snapshot materi/soal/CLT/versi. <uuid>.events.jsonl satu batch per baris, berisi konteks sesi/blok dan events[]. File data di luar public/diabaikan Git. Export JSON {exportedAt,study,batches} tidak sama dengan file runtime internal.

Jawaban antre saat berubah; event RAM disalin sekitar 2 detik. Operasi/event UUID mengurangi duplikasi retry; file JSON .tmp/sync/rename, jurnal append/sync. Antrean IndexedDB dipertahankan sampai server mengakui. Single-process write queue bukan lock lintasproses. Crash dapat kehilangan event RAM belum antre; LOG_INTEGRITY/droppedEvents bukan jaminan seluruh kejadian dunia nyata lengkap. journal() dapat memangkas trailing write tak lengkap saat membaca; audit memakai pembacaan file langsung.

Event penting:
- FER_PREDICTION: label/confidence/status, stream/sample sequence, capturedAtMs, usedForAggregation dan sumber. usedForAggregation berarti masuk bucket, bukan otomatis valid confidence.
- AFFECTIVE_WINDOW_EVALUATED: count/ratio/status/reason/flags/waktu.
- AUI_TRIGGER_ELIGIBILITY: eligible, blocker, kondisi/mode/enabled/offer/cooldown. D mencatat tiap window; satu window bisa beberapa blocker.
- FER_TRIGGER, ADAPTATION_OFFERED, SHOWN, CHOICE, CLOSED/IGNORED, UI_MODE_CHANGED, MANUAL_OVERRIDE, RECOVERY_STARTED/STABLE_PATTERN_RECOVERED.
- ADAPTIVE_EPISODE_METADATA, SESSION_STARTED/ENDED, FER_STATUS_CHANGED, LOG_INTEGRITY.
- MINUTE_SUMMARY: count, modeMs saat visible, hiddenMs, rateHz, durationMs/partial. Bukan input trigger atau ukuran perhatian.
- Event tooltip/glossary/outline/section/panel/visibility. OUTLINE_OPENED juga pagination; presentation change juga mount.

Raw media dan probabilitas lengkap/detector/model/latency/face_count **tidak disimpan per prediksi penelitian**, meskipun ada di respons HTTP. Jangan mengklaim JSON mampu membuktikan detector/akurasi model secara mandiri.

API lokal: POST /api/research/enter; GET/POST/DELETE access; GET/PUT allocation; GET/POST research (sesi/aksi/ekspor); GET results/hasil detail. Akses peneliti berpassword cookie httpOnly/SameSite strict bertanda tangan, maksimum 8 jam; peserta bearer sesi. Origin guard dan FER allowlist CORS tersedia. Tidak ada SSO kampus atau enkripsi file at-rest yang diterapkan store.

Ekspor JSON lengkap; CSV ITEMS per CLT, BLOCKS per blok, PAIRED per sesi, TESTS per soal, MINUTES per interval, AUI-EVENTS per event adaptasi/eligibility. AUI-EVENTS tidak harus kosong tanpa tawaran pada D. Data label rinci perlu JSON. CSV memuat data ekstraksi dan/atau hasil ringkasan, tidak semuanya mentah. Merge lintasPC manual dan menolak duplikat/campuran snapshot. Dashboard hasil hanya deskriptif/store PC lokal; filter/cohort/pencarian menentukan ringkasan, tidak menghitung signifikansi.

## 9. Desain eksperimen dan kelengkapan data

Within-subject: satu peserta menjalani dua kondisi pada dua materi berbeda. Counterbalancing:
| Sequence | Blok 1 | Blok 2 | Jumlah dataset |
|---|---|---|---:|
| 1 | Sampling ADAPTIVE | Correlation NON_ADAPTIVE | 8 |
| 2 | Sampling NON_ADAPTIVE | Correlation ADAPTIVE | 7 |
| 3 | Correlation ADAPTIVE | Sampling NON_ADAPTIVE | 7 |
| 4 | Correlation NON_ADAPTIVE | Sampling ADAPTIVE | 8 |

Tidak ada randomisasi otomatis; sequence ditetapkan roster. PC tidak menentukan sequence. Dataset 30 unik/60 blok, semua MAIN/COMPLETED, bukan 60 responden independen. Distribusi PC1–5: 4,3,7,8,8 peserta. Manifest mempunyai kode pemeriksaan tambahan MAIN, tetapi dataset final yang diaudit hanya 30 kode penelitian; kode pemeriksaan tidak otomatis dikecualikan oleh aplikasi.

32.154 event, 32.152 source REAL, dua visibility event tanpa source, nol SIMULATION. Seluruh 60 CLT source PARTICIPANT; 64 checkpoint integritas melaporkan dropped=0. Pasangan lengkap dan skor tersimpan sesuai pemeriksaan sebelumnya; tidak ada perubahan atau eksklusi baru pada audit docs. Klaim demografi/rekrutmen/consent di luar aplikasi belum dapat diverifikasi dari dataset teknis.

## 10. Hasil analisis yang sudah ada

Angka berikut dibaca dari **output tersimpan** ../result-analysis/main.ipynb, bukan dihitung dengan menjalankan ulang cell pada audit docs. Notebook mencatat execution_count, tetapi tidak menyimpan fingerprint dataset/kernel state yang membuktikan run-all bersih; cocokkan kembali sebelum penyerahan final. Audit metadata JSON tidak menggantikan verifikasi metodologi statistik Bab III.

### CLT dan uji utama

Sumber cell “Statistik deskriptif CLT” dan “Uji berpasangan”.

| Dimensi | Adaptive mean (SD) | Non-Adaptive mean (SD) |
|---|---:|---:|
| ECL | 4,007 (1,401) | 3,953 (1,425) |
| ICL | 5,460 (1,704) | 5,220 (1,650) |
| GCL | 6,813 (1,365) | 6,887 (1,049) |

30 pasangan, selisih ECL Adaptive−Non=0,053333; paired t dua sisi t(29)=0,194471, p=0,847163, CI95% [-0,507568;0,614235], Cohen dz=0,035505. Pada alpha 0,05 belum ditemukan perbedaan ECL signifikan atau bukti penurunan ECL. Bukan bukti kesetaraan formal, bukan bukti efek pasti nol. ICL/GCL pada bagian ini deskriptif, bukan otomatis hasil uji signifikan. Jangan memilih ulang metode statistik untuk mengejar signifikansi.

### Penggunaan AUI

Sumber cell “Trigger dan pilihan AUI”, “Respons tawaran dan kontrol manual”, “Jangkauan dan paparan AUI”.

| Ukuran | Adaptive |
|---|---:|
| FER_TRIGGER / dialog SHOWN | 29 / 29 kejadian |
| Respons pilihan | 28 |
| Focus dari dialog | 9 kejadian |
| Assisted dari dialog | 6 kejadian |
| TIDAK | 13 kejadian |
| Diabaikan | 1 kejadian |
| Peserta mendapat ≥1 tawaran | 18/30 (60%) |
| Peserta dengan durasi adaptif tercatat >0 | 21/30 (70%) |
| Default saja | 9 peserta |
| Focus saja | 7 peserta |
| Assisted saja | 6 peserta |
| Keduanya | 8 peserta |

Durasi adaptif rata-rata 3,243 menit per peserta Adaptive, termasuk nol bagi yang tidak memakai. Rata-rata proporsi waktu visible dalam mode adaptif 0,396 (39,6%) adalah **mean proporsi individual**, bukan rasio waktu gabungan. Paparan positif termasuk penggunaan sangat singkat; bukan otomatis menerima manfaat bermakna.

Pemilihan mode manual yang benar-benar mengubah mode: Assisted 11 kejadian/8 peserta, Focus 14 kejadian/7 peserta; orang dapat muncul pada lebih dari satu jalur/mode. 39 MANUAL_OVERRIDE meliputi juga disable/enable/return normal, bukan seluruhnya aktivasi adaptif. NON_ADAPTIVE nol trigger/tawaran/durasi adaptif pada output. Lebih banyak pengguna mode daripada penerima tawaran konsisten dengan kontrol manual; jangan menyatakan semua aktivasi berasal FER.

### Kualitas FER dan eligibility

Sumber cell “Temporal windowing”, “Distribusi prediksi FER”, “Alasan tawaran tidak muncul”.

| Status window | Adaptive | Non-Adaptive |
|---|---:|---:|
| INVALID | 786 | 821 |
| NEGATIVE | 198 | 223 |
| STABLE | 298 | 231 |
| OTHER | 51 | 36 |
| Total | 1333 | 1311 |

INVALID sekitar 59,0% dan 62,6%. 24.262 inferensi tercatat; no_face=7.694, sekitar 31,7%. Confidence rendah dan cadence lambat juga dapat mengurangi valid; angka ini bukan akurasi model. Distribusi Neutral dominan adalah klasifikasi model, bukan bukti cognitive load rendah.

Blocker Adaptive: WINDOW_INVALID 786, MODE_NOT_DEFAULT 565, WINDOW_NOT_NEGATIVE 349, COOLDOWN_OR_SUPPRESSION 256, ADAPTATION_DISABLED 83, OFFER_ALREADY_OPEN 16. Penyebut 1333 window, blocker tidak saling eksklusif; tidak boleh dijumlahkan menjadi satu distribusi 100%. NEGATIVE window tidak selalu eligible menawarkan. Tingginya INVALID adalah keterbatasan input temporal, tetapi belum terbukti menyebabkan hasil ECL yang tidak signifikan.

### Hasil belajar pendukung

Sumber cell “Pretest dan posttest”, mean persen benar dan gain poin persentase.

| Materi/kondisi | Pre | Post | Gain |
|---|---:|---:|---:|
| Sampling Adaptive | 77,34 | 80,47 | 3,12 |
| Sampling Non-Adaptive | 73,21 | 79,46 | 6,25 |
| Correlation Adaptive | 61,61 | 70,54 | 8,93 |
| Correlation Non-Adaptive | 68,75 | 85,94 | 17,19 |

Mean meningkat pada empat kombinasi, tetapi bukan bukti kausal peningkatan atau keunggulan Non-Adaptive. Kelompok berbeda pada pengetahuan awal, materi dan urutan; tes paralel belum dibuktikan kesetaraan empiris. Durasi belajar sangat bervariasi dan sebagian <2 menit; jangan mengeksklusi otomatis tanpa kriteria metodologis.

Analisis ECL menurut materi/urutan, kualitas per PC/peserta, waktu tawaran pertama dan respons berulang tersedia dalam notebook sebagai eksplorasi. Gunakan output cell masing-masing jika ingin menulis angka; dokumen ini tidak menebak hasil tambahan yang belum ditampilkan di sini.

## 11. Bukti pengujian dan batas penulisan

Source test tersedia: scripts/test-aui.cjs (mapping/window/profil D/user-approved dan legacy), test-fer.cjs (kontrak/lifecycle mock), test-clt.cjs (ID/validasi/mean/legacy), services/fer/test_api.py (API/crop/invalid; real model opsional). test-aui-browser.cjs masih berisi selector/ekspektasi legacy Focus otomatis/recovery normal; bukan bukti browser test versi akhir.

Tidak ada laporan lengkap hasil pengujian versi final yang berhasil diverifikasi pada audit ini. Source tes/keberadaan build/dataset operasional tidak sama dengan seluruh tes lulus. Laporan revisi lama dapat memuat catatan test versi awal; jangan pindahkan angka kelulusannya ke v11 tanpa bukti.

Keterbatasan yang dapat dibahas: FER bukan ground truth; banyak window invalid; interval bukan 1Hz tepat; mode/paparan dipilih pengguna dan bervariasi; kedua kondisi memakai materi berbeda; waktu baca tidak dipaksa; store lokal dan risiko crash; field model/detector tidak dipersistkan; validasi instrumen/prosedur luar aplikasi memerlukan catatan penelitian. Hubungan log dengan ECL bersifat eksploratif, tidak membuktikan sebab-akibat.

## 12. Alur penulisan Bab IV yang disarankan

1. Hasil implementasi LMS dan alur peserta, didukung source serta screenshot yang benar-benar diambil peneliti.
2. Implementasi FER dan AUI, parameter D, dialog, tiga mode, kesamaan konten.
3. Penyimpanan, dashboard, instrumen dan ekspor yang benar-benar dibuat.
4. Deskripsi dataset/kelengkapan/counterbalancing.
5. Statistik deskriptif dan uji utama ECL, lalu hasil pendukung.
6. Evaluasi proses AUI/FER dan pembahasan hasil dengan keterbatasan.

Kesimpulan yang didukung: prototipe mencatat inferensi, menawarkan adaptasi dan menjalankan pilihan pengguna, tetapi eksperimen ini belum menunjukkan penurunan ECL signifikan. Jangan menyimpulkan “semua peserta terbantu”, “model akurat sekian persen”, atau “AUI tidak mungkin berpengaruh” dari bukti ini.
