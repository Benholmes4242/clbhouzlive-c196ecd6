# supabase/functions

- Push titles are fixed phrases of at most 28 characters (_shared/pushCopy.ts); names, courses and detail go in the body. Enforced by pushTitleLength.test.ts.
- A WHS score's clbhouz course is read only through `whs_effective_golf_course` / `whs_effective_course_map` (see gam-evaluator/effectiveCourse.ts header), never the raw map, so one gate decides attribution everywhere.
- Stored handicap passwords are destroyed only through `_shared/vaultDeletion.ts` (record, forget, delete, background retry), so a delete that fails is never lost or silent.
