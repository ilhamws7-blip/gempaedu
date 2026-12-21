-- =========================================================
-- GempaEdu — Skema PostgreSQL untuk Supabase
-- Jalankan seluruh file ini di Supabase Dashboard → SQL Editor.
-- Semua tabel memakai RLS (Row Level Security).
-- =========================================================

-- ---------------------------------------------------------
-- 1. MATERI EDUKASI
-- ---------------------------------------------------------
create table if not exists public.materials (
  id          integer primary key,
  slug        text not null unique,
  title       text not null,
  category    text not null default 'pengertian',
  level       text not null default 'Dasar',
  duration    integer not null default 10,
  icon        text not null default 'activity',
  featured    boolean not null default false,
  summary     text not null default '',
  content     text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------
-- 2. DIALOG SIMULASI
-- ---------------------------------------------------------
create table if not exists public.dialogues (
  id            integer primary key,
  character_id  text not null default 'guru',
  action        text not null default 'EXPLAIN',
  text          text not null default '',
  choices       jsonb not null default '[]'::jsonb
);

-- ---------------------------------------------------------
-- 3. KARAKTER SIMULASI
-- ---------------------------------------------------------
create table if not exists public.characters (
  id        text primary key,
  name      text not null,
  role      text not null default 'SISWA',
  color     text not null default '#38bdf8',
  shirt     text not null default '#1d63c9',
  skin      text not null default '#e8b58c',
  position  jsonb not null default '[0, 0, 0]'::jsonb,
  facing    numeric not null default 0
);

-- ---------------------------------------------------------
-- 4. PROGRES BELAJAR (per perangkat, tanpa login)
-- ---------------------------------------------------------
create table if not exists public.lesson_progress (
  id            uuid primary key default gen_random_uuid(),
  device_id     uuid not null default gen_random_uuid(),
  slug          text not null,
  completed_at  timestamptz not null default now(),
  unique (device_id, slug)
);

-- ---------------------------------------------------------
-- 5. PESAN KONTAK
-- ---------------------------------------------------------
create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null,
  subject     text not null default '',
  message     text not null,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------
-- 6. PENGATURAN APLIKASI (key/value)
-- ---------------------------------------------------------
create table if not exists public.app_settings (
  key         text primary key,
  value       jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------
-- ROW LEVEL SECURITY
-- ---------------------------------------------------------
alter table public.materials        enable row level security;
alter table public.dialogues        enable row level security;
alter table public.characters       enable row level security;
alter table public.lesson_progress  enable row level security;
alter table public.contact_messages enable row level security;
alter table public.app_settings     enable row level security;

-- Materi, dialog, karakter: publik boleh baca, admin login boleh tulis.
create policy "materials_public_read"  on public.materials  for select using (true);
create policy "materials_admin_write"  on public.materials  for all    using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "dialogues_public_read"  on public.dialogues  for select using (true);
create policy "dialogues_admin_write"  on public.dialogues  for all    using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "characters_public_read" on public.characters for select using (true);
create policy "characters_admin_write" on public.characters for all    using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Progres belajar: anonim boleh simpan per perangkat (mode demo).
create policy "progress_public_read"   on public.lesson_progress for select using (true);
create policy "progress_public_write"  on public.lesson_progress for insert with check (true);
create policy "progress_public_delete" on public.lesson_progress for delete using (true);

-- Pesan kontak: siapa pun boleh kirim, hanya admin yang boleh baca.
create policy "contact_public_insert"  on public.contact_messages for insert with check (true);
create policy "contact_admin_read"     on public.contact_messages for select using (auth.role() = 'authenticated');

-- Pengaturan: publik baca, admin tulis.
create policy "settings_public_read"   on public.app_settings for select using (true);
create policy "settings_admin_write"   on public.app_settings for all    using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ---------------------------------------------------------
-- 7. INDEX
-- ---------------------------------------------------------
create index if not exists materials_category_idx   on public.materials (category);
create index if not exists materials_featured_idx   on public.materials (featured);
create index if not exists progress_device_idx      on public.lesson_progress (device_id);
create index if not exists contact_created_idx      on public.contact_messages (created_at desc);

-- ---------------------------------------------------------
-- 8. ADMIN PERTAMA
-- Buat user di Supabase Dashboard → Authentication → Users,
-- lalu promosikan menjadi admin:
-- ---------------------------------------------------------
-- update auth.users set raw_user_meta_data =
--   jsonb_set(coalesce(raw_user_meta_data, '{}'::jsonb), '{role}', '"admin"')
--   where email = 'ilhmwjy13@gmail.com';
