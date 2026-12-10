# Search Autocomplete Lab

Fokus proyek ini hanya Tugas 2: search autocomplete menggunakan Vue 3, Pinia, dan Tailwind CSS.

## Jalankan

```sh
npm install
npm run dev
```

Vite menyediakan mock development `GET /api/search?q=...`. Kata kunci `error` menghasilkan respons gagal untuk mencoba error state. Ganti mock di `vite.config.js` dengan API aplikasi saat integrasi.

## Implementasi

- Debounce 300 ms, hasil maksimal 8, AbortController, dan request sequence guard.
- Navigasi ArrowUp/ArrowDown, Enter, Escape, serta combobox/listbox/option ARIA.
- Logic reusable berada pada Pinia setup store `useSearchStore`; store ini sengaja berbagi query antar consumer.
- Halaman memuat demo langsung dan jawaban untuk state/race condition, accessibility, serta trade-off reuse.

## Scripts

- `npm run dev` — jalankan development server
- `npm run build` — buat production build
- `npm run preview` — preview production build
