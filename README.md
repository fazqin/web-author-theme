# Portfolio

Website portofolio dan CMS admin menggunakan Next.js dan Supabase.

## Menjalankan lokal

1. Instal dependensi dengan `npm ci`.
2. Buat `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=ANON_KEY
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. Siapkan tabel dan bucket menggunakan `supabase/schema.sql`. Pastikan grant dan kebijakan RLS tabel serta Storage sesuai kebutuhan; jangan menyimpan service role key di variabel publik.
4. Jalankan `npm run dev`, lalu buka `http://localhost:3000`. Admin tersedia di `/admin`.

## Menjadikan akun admin

Buat akun melalui Supabase Dashboard → Authentication → Users. Di SQL Editor, jalankan perintah berikut setelah mengganti email dengan email akun yang tepat:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'EMAIL_KAMU@example.com';
```

Logout dan login kembali agar JWT memuat peran baru. Jangan aktifkan pendaftaran publik tanpa kebijakan akses yang sesuai.

## Deploy ke Vercel

1. Impor repository ke Vercel sebagai proyek Next.js.
2. Atur `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `NEXT_PUBLIC_SITE_URL` pada environment Vercel. Gunakan URL publik deployment untuk `NEXT_PUBLIC_SITE_URL`, tanpa garis miring terakhir.
3. Deploy, lalu periksa halaman publik, `/admin`, login, upload, sitemap, dan RSS. Atur URL situs dan redirect Supabase Auth sesuai domain deployment jika digunakan.

Pemeriksaan lokal: `npx tsc --noEmit`, `npm run lint`, dan `npm run build`.
