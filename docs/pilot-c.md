# PILOT_C — dominasi negatif dua window

Terverifikasi 20 Desember 2026. PILOT_C masih tersedia tetapi bukan default aktif atau profil dataset akhir; keduanya memakai [PILOT_D](pilot-d.md). Sumber: `AUI_PROFILES.PILOT_C`, `research/store.ts:createStudy`.

PILOT_C: window 5000 ms, interval 1000 ms, minimum 4 valid, confidence≥0,40, rasio negatif/stable≥0,60, persistence negatif/stable 2/2, cooldown 30000 ms, recovery delay 1000 ms, timeout/suppression 30000 ms. Tidak ada minimum negatif terpisah; tidak memakai OCCURRENCE_ACCUMULATION. A/B berbeda hanya confidence 0,60/0,50.

Prediksi UNKNOWN/no_face/invalid/error/low confidence tidak valid; Surprise valid ambiguous. Window dengan <4 valid menjadi UNKNOWN; window tidak dominan menjadi AMBIGUOUS. Keduanya memutus persistence. Bucket capture-time [awal,akhir) tidak tumpang tindih.

Pada snapshot USER_APPROVED_V1, dua window negatif berturut-turut dapat menawarkan dialog sekitar 10 detik dalam kondisi ideal. Mode tetap DEFAULT sampai dipilih. Focus dan Assisted dapat dipilih langsung tanpa urutan wajib; recovery sinyal stable tidak mengembalikan mode secara paksa. Manual override membuang window parsial dan memulai cooldown. NON_ADAPTIVE tidak menerima tawaran.

Source lama tanpa interactionPolicy memiliki transisi bertahap dan recovery otomatis. Itu cabang legacy, bukan mekanisme sesi baru. Pengujian source masih memuat kedua jenis perilaku; nama test lama “Focus starts at 10s” tidak boleh dianggap bukti bahwa sesi user-approved mengaktifkan Focus otomatis.

Debug hanya TEST/ADAPTIVE/development dengan AUI_RESEARCH_MODE bukan true. Profil/parameter tampak sebagai snapshot, bukan dapat diganti peserta selama sesi. Gunakan sesi baru untuk pergantian profil; sesi lama tidak dimigrasikan. Penjelasan lengkap ada di [aui-rule-base.md](aui-rule-base.md).
