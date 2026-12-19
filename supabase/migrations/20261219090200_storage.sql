-- Media bucket. Public read so <Image> can fetch without a signed URL;
-- writes limited to editors.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists media_public_read on storage.objects;
create policy media_public_read on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists media_editor_insert on storage.objects;
create policy media_editor_insert on storage.objects
  for insert with check (bucket_id = 'media' and is_editor());

drop policy if exists media_editor_update on storage.objects;
create policy media_editor_update on storage.objects
  for update using (bucket_id = 'media' and is_editor());

drop policy if exists media_editor_delete on storage.objects;
create policy media_editor_delete on storage.objects
  for delete using (bucket_id = 'media' and is_editor());
