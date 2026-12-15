-- =============================================================================
-- Global Services Consult — admin CMS schema
--
-- Creates the content tables used by the public site and the /admin dashboard:
--   * public.admins          who may manage content (managed from Supabase only)
--   * public.opportunities   scholarships, courses, internships, ...
--   * public.blog_posts      Resources & Blog articles
--   * storage bucket "media" images uploaded from the dashboard
--
-- Security model (enforced by Postgres Row Level Security, not by the browser):
--   * Anyone (anon key) can read rows whose status is 'published'.
--   * Only signed-in users listed in public.admins can read drafts, create,
--     update, delete content, and upload or delete media.
--   * Nobody can add themselves to public.admins through the API: rows are
--     added from the Supabase SQL editor (see README).
--
-- Run this once in the Supabase SQL editor (or with `supabase db push`).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

drop policy if exists "Admins can see their own admin row" on public.admins;
create policy "Admins can see their own admin row"
  on public.admins for select
  to authenticated
  using (user_id = (select auth.uid()));

-- No insert/update/delete policies: the API can never change who is an admin.
revoke all on public.admins from anon;
revoke insert, update, delete, truncate on public.admins from authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- Shared types and trigger
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'content_status' and typnamespace = 'public'::regnamespace) then
    create type public.content_status as enum ('draft', 'published');
  end if;
end
$$;

-- Keeps audit columns honest no matter what the client sends, and stamps
-- published_at the first time an item is published.
create or replace function public.handle_content_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();

  if tg_op = 'INSERT' then
    new.created_at := now();
    new.created_by := auth.uid();
    new.updated_by := auth.uid();
  else
    new.created_at := old.created_at;
    new.created_by := old.created_by;
    new.updated_by := auth.uid();
  end if;

  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;

  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Opportunities
-- ---------------------------------------------------------------------------
create table if not exists public.opportunities (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique
                  check (char_length(slug) <= 120 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         text not null check (char_length(btrim(title)) between 1 and 200),
  type          text not null
                  check (type in ('Scholarship', 'Course', 'Internship', 'Fellowship', 'Conference', 'Exchange', 'Job', 'Other')),
  organization  text not null check (char_length(btrim(organization)) between 1 and 180),
  deadline      date,
  deadline_note text check (deadline_note is null or char_length(deadline_note) <= 80),
  description   text not null check (char_length(btrim(description)) between 1 and 500),
  details       text not null default '' check (char_length(details) <= 50000),
  external_url  text check (external_url is null or external_url ~* '^https?://[^[:space:]]+$'),
  image_url     text check (image_url is null or image_url ~* '^(https://|/)[^[:space:]]+$'),
  featured      boolean not null default false,
  status        public.content_status not null default 'draft',
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  created_by    uuid references auth.users (id) on delete set null,
  updated_by    uuid references auth.users (id) on delete set null
);

create index if not exists opportunities_status_published_idx
  on public.opportunities (status, published_at desc);

drop trigger if exists opportunities_handle_write on public.opportunities;
create trigger opportunities_handle_write
  before insert or update on public.opportunities
  for each row execute function public.handle_content_write();

-- ---------------------------------------------------------------------------
-- Blog posts
-- ---------------------------------------------------------------------------
create table if not exists public.blog_posts (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique
                    check (char_length(slug) <= 120 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title           text not null check (char_length(btrim(title)) between 1 and 200),
  category        text not null check (char_length(btrim(category)) between 1 and 60),
  excerpt         text not null check (char_length(btrim(excerpt)) between 1 and 400),
  content         text not null default '' check (char_length(content) <= 100000),
  cover_image_url text check (cover_image_url is null or cover_image_url ~* '^(https://|/)[^[:space:]]+$'),
  author_name     text check (author_name is null or char_length(author_name) <= 120),
  status          public.content_status not null default 'draft',
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  created_by      uuid references auth.users (id) on delete set null,
  updated_by      uuid references auth.users (id) on delete set null
);

create index if not exists blog_posts_status_published_idx
  on public.blog_posts (status, published_at desc);

drop trigger if exists blog_posts_handle_write on public.blog_posts;
create trigger blog_posts_handle_write
  before insert or update on public.blog_posts
  for each row execute function public.handle_content_write();

-- ---------------------------------------------------------------------------
-- Row Level Security for content tables
-- ---------------------------------------------------------------------------
alter table public.opportunities enable row level security;
alter table public.blog_posts enable row level security;

grant select on public.opportunities, public.blog_posts to anon, authenticated;
grant insert, update, delete on public.opportunities, public.blog_posts to authenticated;
revoke insert, update, delete, truncate on public.opportunities, public.blog_posts from anon;

-- Opportunities
drop policy if exists "Published opportunities are public" on public.opportunities;
create policy "Published opportunities are public"
  on public.opportunities for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admins can read all opportunities" on public.opportunities;
create policy "Admins can read all opportunities"
  on public.opportunities for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can create opportunities" on public.opportunities;
create policy "Admins can create opportunities"
  on public.opportunities for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update opportunities" on public.opportunities;
create policy "Admins can update opportunities"
  on public.opportunities for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete opportunities" on public.opportunities;
create policy "Admins can delete opportunities"
  on public.opportunities for delete
  to authenticated
  using ((select public.is_admin()));

-- Blog posts
drop policy if exists "Published blog posts are public" on public.blog_posts;
create policy "Published blog posts are public"
  on public.blog_posts for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admins can read all blog posts" on public.blog_posts;
create policy "Admins can read all blog posts"
  on public.blog_posts for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can create blog posts" on public.blog_posts;
create policy "Admins can create blog posts"
  on public.blog_posts for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update blog posts" on public.blog_posts;
create policy "Admins can update blog posts"
  on public.blog_posts for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete blog posts" on public.blog_posts;
create policy "Admins can delete blog posts"
  on public.blog_posts for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Media storage: public read, admin-only write. Images only, 5 MB max.
-- SVG is deliberately not allowed (it can carry scripts).
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can list media" on storage.objects;
create policy "Admins can list media"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "Admins can upload media" on storage.objects;
create policy "Admins can upload media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "Admins can update media" on storage.objects;
create policy "Admins can update media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "Admins can delete media" on storage.objects;
create policy "Admins can delete media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
