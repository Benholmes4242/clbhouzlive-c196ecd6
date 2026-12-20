import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

import { corsFor } from '../_shared/cors.ts';
import { requireMember } from '../_shared/callerAuth.ts';
// The states the Tour slot shows a tournament in (useTourSlotData.ts).
const SLOT_STATUSES = ['scheduled', 'inprogress', 'closed', 'complete'];
const SYSTEM_USER_ID = 'b8437384-291a-4d85-b81f-24c1068235dd';

serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get('Origin'));
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  // Brief 228 3e: a signed-in member, checked before anything is read.
  const member = await requireMember(req, corsHeaders);
  if (member instanceof Response) return member;

  try {
    // Only the tournament id is taken from the request. Any name, text or
    // media sent with it is ignored: the post is built from the tournament's
    // own record.
    const { tournamentId } = await req.json();

    if (!tournamentId || typeof tournamentId !== 'string' || !/^[0-9a-f-]{36}$/i.test(tournamentId)) {
      return new Response(JSON.stringify({ error: 'tournamentId required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Use service role client to bypass RLS
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // The tournament must be a real one, in a state the Tour slot shows.
    const { data: tournament } = await supabase
      .from('sr_tournaments')
      .select('id, name, status')
      .eq('id', tournamentId)
      .maybeSingle();
    if (!tournament || !SLOT_STATUSES.includes(tournament.status as string)) {
      return new Response(JSON.stringify({ error: 'Tournament not available', postId: null }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Guard: verify system user exists before attempting insert
    const { data: systemUser } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('id', SYSTEM_USER_ID)
      .maybeSingle();

    if (!systemUser) {
      console.error('[upsert-live-tournament-post] System user not found — aborting');
      return new Response(JSON.stringify({ error: 'System user not found', postId: null }), {
        status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check if post already exists
    const { data: existing } = await supabase
      .from('posts')
      .select('id')
      .eq('post_type', 'tournament_live')
      .eq('content', tournament.id)
      .maybeSingle();

    if (existing?.id) {
      return new Response(JSON.stringify({ postId: existing.id }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create new post
    const { data: created, error } = await supabase
      .from('posts')
      .insert({
        user_id:       SYSTEM_USER_ID,
        actor_type:    'system',
        actor_id:      SYSTEM_USER_ID,
        post_type:     'tournament_live',
        content:       tournament.id,
        visibility:    'anyone',
        categories:    [],
        badges:        [],
        like_count:    0,
        comment_count: 0,
        status:        'published',
      })
      .select('id')
      .single();

    if (error || !created) {
      console.error('[upsert-live-tournament-post] Failed to create live post:', error);
      return new Response(JSON.stringify({ error: error?.message }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`[upsert-live-tournament-post] Created post ${created.id} for ${tournament.name ?? tournament.id}`);

    return new Response(JSON.stringify({ postId: created.id }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
