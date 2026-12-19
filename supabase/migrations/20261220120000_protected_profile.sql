-- A profile that no admin may delete or demote.
--
-- The team page lets one admin remove another, which is right until it is used
-- on the account the site belongs to. A flag in the database, rather than a
-- check in the app, so it holds even against a direct SQL session or a future
-- screen that forgets the rule. Which account carries the flag is set once by
-- hand and never committed: the repository is public and the owner's address
-- is not in it.

alter table profiles add column if not exists is_protected boolean not null default false;

comment on column profiles.is_protected is
  'The owner account. Cannot be deleted or demoted; see the two triggers below.';

create or replace function guard_protected_profile_delete() returns trigger
language plpgsql as $$
begin
  if old.is_protected then
    raise exception 'This account is protected and cannot be removed.'
      using errcode = 'check_violation';
  end if;
  return old;
end;
$$;

create or replace function guard_protected_profile_update() returns trigger
language plpgsql as $$
begin
  -- Only the two things that would lock the owner out are frozen. Their name
  -- stays editable, and the flag itself can still be cleared deliberately in SQL.
  if old.is_protected and new.is_protected and new.role <> old.role then
    raise exception 'This account is protected and its role cannot be changed.'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_delete on profiles;
create trigger profiles_guard_delete before delete on profiles
  for each row execute function guard_protected_profile_delete();

drop trigger if exists profiles_guard_update on profiles;
create trigger profiles_guard_update before update on profiles
  for each row execute function guard_protected_profile_update();
