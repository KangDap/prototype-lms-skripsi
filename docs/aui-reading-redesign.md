# Pembaca adaptif DEFAULT, FOCUS dan ASSISTED

Terverifikasi 20 Desember 2026 pada main/8d3f247, appVersion research-2026-11-15-v11, materi statistics-id-draft-4. Menggantikan uraian desain v7 yang sudah usang. [Konteks Bab IV](THESIS_CHAPTER4_CONTEXT.md) adalah acuan penulisan hasil.

## Perbedaan tampilan aktual

| Mode | Penyajian dan navigasi | Bantuan |
|---|---|---|
| DEFAULT | Sidebar utama tersedia; pengantar dan empat subbab dalam artikel scroll; outline/glossary pada rail kanan sticky | Tombol Lihat bantuan berada pada rail yang sama dan membuka panel manual |
| FOCUS | Sidebar utama ditutup; satu bagian aktif; artikel terpusat jika panel bantuan ditutup; pagination bawah Pengantar, 1–4, Sebelumnya/Berikutnya | Tombol Lihat bantuan di bagian atas artikel saat rail ditutup; panel manual tetap bisa dibuka |
| ASSISTED | Sidebar utama ditutup; satu bagian aktif dan pagination bawah; rail kanan bantuan kontekstual | Istilah terkait, contoh relevan dan ringkasan; tiap kategori details/summary |

Sumber: `research/material-reader.tsx:MaterialReader`, `aui/config.ts:getAdaptiveUIConfig`, `lms/student-shell.tsx`. Root pembaca maksimum 1280px; pada desktop memakai batas `min(100%,calc(100vw-21rem))`. Grid biasa menyediakan rail 18rem dan gap 1,5rem. Focus tanpa panel memakai lebar artikel yang sebanding dengan grid biasa tetapi dipusatkan; bukan aturan lama maksimum 76ch atau pelebaran paksa.

Header tetap sticky. Notifikasi/informasi sekunder tertentu disembunyikan pada mode adaptif; theme toggle dan indikator wajah tetap tersedia. Sidebar dapat dibuka kembali melalui kontrol navigasi. Tidak ada kartu kontrol bagian tambahan atau tombol Daftar bagian duplikat di atas artikel. Tombol Selesai belajar berada setelah pembaca dan **tidak dibatasi hanya pada subbab terakhir**.

## Konten sama, akses berbeda

`content.ts:RESEARCH_MATERIALS` menggabungkan `CONTEXTUAL_SUPPORT[materialId][sectionId]` dari `contextual-content.ts`. `LessonSectionBody` merender paragraf, tabel, SVG dan tooltip yang sama pada semua kondisi. Bantuan tidak dibuat AI saat runtime. Istilah/contoh/ringkasan yang sama tersedia pada DEFAULT/NON_ADAPTIVE melalui panel manual.

ASSISTED otomatis membuka panel setelah pilihan pengguna, tetapi kategori bantuannya tetap dapat dibuka/tutup sendiri. Menutup panel pada ASSISTED memanggil RETURN_DEFAULT. Pada DEFAULT/FOCUS, pembukaan manual tidak mengubah engine menjadi ASSISTED. Di layar kecil panel mengikuti alur halaman, tidak menutupi seluruh materi.

Tooltip v11 memakai tanda ?, warna aksen lembut dan underline putus-putus. `LearningTerms` memberi tooltip pada kemunculan awal tiap istilah dalam rangkaian paragraf satu subbab, sehingga istilah berulang tidak semuanya diberi highlight. Teks paragraf/refleksi menggunakan justify.

## Posisi baca dan aksesibilitas

Bagian aktif mengikuti scroll pada DEFAULT; FOCUS/ASSISTED hanya menampilkan bagian aktif, bagian lain tetap hidden dalam DOM. Pagination/outline memindahkan fokus ke heading. Pengantar tersedia sebelum empat subbab.

`ReadingPositionBoundary` menangkap anchor sebelum reflow, mengoreksi posisi selama maksimum 400 ms dan membatalkan koreksi jika pengguna memberi input. SessionStorage menyimpan active/visited/anchor per sesi-blok. Ini preferensi pembaca, bukan bukti pemahaman atau hasil asesmen. Perubahan fase pretest/belajar/posttest/CLT menggulir ke atas; pergantian mode berusaha mempertahankan posisi.

## Integrasi persetujuan dan log

Tidak ada kewajiban Focus dahulu. `AdaptationOffer` memakai AlertDialog dan menawarkan Focus, Assisted atau TIDAK. Tombol mode manual tersedia pada ADAPTIVE. NON_ADAPTIVE selalu DEFAULT, tetap boleh membuka bantuan standar. Detail aturan ada pada [aui-rule-base.md](aui-rule-base.md).

Event pembaca: READING_SECTION_CHANGED, READING_PRESENTATION_CHANGED, CONTEXTUAL_PANEL_OPENED/CLOSED, CONTEXTUAL_HELP_TOGGLED, TOOLTIP_OPENED, GLOSSARY_EXPANDED, OUTLINE_OPENED. OUTLINE_OPENED juga dicatat untuk navigasi pagination; tidak selalu berarti panel outline baru dibuka. Presentation change dapat berasal mount, bukan selalu transisi mode engine. Durasi mode berasal MINUTE_SUMMARY, bukan waktu perhatian pengguna ke panel.

## Sumber dan batas bukti

Berkas: `src/features/research/{material-reader,reading-position,contextual-help,lesson-section-body,learning-terms,learning}.tsx`, `contextual-content.ts`, `content.ts`, `src/features/aui/{adaptive-controls,adaptation-offer}.tsx`, `src/features/lms/{student-shell,student-header-actions}.tsx`.

Audit ini membaca source; tidak membuat screenshot atau menjalankan UI/browser test. Tata letak dan aksesibilitas yang dinyatakan adalah perilaku implementasi, bukan sertifikasi WCAG atau bukti penurunan ECL.
