-- Row level security. Every table is locked by default; each policy below is the
-- only way a row is reachable. Anonymous visitors read published rows and write
-- nothing but a submission.

alter table profiles            enable row level security;
alter table divisions           enable row level security;
alter table districts           enable row level security;
alter table incidents           enable row level security;
alter table incident_sources    enable row level security;
alter table fact_checks         enable row level security;
alter table fact_check_sources  enable row level security;
alter table incident_fact_checks enable row level security;
alter table posts               enable row level security;
alter table campaigns           enable row level security;
alter table campaign_entries    enable row level security;
alter table quiz_questions      enable row level security;
alter table submissions         enable row level security;
alter table rate_limits         enable row level security;

-- ---------------------------------------------------------------- profiles

create policy profiles_self_read on profiles
  for select using (id = auth.uid() or is_editor());
create policy profiles_self_update on profiles
  for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from profiles p where p.id = auth.uid()));
create policy profiles_admin_all on profiles
  for all using (is_admin()) with check (is_admin());

-- ---------------------------------------------------------------- geography
-- Reference data. Readable by everyone, written by migrations only.

create policy divisions_read on divisions for select using (true);
create policy districts_read on districts for select using (true);

-- ---------------------------------------------------------------- content

create policy incidents_public_read on incidents
  for select using (status = 'published' or is_editor());
create policy incidents_editor_write on incidents
  for all using (is_editor()) with check (is_editor());

create policy incident_sources_public_read on incident_sources
  for select using (exists (
    select 1 from incidents i
    where i.id = incident_id and (i.status = 'published' or is_editor())
  ));
create policy incident_sources_editor_write on incident_sources
  for all using (is_editor()) with check (is_editor());

create policy fact_checks_public_read on fact_checks
  for select using (status = 'published' or is_editor());
create policy fact_checks_editor_write on fact_checks
  for all using (is_editor()) with check (is_editor());

create policy fact_check_sources_public_read on fact_check_sources
  for select using (exists (
    select 1 from fact_checks f
    where f.id = fact_check_id and (f.status = 'published' or is_editor())
  ));
create policy fact_check_sources_editor_write on fact_check_sources
  for all using (is_editor()) with check (is_editor());

create policy incident_fact_checks_public_read on incident_fact_checks
  for select using (exists (
    select 1 from incidents i where i.id = incident_id and (i.status = 'published' or is_editor())
  ));
create policy incident_fact_checks_editor_write on incident_fact_checks
  for all using (is_editor()) with check (is_editor());

create policy posts_public_read on posts
  for select using (status = 'published' or is_editor());
create policy posts_editor_write on posts
  for all using (is_editor()) with check (is_editor());

create policy campaigns_public_read on campaigns
  for select using (status = 'published' or is_editor());
create policy campaigns_editor_write on campaigns
  for all using (is_editor()) with check (is_editor());

-- Entries reach the gallery only once an editor approves them. The public insert
-- path goes through a server action, which is why there is no anon insert policy.
create policy campaign_entries_public_read on campaign_entries
  for select using (approved or is_editor());
create policy campaign_entries_editor_write on campaign_entries
  for all using (is_editor()) with check (is_editor());

create policy quiz_questions_public_read on quiz_questions
  for select using (status = 'published' or is_editor());
create policy quiz_questions_editor_write on quiz_questions
  for all using (is_editor()) with check (is_editor());

-- ---------------------------------------------------------------- inbox
-- Anyone may post a tip. Nobody but an editor may read one back.

create policy submissions_public_insert on submissions
  for insert with check (true);
create policy submissions_editor_read on submissions
  for select using (is_editor());
create policy submissions_editor_update on submissions
  for update using (is_editor()) with check (is_editor());
create policy submissions_admin_delete on submissions
  for delete using (is_admin());

-- rate_limits: no policy at all. Server-side only, through the service role.
