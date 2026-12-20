# Rule-Based Adaptive UI — implementasi terverifikasi

Status: **20 Desember 2026**. Source utama: `src/features/aui/{config,affective-mapper,emotion-aggregator,rule-engine,user-approved-engine,adaptive-session,event-log}.ts` dan `adaptive-provider.tsx`. Source yang diaudit berada pada branch `main`, commit `8d3f247`, versi eksperimen November. Model FER adalah EmotiEffLib/ONNX; lihat [integrasi FER](fer-integration.md). Untuk narasi dan hasil penelitian, gunakan [Konteks Bab IV](THESIS_CHAPTER4_CONTEXT.md).

## Prinsip

FER menghasilkan prediksi ekspresi, bukan ukuran kebingungan, stres, pemahaman atau cognitive overload. Rule engine berjalan di browser. Kebijakan sesi baru adalah **FER-triggered, user-approved AUI** (`USER_APPROVED_V1`): pola FER membuka tawaran; peserta memilih FOCUS, ASSISTED atau TIDAK. Focus tidak wajib mendahului Assisted.

Kontrol mode juga dapat dipakai langsung pada ADAPTIVE tanpa trigger baru. NON_ADAPTIVE mempertahankan DEFAULT, tetapi tetap menjalankan inferensi dan logging selama fase belajar. Panel bantuan manual tersedia pada DEFAULT/NON_ADAPTIVE dan tidak mengubah state engine menjadi ASSISTED.

## Mapping

| Prediksi valid | Kelompok |
|---|---|
| Anger, Contempt, Disgust, Fear, Sadness | NEGATIVE_AFFECT |
| Neutral, Happiness | STABLE |
| Surprise | AMBIGUOUS |
| no_face, invalid_prediction, error/null, label tak dikenal, confidence tidak finite atau di luar [threshold,1], face_detected=false | UNKNOWN |

Sumber: `mapPrediction`. Confidence tepat threshold diterima. Surprise masuk jumlah valid, tetapi tidak menambah negatif/stable. UNKNOWN tidak masuk pembilang atau penyebut valid. Multi-face tidak ditolak oleh mapper; backend memilih wajah terbesar. Model ONNX yang digunakan menyediakan seluruh delapan kelas, termasuk Contempt.

## Seluruh profil

Sumber: `AUI_PROFILES`, `INITIAL_AGGREGATION_CONFIG`, `PILOT_WINDOW_CONFIG`, `USER_APPROVED_CONFIG` pada `config.ts`, serta `research/store.ts:createStudy`.

| Parameter | BASELINE | PILOT_A | PILOT_B | PILOT_C | PILOT_D |
|---|---:|---:|---:|---:|---:|
| Window (ms) | 10000 | 5000 | 5000 | 5000 | 10000 |
| Interval konfigurasi (ms) | 1000 | 1000 | 1000 | 1000 | 1000 |
| Minimum valid | 8 | 4 | 4 | 4 | 7 |
| Confidence | 0,60 | 0,60 | 0,50 | 0,40 | 0,40 |
| Minimum negatif terpisah | — | — | — | — | 3 |
| Rasio negatif | 0,60 | 0,60 | 0,60 | 0,60 | 0,30 |
| Window negatif berurutan | 2 | 2 | 2 | 2 | 1 |
| Rasio stable | 0,60 | 0,60 | 0,60 | 0,60 | 0,60 |
| Window stable efektif | 2 (fallback) | 2 | 2 | 2 | 2 |
| Cooldown (ms) | 30000 | 30000 | 30000 | 30000 | 30000 |
| Recovery delay (ms) | 1000 | 1000 | 1000 | 1000 | 1000 |
| Timeout tawaran sesi baru (ms) | 30000 | 30000 | 30000 | 30000 | 30000 |
| Suppression sesi baru (ms) | 30000 | 30000 | 30000 | 30000 | 30000 |
| negativeWindowPolicy | Dominasi/field tidak ada | Dominasi | Dominasi | Dominasi | OCCURRENCE_ACCUMULATION |
| interactionPolicy sesi baru | USER_APPROVED_V1 | USER_APPROVED_V1 | USER_APPROVED_V1 | USER_APPROVED_V1 | USER_APPROVED_V1 |

BASELINE raw tidak memiliki seluruh field tambahan; nilai efektif memakai overlay/fallback. Hanya interval BASELINE dapat mengambil `ferConfig.intervalMs` dari environment. A/B/C/D dibekukan pada 1000 ms dari profil meskipun environment interval berbeda. **Interval adalah jeda sesudah request selesai**, bukan jaminan capture tepat 1 Hz.

Default kode `DEFAULT_PILOT_PROFILE=PILOT_D`. Manifest aktif `config/research-allocation.json`: MAIN, PILOT_D, approved=true, versi `allocation-30-participants-final`. MAIN dapat dipengaruhi `RESEARCH_MAIN_PROFILE`; entry alokasi menolak ketidaksesuaian profil manifest dengan override MAIN. Snapshot sesi lama tidak diperbarui ketika profil kode berubah.

Parameter adalah keputusan desain/pilot, bukan cutoff ilmiah yang otomatis tervalidasi karena dipakai pada MAIN.

## Windowing

`EmotionAggregator` memakai capture-time monotonik `performance.now()`, bucket **non-overlapping [awal,akhir)**. Evaluasi setelah window selesai, dipanggil tiap 250 ms dan sebelum ingest. Setiap sampel hanya masuk satu bucket. Respons terlambat tidak membuka bucket yang sudah ditutup; raw log dapat menyimpan `usedForAggregation=false`.

```text
valid = negative + stable + ambiguous
negativeRatio = negative / valid, atau 0 jika valid=0
stableRatio = stable / valid, atau 0 jika valid=0
```

Khusus D, urutan klasifikasi:
1. valid <7 → INVALID / state UNKNOWN.
2. valid≥7, negatif≥3 dan negativeRatio≥0,30 → NEGATIVE / NEGATIVE_AFFECT.
3. Jika bukan NEGATIVE dan stableRatio≥0,60 → STABLE.
4. Sisanya OTHER / AMBIGUOUS.

NEGATIVE diprioritaskan bila syarat negatif dan stable sama-sama tercapai; flag kedua kualifikasi dicatat. Prediksi negatif boleh berbeda label dan terseling. 3/7 dan 3/10 memenuhi; 2/7 tidak; 4/6 INVALID. D tidak mengakumulasi jumlah negatif antarwindow.

Profil dominasi memeriksa minimum valid, lalu rasio negatif/stable. Dua window negatif berurutan diperlukan pada A/B/C. INVALID/OTHER atau gap mereset persistence. Duplikasi window diabaikan. Window kedaluwarsa (umur ≥durasi window) tidak memicu tawaran. Gap timer panjang diringkas dengan window kosong terakhir, bukan semua window terlewat. Stop, tab tersembunyi, pergantian stream/source dan manual override membuang window parsial.

## State dan aturan aktif

State awal: mode DEFAULT, phase ACTIVE, enabled=true, counter nol, tanpa tawaran, cooldownUntil=0. RECOVERY adalah phase internal yang terpisah dari mode membaca.

| Kondisi | Tindakan |
|---|---|
| D memenuhi window negatif | Periksa eligibility, belum mengubah mode |
| ADAPTIVE, enabled, DEFAULT, window current/nonduplikat, tidak ada tawaran, cooldown selesai | FER_TRIGGER dan ADAPTATION_OFFERED; buka dialog, expiresAt=now+30s |
| Dialog dirender | ADAPTATION_OFFER_SHOWN sekali per tawaran |
| Pilih Focus/Assisted pada dialog | ADAPTATION_CHOICE; mode pilihan; UI_MODE_CHANGED jika berbeda; cooldown 30s |
| Pilih TIDAK / tutup / timeout | Pertahankan mode; catat CHOICE TIDAK / CLOSED / IGNORED; suppression 30s |
| Kontrol SELECT_FOCUS/SELECT_ASSISTED | Pilihan langsung tanpa menunggu FER/cooldown; MANUAL_OVERRIDE jika bukan respons dialog |
| RETURN_DEFAULT | DEFAULT; reset counter/parsial; cooldown 30s |
| DISABLE | DEFAULT dan enabled=false; inferensi/logging FER tidak otomatis dimatikan |
| ENABLE | enabled=true, reset/parsial dan cooldown 30s |
| Dua window stable dan cooldown selesai | RECOVERY_STARTED, delay 1s; STABLE_PATTERN_RECOVERED mereset sinyal dan memulai cooldown 30s; mode pengguna tetap |
| Window INVALID/OTHER/stale | Reset persistence/recovery, pertahankan mode |
| NON_ADAPTIVE | Tidak menawarkan dan tidak mengaktifkan mode adaptif; window/log tetap berjalan |
| FER gagal/stop | Buang parsial/persistence; pertahankan mode terakhir; tawaran terbuka diproses sebagai diabaikan |

Sumber: `evaluateApprovedWindow`, `approvedManualAction`, `advanceApprovedTimers`, `AdaptiveSession.manual/stopInput/advance`. Cooldown dan suppression berbagi `cooldownUntil`, bukan dua durasi yang dijumlahkan. Counter diperbarui sebelum pemeriksaan cooldown. Timer tidak menawarkan hanya karena cooldown habis; perlu evaluasi window yang memenuhi aturan. Recovery tidak mengembalikan FOCUS/ASSISTED ke DEFAULT secara paksa.

## Pseudocode D

```text
mulai sesi dari snapshot tetap, mode DEFAULT
mulai window 10 detik ketika stream FER aktif
untuk prediksi beridentitas/waktu/urutan sah:
    evaluasi window yang sudah selesai
    tambah sampel hanya jika capture berada pada bucket aktif
    mapping dengan confidence >=0,40
    catat label/status/confidence dan usedForAggregation

untuk setiap window selesai:
    klasifikasikan INVALID / NEGATIVE / STABLE / OTHER
    catat AFFECTIVE_WINDOW_EVALUATED
    jika NON_ADAPTIVE atau disabled: DEFAULT, tanpa tawaran
    jika duplicate/stale/UNKNOWN/AMBIGUOUS: abaikan/reset sesuai aturan
    jika valid:
        perbarui counter negatif/stable
        jika cooldown selesai:
            jika stable dua window: mulai recovery sinyal
            jika negatif dan DEFAULT dan dialog belum terbuka:
                buka tawaran sampai 30 detik, tetap DEFAULT
    catat AUI_TRIGGER_ELIGIBILITY dengan keputusan engine dan blockers

ketika dialog tampil: catat SHOWN
ketika dipilih:
    FOCUS/ASSISTED -> mode pilihan
    TIDAK/CLOSED/IGNORED -> pertahankan mode
    tutup tawaran, reset counter dan window parsial, cooldown/suppression 30 detik
ketika recovery selesai: reset sinyal dan cooldown, pertahankan mode
kontrol manual dapat memilih mode tanpa trigger baru
```

## Logging dan penggunaan

`AdaptiveSession` mengelola metadata, generation/stream/sequence, event log dan waktu. `ResearchLearning` menyalin event ke `StudyTransport`, IndexedDB lalu JSONL server. Event RAM bukan satu-satunya penyimpanan penelitian. Lihat [alur penelitian](research-flow.md).

Window D mencatat count, rasio, status, reason, flag kualifikasi, waktu monotonik dan ISO. Eligibility mencatat blocker INVALID/nonnegative/stale/duplicate/NON_ADAPTIVE/disabled/mode bukan DEFAULT/dialog terbuka/cooldown. Beberapa blocker dapat terjadi sekaligus. AUI-EVENTS bisa berisi eligibility walaupun tanpa tawaran. SHOWN adalah bukti dialog tercatat dirender; UI_MODE_CHANGED adalah transisi; ketiganya bukan kejadian yang sama.

Debug hanya TEST + ADAPTIVE + development + AUI_RESEARCH_MODE bukan true. Source REAL/SIMULATION dipisah. Tidak ada hasil pengujian baru yang dihasilkan pada audit ini.

## Kompatibilitas historis

`rule-engine.ts` masih memiliki cabang tanpa USER_APPROVED_V1: DEFAULT→FOCUS otomatis, tawaran Assisted setelah negatif lanjutan, recovery otomatis ke normal. Cabang itu untuk snapshot legacy dan regresi. **Bukan mekanisme dataset utama PILOT_D/user-approved.** `AUI_EXPERIMENT_CONDITION` juga bukan penentu kondisi dua blok penelitian; kondisi berasal `sequenceBlocks` dan snapshot.
