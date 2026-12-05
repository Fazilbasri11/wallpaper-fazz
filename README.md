# Fazz Retro Pixel Deskboard

Live wallpaper dan deskboard desktop bernuansa retro pixel yang ringan dengan akuarium ikan interaktif, to-do list, catatan tempel, timer fokus, dan sinkronisasi Google Calendar.

## Cara Menjalankan

### Opsi Paling Ringan: Pakai `FazzWallpaper.exe` (Tanpa Lively Wallpaper)
1. Matikan Lively Wallpaper terlebih dahulu (jika sedang berjalan).
2. Jalankan `exe\FazzWallpaper.exe`.
3. Klik kanan ikon **Fazz Wallpaper** di **System Tray** (pojok kanan bawah dekat jam Windows) untuk:
   - **Ganti URL / Tema...** (atau klik dua kali ikon tray): ganti ke URL tema lain kapan saja atau pilih file `.html` lokal; riwayat URL otomatis tersimpan di dropdown.
   - **Reload Tema Sekarang**: muat ulang tanpa cache agar update dari GitHub Pages langsung tampil.
   - **Mode Interaktif vs Mode Belakang Ikon**: default di *Mode Interaktif* agar ikan, to-do, kalender, dan stiker bisa langsung diklik dan diketik tanpa menutupi aplikasi lain.
   - **Jalankan Otomatis Saat Windows Menyala**: aktifkan auto-start Windows dalam satu klik.

### Opsi Alternatif: Dengan Server Lokal (untuk Sync Link iCal Google Calendar)
1. Klik dua kali `start-wallpaper.bat` (atau jalankan `node server.mjs`).
2. Buka `http://127.0.0.1:4173` di browser atau masukkan URL tersebut ke **Lively Wallpaper** (+ Add Wallpaper -> Enter URL).

### Opsi 2: Buka Langsung File HTML
- Tarik `index.html` ke **Lively Wallpaper** atau buka langsung di browser.
- Pada mode `file://`, sinkronisasi Google Calendar bisa menggunakan **Import File `.ics`** atau **Google Calendar API Key + Calendar ID** (untuk kalender publik).

## Cara Mengambil Link Rahasia Google Calendar (.ics)
1. Buka Google Calendar di web.
2. Klik ikon gerigi (**Settings**).
3. Di menu kiri, pilih kalender kamu di bawah **Settings for my calendars**.
4. Gulir ke bagian **Integrate calendar** dan salin **Secret address in iCal format**.
5. Klik tombol **Sync** pada widget kalender di deskboard, tempel link tersebut, lalu klik **Sync Link iCal**.
