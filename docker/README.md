# Menjalankan aplikasi dengan Docker

Jalankan perintah dari folder utama proyek.

## 1. Siapkan file environment

```sh
cp docker/.env.example docker/.env
```

Buat application key:

```sh
cargo run --quiet -- key:generate --show
```

Salin key yang ditampilkan ke `APP_KEY` di `docker/.env`. Key biasanya berawalan `base64:`. Atur `APP_URL` dan `PORT` bila perlu. Contoh default memakai `http://localhost:8080`.

## 2. Build dan jalankan

```sh
docker compose --env-file docker/.env -f docker/compose.yaml up -d --build
```

Compose akan menjalankan migrasi, seeder default (`db:seed`), lalu memulai web app, queue worker, dan scheduler. Seeder default proyek membuat akun admin dan kasir serta role dan permission. Seeder berjalan lagi saat deploy berikutnya, tetapi fungsi yang ada memakai `first_or_create` agar data tidak diduplikasi. Database SQLite disimpan di volume Docker bernama `sqlite-data`.

Seeder proyek saat ini membuat akun awal dengan kredensial yang tertulis di `database/seeders/user.rs`. Ganti password tersebut sebelum aplikasi dibuka ke publik.

Buka aplikasi di:

```text
http://localhost:8080
```

## 3. Lihat status dan log

```sh
docker compose --env-file docker/.env -f docker/compose.yaml ps
docker compose --env-file docker/.env -f docker/compose.yaml logs -f app
```

Ganti `app` dengan `queue` atau `scheduler` untuk melihat log service tersebut. Tekan `Ctrl+C` untuk keluar dari tampilan log.

## 4. Hentikan atau jalankan ulang

Hentikan container:

```sh
docker compose --env-file docker/.env -f docker/compose.yaml down
```

Jalankan ulang setelah perubahan source:

```sh
docker compose --env-file docker/.env -f docker/compose.yaml up -d --build
```

Perintah `down` di atas mempertahankan volume SQLite. Jangan tambahkan `-v` kecuali memang ingin menghapus database.
