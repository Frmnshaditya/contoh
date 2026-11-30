# Panduan Menghubungkan Undangan ke Google Spreadsheet

Website undangan ini sudah terhubung secara arsitektur ke Google Spreadsheet melalui Google Apps Script (`src/services/appsScriptApi.ts`). Ikuti langkah berikut agar seluruh data tamu, RSVP, ucapan guestbook, status QR check-in, dan transaksi gift tersimpan otomatis di Google Sheets Anda.

## 1. Pasang Apps Script di Google Spreadsheet
1. Buat atau buka **Google Spreadsheet** baru Anda.
2. Klik menu **Extensions → Apps Script**.
3. Hapus isi default di `Code.gs`, lalu salin-tempel seluruh isi file `google-apps-script/Code.gs`.
4. Klik tombol **Save** (ikon disket).

## 2. Inisialisasi Struktur Tab Otomatis
1. Pada toolbar Apps Script, pilih fungsi **`setupSheets`**, lalu klik **Run**.
2. Setujui izin akses Google Spreadsheet saat diminta pertama kali.
3. Spreadsheet Anda otomatis memiliki 4 tab lengkap dengan header:
   - `Guests` (daftar tamu, kuota, token, status `checkedIn`, nomor meja)
   - `RSVP` (konfirmasi kehadiran & jumlah tamu)
   - `Guestbook` (ucapan tamu; ubah kolom `status` ke `pending` jika ingin moderasi manual)
   - `Gifts` (catatan transaksi Midtrans & status pembayaran)

## 3. (Opsional) Konfigurasi Midtrans untuk Digital Wedding Gift
1. Di Apps Script, buka **Project Settings** (ikon gerigi) → **Script Properties**.
2. Tambahkan properti berikut:
   - `MIDTRANS_SERVER_KEY` = Server Key Midtrans Anda (`SB-Mid-server-...` untuk Sandbox atau `Mid-server-...` untuk Production)
   - `MIDTRANS_IS_PRODUCTION` = `false` (atau `true` saat live)

## 4. Deploy sebagai Web App
1. Klik **Deploy → New deployment**.
2. Pilih tipe **Web app**.
3. Atur **Execute as**: `Me`.
4. Atur **Who has access**: `Anyone`.
5. Klik **Deploy**, lalu salin **Web App URL** (`https://script.google.com/macros/s/.../exec`).

## 5. Hubungkan ke Aplikasi Frontend
Tambahkan URL Web App tersebut ke environment variable aplikasi (`.env` atau panel Secrets/Environment):

```env
VITE_APPS_SCRIPT_API_URL="https://script.google.com/macros/s/ID_DEPLOYMENT_ANDA/exec"
VITE_APP_MODE="production"
```

Setelah variabel diisi dan server dimulai ulang, aplikasi otomatis beralih dari mode mock lokal ke Google Spreadsheet secara real-time.
