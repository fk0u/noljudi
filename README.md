# NolJudi - Anti Judi Online Platform

Platform komprehensif untuk memberantas judi online di Indonesia, terdiri dari Web App edukasi & pelaporan, serta Chrome Extension untuk pemblokiran aktif.

## Struktur Project

- `/backend`: Laravel 11 API (Sanctum, Queue, MySQL)
- `/frontend`: React 18 SPA (Vite, Tailwind, TanStack Query)
- `/extension`: Chrome Extension Manifest V3 (React, Vite)

## Cara Install & Menjalankan (tanpa Docker)

### Prasyarat
- PHP 8.2+, Composer
- MySQL 8+ (buat database `noljudi`)
- Node.js 18+ (untuk frontend & extension)

### 1) Backend Laravel
```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
```
Env penting:
- `DB_HOST=127.0.0.1` (atau host DB Anda)
- `QUEUE_CONNECTION=sync` (default, tanpa worker)
- `CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,chrome-extension://*`

### 2) Frontend React (Vite)
```bash
cd frontend
cp .env.example .env   # VITE_API_URL default http://localhost:8000/api
npm install
npm run dev -- --host --port 5173
```

### 3) Chrome Extension (Manifest V3)
```bash
cd extension
cp .env.example .env   # VITE_API_URL default http://localhost:8000/api
npm install
npm run build
```
Load ke Chrome:
1. Buka `chrome://extensions`
2. Aktifkan "Developer mode"
3. "Load unpacked" → pilih folder `extension/dist`

### (Opsional) Docker
Masih tersedia `docker-compose.yml` bila ingin memakai container (api, mysql, queue, frontend). Jalankan `docker-compose up -d` lalu migrasi dengan `docker exec -it noljudi-api php artisan migrate --seed`.

### 4. Endpoint Utama
- `POST /api/check-domain` — cek domain → `{ is_gambling, reason, category, source }`
- `GET /api/blacklist?page=1&search=` — daftar blacklist dengan pagination
- `POST /api/blacklist` — tambah domain (body: domain, category?, source?)
- `GET /api/blacklist/export` — unduh CSV
- `POST /api/blacklist/sync` — feed sinkronisasi extension
- `POST /api/block-log` — catat event block/redirect

## Fitur Utama

### Web App
- **Cek Situs**: Verifikasi apakah sebuah domain terindikasi judi.
- **Blacklist**: Daftar lengkap situs terlarang dengan filter kategori.
- **Edukasi**: Informasi bahaya judi dan link bantuan.

### Extension
- **Auto Block**: Otomatis redirect situs judi ke halaman peringatan.
- **Sync**: Sinkronisasi database blacklist dari server secara berkala.
- **Status**: Indikator keamanan saat browsing.

## Tech Stack
- **Backend**: Laravel 11, MySQL
- **Frontend**: React, TailwindCSS, TanStack Query
- **Extension**: Chrome Manifest V3, DeclarativeNetRequest API

### Privacy
- Tidak melacak riwayat lengkap, hanya mencatat domain yang diblokir (jika endpoint `block-log` dipakai)
- Data sinkronisasi disimpan di `chrome.storage.sync`

## License
MIT
