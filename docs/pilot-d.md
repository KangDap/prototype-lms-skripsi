# PILOT_D — akumulasi kejadian negatif

Terverifikasi 20 Desember 2026. Profil pada `src/features/aui/config.ts` dan snapshot seluruh 30 sesi dataset akhir November adalah **PILOT_D**. Manifest aktif sekarang MAIN / PILOT_D / approved=true, versi `allocation-30-participants-final`; bukan lagi manifest PILOT `allocation-occurrence-v1`. Nama profil tetap PILOT_D meskipun dipakai pada MAIN. Persetujuan operasional tidak menyatakan threshold tervalidasi ilmiah.

## Parameter

| Parameter | Nilai |
|---|---:|
| windowDurationMs | 10000 |
| samplingIntervalMs | 1000 |
| minValidSamples | 7 |
| confidenceThreshold | 0,40 |
| minNegativeSamples | 3 |
| negativeRatioThreshold | 0,30 |
| requiredConsecutiveWindows | 1 |
| stableRatioThreshold | 0,60 |
| requiredStableWindows | 2 |
| adaptationCooldownMs | 30000 |
| recoveryDurationMs | 1000 |
| offerTimeoutMs | 30000 |
| offerSuppressionMs | 30000 |
| negativeWindowPolicy | OCCURRENCE_ACCUMULATION |
| interactionPolicy sesi baru | USER_APPROVED_V1 |

Sumber: `AUI_PROFILES.PILOT_D`, overlay `USER_APPROVED_CONFIG`, `research/store.ts:createStudy`. Seluruh parameter disalin saat pembuatan sesi; pemulihan sesi mempertahankan snapshot lama.

## Keputusan window

Window 10 detik non-overlapping, berdasarkan waktu capture [awal,akhir). Negatif adalah Anger/Contempt/Disgust/Fear/Sadness; stable Neutral/Happiness; ambiguous Surprise. Valid mensyaratkan status/model contract sah dan confidence≥0,40. Invalid/no_face/low confidence dikeluarkan dari penyebut.

```text
valid <7                                      -> INVALID
valid >=7 dan negatif >=3 dan negatif/valid>=0,30 -> NEGATIVE
selain itu, stable/valid>=0,60                  -> STABLE
selain itu                                    -> OTHER
```

NEGATIVE diprioritaskan bila ambang stable juga terpenuhi. Label negatif tidak harus sama atau berturut-turut; jumlah tidak dibawa ke window berikutnya. 3/7 dan 3/10 memenuhi, 2/7 tidak, 4/6 INVALID. Evaluasi menunggu window selesai. Latensi request dan sampel tidak valid dapat membuat minimum tidak tercapai; jeda 1 detik bukan janji sepuluh hasil/window.

## Integrasi UI dan log

Window negatif hanya membuka dialog bila ADAPTIVE, enabled, mode DEFAULT, dialog belum terbuka dan cooldown/suppression selesai. Peserta memilih Focus, Assisted atau TIDAK. Kontrol manual juga tersedia. Dua window stable memulihkan sinyal setelah cooldown dan delay 1s, tanpa membatalkan mode pilihan. NON_ADAPTIVE mencatat window/eligibility tetapi tidak menawarkan.

D menambah `status/reason/negativeQualified/stableQualified` dan waktu ISO pada window, serta event `AUI_TRIGGER_ELIGIBILITY`. Blocker dapat tumpang tindih. JSON dan CSV AUI-EVENTS memuat eligibility, sehingga file tidak harus kosong jika tidak ada tawaran.

Detail aturan/pseudocode: [aui-rule-base.md](aui-rule-base.md). Tampilan: [aui-reading-redesign.md](aui-reading-redesign.md). Penulisan hasil: [THESIS_CHAPTER4_CONTEXT.md](THESIS_CHAPTER4_CONTEXT.md).

## Mengganti profil

Peneliti dapat memilih profil pada konfigurasi alokasi, naikkan versi dan simpan, atau edit `config/research-allocation.json` sebelum distribusi. MAIN mengikuti profil yang disetujui/override server. Form sesi manual tidak mengganti manifest. Gunakan sesi baru; tidak ada migrasi data lama.

## Versi model

Branch `main` memakai EmotiEffLib 1.1.1, model `enet_b0_8_best_vgaf`, ONNX Runtime CPU, delapan label. Source dari branch lain bukan acuan dokumentasi ini. Profil AUI tidak membuktikan identitas model; respons HTTP memiliki model, tetapi log penelitian per prediksi tidak menyalin seluruh metadata respons.
