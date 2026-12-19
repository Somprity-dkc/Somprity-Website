-- Somprity schema. Plain Postgres: no Supabase-specific syntax except the
-- auth.users reference in profiles, which is isolated at the bottom of this file.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- helpers

create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- people

create table profiles (
  id          uuid primary key,
  full_name   text not null,
  role        text not null default 'editor' check (role in ('admin', 'editor')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger profiles_updated_at before update on profiles
  for each row execute function set_updated_at();

-- security definer so a policy can read profiles without recursing into its own RLS
create or replace function is_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role in ('admin', 'editor')
  );
$$;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- ---------------------------------------------------------------- geography
-- Codes are the slugs used by the map (src/data/bd-meta.json), so the SVG and
-- the database join without a lookup table.

create table divisions (
  code     text primary key,
  name_bn  text not null,
  name_en  text not null,
  sort     smallint not null default 0
);

create table districts (
  code          text primary key,
  division_code text not null references divisions(code) on delete restrict,
  name_bn       text not null,
  name_en       text not null,
  centroid_x    numeric(7,2) not null,  -- SVG coords in the 1000x1200 map viewBox
  centroid_y    numeric(7,2) not null
);
create index districts_division_idx on districts (division_code);

-- ---------------------------------------------------------------- incidents

create table incidents (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  title_bn      text not null,
  title_en      text not null,
  summary_bn    text not null default '',
  summary_en    text not null default '',
  body_bn       jsonb not null default '[]'::jsonb,
  body_en       jsonb not null default '[]'::jsonb,
  district_code text references districts(code) on delete set null,
  -- District + month only. Never an exact location, never a street address.
  occurred_on   date not null,
  date_precision text not null default 'month' check (date_precision in ('day', 'month')),
  verification  text not null default 'awaiting'
                check (verification in ('awaiting', 'verified', 'false', 'misleading')),
  kind          text not null default 'incident' check (kind in ('incident', 'harmony')),
  is_sample     boolean not null default false,
  cover_image   text,
  status        text not null default 'draft' check (status in ('draft', 'published')),
  published_at  timestamptz,
  created_by    uuid references profiles(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index incidents_published_idx on incidents (status, occurred_on desc);
create index incidents_district_idx on incidents (district_code);
create trigger incidents_updated_at before update on incidents
  for each row execute function set_updated_at();

create table incident_sources (
  id          uuid primary key default gen_random_uuid(),
  incident_id uuid not null references incidents(id) on delete cascade,
  kind        text not null default 'news'
              check (kind in ('news', 'social', 'archive', 'interview', 'official', 'reverse')),
  title_bn    text not null,
  title_en    text not null,
  url         text,
  publisher   text,
  accessed_on date,
  sort        smallint not null default 0
);
create index incident_sources_parent_idx on incident_sources (incident_id, sort);

-- ---------------------------------------------------------------- fact-checks

create table fact_checks (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  claim_bn     text not null,
  claim_en     text not null,
  verdict      text not null default 'unverified'
               check (verdict in ('true', 'false', 'misleading', 'unverified', 'context')),
  finding_bn   text not null default '',
  finding_en   text not null default '',
  context_bn   jsonb not null default '[]'::jsonb,
  context_en   jsonb not null default '[]'::jsonb,
  -- [{ faith, text_bn, text_en }]
  perspectives jsonb not null default '[]'::jsonb,
  platform     text check (platform in ('facebook', 'youtube', 'tiktok', 'whatsapp')),
  occurred_on  date,
  tags         text[] not null default '{}',
  cover_image  text,
  status       text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_by   uuid references profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index fact_checks_published_idx on fact_checks (status, published_at desc);
create trigger fact_checks_updated_at before update on fact_checks
  for each row execute function set_updated_at();

create table fact_check_sources (
  id            uuid primary key default gen_random_uuid(),
  fact_check_id uuid not null references fact_checks(id) on delete cascade,
  kind          text not null default 'news'
                check (kind in ('news', 'social', 'archive', 'interview', 'official', 'reverse')),
  title_bn      text not null,
  title_en      text not null,
  url           text,
  publisher     text,
  accessed_on   date,
  sort          smallint not null default 0
);
create index fact_check_sources_parent_idx on fact_check_sources (fact_check_id, sort);

create table incident_fact_checks (
  incident_id   uuid not null references incidents(id) on delete cascade,
  fact_check_id uuid not null references fact_checks(id) on delete cascade,
  primary key (incident_id, fact_check_id)
);

-- ---------------------------------------------------------------- posts

create table posts (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  type         text not null default 'article'
               check (type in ('blog', 'article', 'guide', 'opinion', 'video')),
  title_bn     text not null,
  title_en     text not null,
  excerpt_bn   text not null default '',
  excerpt_en   text not null default '',
  body_bn      jsonb not null default '[]'::jsonb,
  body_en      jsonb not null default '[]'::jsonb,
  body_html_bn text,
  body_html_en text,
  cover_image  text,
  author_name  text,
  author_role_bn text,
  author_role_en text,
  read_minutes smallint,
  -- video only
  video_url    text,
  video_platform text check (video_platform in ('facebook', 'youtube', 'tiktok', 'whatsapp')),
  video_seconds smallint,
  tags         text[] not null default '{}',
  status       text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_by   uuid references profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index posts_published_idx on posts (type, status, published_at desc);
create trigger posts_updated_at before update on posts
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------- campaigns

create table campaigns (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title_bn     text not null,
  title_en     text not null,
  body_bn      jsonb not null default '[]'::jsonb,
  body_en      jsonb not null default '[]'::jsonb,
  rules_bn     jsonb not null default '[]'::jsonb,
  rules_en     jsonb not null default '[]'::jsonb,
  hashtag      text,
  starts_on    date,
  ends_on      date,
  cover_image  text,
  status       text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_by   uuid references profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger campaigns_updated_at before update on campaigns
  for each row execute function set_updated_at();

create table campaign_entries (
  id           uuid primary key default gen_random_uuid(),
  campaign_id  uuid not null references campaigns(id) on delete cascade,
  entrant_name text not null,
  platform     text check (platform in ('facebook', 'youtube', 'tiktok', 'whatsapp')),
  url          text not null,
  approved     boolean not null default false,
  created_at   timestamptz not null default now()
);
create index campaign_entries_gallery_idx on campaign_entries (campaign_id, approved);

-- ---------------------------------------------------------------- quiz

create table quiz_questions (
  id             uuid primary key default gen_random_uuid(),
  campaign_id    uuid references campaigns(id) on delete cascade,
  question_bn    text not null,
  question_en    text not null,
  -- [{ text_bn, text_en }]
  options        jsonb not null default '[]'::jsonb,
  correct_index  smallint not null default 0,
  explanation_bn text not null default '',
  explanation_en text not null default '',
  sort           smallint not null default 0,
  status         text not null default 'draft' check (status in ('draft', 'published')),
  created_by     uuid references profiles(id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index quiz_questions_sort_idx on quiz_questions (campaign_id, sort);
create trigger quiz_questions_updated_at before update on quiz_questions
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------- inbox

create table submissions (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null check (kind in ('tip', 'volunteer', 'reel', 'contact')),
  name          text not null,
  email         text,
  phone         text,
  district_code text references districts(code) on delete set null,
  message       text not null default '',
  url           text,
  ip_hash       text,
  handled       boolean not null default false,
  created_at    timestamptz not null default now()
);
create index submissions_inbox_idx on submissions (handled, created_at desc);

create table rate_limits (
  key          text not null,
  window_start timestamptz not null,
  count        integer not null default 0,
  primary key (key, window_start)
);

-- ---------------------------------------------------------------- auth link
-- Supabase-specific. Drop these two statements to run the schema on plain Postgres.

alter table profiles
  add constraint profiles_id_fkey foreign key (id) references auth.users(id) on delete cascade;

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();
