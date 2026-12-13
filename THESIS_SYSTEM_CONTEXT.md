# Konteks Teknis Sistem untuk Skripsi — Adaptive UI LMS berbasis FER

Tanggal audit: 19 November 2026. Root audit: `prototype-lms-skripsi/`. Seluruh path di bawah relatif terhadap root tersebut. Dokumentasi disusun melalui pembacaan kode, konfigurasi, dokumentasi, metadata penyimpanan lokal, dan riwayat Git; aplikasi, model, build, lint, serta pengujian tidak dijalankan. Contoh data dalam dokumen ini adalah ilustrasi buatan, bukan salinan jawaban atau rekaman peserta.

## Dasar bukti dan batas penentuan versi eksperimen

Urutan prioritas bukti: **snapshot sesi yang bersangkutan → implementasi pada versi Git yang cocok → konfigurasi sekarang → dokumentasi historis**. Nama profil saja tidak cukup untuk menentukan konfigurasi historis; gunakan objek `study.config` yang dibekukan saat sesi dibuat.

Checkout yang diaudit berada pada commit `8d3f247a1f9e85975ab49a9397141fa3756c5ddc` (15 November 2026, `style: improve after pilot test`), dengan `APP_VERSION=research-2026-11-15-v11`. Sebelum penulisan dokumen ini, `git status --short` tidak menampilkan perubahan. Commit sebelumnya `6059661` (14 November 2026, `feat: finalize prototype`) memakai `APP_VERSION=research-2026-11-14-v8`. Commit `2b9fcd6` (5 November 2026) memuat integrasi FER yang lebih awal.

Pembacaan metadata `.research-data/*.json` pada folder ini menemukan campuran sesi TEST/PILOT/MAIN versi v8, termasuk sesi belum selesai dan satu sesi MAIN selesai. MAIN lokal tersebut menggunakan PILOT_D, `USER_APPROVED_V1`, materi draft-4, metodologi approved-1, dan CLT approved-1. Temuan itu **tidak membuktikan bahwa folder ini adalah dataset akhir seluruh PC lab**, dan tidak digunakan untuk menetapkan jumlah sampel penelitian. Folder analisis atau ekspor di luar `prototype-lms-skripsi/` tidak diaudit dalam pekerjaan ini. Versi setiap sesi eksperimen akhir harus dipastikan dari ekspor JSON masing-masing PC; kesamaan commit yang benar-benar terpasang di semua PC belum terverifikasi karena `StudyRecord` tidak menyimpan Git commit hash.

Perbedaan commit v8 ke v11 berfokus pada warna badge, tooltip, justify, pagination, dan layout pembaca (`git show --stat 8d3f247`). Implementasi FER, profil D, serta engine persetujuan pengguna sudah ada pada commit sebelumnya. Dengan demikian uraian algoritma berikut relevan untuk snapshot D dengan kebijakan tersebut, tetapi uraian detail UI v11 tidak boleh otomatis dianggap berlaku pada semua sesi v8.

## 1. Gambaran Umum Sistem

### 1.1 Tujuan dan ruang lingkup

Prototipe bernama **Ruang Belajar** menyediakan lingkungan LMS untuk membandingkan pengalaman belajar pada kondisi ADAPTIVE dan NON_ADAPTIVE. FER mengklasifikasikan ekspresi wajah selama pembelajaran; rule-based engine mengagregasikan prediksi dalam window waktu dan dapat menawarkan penyesuaian tampilan. Peserta menentukan penerapan Focus atau Assisted. Beban kognitif diperoleh melalui jawaban kuesioner, bukan dihitung dari FER. ECL merupakan outcome utama yang ditetapkan dalam konfigurasi instrumen.

Ruang lingkup aktual adalah satu course, dua modul statistika, pretest/posttest, CLT, pengelolaan sesi dan alokasi, logging FER/AUI, dashboard hasil peneliti, serta ekspor lokal. Ini bukan LMS produksi dengan pengelolaan akademik penuh, akun dosen/mahasiswa, unggah tugas, atau database terpusat. Sumber: `src/features/lms/seed-data.ts`, `src/features/research/{protocol,clt,store}.ts`.

### 1.2 Teknologi dan versi

| Lapisan | Teknologi/versi yang dinyatakan sumber | Bukti |
|---|---|---|
| Aplikasi web | Next.js 16.3.8, React/React DOM 19.2.8; App Router | `package.json`, `src/app/` |
| Bahasa frontend/server web | TypeScript, deklarasi `^5`; bagian dependensi lockfile mencatat 5.9.3; strict mode | `package.json`, `pnpm-lock.yaml`, `tsconfig.json` |
| Styling | Tailwind CSS `^4`, bagian dependensi lockfile 4.3.3; `tw-animate-css ^1.4.0` | `package.json`, `src/app/globals.css` |
| Komponen | shadcn `^4.21.3`, gaya `base-nova`, Base UI `^1.8.0` | `package.json`, `components.json`, `src/components/ui/` |
| Utilitas UI | lucide-react `^1.52.0`, next-themes `^0.4.6`, date-fns `^4.4.0`, react-day-picker `^10.0.2`, class-variance-authority `^0.7.1`, cn `^0.4.0` | `package.json` |
| Package manager | pnpm 12.9.1 | `package.json:packageManager` |
| Lint | ESLint `^9`, eslint-config-next 16.3.8 | `package.json` |
| Python | Setup mensyaratkan Python 3.11; metadata venv lokal menunjukkan 3.11.9 | `scripts/setup-lab.ps1`, `services/fer/.venv/pyvenv.cfg` |
| FER | emotiefflib 1.1.1, opencv-python 4.14.0.94, onnx 1.23.2, onnxruntime 1.31.0, numpy 2.4.6, pillow 13.0.0 | `services/fer/requirements.txt` |
| API Python | fastapi 0.162.0, uvicorn 0.54.0, pydantic 2.14.2, starlette 1.10.0 | `services/fer/requirements.txt` |
| Tes API Python | httpx 0.28.1, unittest | `services/fer/requirements-dev.txt`, `test_api.py` |
| Persistensi | File JSON/JSONL server; IndexedDB dan sessionStorage browser | `store.ts`, `transport.ts`, `session-provider.tsx` |

Versi dependensi di atas adalah deklarasi atau catatan lokal, bukan inventaris terverifikasi dari kelima PC eksperimen. Versi Node.js aktual setiap PC tidak disimpan pada record penelitian. Ada anomali statis pada `pnpm-lock.yaml`: dua kemunculan root `lockfileVersion/importers/packages/snapshots`, dengan blok awal terkait pnpm dan blok berikutnya dependensi aplikasi. Audit ini tidak memvalidasi penerimaan lockfile oleh pnpm; jangan menyebut reproducibility instalasi sudah diuji.

### 1.3 Struktur direktori

```text
src/app/                         Halaman App Router dan Route Handlers
src/app/(student)/               Dashboard, course, materi, profil, panduan, pengaturan
src/app/api/research/            API sesi, akses, alokasi, hasil dan ekspor
src/components/ui/              Komponen reusable shadcn/Base UI
src/features/lms/               Shell LMS, navigasi, course, kalender/tugas
src/features/fer/               Webcam, HTTP client, kontrak hasil, indikator
src/features/aui/               Mapper, aggregator, rule engine, sesi/log, kontrol dan debug
src/features/research/          Materi, tes, CLT, alur, transport, store, operator/dashboard
services/fer/                   FastAPI dan pipeline inferensi Python
services/fer/models/            Model ONNX lokal dan checksum (diabaikan Git)
config/                        Alokasi peserta/PC/urutan/profil
public/images/lessons/         Visual materi SVG/PNG
scripts/                       Setup lab, launcher, merge data, pengujian
docs/                          Dokumentasi revisi; sebagian berisi rancangan historis
.research-data/                Record dan jurnal runtime lokal (diabaikan Git)
```

## 2. Kebutuhan Sistem

### 2.1 Kebutuhan fungsional yang diimplementasikan

| ID | Kemampuan aktual | Sumber implementasi |
|---|---|---|
| F01 | Masuk menggunakan kode peserta dan kode PC; parameter eksperimen diambil server | `ParticipantEntryForm`, `store.ts:enterAllocatedStudy`, `allocation-schema.ts` |
| F02 | Menampilkan panduan dan menyimpan konfirmasi telah membaca | `ParticipantProtocol`, `mutateStudy:ACK_PROTOCOL`, `ParticipantSessionGate` |
| F03 | Menampilkan dashboard, course, materi, progress, bookmark, profil berkode | `lms/`, `routing.ts:withStudyProgress`, `participant-profile.tsx` |
| F04 | Mengatur dua blok, membuka materi berurutan, dan memvalidasi fase aktivitas | `protocol.ts:sequenceBlocks`, `store.ts:mutateStudy`, `material-page.tsx` |
| F05 | Pretest/posttest 8 soal A–E per modul, validasi lengkap, skor server | `assessments.ts`, `StudyForm`, `mutateStudy:SUBMIT` |
| F06 | CLT 15 butir, tiga langkah, skala 1–9, validasi dan tiga skor terpisah | `clt.ts`, `forms.tsx`, `store.ts` |
| F07 | Kamera/inferensi otomatis selama belajar pada kedua kondisi | `ResearchSessionProvider`, `FERProvider`, `FERSession` |
| F08 | Indikator kamera/wajah, label prediksi dan confidence terbaru | `face-indicator.tsx:FaceIndicator` |
| F09 | Temporal windowing, tawaran AUI dan pilihan/manual override | `EmotionAggregator`, `AdaptiveSession`, `user-approved-engine.ts` |
| F10 | Penyajian Default, Focus, Assisted; bantuan manual sama tersedia pada Default | `MaterialReader`, `ContextualHelp`, `getAdaptiveUIConfig` |
| F11 | Autosave draft, antrean pengiriman persisten, retry, resume, pemulihan operator | `StudyTransport`, `ResearchSessionProvider`, `store.ts` |
| F12 | Akses peneliti berpassword, alokasi import/edit/export, pembuatan/pemulihan/pengakhiran sesi | `settings-gate.tsx`, `operator.tsx`, `allocation-editor.tsx`, `access.ts` |
| F13 | Dashboard hasil lokal, filter cohort, detail skor/jawaban dan statistik event | `results-dashboard.tsx`, `results-model.ts`, `results-detail.tsx` |
| F14 | Ekspor JSON dan enam jenis CSV; merge ekspor beberapa PC | `export.ts`, API research, `merge-research.cjs` |
| F15 | Debug/simulasi AUI terbatas TEST/development; bahan bilingual pilot terpisah | `aui-debug-panel.tsx`, `PilotReview` |

### 2.2 Kebutuhan nonfungsional dan batas pemenuhannya

- **Privasi:** identitas berkode, audio dimatikan, tidak ada penyimpanan citra/video oleh pipeline yang diaudit, data server di luar `public`, hasil peneliti terlindungi. Kode peserta tetap memungkinkan keterhubungan antarhasil; anonimitas penuh di luar aplikasi bergantung pada pengelolaan daftar peserta peneliti.
- **Konsistensi:** snapshot konfigurasi/materi/instrumen per sesi, UUID operasi/event, deduplikasi, validasi server, penulisan file sementara dan `sync`. Belum merupakan transaksi database lintasfile atau jaminan tanpa kehilangan saat crash.
- **Stabilitas UI:** window tidak tumpang tindih, cooldown/suppression, persetujuan pengguna, anchor pembacaan, pilihan mode dipertahankan saat sinyal tidak valid. Tidak ada hasil ukur performa/flickering pada audit ini.
- **Responsivitas/aksesibilitas:** layout responsif, keyboard/native radio, label, focus handling, skip-link, AlertDialog/Tooltip Base UI, alt/caption visual. Belum ada bukti audit WCAG menyeluruh.
- **Operasional:** browser yang mendukung webcam, getUserMedia, IndexedDB, sessionStorage dan `crypto`; akses localhost atau HTTPS; dua proses lokal Node/Python, model/cache lokal dan izin disk. Inference CPU serial.
- **Maintainability:** pemisahan fitur dan konten terstruktur, strict TypeScript, komponen reusable; belum ada penilaian kualitas formal.

Sumber: `student-shell.tsx`, `forms.tsx`, `reading-position.tsx`, `store.ts`, `transport.ts`, `services/fer/{app,pipeline}.py`.

### 2.3 Perbedaan kondisi eksperimen

| Aspek | ADAPTIVE | NON_ADAPTIVE |
|---|---|---|
| Awal pembelajaran | DEFAULT | DEFAULT |
| Kamera, inferensi, indikator, logging window | Aktif selama fase belajar | Aktif selama fase belajar |
| Tawaran otomatis dari rule FER | Dapat muncul jika eligible | Diblokir |
| Pemilihan Focus/Assisted melalui kontrol mode | Tersedia, termasuk tanpa menunggu trigger baru | Diblokir oleh engine dan tidak ditawarkan UI |
| Panel bantuan manual, glossary, tooltip | Tersedia | Tersedia |
| Materi, visual, tes, CLT | Konten snapshot bersama | Konten snapshot bersama |
| Layout tetap | Mengikuti pilihan peserta | DEFAULT; membuka bantuan manual tidak mengubah engine menjadi ASSISTED |

Perlakuan ADAPTIVE adalah ketersediaan sistem tawaran dan kontrol mode; tidak menjamin setiap peserta menerima tawaran atau memakai mode adaptif dengan durasi yang sama. Sumber: `adaptive-controls.tsx`, `user-approved-engine.ts`, `material-reader.tsx`, `session-provider.tsx`.

## 3. Perancangan Learning Management System

### 3.1 Halaman dan fungsi

| Route | Fungsi |
|---|---|
| `/` | Form kode peserta dan PC; tautan pengaturan peneliti |
| `/dashboard` | Ringkasan pembelajaran dari sesi aktif |
| `/courses` | Daftar/search course |
| `/courses/literasi-data` | Course Literasi dan Interpretasi Data, materi/progress/ketersediaan |
| `/courses/literasi-data/materials/[materialId]` | Pretest, pembelajaran, posttest, CLT sesuai fase; materi selesai dapat dibaca ulang |
| `/profile` | Kode peserta/PC aktual |
| `/profile/settings` | Ruang peneliti tanpa sidebar mahasiswa, autentikasi, hasil dan pengaturan |
| `/protocol` | Panduan kegiatan |
| `/pilot-review` | Bahan bilingual setelah TEST/PILOT selesai; MAIN diblokir |
| `/saved` | Bookmark course; state bookmark berada pada React memory |
| `/assignments`, `/assignments/[assignmentId]`, `/calendar` | Komponen tugas/kalender tersedia; seed penelitian tidak menyediakan tugas |
| `/study`, `/research` | Pintasan kompatibilitas menuju alur/ruang peneliti |

Sumber: `src/app/`, `routing.ts`, `seed-data.ts`. Seed saat ini memiliki satu course, `assignments=[]`, `recentActivities=[]`, `meetings=[]`. Keberadaan komponen tugas/kalender bukan bukti adanya aktivitas pengumpulan tugas dalam eksperimen. Notifikasi bersumber dari daftar tugas yang kosong. Profil generik dalam seed bukan identitas yang ditampilkan ketika sesi aktif; komponen profil/sidebar mengambil kode sesi.

### 3.2 Materi dan aktivitas

Materi `statistics-id-draft-4` disimpan di `content.ts:RESEARCH_MATERIALS`, termasuk tujuan, pengantar, paragraf, tabel, figure, refleksi, glossary, dan referensi. `CONTEXTUAL_SUPPORT` dari `contextual-content.ts` digabung menurut materialId/sectionId sebelum snapshot dibuat.

| Modul | sectionId | Judul |
|---|---|---|
| Sampling Bias | `populasi-sampel` | 1. Populasi dan Sampel |
| Sampling Bias | `sumber-bias` | 2. Teknik Sampling dan Sumber Bias |
| Sampling Bias | `evaluasi-survei` | 3. Dampak Sampling Bias terhadap Hasil Penelitian |
| Sampling Bias | `kasus-sampling` | 4. Evaluasi Hasil Survei |
| Correlation vs Causation | `hubungan-variabel` | 1. Variabel dan Scatter Plot |
| Correlation vs Causation | `korelasi-kausalitas` | 2. Korelasi dan Kausalitas |
| Correlation vs Causation | `confounding` | 3. Confounding dan Desain Studi |
| Correlation vs Causation | `kasus-korelasi` | 4. Interpretasi Hasil Studi |

Sampling membahas populasi/kerangka/sampel/responden, probabilitas/nonprobabilitas, bias, variasi acak, generalisasi dan evaluasi survei. Contoh transportasi membandingkan 35% keluhan responden dengan ilustrasi berbobot 55% yang bergantung asumsi. Correlation membahas pola scatter, arah/kekuatan/nonlinear/outlier, batas kausal, confounding dan desain studi; contoh kebugaran menunjukkan selisih 8.000 vs 6.000 langkah yang tidak otomatis merupakan efek kausal.

Visual utama SVG berada di `public/images/lessons/`:

| Folder/file | Posisi dalam subbab (indeks paragraf nol menjadi nomor paragraf) |
|---|---|
| `sampling-bias/01_populasi_dan_sampel.svg` | Subbab 1, sesudah paragraf 3 |
| `sampling-bias/02_komposisi_sampel.svg` | Subbab 2, sesudah paragraf 4 |
| `sampling-bias/03_populasi_vs_responden.svg` | Subbab 3, sesudah paragraf 2 dan tabel komposisi |
| `sampling-bias/04_evaluasi_survei.svg` | Subbab 4, sesudah paragraf 6 |
| `correlation-vs-causation/01_pola_scatter_plot.svg` | Subbab 1, sesudah paragraf 3 |
| `correlation-vs-causation/02_korelasi_dan_kausalitas.svg` | Subbab 2, sesudah paragraf 2 |
| `correlation-vs-causation/03_faktor_perancu.svg` | Subbab 3, sesudah paragraf 2 |
| `correlation-vs-causation/04_perbandingan_aktivitas.svg` | Subbab 4, sesudah paragraf 2 dan tabel kelompok |

`LessonSectionBody` merender tabel lalu gambar pada posisi `afterParagraph` yang sama, menggunakan ukuran responsif, alt dan caption. Metadata gambar 1400×788; tidak semua mode diberi ukuran pixel tetap. Refleksi berupa pertanyaan baca, tidak mempunyai formulir jawaban atau skor.

Rujukan yang tercantum pada konten: OpenStax *Introductory Statistics 2e*, bagian [1.1](https://openstax.org/books/introductory-statistics-2e/pages/1-1-definitions-of-statistics-probability-and-key-terms), [1.2](https://openstax.org/books/introductory-statistics-2e/pages/1-2-data-sampling-and-variation-in-data-and-sampling), [12.2](https://openstax.org/books/introductory-statistics-2e/pages/12-2-scatter-plots), [12.3](https://openstax.org/books/introductory-statistics-2e/pages/12-3-the-regression-equation), [1.4](https://openstax.org/books/introductory-statistics-2e/pages/1-4-experimental-design-and-ethics). Audit ini memverifikasi pencantumannya dalam repository, tidak melakukan penelaahan ulang eksternal terhadap buku.

### 3.3 Alur peserta

1. Masukkan kode peserta dan PC. `enterAllocatedStudy` memvalidasi roster dan menetapkan urutan/profil/jenis sesi dari konfigurasi privat.
2. Baca panduan; `ACK_PROTOCOL` menyimpan timestamp. Status awal sesi baru sebenarnya PRETEST, tetapi gate menahan akses aktivitas sampai panduan dikonfirmasi.
3. Buka course dan materi pertama yang tersedia; kerjakan 8 soal pretest.
4. Submit terkonfirmasi server memindahkan status ke LEARNING. Provider meminta kamera aktif otomatis, tetap tunduk pada izin browser.
5. Baca materi; bantuan manual tersedia. Pada ADAPTIVE, engine dapat menawarkan dialog; kontrol mode juga tersedia langsung.
6. Tekan Selesai belajar dan konfirmasi. FER dihentikan, checkpoint/event dikirim, lalu `END_LEARNING` membuka POSTTEST.
7. Kirim 8 jawaban posttest, lalu isi CLT tiga bagian (15 butir).
8. Submit CLT pertama menandai blok selesai/status BREAK dan halaman kembali ke course. Membuka materi kedua mengirim `NEXT_BLOCK`, lalu mengulang pretest → belajar → posttest → CLT.
9. Submit CLT kedua menghasilkan COMPLETED/endedAt dan kembali ke course. Materi selesai tersedia untuk dibaca ulang tanpa FER aktif.

Sumber: `store.ts:mutateStudy`, `material-page.tsx:StudyMaterialPage`, `forms.tsx:StudyForm`, `learning.tsx:ResearchLearning`, `participant-protocol.tsx`. BREAK bukan reward atau jeda terjadwal: tidak ada timer istirahat wajib. Target membaca 15–20 menit per materi dan batas informasi 60 menit bukan batas paksa; tombol selesai tidak menguji seluruh subbab sudah dibaca.

### 3.4 Komponen yang beradaptasi

`getAdaptiveUIConfig` mengatur `sidebarCollapsed`, `showSecondaryWidgets`, `showContextualHelp`, dan `emphasizeLearningContent`. Perubahan nyata berasal dari konsumen flag dan mode, terutama `StudentShell`, `StudentHeaderActions`, `ResearchLearning` dan `MaterialReader`.

| Mode | Perubahan aktual v11 |
|---|---|
| DEFAULT | Sidebar utama dan navigasi lengkap; pengantar dan semua subbab tersusun dalam satu artikel scroll; rail kanan sticky berisi tombol Lihat bantuan, outline dan glossary; bantuan dibuka manual |
| FOCUS | Sidebar utama ditutup; notifikasi dan sebagian informasi sekunder disembunyikan; satu bagian aktif; pagination bawah Pengantar/1–4/prev/next; artikel terpusat bila bantuan ditutup; navigasi utama dapat dibuka kembali |
| ASSISTED | Sidebar utama ditutup; satu bagian aktif dan pagination bawah; rail bantuan kontekstual menampilkan istilah, contoh, ringkasan melalui expandable sections; isi mengikuti bagian aktif |

Theme toggle dan indikator wajah tetap ada pada header sticky. Focus tidak mengganti materi atau menghapus akses subbab. Menutup bantuan pada ASSISTED memanggil `RETURN_DEFAULT`; pada DEFAULT/FOCUS panel manual dikelola state `manualHelp`. Tooltip v11 menampilkan tanda `?`, aksen lembut dan underline putus-putus pada kemunculan awal istilah per rangkaian paragraf subbab. Artikel menggunakan justify. `ReadingPositionBoundary` mempertahankan anchor sekitar perubahan layout (koreksi selama maksimum 400 ms dan dibatalkan oleh input pengguna). Posisi baca aktif/visited/anchor juga disimpan di sessionStorage. Perubahan fase aktivitas menggulir ke atas, sedangkan perubahan mode berusaha mempertahankan posisi.

Tujuan desain ini sesuai upaya mengurangi pencarian informasi dan elemen sekunder; keberhasilan menurunkan ECL harus ditentukan melalui hasil penelitian, tidak dibuktikan hanya dari implementasi.

## 4. Mekanisme Facial Expression Recognition

### 4.1 Model dan detector

Model ekspresi pralatih yang dimuat adalah **`enet_b0_8_best_vgaf.onnx`**, melalui `EmotiEffLibRecognizer(engine="onnx", model_name="enet_b0_8_best_vgaf")`. Engine lokal menggunakan ONNX Runtime CPU. Proyek tidak melatih ulang model. Identitas dataset pelatihan, performa model pada populasi penelitian, atau rincian validasi pralatih tidak dapat dipastikan hanya dari nama file; belum terverifikasi dalam audit repository ini.

Detector default: **OpenCV Haar Cascade frontal face**, berkas `haarcascade_frontalface_default.xml`, parameter `scaleFactor=1.1`, `minNeighbors=5`, `minSize=(60,60)`. Ini detector lokasi wajah, berbeda dari model klasifikasi ekspresi. Opsi `FER_DETECTOR=mediapipe` tersedia, memakai Tasks FaceDetector CPU, VIDEO mode, `min_detection_confidence=0.5` dan model lokal `FER_FACE_MODEL`; paket MediaPipe tidak tercantum pada requirements standar. Penggunaan opsi tersebut di PC eksperimen belum terverifikasi. Hasil FER yang disimpan tidak memuat detector per prediksi, sehingga default kode saja bukan bukti detector aktual setiap PC.

Sumber: `services/fer/pipeline.py:FERPipeline.__init__`, `largest_face`; implementasi dependensi lokal yang dibaca: `services/fer/.venv/Lib/site-packages/emotiefflib/facial_analysis.py` (`EmotiEffLibRecognizerOnnx`, `_preprocess`, `classify_emotions`). File dependensi tersebut bukan source tracked Git aplikasi.

### 4.2 Alur capture hingga output

1. `ResearchSessionProvider` mengaktifkan FER hanya jika status LEARNING, route sesuai materi blok aktif, panduan sudah dikonfirmasi, dan sesi sudah dimuat. Kondisi ADAPTIVE/NON_ADAPTIVE tidak membedakan aktivasi kamera.
2. `FERSession.start` memeriksa `/health`, meminta `getUserMedia` video ideal 640×480/facingMode user, `audio:false`, lalu memasang stream pada elemen video tersembunyi.
3. Canvas 640×480 menangkap frame; timestamp ISO dan `performance.now()` dicatat sebelum request. Canvas menghasilkan JPEG kualitas 0,85; gambar canvas dibersihkan. POST dikirim langsung browser ke layanan FER, bukan melalui server Next.js.
4. `decode_frame` memvalidasi JPEG, ukuran maksimum 1920×1080 dan body maksimum 1.000.000 byte; OpenCV decode BGR lalu resize 640×480. Rasio frame dipaksa 640×480 pada tahap ini.
5. Haar memakai grayscale untuk deteksi. Jika ada beberapa wajah, `largest_face` memotong bounding box ke batas frame dan memilih area terbesar; tidak ada pelacakan identitas wajah atau face alignment eksplisit.
6. Crop wajah dikonversi BGR→RGB. Library resize menjadi 224×224, membagi 255, normalisasi mean `[0.485,0.456,0.406]`/std `[0.229,0.224,0.225]`, transpose NCHW, float32 dengan batch satu.
7. Library mengekstraksi fitur melalui ONNX Runtime `CPUExecutionProvider`, menerapkan classifier dan softmax karena `logits=False`. Label dipilih dengan argmax; confidence adalah probabilitas terbesar.
8. Pipeline mensyaratkan bentuk `(1,8)`, nilai finite 0–1, jumlah sekitar 1 (atol 1e-4), dan kecocokan label argmax. `parsePrediction` di browser memvalidasi ulang kontrak/mapping/probabilitas/confidence sebelum memublikasikan sampel.
9. Request berikutnya dijadwalkan **1.000 ms setelah request sebelumnya selesai**. Tidak ada request bertumpuk dalam satu FERSession; cadence efektif adalah waktu capture/encode/request/inferensi ditambah jeda, sehingga tidak dijamin tepat 1 Hz.

`FERPipeline` memuat model sekali dalam lifespan FastAPI dan memakai nonblocking Lock agar satu inferensi diproses pada satu waktu. Model harus sudah ada di `~/.emotiefflib/enet_b0_8_best_vgaf.onnx`; startup sengaja gagal sebelum library dipanggil bila weights hilang. Setup menyalin model paket/cache dan membandingkan SHA-256; tidak ada download otomatis pada startup pipeline proyek.

### 4.3 Keluaran dan validitas

Urutan kelas: **Anger, Contempt, Disgust, Fear, Happiness, Neutral, Sadness, Surprise**. Respons `Prediction` memiliki `schema_version:1`, `status`, `face_detected:boolean`, `face_count:int`, `emotion:string|null`, `confidence:number|null`, `probabilities:object|null`, `timestamp`, `latency_ms`, `model`, `detector`.

| Keadaan | Penanganan |
|---|---|
| Wajah tidak ditemukan | `status=no_face`, face_detected false, count 0, label/confidence/probabilities null; bukan Neutral |
| Output classifier tidak sah | `invalid_prediction`, hasil label/probabilitas null; tidak menjadi sinyal negatif/stable |
| Confidence < threshold | Respons masih dapat berstatus ok dan tampil pada indikator; mapper mengeluarkannya dari sampel valid window |
| Beberapa wajah | Wajah terbesar tetap diproses; indikator memberi status beberapa wajah dan tidak menampilkan label satu wajah. Mapper tidak mengecualikan hasil hanya karena face_count >1 |
| HTTP error/timeout/kontrak rusak/izin gagal | FERSession melepas stream, membatalkan request, mengosongkan sampel, status error; peserta dapat retry; materi tetap dapat dibaca |
| Tab tersembunyi/route ditinggalkan/evaluasi | Capture dihentikan, window parsial dibuang; tab terlihat pada fase belajar dapat memulai stream baru |
| Hasil indikator sudah tua | Label disembunyikan jika capture atau received age >5.000 ms, tampil Menunggu deteksi |

Timeout request FER default 10.000 ms, dapat diatur `NEXT_PUBLIC_FER_TIMEOUT_MS`. Base URL default `http://127.0.0.1:8000`. `NEXT_PUBLIC_FER_INTERVAL_MS` memengaruhi default standalone/BASELINE; snapshot sesi PILOT_A–D menggunakan interval profil 1.000 ms secara eksplisit. Sumber: `fer/{config,session,client}.ts`, `fer-provider.tsx`, `face-indicator.tsx`, `aui/affective-mapper.ts`, `research/store.ts:createStudy`.

## 5. Mekanisme Adaptive User Interface

### 5.1 Kebijakan yang harus dibedakan

`rule-engine.ts:evaluateWindow/applyManualAction` memilih engine menurut `config.interactionPolicy`. Snapshot sesi baru menambahkan **`USER_APPROVED_V1`**, termasuk jika profil BASELINE dipilih. Pada kebijakan ini FER hanya memicu tawaran; pilihan peserta mengubah mode. Transisi wajib DEFAULT→FOCUS→ASSISTED dan recovery otomatis ke DEFAULT hanya terdapat pada cabang legacy yang tidak memakai kebijakan tersebut. Cabang legacy tidak boleh dipakai untuk menjelaskan eksperimen D/user-approved.

### 5.2 Pengelompokan ekspresi

| Kelompok internal | Label/syarat |
|---|---|
| NEGATIVE_AFFECT | Anger, Contempt, Disgust, Fear, Sadness yang lolos validasi dan confidence |
| STABLE | Neutral, Happiness yang lolos validasi dan confidence |
| AMBIGUOUS | Surprise yang lolos validasi dan confidence |
| UNKNOWN | null/error, no_face, invalid_prediction, label tidak dikenal, confidence nonfinite/<threshold/>1 atau face_detected false |

Kelompok ini merupakan aturan desain sistem, bukan diagnosis emosi, pemahaman, stres atau cognitive overload. Surprise masuk penyebut valid, tidak menambah negatif/stable. Sumber: `mapPrediction`.

### 5.3 Seluruh profil konfigurasi saat ini

| Parameter | BASELINE | PILOT_A | PILOT_B | PILOT_C | PILOT_D |
|---|---:|---:|---:|---:|---:|
| samplingIntervalMs bawaan | 1.000 | 1.000 | 1.000 | 1.000 | 1.000 |
| windowDurationMs | 10.000 | 5.000 | 5.000 | 5.000 | 10.000 |
| minValidSamples | 8 | 4 | 4 | 4 | 7 |
| confidenceThreshold | 0,60 | 0,60 | 0,50 | 0,40 | 0,40 |
| minNegativeSamples | Tidak terpisah | Tidak terpisah | Tidak terpisah | Tidak terpisah | 3 |
| negativeRatioThreshold | 0,60 | 0,60 | 0,60 | 0,60 | 0,30 |
| requiredConsecutiveWindows negatif | 2 | 2 | 2 | 2 | 1 |
| stableRatioThreshold | 0,60 | 0,60 | 0,60 | 0,60 | 0,60 |
| requiredStableWindows efektif | 2 (fallback persistence) | 2 | 2 | 2 | 2 |
| adaptationCooldownMs | 30.000 | 30.000 | 30.000 | 30.000 | 30.000 |
| recoveryDurationMs | 1.000 | 1.000 | 1.000 | 1.000 | 1.000 |
| offerTimeoutMs efektif sesi baru | 30.000 | 30.000 | 30.000 | 30.000 | 30.000 |
| offerSuppressionMs efektif sesi baru | 30.000 | 30.000 | 30.000 | 30.000 | 30.000 |
| negativeWindowPolicy | Dominasi (field tidak ada) | Dominasi | Dominasi | Dominasi | OCCURRENCE_ACCUMULATION |
| interactionPolicy sesi baru | USER_APPROVED_V1 | USER_APPROVED_V1 | USER_APPROVED_V1 | USER_APPROVED_V1 | USER_APPROVED_V1 |

Sumber: `aui/config.ts:INITIAL_AGGREGATION_CONFIG`, `PILOT_WINDOW_CONFIG`, `AUI_PROFILES`, `USER_APPROVED_CONFIG`; `store.ts:createStudy`. BASELINE raw tidak memuat beberapa field tambahan; nilai efektif berasal dari overlay/fallback. Khusus sampling BASELINE, pembuatan sesi dapat mengambil `ferConfig.intervalMs`. Profil pilot tidak mengambil override interval environment.

`DEFAULT_PILOT_PROFILE=PILOT_D`. `config/research-allocation.json` sekarang menetapkan `kind=MAIN`, `profileId=PILOT_D`, `profileApprovedForMain=true`. `RESEARCH_MAIN_PROFILE`, bila disetel valid, dapat mendahului profil manifest; entry teralokasi menolak jika profil MAIN server berbeda dari profil manifest. `config/allocation-30-participants.json` adalah berkas alternatif, bukan otomatis sumber aktif: `ALLOCATION_PATH` menunjuk `research-allocation.json`. Snapshot sesi lama tidak dihitung ulang dari profil terbaru.

### 5.4 Window dan agregasi

`EmotionAggregator` memakai bucket capture-time non-overlapping `[startedAt,endedAt)`, bukan rolling/sliding window. Satu sampel hanya diterima dalam satu bucket. `AdaptiveSession.ingest` menolak generation/source/stream/sequence/timestamp yang tidak sah, memajukan waktu sebelum memasukkan hasil, dan mencatat apakah sampel masuk agregasi. Sampel datang terlambat dapat tercatat sebagai FER_PREDICTION dengan `usedForAggregation=false`; tidak dipindahkan ke bucket berikutnya.

Untuk D, setelah 10 detik:

```text
validSamples = negativeSamples + stableSamples + ambiguousSamples
negativeRatio = negativeSamples / validSamples  (0 jika penyebut 0)
stableRatio = stableSamples / validSamples      (0 jika penyebut 0)
```

Klasifikasi berurutan: valid<7 → INVALID; valid≥7 dan negatif≥3 dan rasio≥0,30 → NEGATIVE; jika belum NEGATIVE dan rasio stable≥0,60 → STABLE; sisanya OTHER. Jika syarat negatif dan stable sama-sama terpenuhi, **NEGATIVE diprioritaskan** dan kedua flag dicatat. Status dipetakan ke state lama: INVALID→UNKNOWN, NEGATIVE→NEGATIVE_AFFECT, STABLE→STABLE, OTHER→AMBIGUOUS.

Jumlah negatif D tidak harus label yang sama atau berurutan. Contoh 3/7 dan 3/10 memenuhi; 2/7 tidak; 4/6 INVALID. Evaluasi menunggu window selesai, bukan langsung ketika prediksi negatif ketiga muncul. A/B/C menggunakan rasio dominasi dan dua window negatif berurutan; tidak mempunyai minimum negatif terpisah. Gap antarwindow mereset persistence. Gap timer panjang diringkas dengan window kosong terakhir, bukan seluruh window yang terlewat. Window lama (umur ≥windowDuration) tidak memicu tawaran. Stop/manual override membuang window parsial.

### 5.5 State machine, eligibility dan tabel aturan

State awal: mode DEFAULT, phase ACTIVE, enabled true, negative/stableWindows 0, cooldownUntil 0, tanpa tawaran. Phase RECOVERY terpisah dari mode; bukan mode membaca keempat. Field internal `assistanceOffered` dipakai untuk dialog pilihan adaptasi umum.

| Kondisi | Parameter/guard | Tindakan aktual |
|---|---|---|
| Window D valid dan negatif | ≥7 valid, ≥3 negatif, rasio≥0,30, satu window selesai | Evaluasi eligibility; tidak langsung mengganti UI |
| Layak menawarkan | ADAPTIVE, enabled, mode DEFAULT, dialog belum terbuka, waktu≥cooldownUntil, window current/nonduplikat | FER_TRIGGER + ADAPTATION_OFFERED; buka dialog dengan expiresAt=now+30s |
| Dialog benar-benar dirender | offerOpenedAt belum pernah ditandai | ADAPTATION_OFFER_SHOWN sekali untuk tawaran itu |
| Pilih Focus atau Assisted | ADAPTIVE dan enabled | Aktifkan mode pilihan, tutup tawaran, reset persistence, cooldown 30s; ADAPTATION_CHOICE dan UI_MODE_CHANGED bila berbeda |
| Tolak/tutup/timeout | Tawaran sedang terbuka; timeout 30s | Pertahankan mode; tutup tawaran; suppression 30s; event pilihan TIDAK/CLOSED/IGNORED |
| Pilih mode melalui kontrol manual | Tidak harus menunggu trigger atau cooldown; ADAPTIVE/enabled | SELECT_FOCUS/SELECT_ASSISTED, MANUAL_OVERRIDE jika bukan jawaban dialog; reset window parsial/persistence, cooldown 30s |
| Kembali normal | RETURN_DEFAULT | DEFAULT, reset persistence/parsial, cooldown 30s; manual override |
| Nonaktifkan adaptasi | DISABLE | enabled=false, DEFAULT, tutup tawaran dan reset; inferensi/logging tidak otomatis dimatikan |
| Aktifkan kembali | ENABLE | enabled=true, cooldown 30s, data window baru |
| Stable berturut-turut | Dua window STABLE dan cooldown selesai | RECOVERY_STARTED, delay 1s; STABLE_PATTERN_RECOVERED mereset sinyal dan memulai cooldown 30s; **mode pengguna dipertahankan** |
| INVALID/OTHER/stale | UNKNOWN/AMBIGUOUS atau window tidak current | Persistence dibersihkan dan recovery dibatalkan; mode pengguna dipertahankan |
| NON_ADAPTIVE | Tanpa memandang label/rasio | Window/log tetap berjalan; mode DEFAULT, tidak ada tawaran/pilihan mode adaptif |
| FER berhenti/gagal | stopInput | Batal window parsial dan persistence; mode terakhir dipertahankan; tawaran terbuka diperlakukan diabaikan |

Cooldown dan suppression memakai satu field waktu `cooldownUntil`, bukan dua timer yang dijumlahkan. Counter window dapat diperbarui sebelum guard cooldown, tetapi tawaran diblokir sampai guard lewat. Recovery stable tidak memaksa pengguna kembali normal dan tidak otomatis menerima/menolak dialog. Timer engine dipanggil tiap 250 ms saat provider aktif; ketepatan wall-clock tetap dipengaruhi browser dan inputActive.

Sumber: `user-approved-engine.ts:approvedManualAction`, `evaluateApprovedWindow`, `advanceApprovedTimers`, `describeOccurrenceEligibility`; `adaptive-session.ts:advance`, `manual`, `stopInput`; `adaptation-offer.tsx`.

### 5.6 Pseudocode sesuai mekanisme aktif D

```text
buat AdaptiveSession dari snapshot konfigurasi tetap
mode := DEFAULT; enabled := true; offer := kosong; cooldownUntil := 0
ketika stream FER aktif: mulai bucket 10 detik dan generation baru

ketika hasil FER diterima:
    tolak jika identitas stream/generation/source/sequence/waktu tidak sah
    evaluasi bucket yang sudah selesai sebelum menambahkan hasil
    jika capture berada dalam bucket aktif:
        total += 1
        kelompok := mapPrediction(hasil, threshold=0.40)
        jika kelompok bukan UNKNOWN: valid += 1
        tambah hitungan negative/stable/ambiguous sesuai kelompok
    catat FER_PREDICTION termasuk usedForAggregation

setiap bucket selesai:
    hitung rasio dari valid, klasifikasikan INVALID/NEGATIVE/STABLE/OTHER
    catat AFFECTIVE_WINDOW_EVALUATED
    simpan state sebelum evaluasi untuk diagnostik eligibility
    jika bucket duplikat: pertahankan state
    selain itu:
        jika bucket tidak bersebelahan: reset persistence
        jika NON_ADAPTIVE atau disabled: paksa DEFAULT, kosongkan tawaran/counter
        selain itu jika stale/INVALID/OTHER: reset persistence dan recovery, pertahankan mode
        selain itu:
            negativeWindows := 1 jika NEGATIVE, selainnya 0
            stableWindows := stableWindows+1 jika STABLE, selainnya 0
            jika cooldown sudah selesai:
                jika stableWindows >= 2 dan belum RECOVERY:
                    mulai recovery sinyal selama 1 detik
                selain itu jika bukan pola stable yang cukup:
                    batalkan recovery
                jika DEFAULT dan belum ada tawaran dan negativeWindows >= 1:
                    buka tawaran, expiresAt := now+30 detik
                    catat FER_TRIGGER dan ADAPTATION_OFFERED
    catat AUI_TRIGGER_ELIGIBILITY dengan keputusan engine dan blockers

ketika dialog dirender: catat ADAPTATION_OFFER_SHOWN
ketika pengguna memilih:
    Focus -> FOCUS; Assisted -> ASSISTED; Tidak/tutup -> pertahankan mode
    catat pilihan/penutupan; catat transisi hanya jika mode berubah
    tutup tawaran; reset persistence dan bucket parsial
    cooldownUntil := now+30 detik
ketika tawaran kedaluwarsa saat timer berjalan: proses IGNORE_ADAPTATION
ketika recovery sinyal selesai: reset counter, cooldown 30 detik, pertahankan mode
ketika kontrol manual digunakan: terapkan pilihan tanpa menunggu trigger baru
```

Pseudocode merangkum cabang user-approved; detail penanganan gap, source dan timestamp tetap merujuk fungsi sumber. Ambang merupakan parameter desain/pilot yang dipilih untuk penggunaan sistem, bukan cutoff ilmiah tervalidasi.

## 6. Arsitektur dan Integrasi Sistem

### 6.1 Arsitektur proses dan aliran data

```text
Browser peserta
  webcam -> video tersembunyi -> canvas JPEG
       -> HTTP FastAPI /predict (Python lokal, model CPU)
       <- JSON prediksi tervalidasi
  FERSession -> AdaptiveSession -> mapper -> EmotionAggregator
       -> rule engine -> dialog -> pilihan peserta -> mode dan layout React
  jawaban/form + event FER/AUI + ringkasan mode
       -> StudyTransport -> IndexedDB outbox -> Next.js /api/research
       -> store Node.js -> JSON sesi + jurnal JSONL pada disk PC

Browser peneliti berpassword -> API hasil/ekspor -> file tersimpan pada PC yang sama
```

Frontend adalah React client components dalam Next.js App Router; backend aplikasi penelitian adalah Route Handlers Node.js (`runtime=nodejs`, dynamic/no-store). FER backend adalah proses Python FastAPI terpisah. Rule engine berjalan di browser, bukan Python atau API Node. Data antarPC tidak tersinkron otomatis dan tidak ada server database SQL/NoSQL. `scripts/run-lab.cjs` menyalakan Uvicorn 127.0.0.1:8000 lalu Next 127.0.0.1:3000 setelah health ready. `lab` memakai production start; `lab:dev` memakai development. `lab:setup` memasang dependensi, menyiapkan model/venv dan build kecuali `SkipBuild`.

### 6.2 Endpoint

| Endpoint | Metode | Tujuan dan akses |
|---|---|---|
| FER `/health` | GET | Ready/schema/model/detector/labels |
| FER `/predict` | POST image/jpeg | Inferensi satu frame; 400 invalid/empty, 413 >1MB, 415 content type, 429 busy, 500 inference failure |
| `/api/research/enter` | POST | Entry kode/PC, requestId dan entryToken; setting peserta berasal manifest server |
| `/api/research/access` | GET/POST/DELETE | Status konfigurasi akses, login password, hapus cookie |
| `/api/research` | GET tanpa id | Readiness dan daftar sesi; peneliti |
| `/api/research?id=...` | GET tanpa format | PublicStudy dengan bearer token sesi |
| `/api/research?id=...&format=...` | GET | JSON/CSV lengkap; peneliti |
| `/api/research` | POST | CREATE/RECOVER/END memerlukan peneliti; ACK_PROTOCOL/RESUME/DRAFT/SUBMIT/EVENTS/END_LEARNING/NEXT_BLOCK dan kompatibilitas lain memerlukan bearer sesi dan operationId |
| `/api/research/allocation` | GET/PUT | Baca/simpan manifest; peneliti, expectedDigest dan versi konfigurasi |
| `/api/research/results` | GET | Overview hasil lokal; peneliti |
| `/api/research/results?id=...` | GET | Detail sesi/jawaban/statistik event; peneliti |

Sumber: `src/app/api/research/**/route.ts`, `services/fer/app.py:create_app`. Semua hasil API penelitian diberi no-store. Guard Origin memeriksa kesamaan origin untuk mutasi, sedangkan FER memakai allowlist CORS eksplisit localhost/127.0.0.1 tanpa wildcard. Akses tanpa Origin tetap dapat lewat pemeriksaan Origin; autentikasi tetap diperlukan untuk endpoint privat. Bukan sistem autentikasi akun kampus/OAuth.

`access.ts` menggunakan `RESEARCHER_KEY`, cookie `lms-research-access` bertanda HMAC, httpOnly, SameSite strict, durasi maksimum 8 jam dan secure jika HTTPS; header `x-researcher-key` juga didukung. UI mengunci ketika keluar pengaturan. Token peserta disimpan sebagai hash server; token mentah berada pada kredensial tab/outbox. Tidak ada nilai rahasia yang dicantumkan di dokumen ini.

### 6.3 Penyimpanan dan reliabilitas

| Tempat | Isi | Sumber |
|---|---|---|
| `.research-data/<studyUUID>.json` | `{tokenHash, entryRequestId?, operations[], study}`; metadata, snapshot dan respons final/draft | `store.ts:save/load` |
| `.research-data/<studyUUID>.events.jsonl` | Satu **batch** JSON per baris; metadata konteks dan `events[]` | `store.ts:journal/mutateStudy` |
| IndexedDB `lms-research-outbox-v1`, store `commands` | Operasi belum diakui server; studyId/token/body/operationId | `transport.ts` |
| sessionStorage `lms-active-study-v1` | id sesi dan token tab | `routing.ts`, `session-provider.tsx` |
| sessionStorage `lms-entry-attempt-v1` | Identitas retry entry | `entry-form.tsx` |
| sessionStorage `lms-reading-v2:<study>:<block>` | Bagian aktif, visited, anchor | `material-reader.tsx` |
| RAM EventLog | Event AUI runtime, kapasitas 10.000 per episode | `aui/event-log.ts` |

`RESEARCH_DATA_DIR` dapat mengganti direktori, tetapi `public`/turunannya ditolak. JSON ditulis ke `.tmp`, `sync`, lalu rename; JSONL append dan sync. Write queue menserialkan operasi dalam satu proses Node. operationId dan event.id mengurangi duplikasi retry; bukan lock lintasproses. Antrean browser dipertahankan sampai respons sukses server. Draft masuk outbox saat berubah; event runtime dipindahkan sekitar setiap 2 detik, chunk client 100 event, validasi server maksimum 250 event/batch satu blok. Timeout request aplikasi 15 detik. Transisi fase menunggu flush; penutupan paksa masih berisiko kehilangan event yang belum dipindahkan dari RAM. Pemulihan operator merotasi token dan mencatat interupsi; antrean browser lain tidak ikut pindah otomatis.

Perhatian implementasi `journal()`: bila ada potongan terakhir tanpa newline, fungsi memang memangkasnya sebelum parse, termasuk saat dipanggil ekspor/detail; ini bukan pembacaan forensik murni. Audit ini membaca file langsung dan tidak memanggil fungsi tersebut. Korupsi JSON/JSONL di tengah file tidak mempunyai mekanisme karantina/perbaikan otomatis.

### 6.4 Data yang disimpan dan tipe

| Entitas | Field utama dan tipe |
|---|---|
| StudyRecord | schemaVersion integer 1; id/participantId/stationId string; kind TEST/PILOT/MAIN; sequence integer 1–4; status enum fase; currentBlock indeks 0/1; createdAt/updatedAt/endedAt string ISO |
| Versi/snapshot | appVersion/materialVersion/assessmentVersion/methodologyVersion/flowVersion/protocolVersion/cltPresentationVersion string; profileId enum; config object angka ms/rasio/boolean kebijakan; questionnaire/materials/assessments object/array salinan; allocation version/digest opsional |
| StudyBlock | id string UUID, order integer 1/2, materialId string, condition enum; phaseTimes object timestamp; drafts object per fase; completedAt ISO opsional |
| Respons tes | answers Record<questionId, integer 0–4>; correct integer 0–8; total integer 8; submittedAt ISO |
| Respons CLT | answers Record<itemId, integer 1–9>; scores `{ICL:number,ECL:number,GCL:number}`; startedAt/submittedAt ISO; durationMs number; instrumentVersion string; responseSource PARTICIPANT/SIMULATION |
| Interupsi | array `{at, blockId, reason}`; tidak sama dengan semua event visibility |
| StudyEvent | id/blockId/episodeId UUID string, timestamp ISO, type string, payload object |
| Jurnal batch | operationId, receivedAt, participantId, stationId, studyId, blockId, materialId, condition, order, events[]; konteks blok ditambahkan server |

Field `consent` tersedia opsional untuk alur CHECK_IN lama. Sesi baru langsung PRETEST dan mempunyai ACK_PROTOCOL; konfirmasi panduan **tidak boleh disebut bukti informed consent penelitian**. Persetujuan di luar aplikasi belum terverifikasi dari repository.

Contoh anonim bentuk ekspor (dipersingkat, bukan record lengkap yang siap diimpor):

```json
{
  "exportedAt": "2026-11-19T03:00:00.000Z",
  "study": {
    "schemaVersion": 1,
    "id": "11111111-1111-4111-8111-111111111111",
    "participantId": "CONTOH01",
    "stationId": "PC_CONTOH",
    "kind": "MAIN",
    "sequence": 1,
    "appVersion": "research-2026-11-15-v11",
    "profileId": "PILOT_D",
    "flowVersion": "POSTTEST_THEN_CLT",
    "config": {
      "samplingIntervalMs": 1000, "windowDurationMs": 10000,
      "minValidSamples": 7, "minNegativeSamples": 3,
      "confidenceThreshold": 0.4, "negativeRatioThreshold": 0.3,
      "requiredConsecutiveWindows": 1, "stableRatioThreshold": 0.6,
      "requiredStableWindows": 2, "adaptationCooldownMs": 30000,
      "recoveryDurationMs": 1000, "offerTimeoutMs": 30000,
      "offerSuppressionMs": 30000,
      "negativeWindowPolicy": "OCCURRENCE_ACCUMULATION",
      "interactionPolicy": "USER_APPROVED_V1"
    },
    "blocks": [{
      "id": "22222222-2222-4222-8222-222222222222",
      "order": 1, "materialId": "sampling-bias", "condition": "ADAPTIVE",
      "pretest": {"answers": {"SB-PRE-1": 1}, "correct": 6, "total": 8, "submittedAt": "2026-11-19T02:10:00.000Z"}
    }]
  },
  "batches": []
}
```

Jawaban contoh sengaja dipangkas; `correct` tidak dapat direkonstruksi dari satu butir ilustrasi. Ekspor sebenarnya memuat seluruh blok, jawaban, snapshot dan batch.

### 6.5 Logging rinci dan batas informasi

- **FER_PREDICTION:** label/confidence/status, streamId, sampleSequence, capturedAtMs, usedForAggregation, source, mode, timestamp, sequence/elapsedMs serta identitas episode. Ini memungkinkan distribusi prediksi dari JSON. `usedForAggregation=true` berarti diterima bucket, bukan otomatis confidence valid.
- **AFFECTIVE_WINDOW_EVALUATED:** startedAt/endedAt monotonic, pada D juga ISO; total/valid/negative/stable/ambiguousSamples, negative/stableRatio, state/status, reason, negativeQualified/stableQualified.
- **AUI_TRIGGER_ELIGIBILITY (D):** eligible aktual, reason/blockers, condition, enabled, mode, offerOpen, cooldownRemainingMs; bisa ada meskipun tak pernah ada tawaran.
- **Tawaran/transisi:** FER_TRIGGER, ADAPTATION_OFFERED, ADAPTATION_OFFER_SHOWN, ADAPTATION_CHOICE, CLOSED/IGNORED, UI_MODE_CHANGED, MANUAL_OVERRIDE, RECOVERY_STARTED, STABLE_PATTERN_RECOVERED. Pilihan dari kontrol manual harus dibedakan dari penerimaan dialog.
- **Metadata/integritas:** SESSION_STARTED/ENDED, FER_STATUS_CHANGED, ADAPTIVE_EPISODE_METADATA (config, monotonicOriginMs, startedAt, adaptiveSessionId), LEARNING_EPISODE_STARTED, LOG_INTEGRITY (retained/dropped).
- **MINUTE_SUMMARY:** startedAt, durationMs, partial, samples/valid/noFace/invalid/errors, emotions, modeChanges, modeMs, hiddenMs, source, rateHz. Interval terakhir bisa parsial; jumlah baris bukan jumlah menit penuh. Ringkasan hanya logging, bukan input trigger. Hitungan emotions dapat mencakup prediksi ok yang confidence-nya rendah; valid dihitung terpisah.
- **Interaksi:** TOOLTIP_OPENED, GLOSSARY_EXPANDED, OUTLINE_OPENED, READING_SECTION_CHANGED, READING_PRESENTATION_CHANGED, CONTEXTUAL_PANEL_OPENED/CLOSED, CONTEXTUAL_HELP_TOGGLED, LEARNING_INTERRUPTED/VISIBLE. OUTLINE_OPENED juga dipakai navigasi pagination; bukan selalu membuka panel outline. READING_PRESENTATION_CHANGED bisa terjadi saat mount, bukan selalu transisi mode engine. Sebagian event visibility tidak membawa source; jangan otomatis menganggapnya SIMULATION.

Log persisten per prediksi **tidak menyimpan** seluruh probabilitas delapan kelas, latency_ms, bounding box, face_count, detector/model/checksum tiap frame, meskipun sebagian ada di respons HTTP/RAM. Service error biasanya tercatat pada FER_STATUS_CHANGED, bukan deretan sampel error sintetis. Durasi fase belajar dihitung dari phaseTimes server dan dapat termasuk jeda/navigasi; modeMs hanya waktu tab terlihat dalam episode pembelajaran yang dicatat. Timestamp monotonic berbeda asal antar-episode dan harus dipakai bersama metadata origin/ISO.

Tidak ada `MediaRecorder`, penulisan raw frame/crop atau file foto/video dalam jalur FER yang diaudit. JPEG, crop dan array berada di memori untuk inferensi; event server menolak pola `data:image`, `data:video`, `base64,`. Ini bukan klaim penghapusan memori aman atau larangan rekaman oleh software di luar aplikasi. Sumber: `learning.tsx`, `adaptive-session.ts`, `event-log.ts`, `store.ts:validateEvents`, `pipeline.py`.

## 7. Mekanisme Eksperimen

### 7.1 Within-subject dan counterbalancing

Satu peserta mempunyai satu StudyRecord dengan dua blok: masing-masing satu ADAPTIVE dan satu NON_ADAPTIVE, serta dua materi berbeda. Kedua materi tidak diulang oleh peserta pada kondisi lain. `sequenceBlocks` menetapkan:

| Sequence | Blok 1 | Blok 2 |
|---|---|---|
| 1 | A: Sampling Bias — ADAPTIVE | B: Correlation vs Causation — NON_ADAPTIVE |
| 2 | A — NON_ADAPTIVE | B — ADAPTIVE |
| 3 | B — ADAPTIVE | A — NON_ADAPTIVE |
| 4 | B — NON_ADAPTIVE | A — ADAPTIVE |

Ini counterbalancing empat urutan materi×kondisi, bukan random assignment otomatis oleh aplikasi. Manifest aktif versi `allocation-30-participants-final` mengalokasikan 30 kode penelitian pada sequence dengan jumlah **8,7,7,8**. Ada lima kode pemeriksaan tambahan, semuanya sequence 1, pada manifest jenis MAIN yang sama; kode tersebut tidak otomatis dikecualikan dashboard/ekspor hanya karena tujuannya pemeriksaan. Perlu pemisahan pada analisis sesuai catatan peneliti. Manifest mengizinkan PC1–PC5 tetapi **tidak mengikat kode peserta ke satu PC tertentu**; stationId aktual berasal kode PC yang dimasukkan dan divalidasi terhadap daftar.

Nama kind MAIN pada konfigurasi bukan bukti peserta yang masuk merupakan sampel final. Jumlah dan kepatuhan urutan eksperimen nyata harus diperiksa dari dataset akhir. Pencegahan pemakaian kode ganda berlaku pada store PC lokal; tidak melindungi pemakaian kode yang sama pada PC lain tanpa koordinasi.

### 7.2 Instrumen CLT aktual

Konfigurasi mengidentifikasi Krieglstein et al. (2023), Table 11, DOI [10.1007/s10648-023-09738-0](https://doi.org/10.1007/s10648-023-09738-0). Implementasi `CLT_DEFINITION` berstatus APPROVED, versi **`id-source-approved-1`**, bahasa id, itemIdScheme SOURCE. APPROVED adalah status persetujuan operasional dalam aplikasi; repository tidak menyimpan bukti validasi psikometrik terjemahan, back-translation, atau dokumen persetujuan pembimbing. Jangan menyimpulkan proses tersebut sudah dilakukan hanya dari flag.

| Kode | Nomor sumber yang disimpan | Dimensi | Redaksi aktual |
|---|---:|---|---|
| ICL1 | 1 | ICL | Isi materi pembelajaran sulit saya pahami. |
| ICL2 | 2 | ICL | Penjelasan mengenai isi materi pembelajaran sulit saya pahami. |
| ICL3 | 3 | ICL | Isi materi pembelajaran memiliki tingkat kompleksitas yang tinggi. |
| ICL4 | 4 | ICL | Materi pembelajaran memuat banyak informasi yang kompleks. |
| ICL5 | 5 | ICL | Tanpa pengetahuan sebelumnya, informasi dalam materi pembelajaran sulit saya pahami. |
| ECL1 | 6 | ECL | Saya kesulitan memperoleh gambaran umum mengenai struktur materi pembelajaran. |
| ECL2 | 7 | ECL | Desain penyajian materi pembelajaran membuat saya sulit memahami hubungan antara bagian-bagian informasi. |
| ECL3 | 8 | ECL | Desain materi pembelajaran terasa kurang nyaman digunakan. |
| ECL4 | 9 | ECL | Desain penyajian materi pembelajaran menyulitkan saya menemukan informasi yang relevan dengan cepat. |
| ECL5 | 10 | ECL | Akibat desain penyajian materi pembelajaran, saya merasa sulit berkonsentrasi pada isi materi. |
| GCL1 | 11 | GCL | Saya secara aktif memikirkan isi materi yang dipelajari. |
| GCL3 | 13 | GCL | Saya berusaha memahami isi materi pembelajaran. |
| GCL5 | 15 | GCL | Saya memperoleh pemahaman yang menyeluruh tentang isi materi pembelajaran. |
| GCL6 | 16 | GCL | Saya dapat memperluas pengetahuan yang sudah saya miliki melalui materi pembelajaran. |
| GCL7 | 17 | GCL | Saya dapat menerapkan pengetahuan yang diperoleh dari materi pembelajaran dengan cepat dan tepat. |

Skala integer 1–9: **1 Sangat tidak sesuai**, **9 Sepenuhnya sesuai**. Tidak ada jawaban default. UI menunjukkan Bagian 1/2/3 dari 3, masing-masing lima butir, tanpa menampilkan nama dimensi. Tombol Kembali/Lanjut mempertahankan jawaban. Seluruh 15 butir wajib valid sebelum pengiriman; draft parsial diizinkan. Server menghitung:

```text
ICL = (ICL1+ICL2+ICL3+ICL4+ICL5)/5
ECL = (ECL1+ECL2+ECL3+ECL4+ECL5)/5
GCL = (GCL1+GCL3+GCL5+GCL6+GCL7)/5
```

Tidak ada skor total, pembalikan butir, imputasi, atau penggunaan FER dalam skor. Skor tetap 1–9; ECL hasil utama, ICL/GCL pendukung. Setiap blok hanya satu respons final; retry jawaban identik diperlakukan idempotent, perubahan jawaban final ditolak. Dua blok menghasilkan dua set CLT. `startedAt/durationMs` berasal waktu masuk fase CLT hingga submit, termasuk jeda, bukan waktu aktif mengisi saja. `publicStudy` menghapus skor CLT/tes dan kunci tes dari respons peserta. Snapshot lama skema SEQUENTIAL_LEGACY tetap dapat dibaca tanpa mengubah data.

Bahan Inggris–Indonesia pada `clt-bilingual.ts` dan `PilotReview` terpisah dari CLT utama, tersedia setelah TEST/PILOT selesai, dapat dicetak. Masukan bahasa dicatat di luar aplikasi; tidak ada penyimpanan respons review bilingual ke skor CLT. Label draf pada halaman pilot masih ada walaupun definisi utama sekarang APPROVED. Sumber: `clt.ts:validateQuestionnaireDefinition/validateCLTAnswers/scoreCLT`, `forms.tsx`, `store.ts`, `pilot-review.tsx`.

### 7.3 Pretest/posttest

Empat paket masing-masing delapan soal dan lima opsi A–E: SB-PRE-1–8, SB-POST-1–8, CC-PRE-1–8, CC-POST-1–8. Total bank 32 soal; setiap peserta mengerjakan 32 jawaban tes dalam dua blok. Respons/kunci memakai indeks 0–4; skor benar 0–8, setiap butir bobot satu. Persentase dapat dihitung benar/8×100 pada dashboard/analisis. Kunci hanya server/ekspor peneliti. Tidak ada feedback benar/salah selama eksperimen. Versi `statistics-tests-draft-2`; `assessmentForm=PARALLEL_DRAFT` masih tercantum walaupun metodologi APPROVED.

Sampling mencakup populasi, coverage, voluntary response, inferensi/perbaikan, kerangka sampel, representativitas, convenience dan nonresponse. Correlation mencakup arah hubungan, klaim kausal, confounding, random assignment, pasangan data, kekuatan linear, nonlinear dan arah terbalik. Kasus pre/post berbeda, tetapi kesetaraan kesulitan empiris belum dibuktikan oleh source. Catatan revisi menandai SB-POST-1 memakai kata “sampel” untuk responden akhir; butir belum diubah. Beberapa konsep materi seperti stratified sampling/outlier tidak mempunyai butir tersendiri. Sumber: `assessments.ts`, `docs/assessment-blueprint.md`, `docs/material-revision-draft-4.md`.

### 7.4 Pengumpulan, dashboard dan ekspor

Peneliti membuka pengaturan → tab hasil atau sesi. Dashboard membaca file server lokal, refresh tiap 15 detik saat tab terlihat; bukan gabungan otomatis seluruh PC. Ringkasan dipisahkan menurut jenis sesi/cohort hash (versi aplikasi, materi, soal, metodologi, flow, config, instrumen dan snapshot). `completePair` menuntut COMPLETED, dua kondisi, skor/tes lengkap, dan secara default tidak memakai jawaban CLT SIMULATION. Kode peserta ganda dalam cohort dikeluarkan dari ringkasan. Filter pencarian juga membatasi populasi ringkasan; perhatikan filter sebelum menyalin angka. Dashboard deskriptif, bukan pelaksana uji hipotesis.

| Ekspor | Isi |
|---|---|
| JSON | `{exportedAt,study,batches}` lengkap, termasuk semua snapshot, jawaban/skor dan event; tidak menyertakan tokenHash/operations/token akses |
| ITEMS | Satu baris per butir CLT per blok: ID/dimensi/sumber/angka jawaban/waktu/durasi/sumber respons |
| BLOCKS | Satu baris per blok: CLT, tes, durasi fase, kelengkapan, profil/versi, kualitas FER nyata, waktu mode dan interupsi |
| PAIRED | Satu baris per sesi dengan kolom ADAPTIVE/NON_ADAPTIVE berdampingan, materi/urutan/CLT/tes; paired_complete bukan jaminan validitas ilmiah |
| TESTS | Per butir pre/post, answer_index, correct_index, boolean correct, waktu submit |
| MINUTES | Ringkasan 60 detik atau parsial, rateHz, sumber, hitungan label/status, modeMs/hiddenMs |
| AUI-EVENTS | Trigger, tawaran, pilihan, transisi, override, recovery dan eligibility; tidak seluruh FER_PREDICTION |

CSV menggunakan UTF-8 BOM, quoted cells dan proteksi formula untuk awal `= + @ -`. Distribusi label rinci harus diambil dari JSON atau diproses terpisah; CSV AUI-EVENTS bukan daftar semua inferensi. Pada PILOT_D, CSV tersebut dapat berisi eligibility meskipun tidak ada trigger sama sekali.

`scripts/merge-research.cjs` membaca ekspor JSON dalam satu folder, memilih kind, menolak output folder yang sudah ada, duplikasi sesi/peserta, bentuk dua kondisi yang tidak sesuai, dan campuran cohort snapshot/config. Menghasilkan `items.csv`, `blocks.csv`, `paired.csv`, `sessions.json`; tidak membuat flatten seluruh prediksi sebagai CSV dan tidak menguji hipotesis. Penggabungan PC dilakukan peneliti secara manual. Sumber: `export.ts:exportCSV`, `results-model.ts`, `results-dashboard.tsx`, `store.ts:resultsCohort`, `merge-research.cjs`.

## 8. Pengujian dan Keterbatasan

### 8.1 Pengujian tersedia versus hasil terverifikasi

| Sumber | Cakupan statis yang terlihat | Status audit |
|---|---|---|
| `scripts/test-aui.cjs` | Mapping, valid/invalid, bucket boundaries, D accumulation/prioritas, user-approved offer/choice/timeout/recovery/manual, NON_ADAPTIVE, snapshot, stream/source/log; juga regresi engine legacy | Dibaca, tidak dijalankan; jumlah test lulus belum terverifikasi |
| `scripts/test-fer.cjs` | Parser kontrak dan probabilitas, lifecycle kamera/request melalui mock, cancellation, error dan sampling serial | Dibaca, tidak dijalankan; bukan uji akurasi ekspresi nyata |
| `scripts/test-clt.cjs` | 15 ID, mapping sumber, mean, batas nilai, completeness, status APPROVED dan kompatibilitas legacy | Dibaca, tidak dijalankan |
| `services/fer/test_api.py` | unittest/TestClient kontrak API, input/CORS/busy/error, crop RGB, no-face dan output valid | Dibaca, tidak dijalankan |
| `RealModelTests` pada file Python | Opsional `FER_REAL_MODEL=1`; input wajah opsional FER_TEST_IMAGE; tanpa gambar memakai crop sintetis | Tidak dijalankan; bukan evaluasi generalisasi/model accuracy |
| `scripts/test-aui-browser.cjs` | Smoke script Node/CDP Chromium, perubahan UI, scroll/overflow, export | Legacy: selector/ekspektasi Focus otomatis/recovery ke normal tidak sesuai mekanisme user-approved sekarang; tidak layak disebut bukti E2E versi akhir |
| `package.json` | build, lint, typecheck dan test (AUI+FER+CLT) tersedia | Tidak dijalankan pada audit ini |

README/docs berulang kali menyebut perubahan belum diuji oleh asisten; pernyataan itu bukan bukti kegagalan atau keberhasilan pengujian peneliti kemudian. Keberadaan `.next` atau source test juga tidak membuktikan seluruh pengujian lulus. Tidak ditemukan hasil benchmark akurasi FER berlabel ground truth atau laporan performa terukur yang dapat dipakai sebagai hasil pengujian ilmiah dalam audit ini.

### 8.2 Konfigurasi eksperimen yang dapat dipastikan dan yang belum

- **Terbukti pada source sekarang:** v11, materi draft-4, tes draft-2, metodologi within-subject-approved-1, CLT id-source-approved-1, flow POSTTEST_THEN_CLT, tiga langkah CLT, protokol participant-guide-id-1, alokasi MAIN/PILOT_D approved, serta USER_APPROVED_V1.
- **Terbukti pada metadata MAIN lokal yang dibaca:** v8 dengan materi/tes/metodologi/CLT/flow dan konfigurasi D yang bersesuaian; folder juga berisi data developer/pilot/parsial dan tidak dapat dianggap dataset akhir.
- **Belum terverifikasi untuk semua sesi final:** appVersion/Git revision tiap PC, konfigurasi environment layanan, detector yang benar-benar dipakai, checksum model tiap PC, versi Node/Python/dependensi per PC, jumlah akhir peserta setelah eksklusi pemeriksaan, kepatuhan protokol lapangan, durasi/jeda aktual, dan proses persetujuan/validasi instrumen di luar aplikasi.

Untuk Bab III, jelaskan desain berdasarkan source dan konfirmasi versi terhadap `study.config/questionnaire/materials/assessments` ekspor final. Untuk Bab IV, gunakan hasil data akhir yang dipilih dengan aturan eksklusi penelitian; dokumen ini tidak menghitung ulang hasil eksperimen atau menarik kesimpulan statistik.

### 8.3 Keterbatasan teknis dan metodologis yang relevan

1. FER adalah klasifikasi ekspresi dengan confidence model, bukan ground truth emosi/pemahaman/ECL. Threshold 0,40 dan aturan D adalah pilihan desain yang dipakai setelah pilot, bukan ambang tervalidasi ilmiah.
2. Cadence efektif dipengaruhi latensi; syarat 7 sampel valid/10 detik dapat gagal karena no_face, confidence rendah, request lambat atau hasil terlambat. “Trigger sekitar 10 detik” hanya kondisi ideal setelah stream aktif dan semua eligibility terpenuhi.
3. Haar sensitif pada posisi, pencahayaan, occlusion dan ukuran wajah; wajah terbesar dapat bukan peserta ketika lebih dari satu wajah. Tidak ada verifikasi identitas atau liveness.
4. Tidak ada database/sinkronisasi lintasPC atau lock lintasproses. Kehilangan disk/browser, crash dan penutupan paksa masih memerlukan backup/pemeriksaan integritas. Tidak ada backup otomatis atau enkripsi file at-rest yang diterapkan oleh store.
5. Event RAM dibatasi 10.000 per episode; overflow dicatat, bukan dipulihkan. Antrean yang belum disalin dari RAM atau belum diakui server berisiko hilang. Jurnal memiliki pemangkasan trailing write dan tidak mengatasi semua korupsi.
6. Waktu phaseTimes, waktu tab terlihat dan durasi mode mengukur hal berbeda; visited section/tooltip/pagination tidak membuktikan materi dibaca atau dipahami. Tidak ada minimum waktu belajar/pemeriksaan kunjungan wajib sebelum selesai.
7. Manual mode tersedia tanpa trigger; penolakan, tidak ada trigger dan lama penggunaan berbeda membuat paparan adaptasi bervariasi. Jumlah tawaran bukan jumlah peserta unik; mode dipilih manual harus dibedakan dari penerimaan tawaran FER.
8. Setiap peserta mempelajari materi berbeda pada dua kondisi. Counterbalancing membantu mengatur materi dan urutan, tetapi kesetaraan materi/tes, efek urutan, carryover dan pengetahuan awal tidak otomatis dihilangkan aplikasi.
9. APPROVED pada metodologi/CLT tidak menyimpan bukti proses validasi. `METHODOLOGY.pending` masih berisi daftar pertimbangan lama dan tes masih berlabel draft; keputusan lapangan final harus didukung Bab III/catatan peneliti.
10. Model, detector dan checksum tidak menjadi field snapshot penelitian lengkap; jejak reproduksi model antarPC harus didukung catatan setup/checksum terpisah. Gambar SVG hanya disimpan sebagai path dalam snapshot, bukan byte/hash; mengganti asset pada path sama dapat memengaruhi tampilan ulang sesi lama.
11. Tidak ada fitur akun akademik, REST history FER mandiri, upload tugas penelitian, adaptive learning content/soal, generative AI bantuan, atau inferensi cognitive load dari wajah. Tema dapat diubah manual; kontrol tema bukan adaptasi FER.
12. Lockfile memiliki struktur root ganda yang memerlukan verifikasi terpisah sebelum instalasi ulang; audit ini tidak memperbaiki file atau menjalankan installer.

### 8.4 Rancangan historis, implementasi dan penggunaan nyata

| Aspek | Implementasi aktual | Batas klaim penggunaan eksperimen |
|---|---|---|
| Focus lalu Assisted otomatis | Hanya cabang legacy; sesi baru memakai dialog pilihan dan kontrol manual | Pastikan interactionPolicy snapshot; jangan mengutip dokumen lama sebagai alur final |
| Profil A/B/C lama | Konfigurasi sekarang sama selain confidence; D memakai accumulation | Nama profil saja tidak cukup, karena snapshot historis bernama sama dapat berbeda |
| Materi Pruning/Distillation atau placeholder TI | Tidak ada pada seed course penelitian sekarang | Modul aktual sekarang Sampling Bias/Correlation; cocokkan snapshot sesi |
| Pre/post 4 soal | Source sekarang 8 soal A–E | Beberapa docs masih menyebut 4; gunakan assessments snapshot |
| CLT draf satu halaman | Source sekarang APPROVED, tiga bagian 5 butir | Bukti pengisian/versi akhir berasal snapshot, validasi ilmiah dari dokumen peneliti |
| Guidance dihapus | Source sekarang menampilkan protokol awal dan halaman panduan | Konfirmasi panduan tersimpan; penjelasan lisan lapangan tidak direkam aplikasi |
| Selesai hanya di subbab terakhir | Tidak diterapkan: tombol di bawah MaterialView tanpa guard bagian akhir | Jangan menulis sistem memaksa seluruh bagian dibaca |
| Reward/jeda wajib | Tidak diterapkan | Status BREAK hanya batas antarblok |
| Semua materi per bagian | Default menampilkan seluruh bagian scroll, Focus/Assisted satu bagian aktif | Bukan perbedaan konten antarmateri |
| Dashboard global lab | Hanya data store lokal; merge offline tersedia | Jumlah global perlu ekspor seluruh PC |
| Pengukuran efektivitas AUI | Data CLT/tes/log dan dashboard deskriptif tersedia | Statistik/temuan Bab IV harus berasal analisis dataset final, bukan keberadaan fitur |

Dokumen historis yang perlu dibaca dengan kehati-hatian: `README.md`, `docs/research-flow.md`, `docs/pilot-c.md`, `docs/pilot-d.md`, `docs/aui-rule-base.md` dan laporan revisi. Contohnya, docs pilot D masih menyebut manifest PILOT sementara source manifest kini MAIN; README masih memuat deskripsi profil/profil mahasiswa dari tahap terdahulu. Detail yang bertentangan diselesaikan dengan snapshot dan kode, bukan dicampur menjadi satu prosedur.

### 8.5 Indeks sumber utama untuk penulisan

| Kebutuhan penulisan | Path/fungsi rujukan |
|---|---|
| Identitas versi dan sequence | `src/features/research/protocol.ts`, `sequenceBlocks` |
| Konfigurasi aktif dan snapshot | `src/features/aui/config.ts`; `config/research-allocation.json`; `store.ts:createStudy/readiness` |
| Kamera/capture/request | `src/features/fer/{session,client,config}.ts`; `FERProvider`; `ResearchSessionProvider` |
| Detector/model/preprocessing | `services/fer/pipeline.py`; dependensi lokal `emotiefflib/facial_analysis.py` |
| Agregasi/aturan aktif | `affective-mapper.ts`, `emotion-aggregator.ts`, `user-approved-engine.ts`, `adaptive-session.ts` |
| UI tiga mode dan posisi baca | `material-reader.tsx`, `contextual-help.tsx`, `reading-position.tsx`, `student-shell.tsx` |
| Instrumen dan evaluasi | `clt.ts`, `forms.tsx`, `assessments.ts`, `docs/assessment-blueprint.md` |
| Alur/validasi/persistensi | `store.ts:mutateStudy`, `transport.ts`, `material-page.tsx`, `session-provider.tsx` |
| Data penelitian dan interpretasi log | `types.ts`, `learning.tsx`, `aui/event-log.ts`, `export.ts` |
| Akses dan dashboard peneliti | `access.ts`, `settings-gate.tsx`, `results-model.ts`, `results-dashboard.tsx` |
| Pelaksanaan lokal/merge | `scripts/setup-lab.ps1`, `run-lab.cjs`, `merge-research.cjs` |

Dokumentasi ini mendeskripsikan sistem yang dapat dibuktikan secara statis. Ia tidak menggantikan catatan prosedur eksperimen lapangan, bukti persetujuan etik/informed consent, hasil validasi instrumen, log instalasi tiap PC, atau analisis statistik dataset akhir.
