# Brief 204 §2 — who can read a business's notifications

§2 asks me to confirm the **live** SELECT policy on `notifications` before showing counts. I do not run SQL, so I can only show what the repo holds and give you the statement.

**In the repo** (`supabase/migrations/20260626113350_…sql`), policy "Business members can view business notifications":

```sql
FOR SELECT TO authenticated USING (
  recipient_actor_type = 'business'
  AND EXISTS (
    SELECT 1 FROM public.business_members bm
    WHERE bm.business_id = notifications.recipient_actor_id
      AND bm.user_profile_id = auth.uid()
      AND bm.role IN ('owner', 'admin', 'editor')
  )
);
```

If live matches this, owners, admins and editors can read the rows and the counts are right. (Analysts cannot, but they cannot open Edit business either.)

**Read-only statement to confirm live:**

```sql
select policyname, cmd, roles, qual
from pg_policies
where schemaname = 'public' and tablename = 'notifications' and cmd in ('SELECT', 'ALL');
```

The counts are built on the assumption that live matches the repo. If it does not, I will take the counts out.
