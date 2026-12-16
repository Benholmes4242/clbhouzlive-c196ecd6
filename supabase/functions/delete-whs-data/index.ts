// Hard disconnect: removes connection + ALL associated data. Cannot be undone.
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

  // All connections this user has ever had (in case there are orphans)
  const { data: allConns } = await admin
    .from("whs_connections")
    .select("id, vault_secret_id")
    .eq("user_id", user.id);

  const connectionIds = (allConns ?? []).map((c: any) => c.id);

  // Ben's ruling, 16 Dec 2026. Each stored password is recorded for deletion
  // BEFORE its connection row is removed, so one that will not delete can
  // still be found, retried and reported.
  const secretIds = (allConns ?? []).map((c: any) => c.vault_secret_id as string | null).filter((v): v is string => !!v);
  for (const secretId of secretIds) {
    await recordPasswordDeletion(admin, { vaultSecretId: secretId, userId: user.id, source: "delete-handicap-data" });
  }

  // Delete in dependency order. Some redundant due to CASCADE but explicit is safer.
  if (connectionIds.length > 0) {
    const { data: scoreIds } = await admin
      .from("whs_scores")
      .select("id")
      .in("connection_id", connectionIds);
    const scoreIdList = (scoreIds ?? []).map((s: any) => s.id);
    if (scoreIdList.length > 0) {
      await admin.from("whs_score_holes").delete().in("score_id", scoreIdList);
    }
    await admin.from("whs_scores").delete().in("connection_id", connectionIds);
    await admin.from("whs_handicap_snapshots").delete().in("connection_id", connectionIds);
    await admin.from("whs_friends").delete().in("connection_id", connectionIds);
  }

  await admin.from("whs_invites").delete().eq("inviter_user_id", user.id);
  await admin.from("whs_invite_completions").delete()
    .or(`inviter_user_id.eq.${user.id},invitee_user_id.eq.${user.id}`);

  if (connectionIds.length > 0) {
    await admin.from("whs_connections").delete().in("id", connectionIds);
  }

  // The connection rows are gone, so nothing can reach these secrets. Three
  // tries each now; anything left is retried by every scheduled sync run.
  let passwordRemoved = true;
  for (const secretId of secretIds) {
    const gone = await tryPasswordDeletion(admin, { vaultSecretId: secretId, caller: "delete-whs-data", tellMember: true });
    if (!gone) passwordRemoved = false;
  }

  // Clear the stale WHS-owned index on the profile so display resolvers
  // fall back to manual_handicap_index (or 'none').
  try {
    await admin
      .from("user_profiles")
      .update({ eg_handicap_index: null })
      .eq("id", user.id);
  } catch (err) {
    console.error("[delete-whs-data] clear eg_handicap_index failed (non-fatal):", err);
  }


  return new Response(JSON.stringify({
    ok: true,
    password_removed: passwordRemoved,
    message: "All England Golf data deleted",
  }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
});
