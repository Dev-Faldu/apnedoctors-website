-- ApneDoctors website control room — full schema.
-- Paste into Supabase dashboard > SQL Editor > Run. Safe to run once.

-- Website control room. Drafts live in content/collections/settings;
-- a publish freezes them into publishes.snapshot, which the build reads.
create extension if not exists pgcrypto;

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null check (role in ('owner','editor')),
  invited_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table public.collections (
  name text primary key,
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table public.publishes (
  id uuid primary key default gen_random_uuid(),
  snapshot jsonb not null,
  note text,
  status text not null default 'building' check (status in ('building','ready','error')),
  deployment_id text,
  error text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create index publishes_ready_idx on public.publishes (created_at desc) where status = 'ready';

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('contact','hospital-onboarding','doctor-join','careers')),
  fields jsonb not null,
  status text not null default 'new' check (status in ('new','replied','archived')),
  notes text not null default '',
  ip_hash text,
  user_agent text,
  created_at timestamptz not null default now()
);
create index enquiries_status_idx on public.enquiries (status, created_at desc);

create table public.rate_limits (
  ip_hash text not null,
  window_start timestamptz not null,
  count int not null default 1,
  primary key (ip_hash, window_start)
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  url text not null,
  alt text not null default '',
  width int, height int, bytes int,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.audit (
  id bigint generated always as identity primary key,
  actor uuid,
  "table" text not null,
  row_key text not null,
  before jsonb,
  after jsonb,
  at timestamptz not null default now()
);
create index audit_at_idx on public.audit (at desc);

-- Who is an admin — and did they clear the second factor.
--
-- The aal2 assertion lives in these two functions because every policy below
-- that grants admin access calls one of them, so the second factor is
-- enforced in one place instead of thirteen.
--
-- It has to live *here*. The UI gate in components/admin/useSession.ts only
-- decides what the dashboard renders; it is not the boundary. Anyone can take
-- a stolen password and the public anon key straight to
-- POST /auth/v1/token?grant_type=password and get a valid `authenticated`
-- token without ever touching the TOTP device — that token never loads the
-- dashboard, so no hook can refuse it. Its claims carry "aal":"aal1", and it
-- is refused right here, for PostgREST and Storage alike, which is the only
-- refusal that counts. A missing claim is read as aal1: fail closed.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
     and exists (select 1 from public.admins where user_id = auth.uid());
$$;
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
     and exists (select 1 from public.admins where user_id = auth.uid() and role = 'owner');
$$;

-- audit trigger
create or replace function public.write_audit() returns trigger
language plpgsql security definer set search_path = public as $$
declare k text;
begin
  -- extract the row key via jsonb (not dot-notation): NEW/OLD are the "record"
  -- pseudo-type here, and Postgres resolves every branch's field reference
  -- against the actual firing table's row type at once, so a literal
  -- new.name/new.id would fail to compile for tables lacking that column.
  k := coalesce(
    case tg_table_name
      when 'content' then coalesce(to_jsonb(new) ->> 'key', to_jsonb(old) ->> 'key')
      when 'collections' then coalesce(to_jsonb(new) ->> 'name', to_jsonb(old) ->> 'name')
      when 'settings' then coalesce(to_jsonb(new) ->> 'key', to_jsonb(old) ->> 'key')
      when 'admins' then coalesce(to_jsonb(new) ->> 'user_id', to_jsonb(old) ->> 'user_id')
      else coalesce(to_jsonb(new) ->> 'id', to_jsonb(old) ->> 'id')
    end, '');
  insert into public.audit (actor, "table", row_key, before, after)
  values (auth.uid(), tg_table_name, k, to_jsonb(old), to_jsonb(new));
  return coalesce(new, old);
end $$;

create trigger content_audit after insert or update or delete on public.content for each row execute function public.write_audit();
create trigger collections_audit after insert or update or delete on public.collections for each row execute function public.write_audit();
create trigger settings_audit after insert or update or delete on public.settings for each row execute function public.write_audit();
create trigger publishes_audit after insert or update on public.publishes for each row execute function public.write_audit();
create trigger enquiries_audit after update or delete on public.enquiries for each row execute function public.write_audit();
create trigger media_audit after insert or delete on public.media for each row execute function public.write_audit();
create trigger admins_audit after insert or delete on public.admins for each row execute function public.write_audit();

-- touch updated_at / updated_by
create or replace function public.touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); new.updated_by := auth.uid(); return new; end $$;
create trigger content_touch before insert or update on public.content for each row execute function public.touch();
create trigger collections_touch before insert or update on public.collections for each row execute function public.touch();
create trigger settings_touch before insert or update on public.settings for each row execute function public.touch();

-- RLS
alter table public.admins enable row level security;
alter table public.content enable row level security;
alter table public.collections enable row level security;
alter table public.settings enable row level security;
alter table public.publishes enable row level security;
alter table public.enquiries enable row level security;
alter table public.rate_limits enable row level security;
alter table public.media enable row level security;
alter table public.audit enable row level security;

-- Every policy that grants admin access goes through is_admin()/is_owner(),
-- which require aal2 — so the second factor is asserted on every one of them.
create policy admins_select on public.admins for select to authenticated using (public.is_admin());
create policy admins_delete on public.admins for delete to authenticated using (public.is_owner() and user_id <> auth.uid());

create policy content_all on public.content for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy collections_all on public.collections for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy settings_all on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy media_all on public.media for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy publishes_select on public.publishes for select to authenticated using (public.is_admin());
-- inserts/updates only through the publish function (service role)

create policy enquiries_select on public.enquiries for select to authenticated using (public.is_admin());
create policy enquiries_update on public.enquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());
-- no insert policy: the enquiry function inserts with the service role

create policy audit_select on public.audit for select to authenticated using (public.is_admin());
-- rate_limits: service role only (no policies)

-- Storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/png','image/jpeg','image/webp','image/svg+xml','image/gif'])
on conflict (id) do nothing;
create policy media_public_read on storage.objects for select to public using (bucket_id = 'media');
create policy media_admin_write on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy media_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- ---------- 0002 ----------

-- Rate limiting for the public enquiry function, plus the storage update
-- policy the media bucket was missing.

-- One call = one hit for (ip hash, hour window); returns the new count.
-- Service role only: the enquiry function calls it, nothing else may.
create or replace function public.bump_rate_limit(p_hash text, p_window timestamptz) returns int
language sql security definer set search_path = public as $$
  insert into public.rate_limits (ip_hash, window_start, count) values (p_hash, p_window, 1)
  on conflict (ip_hash, window_start) do update set count = rate_limits.count + 1
  returning count;
$$;
revoke execute on function public.bump_rate_limit(text, timestamptz) from public, anon, authenticated;
grant execute on function public.bump_rate_limit(text, timestamptz) to service_role;

-- Admins may overwrite (upsert) objects in the media bucket, not only add and remove them.
create policy media_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());
