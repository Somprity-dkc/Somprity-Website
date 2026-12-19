-- Front page: four slots, three tables.
--
-- 20261219110000 gave incidents and posts three shared slots, enough for the
-- big lead and two standbys. The front grid is really one big lead plus three
-- cards, and until now those cards were hard-coded in the template: a static
-- campaigns card, the newest post, the newest harmony story. So editors could
-- choose a quarter of their own front page.
--
-- This widens the sequence to 1-4 — 1 is the big lead, 2-4 are the cards — and
-- lets a fact-check hold a slot as well, so anything the site publishes can go
-- on the front page (user, 2026-12-19). The static campaigns card goes with it;
-- campaigns are not rows yet, so nothing can pin one.

alter table incidents drop constraint incidents_lead_order_range;
alter table incidents add constraint incidents_lead_order_range
  check (lead_order is null or lead_order between 1 and 4);

alter table posts drop constraint posts_lead_order_range;
alter table posts add constraint posts_lead_order_range
  check (lead_order is null or lead_order between 1 and 4);

alter table fact_checks
  add column is_lead    boolean not null default false,
  add column lead_order smallint,
  add constraint fact_checks_lead_order_range check (lead_order is null or lead_order between 1 and 4),
  add constraint fact_checks_lead_order_needs_flag check (lead_order is null or is_lead);

create index fact_checks_lead_idx on fact_checks (lead_order) where lead_order is not null;

-- ---------------------------------------------------------------- slots

create or replace function lead_slots()
returns table (kind text, id uuid, lead_order smallint)
language sql stable security invoker set search_path = public as $$
  select 'incident'::text, i.id, i.lead_order from incidents i where i.lead_order is not null
  union all
  select 'post'::text, p.id, p.lead_order from posts p where p.lead_order is not null
  union all
  select 'fact_check'::text, f.id, f.lead_order from fact_checks f where f.lead_order is not null
  order by 3;
$$;

-- One statement per table, so callers never spell the table name themselves.
create or replace function set_lead_slot(p_kind text, p_id uuid, p_slot smallint)
returns void
language plpgsql
security invoker
set search_path = public as $$
begin
  if p_kind = 'incident' then
    update incidents set is_lead = coalesce(p_slot is not null, false) or is_lead, lead_order = p_slot where id = p_id;
  elsif p_kind = 'post' then
    update posts set is_lead = coalesce(p_slot is not null, false) or is_lead, lead_order = p_slot where id = p_id;
  elsif p_kind = 'fact_check' then
    update fact_checks set is_lead = coalesce(p_slot is not null, false) or is_lead, lead_order = p_slot where id = p_id;
  else
    raise exception 'set_lead_slot: unknown kind %', p_kind;
  end if;
end;
$$;

-- ---------------------------------------------------------------- arrange

/**
 * The whole front page in one call: a JSON array of {kind, id} in slot order,
 * at most four. This is what a drag-and-drop arrangement produces, and doing
 * it as one statement means the page is never seen half-rearranged.
 *
 * Anything holding a slot and absent from the array is dropped out of the
 * rotation but stays flagged, so it remains a candidate.
 */
create or replace function arrange_lead(p_items jsonb)
returns void
language plpgsql
security invoker
set search_path = public as $$
declare
  item   jsonb;
  slot   smallint := 0;
  cur    record;
  keep   text[] := '{}';
begin
  if not is_editor() then
    raise exception 'arrange_lead: editors only';
  end if;
  if jsonb_typeof(p_items) <> 'array' then
    raise exception 'arrange_lead: expected an array';
  end if;
  if jsonb_array_length(p_items) > 4 then
    raise exception 'arrange_lead: at most four slots';
  end if;

  perform pg_advisory_xact_lock(hashtext('somprity.lead_slots'));

  -- Clear every slot first. Two passes rather than one, because the slots are
  -- unique only by convention across three tables: moving rows while others
  -- still hold their old numbers would put two stories in one slot mid-call.
  for cur in select s.kind, s.id from lead_slots() s loop
    perform set_lead_slot(cur.kind, cur.id, null);
  end loop;

  for item in select * from jsonb_array_elements(p_items) loop
    slot := slot + 1;
    if item->>'kind' not in ('incident', 'post', 'fact_check') then
      raise exception 'arrange_lead: unknown kind %', item->>'kind';
    end if;
    if (item->>'id') = any (keep) then
      raise exception 'arrange_lead: % appears twice', item->>'id';
    end if;
    keep := keep || (item->>'id');
    perform set_lead_slot(item->>'kind', (item->>'id')::uuid, slot);
  end loop;
end;
$$;

-- ---------------------------------------------------------------- promote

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
  if p_kind not in ('incident', 'post', 'fact_check') then
    raise exception 'promote_to_lead: unknown kind %', p_kind;
  end if;

  perform pg_advisory_xact_lock(hashtext('somprity.lead_slots'));

  -- Walk down from the bottom slot so no two rows hold the same slot
  -- mid-flight. Slot 4 falls out of the rotation; the rest step down one.
  for cur in
    select s.kind, s.id, s.lead_order
      from lead_slots() s
     where not (s.kind = p_kind and p_id is not null and s.id = p_id)
     order by s.lead_order desc
  loop
    perform set_lead_slot(
      cur.kind,
      cur.id,
      case when cur.lead_order >= 4 then null else (cur.lead_order + 1)::smallint end
    );
  end loop;

  if p_id is not null then
    perform set_lead_slot(p_kind, p_id, 1::smallint);
  end if;
end;
$$;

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
  if p_kind not in ('incident', 'post', 'fact_check') then
    raise exception 'demote_from_lead: unknown kind %', p_kind;
  end if;

  perform pg_advisory_xact_lock(hashtext('somprity.lead_slots'));

  select s.lead_order into gap from lead_slots() s where s.kind = p_kind and s.id = p_id;
  perform set_lead_slot(p_kind, p_id, null);
  if gap is null then
    return;
  end if;

  -- Close the gap behind it.
  for cur in select s.kind, s.id, s.lead_order from lead_slots() s where s.lead_order > gap order by s.lead_order
  loop
    perform set_lead_slot(cur.kind, cur.id, (cur.lead_order - 1)::smallint);
  end loop;
end;
$$;

grant execute on function lead_slots()                       to anon, authenticated, service_role;
grant execute on function set_lead_slot(text, uuid, smallint) to authenticated, service_role;
grant execute on function arrange_lead(jsonb)                 to authenticated, service_role;
revoke execute on function set_lead_slot(text, uuid, smallint) from anon;
revoke execute on function arrange_lead(jsonb)                 from anon;
