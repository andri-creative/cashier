# Rancangan Halaman Admin

Dokumen ini menjelaskan posisi halaman untuk mengelola produk, kategori, dan data operasional toko. Rancangan ini belum berarti semua halaman tersebut sudah dibuat.

## Rekomendasi posisi

Manajemen produk dan kategori sebaiknya menjadi bagian **Admin/Manajemen**, terpisah dari halaman POS dan Pengaturan.

- **POS** dipakai kasir untuk mencari produk dan membuat transaksi. Tombol kategori di POS tetap berfungsi sebagai filter produk.
- **Admin/Manajemen** dipakai admin untuk menambah, mengubah, dan menonaktifkan produk atau kategori.
- **Pengaturan** dipakai untuk profil, keamanan akun, dan konfigurasi aplikasi/toko.

Jadi, CRUD produk dan kategori tidak ditempatkan di `/settings`. Keduanya mengelola data katalog toko, bukan preferensi akun.

## Peta URL

| URL | Halaman | Kegunaan |
| --- | --- | --- |
| `/pos` | Kasir POS | Membuat transaksi dan memilih produk. |
| `/admin` | Dashboard admin | Ringkasan jumlah produk, kategori, stok, dan stok menipis. |
| `/admin/products` | Daftar produk | Mencari, memfilter, dan melihat produk. |
| `/admin/products/create` | Tambah produk | Membuat produk baru. |
| `/admin/products/{id}/edit` | Ubah produk | Mengubah nama, harga, stok, foto, dan kategori. |
| `/admin/categories` | Daftar kategori | Mengelola kategori dan melihat jumlah produk di dalamnya. |
| `/admin/reports` | Laporan penjualan | Melihat ringkasan dan rincian penjualan untuk satu bulan kalender. |
| `/admin/categories/create` | Tambah kategori | Membuat kategori baru. |
| `/admin/categories/{id}/edit` | Ubah kategori | Mengubah nama, deskripsi, dan status kategori. |
| `/settings` | Ringkasan akun | Melihat ringkasan akun atau aktivitas. |
| `/settings/profile` | Profil | Mengubah profil admin/kasir. |
| `/settings/security` | Keamanan | Mengelola keamanan akun. |

Dashboard `/admin` boleh ditambahkan nanti jika perlu ringkasan operasional admin. Untuk versi awal, tautan Manajemen bisa langsung membuka `/admin/products` agar langkah admin lebih singkat.

## Posisi di navigasi

Tambahkan menu **Manajemen** yang menuju `/admin/products`. Di dalam area Admin, tampilkan navigasi:

1. Produk
2. Kategori
3. Inventaris (tahap berikutnya, bila stok membutuhkan halaman dan riwayat tersendiri)

Menu kategori yang sekarang ada di sidebar POS tidak perlu diganti. Menu itu adalah filter kasir. Beri label atau tooltip yang jelas pada ikon Manajemen supaya tidak tertukar dengan filter kategori.

Pengaturan tetap berada di menu tersendiri. Menu tersebut tidak mencampur daftar produk dengan profil atau keamanan akun.

## Isi halaman

### Daftar produk

- Judul **Produk** dan tombol **Tambah produk**.
- Pencarian nama atau SKU.
- Filter kategori dan status stok.
- Tabel/list berisi foto, nama, SKU, kategori, harga, stok, status, dan aksi Ubah.
- Aksi untuk menonaktifkan produk. Penghapusan permanen sebaiknya tidak menjadi aksi utama karena produk lama mungkin sudah dipakai transaksi.

### Form produk

Pisahkan form tambah dan ubah melalui halaman, tetapi gunakan komponen form yang sama. Field awal: nama, SKU, kategori, deskripsi, harga jual, harga sebelum diskon (opsional), stok, dan foto.

### Daftar kategori

- Judul **Kategori** dan tombol **Tambah kategori**.
- Daftar nama, jumlah produk, status aktif, dan aksi Ubah.
- Cegah penghapusan kategori yang masih dipakai produk; arahkan admin untuk memindahkan produk terlebih dahulu.

### Form kategori

Field awal: nama kategori, deskripsi (opsional), dan status aktif.

## Struktur file yang disarankan

Ikuti pola halaman Inertia yang sudah dipakai aplikasi:

```text
resources/js/
├── layouts/
│   └── AdminLayout.tsx
├── pages/
│   └── Admin/
│       ├── Products/
│       │   ├── Index.tsx
│       │   ├── Create.tsx
│       │   └── Edit.tsx
│       └── Categories/
│           ├── Index.tsx
│           ├── Create.tsx
│           └── Edit.tsx
└── features/
    └── admin/
        ├── products/
        │   └── components/
        │       └── ProductForm.tsx
        └── categories/
            └── components/
                └── CategoryForm.tsx
```

`AdminLayout.tsx` menyediakan navigasi Produk/Kategori yang dipakai bersama. Komponen form berada di feature masing-masing agar halaman Create dan Edit tidak menggandakan field.

Handler Rust dikelompokkan terpisah dari handler POS dan Settings:

```text
src/
├── routes/
│   └── admin.rs
└── http/handlers/
    └── admin/
        ├── mod.rs
        ├── products.rs
        └── categories.rs
```

Daftarkan rute admin dari `src/routes/web.rs`. Model produk dan kategori, relasi, serta migrasinya berada di `src/models/` dan `database/migrations/` sesuai pola proyek.

## Status implementasi sekarang

- `/pos` tersedia; katalog yang tampil berasal dari mock frontend.
- `/admin` tersedia sebagai dashboard katalog dan stok dengan data mock.
- `/admin/products` tersedia sebagai halaman daftar produk awal dengan pencarian dan filter kategori. Halaman memakai data mock dan sudah memakai layout/sidebar admin tersendiri.
- `/admin/categories` tersedia sebagai daftar kategori mock dengan pencarian dan jumlah produk per kategori.
- `/admin/reports` tersedia dengan pemilih bulan, ringkasan, grafik, dan rincian harian simulasi.
- `/settings`, `/settings/profile`, dan `/settings/security` sudah dipisah.
- CRUD produk/kategori dan penyimpanan katalog ke database belum tersedia.
- Struktur dan URL Admin di atas adalah rancangan untuk implementasi berikutnya.
