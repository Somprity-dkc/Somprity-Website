-- Supabase grants anon / authenticated / service_role access to tables created
-- by its own admin roles. Migrations pushed by the CLI run as a separate login
-- role, so those default privileges never attach and every table reads as
-- "permission denied" even where RLS would allow the row. Grant them here.
--
-- These are table-level privileges only. RLS still decides which rows are visible.

grant usage on schema public to anon, authenticated, service_role;

grant select on all tables in schema public to anon, authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;

-- Public form posts. RLS narrows this to the submissions table.
grant insert on all tables in schema public to anon;

-- Editors work through the admin with their own session.
grant insert, update, delete on all tables in schema public to authenticated;

-- Anything a later migration creates gets the same treatment.
alter default privileges in schema public
  grant select on tables to anon, authenticated;
alter default privileges in schema public
  grant insert, update, delete on tables to authenticated;
alter default privileges in schema public
  grant all on tables to service_role;
alter default privileges in schema public
  grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public
  grant execute on functions to anon, authenticated, service_role;
