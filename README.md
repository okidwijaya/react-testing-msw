# Data Table App

Aplikasi tabel manajemen user berbasis React. Menampilkan daftar user dari API dalam sebuah data grid, dengan aksi lihat detail dan hapus user. Project ini dibuat untuk menunjukkan praktik **unit testing dan component testing di frontend**.

## Tech Stack

| Kebutuhan         | Library                             |
| ----------------- | ----------------------------------- |
| UI framework      | React + TypeScript                  |
| Build tool        | Vite                                |
| Komponen UI       | Material UI (MUI) + MUI X Data Grid |
| Test runner       | Vitest                              |
| Component testing | React Testing Library + user-event  |
| Mock API          | MSW (Mock Service Worker)           |
| Environment test  | jsdom                               |

## Fitur

- Menampilkan daftar user dalam data grid dengan pagination (server-side)
- Quick filter, sort, dan toolbar bawaan data grid
- Dialog detail user (View Details)
- Dialog konfirmasi hapus user, dengan state loading dan penanganan error
- Pesan error saat API gagal (fetch maupun delete)

## Menjalankan Project

```bash
# install dependency
npm install

# jalankan dev server
npm run dev

# jalankan semua test sekali
npx vitest run

# mode watch (jalan ulang otomatis saat file berubah)
npx vitest

# jalankan satu file atau satu test
npx vitest run src/components/DataGridUser.test.tsx
npx vitest run -t "should delete user after confirmation"

# coverage report
npx vitest run --coverage
```

## Struktur Folder

```
src/
├── components/
│   ├── DataGridUser.tsx        # komponen utama: grid + dialog
│   ├── DataGridUser.test.tsx   # component test
│   ├── UserColumns.tsx         # definisi kolom dan aksi
│   └── UserColumn.test.ts      # unit test definisi kolom
├── services/
│   ├── userServices.ts         # pemanggilan API (getUsers, deleteUser)
│   └── userServices.test.ts    # test service layer
├── types/
│   └── user.ts                 # tipe data User
├── utils/
│   ├── formatName.ts
│   └── formatName.test.ts
└── tests/
    ├── setup.ts                # setup global test (lifecycle MSW)
    └── mocks/
        ├── handlers.ts         # handler API palsu
        └── server.ts           # MSW server
```

## Strategi Testing

Test dibagi per lapisan, dari yang paling kecil ke yang paling mendekati perilaku user.

### 1. Unit test: `formatName.test.ts`

Menguji fungsi murni. Input tertentu harus menghasilkan output tertentu.

### 2. Service test: `userServices.test.ts`

Menguji lapisan API tanpa server asli (request dicegat MSW):

- `getUsers` mengembalikan data dan `meta.total` dengan benar
- `getUsers` melempar error yang jelas saat API gagal
- `deleteUser` berhasil, dan melempar error saat API mengembalikan 404

### 3. Unit test konfigurasi: `UserColumn.test.ts`

Menguji definisi kolom data grid:

- urutan dan nama field kolom
- header kolom
- kolom status bertipe boolean
- kolom actions berisi "View Details" dan "Delete User"
- klik aksi memanggil callback `onView` / `onDelete` dengan user yang dipilih

### 4. Component test: `DataGridUser.test.tsx`

Merender komponen utuh dan mensimulasikan interaksi user sungguhan:

| Skenario              | Yang diverifikasi                            |
| --------------------- | -------------------------------------------- |
| Fetch berhasil        | Data user tampil di grid                     |
| Fetch gagal (500)     | Pesan error tampil                           |
| Buka detail           | Dialog detail terbuka dengan data yang benar |
| Buka konfirmasi hapus | Dialog hapus dan peringatan tampil           |
| Batal hapus           | Dialog tertutup, data tetap ada              |
| Hapus berhasil        | Baris hilang dari grid                       |
| Hapus gagal (500)     | Pesan error tampil, data tetap ada           |

### Prinsip yang dipakai

- **Test perilaku, bukan implementasi.** Elemen dicari lewat role dan teks yang terlihat user (`getByRole`, `findByText`), bukan class CSS atau struktur internal.
- **API dipalsukan di level jaringan (MSW).** Kode service asli tetap ikut teruji, hanya server-nya yang diganti.
- **Tiap test berdiri sendiri.** Handler di-reset setelah setiap test (`server.resetHandlers()`), dan mock di-clear lewat `clearMocks` di `vite.config.ts`.
- **Async ditunggu dengan benar.** Memakai `findBy*` dan `waitFor`, karena animasi dialog MUI membuat elemen tidak langsung hilang dari DOM.

## Catatan Teknis

- Tombol menu aksi di data grid memiliki label bawaan MUI `"more"`. Test bergantung pada label ini, jadi bisa perlu disesuaikan saat upgrade MUI X.
- Saat dialog terbuka, MUI memberi `aria-hidden` pada konten di belakangnya. Untuk mengecek isi grid pada kondisi itu, query memakai `{ hidden: true }`.

## Keterbatasan yang Diketahui

Project ini belum siap production. Yang belum dikerjakan:

- Filter dan sort masih `client` padahal pagination `server`, sehingga di data besar filter hanya berlaku pada halaman yang tampil
- Request lama belum benar-benar dibatalkan (`AbortController` belum meneruskan `signal` ke service)
- Aksi Edit dan Toggle Status masih placeholder (`console.log`)
- Belum ada autentikasi, otorisasi, atau penanganan sesi
- Data mock hanya 1 user, belum ada skenario banyak halaman atau data kosong
- Belum ada E2E test, CI pipeline, dan coverage threshold

## Rencana Pengembangan

1. Server-side filter dan sort, beserta test parameter query yang dikirim ke API
2. Data mock lebih realistis (banyak user, banyak halaman)
3. CI (GitHub Actions): lint, typecheck, dan `vitest run --coverage` di setiap pull request
4. E2E test (Playwright) untuk alur utama
5. Implementasi Edit dan Toggle Status beserta test-nya
