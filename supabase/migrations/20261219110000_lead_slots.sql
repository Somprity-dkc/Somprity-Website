-- Front-page lead slots.
--
-- The home page shows one big lead story above three cards. Until now the lead
-- was whichever incident sorted first, with a hard-coded slug as a preference,
-- so an editor could not choose it. These columns let the editor pin one, and
-- keep two standbys behind it: if slot 1 is unpublished or deleted, slot 2 is
-- already waiting and the page never falls back to an arbitrary row.
--
-- Slots are numbered 1-3 and are shared across incidents and posts, so either
-- kind of story can lead the page. No single-table constraint can enforce that
-- (the sequence spans two tables); promote_to_lead() below is the only
-- supported way to change a slot, and it takes a lock so two editors
-- publishing at once cannot both land on slot 1.

alter table incidents
  add column is_lead    boolean  not null default false,
  add column lead_order smallint,
  add constraint incidents_lead_order_range check (lead_order is null or lead_order between 1 and 3),
  add constraint incidents_lead_order_needs_flag check (lead_order is null or is_lead);

alter table posts
  add column is_lead    boolean  not null default false,
  add column lead_order smallint,
  add constraint posts_lead_order_range check (lead_order is null or lead_order between 1 and 3),
  add constraint posts_lead_order_needs_flag check (lead_order is null or is_lead);

create index incidents_lead_idx on incidents (lead_order) where lead_order is not null;
create index posts_lead_idx     on posts     (lead_order) where lead_order is not null;

-- ---------------------------------------------------------------- promote

-- Everything currently pinned, in slot order, across both tables.
create or replace function lead_slots()
returns table (kind text, id uuid, lead_order smallint)
language sql stable security invoker set search_path = public as $$
  select 'incident'::text, i.id, i.lead_order from incidents i where i.lead_order is not null
  union all
  select 'post'::text, p.id, p.lead_order from posts p where p.lead_order is not null
  order by 3;
$$;

-- Cascades a story into slot 1: old 1 -> 2, old 2 -> 3, old 3 loses its slot
-- but stays flagged, so it is still a candidate without pinning the grid.
-- p_kind is 'incident' or 'post'. Passing p_id = null reserves slot 1 for a
-- row the caller is about to write itself.
create or replace function promote_to_lead(p_kind text, p_id uuid)
returns void
language plpgsql
security invoker
set search_path = public as $$
declare
  cur record;
begin
  if not is_editor() then
    raise exception 'promote_to_lead: editors only';
  end if;
  if p_kind not in ('incident', 'post') then
    raise exception 'promote_to_lead: unknown kind %', p_kind;
  end if;

  -- One writer at a time, so the three slots stay distinct across both tables.
  perform pg_advisory_xact_lock(hashtext('somprity.lead_slots'));

  -- Walk down from the bottom slot, so no two rows hold the same slot
  -- mid-flight. Slot 3 falls out of the rotation; 2 and 1 each step down one.
  for cur in
    select s.kind, s.id, s.lead_order
      from lead_slots() s
     where not (s.kind = p_kind and p_id is not null and s.id = p_id)
     order by s.lead_order desc
  loop
    if cur.kind = 'incident' then
      update incidents
         set lead_order = case when cur.lead_order >= 3 then null else cur.lead_order + 1 end
       where id = cur.id;
    else
      update posts
         set lead_order = case when cur.lead_order >= 3 then null else cur.lead_order + 1 end
       where id = cur.id;
    end if;
  end loop;

  if p_id is not null then
    if p_kind = 'incident' then
      update incidents set is_lead = true, lead_order = 1 where id = p_id;
    else
      update posts set is_lead = true, lead_order = 1 where id = p_id;
    end if;
  end if;
end;
$$;

-- Drops a story out of the rotation and closes the gap behind it.
create or replace function demote_from_lead(p_kind text, p_id uuid)
returns void
language plpgsql
security invoker
set search_path = public as $$
declare
  gap smallint;
  cur record;
begin
  if not is_editor() then
    raise exception 'demote_from_lead: editors only';
  end if;
  if p_kind not in ('incident', 'post') then
    raise exception 'demote_from_lead: unknown kind %', p_kind;
  end if;

  perform pg_advisory_xact_lock(hashtext('somprity.lead_slots'));

  -- Read the slot before clearing it, then pull the rest up by one.
  if p_kind = 'incident' then
    select i.lead_order into gap from incidents i where i.id = p_id;
    update incidents set is_lead = false, lead_order = null where id = p_id;
  else
    select p.lead_order into gap from posts p where p.id = p_id;
    update posts set is_lead = false, lead_order = null where id = p_id;
  end if;

  if gap is null then
    return;
  end if;

  for cur in select s.kind, s.id, s.lead_order from lead_slots() s where s.lead_order > gap order by s.lead_order
  loop
    if cur.kind = 'incident' then
      update incidents set lead_order = cur.lead_order - 1 where id = cur.id;
    else
      update posts set lead_order = cur.lead_order - 1 where id = cur.id;
    end if;
  end loop;
end;
$$;

grant execute on function lead_slots()                  to anon, authenticated, service_role;
grant execute on function promote_to_lead(text, uuid)   to authenticated, service_role;
grant execute on function demote_from_lead(text, uuid)  to authenticated, service_role;
revoke execute on function promote_to_lead(text, uuid)  from anon;
revoke execute on function demote_from_lead(text, uuid) from anon;
