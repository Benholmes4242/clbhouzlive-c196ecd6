// Soft disconnect: removes whs_connections row + Vault secret.
// Keeps all historical data so the user can reconnect and resume.
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

import { corsFor } from '../_shared/cors.ts';
import { recordPasswordDeletion, tryPasswordDeletion } from '../_shared/vaultDeletion.ts';
function adminClient(): SupabaseClient {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

async function getAuthenticatedUser(req: Request): Promise<{ id: string } | null> {
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const userJwt = auth.slice(7);
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: `Bearer ${userJwt}` } } },
  );
  const { data, error } = await userClient.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id };
}

Deno.serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get('Origin'));
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "POST only" }), {
      status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const user = await getAuthenticatedUser(req);
  if (!user) {
    return new Response(JSON.stringify({ ok: false, error: "not_authenticated" }), {
      status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const admin = adminClient();

  const { data: conn } = await admin
    .from("whs_connections")
    .select("id, vault_secret_id")
    .eq("user_id", user.id)
    .eq("provider", "england_golf")
    .is("deleted_at", null)
    .maybeSingle();

  if (!conn) {
    return new Response(JSON.stringify({ ok: true, message: "Already disconnected" }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Ben's ruling, 16 Dec 2026. Written BEFORE the connection forgets which
  // password it held, so a delete that fails can still be found and retried.
  // A failure to record never blocks the disconnect.
  const secretId = (conn as any).vault_secret_id as string | null;
  if (secretId) {
    await recordPasswordDeletion(admin, { vaultSecretId: secretId, userId: user.id, source: "disconnect" });
  }

  // The member asked to stop: this happens now, whatever the vault does next.
  // With the pointer cleared nothing can reach the secret even while it exists.
  // Soft-delete: preserves historical whs_scores / gam_round_stats / gam_course_legends
  // so reconnect can revive this exact row (avoids unique-constraint conflicts on
  // (user_id, provider) and (passport_id, provider)).
  const { error: delErr } = await admin
    .from("whs_connections")
    .update({
      deleted_at: new Date().toISOString(),
      vault_secret_id: null,
    })
    .eq("id", conn.id);
  if (delErr) {
    console.error("[disconnect-whs] connection soft-delete failed:", delErr);
    return new Response(JSON.stringify({ ok: false, error: "disconnect_failed" }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Three tries now; if it still will not go, every scheduled sync run retries
  // it, the member is told in the app when it is gone and an admin is alerted.
  let passwordRemoved = true;
  if (secretId) {
    passwordRemoved = await tryPasswordDeletion(admin, { vaultSecretId: secretId, caller: "disconnect-whs", tellMember: true });
  }

  // Clear the stale WHS-owned index so display resolvers fall back to the
  // user's manual handicap (if any) and never show a phantom WHS number.
  try {
    await admin
      .from("user_profiles")
      .update({ eg_handicap_index: null })
      .eq("id", user.id);
  } catch (err) {
    console.error("[disconnect-whs] clear eg_handicap_index failed (non-fatal):", err);
  }


  return new Response(JSON.stringify({
    ok: true,
    password_removed: passwordRemoved,
    message: "Disconnected — your historical data is kept. Reconnect any time to resume syncing.",
  }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
});
