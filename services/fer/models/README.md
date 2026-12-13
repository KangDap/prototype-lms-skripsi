# Model lokal untuk paket lab

Sertakan `emotions_rafdb.pt` pada folder ini sebelum menjalankan layanan atau membagikan paket ke PC lab. Binary model tidak dimasukkan Git.

`scripts/setup-lab.ps1` menerima `-ModelPath`, atau menggunakan checkpoint yang sudah ada di folder ini. Pipeline memuat file ini langsung melalui PyTorch CPU; tidak memakai cache `.emotiefflib`, mengunduh weights, atau melakukan training.

Checkpoint yang digunakan: arsitektur `tf_efficientnet_b0_ns`, tujuh classes berurutan `Angry, Disgust, Fear, Happy, Neutral, Sad, Surprise`, dan `grayscale=False`. Preprocessing RGB: PIL 100x100 LANCZOS -> 224x224 BILINEAR -> tensor /255 -> normalisasi ImageNet. Label API mempertahankan nama LMS: `Anger`, `Happiness`, `Sadness`; `Contempt` selalu 0 untuk kompatibilitas kontrak delapan label.

Setup menulis `emotions_rafdb.pt.sha256`. Launcher memeriksa checksum jika tersedia. File ONNX lama boleh tetap berada di folder, tetapi tidak dimuat oleh layanan baru.

Script tidak mengunduh model dan tidak mengganti file model berbeda secara diam-diam. Fingerprint SHA-256 dicatat saat setup untuk pemeriksaan kesamaan paket. Inferensi tetap memakai ONNX CPU, delapan label asli, dan Haar sebagai default.
