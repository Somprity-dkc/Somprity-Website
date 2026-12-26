-- What an incident record needs once the rows are real rather than samples:
-- what kind of event it was, what it cost, and which row of the tracker it
-- came from. Counts are nullable: null means nobody has established the
-- number, which is not the same as zero.

alter table incidents
  add column if not exists ref        text unique,
  add column if not exists categories text[] not null default '{}',
  add column if not exists fatalities integer check (fatalities >= 0),
  add column if not exists injured    integer check (injured >= 0),
  add column if not exists arrested   integer check (arrested >= 0);

comment on column incidents.ref is 'Row id in the incident tracker sheet, e.g. BD-2026-001. Keeps an import repeatable.';
