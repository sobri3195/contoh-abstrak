# CRUD React + Vite + Google Spreadsheet

Aplikasi CRUD sederhana siap deploy dengan frontend React + Vite + Tailwind CSS, Google Apps Script sebagai backend API, dan Google Spreadsheet sebagai database.

## Struktur folder project

```text
.
├── gas/
│   └── Code.gs                 # Backend API Google Apps Script
├── src/
│   ├── components/
│   │   ├── ContactForm.jsx     # Komponen form tambah/edit
│   │   └── ContactTable.jsx    # Komponen tabel data
│   ├── services/
│   │   └── api.js              # Fetch API ke endpoint Apps Script
│   ├── styles/
│   │   └── index.css           # Tailwind CSS entrypoint
│   ├── App.jsx                 # State CRUD dan layout utama
│   └── main.jsx                # React entrypoint
├── .env.example                # Contoh environment variable
├── .env.local.example          # Contoh file .env.local untuk development
├── eslint.config.js            # Konfigurasi ESLint
├── index.html
├── package.json
└── vite.config.js
```

## Fitur

- Tambah data kontak.
- Lihat data kontak dari Google Spreadsheet.
- Edit data kontak berdasarkan `id`.
- Hapus data kontak berdasarkan `id`.
- Field database: `id`, `nama`, `email`, `no_hp`, `alamat`, `created_at`, `updated_at`.
- Semua operasi menggunakan satu endpoint Google Apps Script dengan parameter `action`.

## 1. Setup Google Spreadsheet

1. Buka [Google Sheets](https://sheets.google.com) dan buat spreadsheet baru.
2. Beri nama spreadsheet, misalnya `crud-react-gas`.
3. Buat sheet bernama `contacts`.
4. Isi baris pertama dengan header berikut:

   ```text
   id | nama | email | no_hp | alamat | created_at | updated_at
   ```

5. Google Apps Script juga akan membuat atau memperbaiki header otomatis jika sheet masih kosong.

### Cara mendapatkan Spreadsheet ID

Spreadsheet ID ada di URL Google Sheets:

```text
https://docs.google.com/spreadsheets/d/SPREADSHEET_ID_ANDA/edit#gid=0
```

Salin bagian di antara `/d/` dan `/edit`. Contoh:

```text
https://docs.google.com/spreadsheets/d/1AbCDefGhIjKlmNoPqRstUvWxYz1234567890/edit#gid=0
```

Spreadsheet ID-nya adalah:

```text
1AbCDefGhIjKlmNoPqRstUvWxYz1234567890
```

## 2. Setup dan deploy Google Apps Script

1. Dari spreadsheet, klik **Extensions** → **Apps Script**.
2. Hapus kode default di file `Code.gs`.
3. Salin seluruh kode dari `gas/Code.gs` ke editor Apps Script.
4. Ubah konstanta berikut dengan Spreadsheet ID Anda:

   ```js
   const SPREADSHEET_ID = 'ISI_DENGAN_SPREADSHEET_ID_ANDA';
   ```

5. Klik **Save**.
6. Klik **Run** pada fungsi apa pun, misalnya `doGet`, untuk memicu authorization pertama kali.
7. Ikuti proses authorization Google sampai selesai.

### Publish Apps Script sebagai Web App

1. Klik **Deploy** → **New deployment**.
2. Klik ikon gear atau **Select type** → pilih **Web app**.
3. Isi deskripsi, misalnya `CRUD API v1`.
4. Pada **Execute as**, pilih **Me** agar script berjalan dengan akses akun Anda ke spreadsheet.
5. Pada **Who has access**, pilih **Anyone** agar frontend Vercel bisa memanggil endpoint tanpa login Google.
6. Klik **Deploy**.
7. Salin **Web app URL**. Formatnya seperti:

   ```text
   https://script.google.com/macros/s/DEPLOYMENT_ID/exec
   ```

> Catatan: setiap kali mengubah kode Apps Script, buat deployment baru atau edit deployment yang sudah ada agar perubahan aktif di URL web app.

## 3. Menjalankan frontend secara lokal

Install dependency:

```bash
npm install
```

Buat file `.env.local` di root project:

```env
VITE_GAS_API_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

Jalankan development server:

```bash
npm run dev
```

Buka URL lokal yang ditampilkan Vite, biasanya `http://localhost:5173`.

### Jika muncul error `VITE_GAS_API_URL belum diatur`

Error ini berarti Vite belum menemukan URL Google Apps Script di environment variable frontend. Ikuti langkah berikut:

1. Pastikan file bernama tepat `.env.local` berada di root project, sejajar dengan `package.json`.
2. Isi file tersebut dengan URL Web App Google Apps Script yang berakhiran `/exec`:

   ```env
   VITE_GAS_API_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
   ```

3. Jangan memakai tanda kutip kecuali URL memang membutuhkannya, dan jangan menambahkan spasi sebelum atau sesudah `=`.
4. Hentikan development server, lalu jalankan ulang `npm run dev` karena Vite membaca ulang `.env.local` saat server dimulai.
5. Jika menjalankan hasil build production, pastikan environment variable sudah diisi sebelum menjalankan `npm run build`.

## 4. Deploy frontend ke Vercel

1. Push project ini ke GitHub/GitLab/Bitbucket.
2. Buka [Vercel](https://vercel.com) dan klik **Add New** → **Project**.
3. Import repository project.
4. Framework preset akan terdeteksi sebagai **Vite**.
5. Build command: `npm run build`.
6. Output directory: `dist`.
7. Tambahkan environment variable:
   - Key: `VITE_GAS_API_URL`
   - Value: URL Web App Google Apps Script, misalnya `https://script.google.com/macros/s/DEPLOYMENT_ID/exec`
8. Klik **Deploy**.

### Cara mengatur `VITE_GAS_API_URL` di Vercel

- Saat import project: buka bagian **Environment Variables**, isi `VITE_GAS_API_URL`, lalu deploy.
- Untuk project yang sudah dibuat: buka **Project Settings** → **Environment Variables** → tambahkan `VITE_GAS_API_URL` untuk environment Production/Preview/Development yang diperlukan.
- Setelah mengubah environment variable, lakukan redeploy agar Vite memasukkan nilai terbaru ke bundle frontend.

## 5. Cara mengatasi error CORS

Google Apps Script Web App paling aman dipanggil dari browser dengan request sederhana agar tidak memicu preflight `OPTIONS`. Project ini sudah melakukan hal tersebut di `src/services/api.js` dengan:

```js
headers: {
  'Content-Type': 'text/plain;charset=utf-8',
}
```

Tips jika masih terjadi error CORS:

1. Pastikan URL yang dipakai adalah URL `/exec`, bukan `/dev`.
2. Pastikan deployment Web App diset **Who has access: Anyone**.
3. Jangan gunakan header custom seperti `Authorization`, `X-API-Key`, atau `Content-Type: application/json` dari frontend karena dapat memicu preflight.
4. Gunakan `POST` dengan body JSON string dan content type `text/plain`, seperti implementasi di project ini.
5. Jika baru mengubah setting deployment, redeploy Apps Script dan update `VITE_GAS_API_URL` jika URL berubah.

## 6. Format request API

Semua operasi dikirim ke endpoint yang sama dengan field `action`.

### Read

```json
{
  "action": "read"
}
```

### Create

```json
{
  "action": "create",
  "data": {
    "nama": "Budi",
    "email": "budi@example.com",
    "no_hp": "081234567890",
    "alamat": "Jakarta"
  }
}
```

### Update

```json
{
  "action": "update",
  "id": "uuid-data",
  "data": {
    "nama": "Budi Santoso",
    "email": "budi@example.com",
    "no_hp": "081234567890",
    "alamat": "Bandung"
  }
}
```

### Delete

```json
{
  "action": "delete",
  "id": "uuid-data"
}
```

## 7. Response JSON dari Apps Script

Response sukses:

```json
{
  "success": true,
  "message": "Data berhasil dibaca.",
  "data": [],
  "statusCode": 200
}
```

Response gagal:

```json
{
  "success": false,
  "message": "Field nama wajib diisi.",
  "data": null,
  "statusCode": 500
}
```
