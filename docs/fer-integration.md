# Integrasi FER pada branch main

Terverifikasi 20 Desember 2026, commit 8d3f247. Runtime mandiri ada pada `services/fer`, bukan bergantung pada interpreter/source fer-playground. Model utama adalah **EmotiEffLib 1.1.1, enet_b0_8_best_vgaf.onnx, ONNX Runtime CPU**. Source branch uas-ml/RAF-DB bukan acuan dokumen ini.

## Aktivasi dan komunikasi

`ResearchSessionProvider` hanya mengaktifkan kamera jika sesi telah dimuat, panduan dikonfirmasi, status LEARNING dan route sesuai materi blok aktif. Berlaku untuk ADAPTIVE maupun NON_ADAPTIVE. Kamera berhenti pada pretest, posttest, CLT, dashboard, course, pengaturan, tab hidden dan pagehide. Browser tetap meminta izin webcam jika belum diberikan; otomatis bukan melewati izin browser.

`FERSession.start` memeriksa health, meminta getUserMedia video ideal 640×480/facingMode=user/audio=false, lalu menangkap video tersembunyi dengan canvas. JPEG 640×480 kualitas 0,85 dikirim **langsung browser ke FastAPI**. Tidak ada MediaRecorder atau penyimpanan frame/crop/video pada jalur source yang diaudit.

Jeda konfigurasi 1000 ms diterapkan setelah inferensi sebelumnya selesai; cadence aktual lebih lambat karena capture/encode/transport/inferensi. Timeout default 10000 ms. Hanya satu request per FERSession; backend Lock menolak request bersamaan dengan HTTP 429. `AdaptiveProvider` menerima sampel untuk windowing; FastAPI tidak menjalankan rule AUI.

## Deteksi dan preprocessing

`FERPipeline` memuat recognizer sekali saat startup. Default `FER_DETECTOR=haar`: OpenCV `haarcascade_frontalface_default.xml`, grayscale, scaleFactor=1.1, minNeighbors=5, minSize=(60,60). Bounding box dibatasi frame; jika beberapa wajah, area terbesar dipilih. Tidak ada face alignment/liveness/verifikasi identitas eksplisit.

JPEG diperiksa oleh Pillow (maksimum dimensi input 1920×1080 dan body 1.000.000 byte), decode BGR OpenCV lalu resize 640×480. Crop dikonversi ke RGB. EmotiEffLib ONNX melakukan resize 224×224, /255, mean [0.485,0.456,0.406], std [0.229,0.224,0.225], float32 NCHW batch satu. Panggilan `predict_emotions(rgb,logits=False)` memakai softmax; confidence adalah maksimum probabilitas.

Opsi MediaPipe tersedia melalui FER_DETECTOR dan FER_FACE_MODEL: Tasks FaceDetector CPU/VIDEO, min_detection_confidence=0.5, membutuhkan paket/model tambahan yang tidak ada dalam requirements standar. Peneliti telah mengonfirmasi tidak mengubah detector saat setup lab; penggunaan Haar dalam laporan eksperimen didasarkan default source dan konfirmasi tersebut, bukan field detector pada ekspor penelitian.

## Keluaran

Delapan kelas: Anger, Contempt, Disgust, Fear, Happiness, Neutral, Sadness, Surprise. Pipeline memeriksa bentuk (1,8), angka finite 0–1, jumlah probabilitas sekitar 1 dan label argmax; browser memvalidasi ulang melalui `parsePrediction`.

Respons: schema_version=1, status, face_detected, face_count, emotion/confidence/probabilities (nullable), timestamp UTC, latency_ms, model, detector. no_face bukan Neutral; invalid_prediction tidak menjadi emosi negatif/stable. Probabilitas dan metadata HTTP tidak seluruhnya disalin ke event penelitian.

`FaceIndicator` menampilkan satu badge “Wajah terdeteksi: label, confidence%” untuk satu wajah dengan prediksi ok dan usia capture/received maksimal 5 detik. Status lain: kamera nonaktif/bermasalah, menunggu deteksi, tidak terdeteksi, beberapa wajah, prediksi tidak tersedia. Label dapat ditampilkan walaupun confidence di bawah threshold AUI. Mapper tidak mengecualikan multi-face; indikator dan eligibility agregasi mempunyai fungsi berbeda.

## Endpoint dan penanganan gagal

- GET /health: ready, schema_version, model, detector, labels.
- POST /predict: image/jpeg; 400 empty/bad image, 413 >1MB, 415 content type, 429 busy, 500 inference error.
- CORS eksplisit localhost:3000 dan 127.0.0.1:3000; wildcard ditolak. Respons no-store.
- Timeout/HTTP error/kontrak rusak/izin atau kamera gagal menghentikan stream dan membersihkan sampel; tombol Coba kamera lagi tersedia. Materi tetap dapat dibaca.
- Generation token, stream/sequence dan capture-time menolak hasil async lama. Restart memulai window baru.

## Model dan setup lokal

Model harus ada di `~/.emotiefflib/enet_b0_8_best_vgaf.onnx`; pipeline memeriksa keberadaannya dan gagal sebelum library dipanggil bila hilang. Tidak mengunduh model otomatis saat startup. Setup menyalin model lokal dari paket atau cache dan menyamakan SHA-256.

Panduan lengkap: [lab-setup.md](lab-setup.md). Perintah berikut hanya petunjuk, tidak dijalankan dalam audit:

```powershell
pnpm.cmd lab:setup
pnpm.cmd lab
```

Launcher memakai services/fer/.venv, Uvicorn 127.0.0.1:8000 dan Next 127.0.0.1:3000. `lab:dev` untuk development; bukan otomatis sumber simulasi.

## Batas logging dan pengujian

FER_PREDICTION menyimpan emotion/confidence/status, stream/sample sequence, capture monotonik, usedForAggregation, sumber dan konteks. Tidak menyimpan probabilitas lengkap, detector/model/face_count/latency per prediksi. Identitas model eksperimen didukung source versi yang cocok dan catatan pelaksanaan, bukan snapshot model tersendiri.

Tes source tersedia di scripts/test-fer.cjs dan services/fer/test_api.py; real model test opsional. Tidak ada klaim hasil tes lulus atau akurasi ekspresi populasi penelitian dari audit statis ini. Lihat [audit dokumentasi](documentation-audit.md).
