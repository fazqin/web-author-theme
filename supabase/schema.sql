-- =====================================================================
-- Portfolio schema (Supabase / PostgreSQL)
-- Jalankan SEKALI di Supabase Dashboard -> SQL Editor. Aman dijalankan ulang.
-- Letakkan juga salinannya di repo: supabase/schema.sql
-- =====================================================================

-- 1. Helper ------------------------------------------------------------

-- Admin ditentukan dari app_metadata di JWT (tidak bisa diubah oleh user sendiri).
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Tabel -------------------------------------------------------------

-- Pengaturan situs (singleton): SEO default, teks contact & footer
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  site_name text not null default '',
  tagline text,
  meta_title text,
  meta_description text,
  og_image_url text,
  hero_video_url text,
  contact_heading text,
  contact_text text,
  footer_text text,
  updated_at timestamptz not null default now()
);

alter table public.site_settings add column if not exists hero_video_url text;

-- Biodata (singleton)
-- facts: [{"label":"Berbasis di","value":"Jakarta"}, ...]
create table if not exists public.profile (
  id int primary key default 1 check (id = 1),
  full_name text not null default '',
  headline text,
  short_bio text,
  long_bio_md text,
  location text,
  avatar_url text,
  cv_url text,
  available_for_work boolean not null default true,
  facts jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Tech stack (dikelompokkan lewat kolom category)
-- icon_slug = slug Simple Icons (mis. 'python'); icon_url = ikon upload sendiri (opsional)
create table if not exists public.tech_stack (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Other',
  icon_slug text,
  icon_url text,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Project catalog
-- metrics: [{"label":"F1-score","value":"0.91"}, ...]
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text,
  description_md text,
  cover_url text,
  category text,
  tags text[] not null default '{}',
  metrics jsonb not null default '[]'::jsonb,
  demo_url text,
  repo_url text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Link kontak & sosial (kind: email | linkedin | github | kaggle | x | instagram | link)
create table if not exists public.contact_links (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  kind text not null default 'link',
  url text not null,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Artikel (konten Markdown)
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  content_md text not null default '',
  cover_url text,
  cover_alt text,
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  seo_title text,
  seo_description text,
  reading_minutes int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists articles_status_published_idx
  on public.articles (status, published_at desc);

-- 3. RLS (admin penuh) + trigger updated_at ---------------------------

do $$
declare
  t text;
begin
  foreach t in array array['site_settings', 'profile', 'tech_stack', 'projects', 'contact_links', 'articles']
  loop
    execute format('alter table public.%I enable row level security', t);

    execute format('drop policy if exists "admin all" on public.%I', t);
    execute format(
      'create policy "admin all" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      t
    );

    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t
    );
  end loop;
end
$$;

-- 4. RLS baca publik (hanya data yang boleh tampil) -------------------

drop policy if exists "public read" on public.site_settings;
create policy "public read" on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists "public read" on public.profile;
create policy "public read" on public.profile
  for select to anon, authenticated using (true);

drop policy if exists "public read" on public.tech_stack;
create policy "public read" on public.tech_stack
  for select to anon, authenticated using (is_visible);

drop policy if exists "public read" on public.contact_links;
create policy "public read" on public.contact_links
  for select to anon, authenticated using (is_visible);

drop policy if exists "public read" on public.projects;
create policy "public read" on public.projects
  for select to anon, authenticated using (is_published);

drop policy if exists "public read" on public.articles;
create policy "public read" on public.articles
  for select to anon, authenticated
  using (status = 'published' and published_at is not null and published_at <= now());

-- 5. Storage: bucket publik, hanya admin yang boleh tulis/hapus ------

insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

drop policy if exists "portfolio-media admin all" on storage.objects;
create policy "portfolio-media admin all" on storage.objects
  for all to authenticated
  using (bucket_id = 'portfolio-media' and public.is_admin())
  with check (bucket_id = 'portfolio-media' and public.is_admin());

-- 6. Seed baris singleton ---------------------------------------------

insert into public.site_settings (id) values (1) on conflict (id) do nothing;
insert into public.profile (id) values (1) on conflict (id) do nothing;

-- 7. JADIKAN AKUN KAMU ADMIN (jalankan terpisah, SETELAH membuat user) --
-- Buat user lewat Dashboard -> Authentication -> Users -> Add user (email + password).
-- Lalu ganti email di bawah, hapus tanda komentar, jalankan. Logout/login ulang agar JWT baru.
--
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
-- where email = 'EMAIL_KAMU@example.com';
