# Panduan integrasi FER yang sudah tersedia

Dokumen ini direkonstruksi dari audit kode karena berkas yang ditautkan README belum tersedia pada checkout awal pekerjaan AUI. Layanan inferensi tidak dibuat ulang. Untuk agregasi/adaptasi yang ditambahkan di atasnya, lihat [Rule-Based AUI](aui-rule-base.md).

## Arsitektur

Pada sesi penelitian, browser meminta FER aktif otomatis ketika masuk fase belajar materi. Izin kamera bawaan browser tetap diperlukan saat belum diberikan; tidak ada tombol aktivasi atau persetujuan tambahan di aplikasi. Halaman FER mandiri tetap menyediakan kontrol manual. `FERSession` mengirim JPEG 640×480 melalui HTTP ke FastAPI lokal. `services/fer/pipeline.py` memakai checkpoint lokal `services/fer/models/emotions_rafdb.pt`, arsitektur EfficientNet dari metadata checkpoint melalui timm, PyTorch CPU, dan Haar Cascade default. Jika beberapa wajah terdeteksi, wajah terbesar diproses.

Model memiliki tujuh label asli: Angry, Disgust, Fear, Happy, Neutral, Sad, Surprise. Adapter memetakan Angry -> Anger, Happy -> Happiness, dan Sad -> Sadness. API mempertahankan urutan delapan label LMS (Anger, Contempt, Disgust, Fear, Happiness, Neutral, Sadness, Surprise) agar AUI dan catatan lama kompatibel. Contempt selalu 0 karena tidak tersedia pada checkpoint; probabilitas tujuh kelas lainnya tidak dinormalisasi ulang atau direkayasa. Confidence tetap maksimum softmax model. Status no_face dan invalid_prediction memiliki emotion/confidence/probabilities null. Client memvalidasi versi kontrak, metadata, label, dan konsistensi probabilitas sebelum memublikasikan sampel.

Tidak ada perekaman audio atau penyimpanan raw image/video. Frame hanya dipakai untuk inferensi. Browser menghentikan kamera dan membatalkan request ketika stop, error, tab tersembunyi, pagehide, atau meninggalkan materi. Token generation menolak hasil async yang terlambat.

## Menjalankan layanan lokal

Model RAF-DB dimuat langsung dari folder layanan, sekali pada startup. Instal dependency dan jalankan dari root `prototype-lms-skripsi`:

```powershell
# Gunakan environment milik prototipe.
.\services\fer\.venv\Scripts\python.exe -m pip install -r .\services\fer\requirements.txt
.\services\fer\.venv\Scripts\python.exe -m uvicorn app:app --app-dir services/fer --host 127.0.0.1 --port 8000
```

Requirements memakai index resmi PyTorch CPU untuk torch/torchvision. Tidak memerlukan GPU. Untuk launcher gabungan: `pnpm.cmd lab:dev`, atau build ulang dengan `pnpm.cmd build` lalu `pnpm.cmd lab`. Hentikan layanan lama terlebih dahulu. Browser harus memakai build baru karena identifier model yang diterima sekarang `emotions_rafdb`, bukan `enet_b0_8_best_vgaf`.

Provider kamera berada pada layout LMS agar indikator wajah tersedia di semua halaman. Kamera hanya aktif selama fase belajar dan berhenti pada evaluasi maupun halaman lain. Tidak ada preview/persiapan kamera tambahan pada alur responden; lihat [alur LMS penelitian](research-flow.md).

Jika environment prototipe belum ada, buat ulang di PC tujuan. Jika menyiapkan environment baru, jalankan dari root aplikasi:

```powershell
python -m venv services/fer/.venv
services/fer/.venv/Scripts/python.exe -m pip install -r services/fer/requirements.txt
services/fer/.venv/Scripts/python.exe -m uvicorn app:app --app-dir services/fer --host 127.0.0.1 --port 8000
```

Checkpoint harus sudah tersedia di folder layanan:

```text
services/fer/models/emotions_rafdb.pt
```

Preprocessing mengikuti kode pendamping checkpoint: crop BGR -> RGB, PIL resize 100x100 LANCZOS -> 224x224 BILINEAR, tensor 0?1, normalisasi mean [0.485, 0.456, 0.406] / std [0.229, 0.224, 0.225]. Model dimuat dengan `map_location="cpu"`, `.eval()`, dan prediksi `torch.inference_mode()` + softmax. Tidak ada training atau konversi ONNX.

Service sengaja gagal dengan pesan eksplisit bila model tidak ada; tidak mengunduh model saat startup. Jangan mengganti model atau urutan label tanpa memperbarui kontrak dan validasinya. Tidak ada import runtime dari `fer-playground`.

Di terminal lain:

```powershell
pnpm.cmd dev
```

Salin pengaturan `.env.example` ke `.env.local` bila diperlukan. API URL default `http://127.0.0.1:8000`. Jeda default kini 1000 ms setelah request selesai, timeout 10000 ms. Capture dan inferensi serial; latensi membuat interval hasil aktual lebih panjang. AUI tidak mengasumsikan jumlah hasil selalu 10 per window.

Origin default yang diizinkan service adalah `http://localhost:3000` dan `http://127.0.0.1:3000`. Untuk port lain, atur `FER_ALLOWED_ORIGINS` pada terminal Python sebelum startup; daftar dipisahkan koma, tanpa wildcard. Browser memerlukan localhost atau HTTPS untuk kamera.

## Endpoint dan opsi detector

- `GET /health`: status ready, versi schema, `model="emotions_rafdb"`, detector, urutan labels API, `model_classes` (tujuh label checkpoint), `engine="pytorch"`, dan `device="cpu"`.
- `POST /predict`: body `image/jpeg`, maksimal 1 MB. Respons menyertakan status, face_count, label/confidence/probabilities bila valid, timestamp UTC dan latency_ms.
- Default `FER_DETECTOR=haar`. Opsi `mediapipe` membutuhkan paket MediaPipe yang sesuai dan `FER_FACE_MODEL` yang menunjuk model detector lokal; lihat konfigurasi existing di `pipeline.py`. AUI tidak mengubah opsi tersebut.

## Verifikasi dan troubleshooting

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
node scripts/test-fer.cjs
```

Regression test browser-session/HTTP contract dapat dijalankan tanpa kamera nyata. Pengujian Python existing ada pada `services/fer/test_api.py`; dependency pengujian tercantum di `requirements-dev.txt`.

Jika izin kamera ditolak, aktifkan izin pada browser dan coba lagi. Jika kamera digunakan aplikasi lain, tutup aplikasi tersebut. Jika service terputus/timeout, kamera dihentikan dan materi tetap dapat dibaca; periksa terminal Python dan CORS origin sebelum mengaktifkan kembali. Restart FER selalu memulai window agregasi baru.

Pada development gunakan panel Debug AUI untuk melihat raw prediction dan agregasi. Panel tidak tersedia pada production, research mode, atau kondisi NON_ADAPTIVE. Confidence adalah keluaran model, bukan pengukuran cognitive load atau kebingungan.


## Verifikasi checkpoint tanpa webcam

```powershell
$env:FER_REAL_MODEL = "1"
.\services\fer\.venv\Scripts\python.exe -m unittest discover -s services/fer -p "test_*.py"
Remove-Item Env:FER_REAL_MODEL
```

Tes memakai JPEG/input sintetis dalam memori dan model lokal. Ini memvalidasi pemuatan weights, preprocessing, probabilitas, dan kontrak HTTP; bukan bukti akurasi model atau pengujian webcam browser. Uji adapter ada di `services/fer/test_rafdb.py`.

Pergantian model berlaku untuk inferensi berikutnya. Record penelitian lama tidak dimigrasikan. Jangan menggabungkan hasil model ONNX dan RAF-DB sebagai satu konfigurasi eksperimen tanpa mencatat perbedaan model; setiap prediction tetap menyertakan identifier model.
