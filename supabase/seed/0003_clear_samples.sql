-- Launch step. Removes every sample row seeded by 0002_samples.sql.
-- Run once real content is in. Sources go with their parent through on delete cascade.

delete from incidents where is_sample;
delete from fact_checks where slug like 's-%' and status = 'published' and created_by is null;
delete from posts where created_by is null;
