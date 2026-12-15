-- Run last, once the app has been checked after the deletes.
-- Until this runs, the undo copies are still non-member data held by clbhouz: the ruling is not
-- met until it has. After it runs, 02-undo.sql and the undo notes in 04 no longer work.

select table_name from information_schema.tables where table_schema = 'eg_undo_20261215' order by 1;

drop schema eg_undo_20261215 cascade;
