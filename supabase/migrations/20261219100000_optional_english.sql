-- Bangla is the site's primary language; English is optional on every screen.
-- These three columns were NOT NULL with no default, so any writer that left
-- English blank hit a hard constraint error. The matching summary and excerpt
-- columns already default to ''. Make these match.

alter table incidents    alter column title_en set default '';
alter table posts        alter column title_en set default '';
alter table fact_checks  alter column claim_en set default '';

update incidents   set title_en = '' where title_en is null;
update posts       set title_en = '' where title_en is null;
update fact_checks set claim_en = '' where claim_en is null;
