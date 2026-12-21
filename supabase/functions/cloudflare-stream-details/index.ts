import { serve } from "https://deno.land/std@0.220.0/http/server.ts"
import { corsFor } from '../_shared/cors.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { requireMember } from '../_shared/callerAuth.ts';
import { canAccessStream, guardedStreamLookup, STREAM_UID } from '../_shared/mediaAccess.ts';
serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get('Origin'));

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Brief 228 5e: a signed-in member, checked before anything else.
  const member = await requireMember(req, corsHeaders);
  if (member instanceof Response) return member;

  // Ping endpoint for testing
  if (req.method === 'GET') {
    return new Response(JSON.stringify({ ok: true, service: 'cloudflare-stream-details' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Fallback function to read account ID from multiple possible env vars
  function readAccountId() {
    return (
      Deno.env.get('CLOUDFLARE_ACCOUNT_ID') ??
      Deno.env.get('CF_ACCOUNT_ID') ??
      Deno.env.get('CLOUDFLARE_ACCOUNT_ID_V2')
    );
  }

  try {
    const { videoId } = await req.json()
    
    if (!videoId || typeof videoId !== 'string' || !STREAM_UID.test(videoId)) {
      return new Response(
        JSON.stringify({ success: false, error: 'Video ID is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const accountId = readAccountId();
    const apiToken = Deno.env.get('CLOUDFLARE_STREAM_API_TOKEN') || Deno.env.get('CLOUDFLARE_API_TOKEN');

    if (!apiToken) {
      return new Response(
        JSON.stringify({ success: false, error: 'Cloudflare Stream API token not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!accountId) {
      return new Response(
        JSON.stringify({ success: false, error: 'Cloudflare Account ID not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Brief 230: the database decides first. A video it records as someone
    // else's, and not on anything the caller can see, is refused here with no
    // call to Cloudflare. Only an id the database has never seen goes on.
    const svc = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const looked = await guardedStreamLookup(svc, member.id, videoId, () => fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/stream/${videoId}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
      }
    ));
    if (looked.forbidden) {
      return new Response(
        JSON.stringify({ success: false, error: 'Forbidden' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    const cloudflareResponse = looked.result;

    const cloudflareData = await cloudflareResponse.json()

    if (!cloudflareResponse.ok) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: cloudflareData.errors?.[0]?.message || 'Failed to fetch video details'
        }),
        { status: cloudflareResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Only a video the caller uploaded, or one on something they can see;
    // never the details of an arbitrary id.
    if (!(await canAccessStream(svc, member.id, videoId, cloudflareData?.result?.creator))) {
      return new Response(
        JSON.stringify({ success: false, error: 'Forbidden' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify(cloudflareData),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in cloudflare-stream-details function:', error)
    
    return new Response(
      JSON.stringify({ success: false, error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
