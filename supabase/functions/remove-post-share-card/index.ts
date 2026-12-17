// remove-post-share-card
//
// Called after a post has been deleted. Removes that post's public round share
// card, share-cards/round/{post id}.png, through the one shared owner, which
// re-reads the post with the service role and keeps the card if the post is
// still there. The caller therefore needs no ownership check: naming a post
// that exists removes nothing, and a card can only go once its post has.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';
import { removeShareCardsForDeletedPosts } from '../_shared/shareCardRemoval.ts';

const Body = z.object({ postIds: z.array(z.string().uuid()).min(1).max(50) });

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const url = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ') || !url || !anon || !service) return json({ error: 'Unauthorized' }, 401);
  const caller = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: { user }, error } = await caller.auth.getUser(auth.slice(7));
  if (error || !user) return json({ error: 'Unauthorized' }, 401);

  let parsed;
  try { parsed = Body.safeParse(await req.json()); } catch { return json({ error: 'Invalid body' }, 400); }
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);

  const admin = createClient(url, service, { auth: { persistSession: false } });
  const result = await removeShareCardsForDeletedPosts(admin, parsed.data.postIds, 'post-delete');
  return json({ removed: result.removed.length, kept: result.kept.length, failed: result.failed.length });
});
