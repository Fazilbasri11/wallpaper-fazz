# Fazz Retro Pixel Deskboard

Live wallpaper dan deskboard desktop bernuansa retro pixel yang ringan dengan akuarium ikan interaktif, to-do list, catatan tempel, timer fokus, dan sinkronisasi Google Calendar.

## Cara Menjalankan

### Opsi 1: Dengan Server Lokal (disarankan untuk Sync Link iCal Google Calendar)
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
