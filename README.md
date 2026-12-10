# Arena UAS Fisika

Game kuis interaktif untuk persiapan UAS Fisika: 273 soal dari 14 topik (struktur kristal sampai dioda dan mekanika kuantum ala UAS).

Ada dua mode game: **Misi Lab Fisika** (petualangan di lab, 14 meja misi dengan laporan materi) dan **Lari Elektron** (runner 3 jalur, tabrak gerbang jawaban yang benar), plus mode kuis Latihan, Ujian, Review, dan Tantangan.

Buka `index.html` di browser, atau lewat GitHub Pages. Semua CSS, JS, dan bank soal ada di satu file. Progres tersimpan di localStorage browser.

## Mengubah soal
Bank soal ada di `src/data/01.js` sampai `14.js`, cerita dan laporan misi di `src/data/misi.js`, logika game di `src/game.js`. Setelah mengubah, jalankan `./build.sh` untuk membuat ulang `index.html`.
