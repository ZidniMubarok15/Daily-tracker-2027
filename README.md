# Daily Tracker 2027

Aplikasi pelacak harian satu halaman (HTML, CSS, JavaScript), bertema cokelat, dengan target kegiatan, refleksi diri, kutipan, rekap, dan kalender.

## Cara menjalankan

1. Simpan `index.html` di satu folder.
2. Buka file tersebut di browser (Chrome, Edge, Firefox, atau Safari). Tidak perlu server atau instalasi.
3. Untuk membagikannya secara online, unggah `index.html` ke layanan hosting statis apa pun (misalnya GitHub Pages atau Netlify).

Data disimpan di penyimpanan browser (`localStorage`) pada perangkat yang sama. Membuka aplikasi dari browser lain atau perangkat lain akan mulai dari data kosong.

## Struktur halaman

- **Halaman awal:** judul, jam format 24 jam, tanggal hijriah, dan tombol **Survive mode**. Saat tombol ditekan, terdengar suara meong.
- **Halaman pilihan:** empat folder biru (Target, Kutipan, Rekap, Kalender) yang bergoyang pelan dan mengambang saat diketuk.
- **Target:** kalender tangki air di bagian atas (air naik sesuai progres harian), daftar kegiatan tanpa batas jumlah, pilihan mood (super bahagia, bahagia, normal, jelek), dan kartu refleksi diri.
- **Kutipan:** satu kutipan harian dari hadis atau tasawuf dengan rujukan (tanpa teks Arab), serta biografi satu sahabat dan satu imam untuk bulan berjalan.
- **Rekap:** diagram lingkaran kegiatan untuk rentang 7 atau 30 hari. Ketuk warna untuk melihat persentase goal yang sudah selesai. Di bawahnya ada jejak refleksi, rekap biografi bulanan, dan grafik mood bulan ini.
- **Kalender:** kalender nasional (Masehi) dan hijriah dalam satu bulan, dengan hari besar nasional dan hijriah yang ditandai.

Musik latar ringan diputar di halaman Target, Kutipan, Rekap, dan Kalender, lalu berhenti saat kembali ke halaman awal atau halaman pilihan.

## Struktur data (di localStorage, kunci `dt2027`)

- `tasks`: daftar kegiatan `{id, n, c, ico}`.
- `names`: salinan nama kegiatan, supaya rekap tetap menampilkan kegiatan yang sudah dihapus.
- `log`: kegiatan yang tercentang per tanggal, format `"YYYY-MM-DD": [id, ...]`.
- `mood`: mood per tanggal.
- `journal`: refleksi diri per tanggal, format `{r: "teks"}`.
- `loc`: pengaturan wilayah yang sekarang tidak dipakai lagi di halaman awal.

## Catatan

- **Font Etna** tidak dimuat dari server. Jika tidak terpasang di perangkat, judul akan memakai font cadangan. Fredoka dan EB Garamond dimuat dari Google Fonts, sehingga butuh koneksi internet saat pertama kali dibuka.
- **Suara** (meong dan musik latar) dibuat dengan Web Audio API, bukan berkas audio. Untuk mengganti dengan rekaman sendiri, ganti fungsi `mew()`, `chime()`, dan `playArab()` dengan pemutar audio biasa.
- **Musik "Yalla Yalla"** belum dimasukkan. Untuk memakainya, sediakan berkas mp3 lagu tersebut dan putar dengan elemen `<audio>`, sesuai hak penggunaannya.
- **Tanggal hijriah** memakai kalender Umm al-Qura bawaan browser. Hari besar bisa berbeda satu hari dari penetapan resmi.
- **Waktu salat** sudah dihapus dari halaman awal atas permintaan. Fungsi `sunTimes()` masih ada di kode jika nanti dibutuhkan.
- **Biografi** berisi 8 sahabat dan 4 imam. Tanggal dan tempat lahir-wafat adalah perkiraan. Periksa ulang dengan sumber rujukan sebelum dipakai untuk tulisan resmi.
- **Kutipan** berisi 4 entri. Tambahkan entri baru ke array `Q` di dalam skrip.
- Di dalam kode masih ada beberapa fungsi lama yang tidak dipanggil (misalnya `renderRecapOld`, `bioMonthlyOld`, `chimeOld`). Boleh dihapus untuk merapikan kode.

## Struktur berkas

```
daily-tracker-2027/
├── index.html   # seluruh aplikasi (HTML + CSS + JavaScript)
└── README.md    # dokumen ini
```
