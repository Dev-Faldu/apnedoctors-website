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
