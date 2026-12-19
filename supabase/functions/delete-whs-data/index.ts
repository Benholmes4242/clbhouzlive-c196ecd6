// Hard disconnect: removes the connection and everything derived from it.
// Cannot be undone. What goes, and in what order, lives in _shared/whsErasure.ts
// (Ben's rulings 1 and 2, 16 Dec 2026); this file repeats none of it.
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

import { corsFor } from '../_shared/cors.ts';
import { recordPasswordDeletion, tryPasswordDeletion } from '../_shared/vaultDeletion.ts';
import { eraseHandicapData } from '../_shared/whsErasure.ts';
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
  const { data: allConns, error: connsErr } = await admin
    .from("whs_connections")
    .select("id, vault_secret_id")
    .eq("user_id", user.id);

  // Ben's ruling, 19 Dec 2026: a read that fails is not "no connection". An
  // unread connection is an unrecorded password, so stop before anything goes.
  if (connsErr) {
    console.error(JSON.stringify({ event: "whs_connection_read_failed", caller: "delete-whs-data", user_id: user.id, detail: String(connsErr.message ?? "").slice(0, 200) }));
    return new Response(JSON.stringify({ ok: false, error: "delete_failed" }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Ben's ruling, 16 Dec 2026. Each stored password is recorded for deletion
  // BEFORE its connection row is removed, so one that will not delete can
  // still be found, retried and reported.
  const secretIds = (allConns ?? []).map((c: any) => c.vault_secret_id as string | null).filter((v): v is string => !!v);
  for (const secretId of secretIds) {
    await recordPasswordDeletion(admin, { vaultSecretId: secretId, userId: user.id, source: "delete-handicap-data" });
  }

  // Fixed order (the ordering trap, see the shared rule): collect the round
  // ids, remove everything that points at them, then the connection rows, then
  // rebuild the record boards. The rebuild runs after the reply so the member
  // is not kept waiting on other members' boards.
  let erased = true;
  try {
    const { report } = await eraseHandicapData(admin, user.id, {
      supabaseUrl: Deno.env.get("SUPABASE_URL")!,
      serviceKey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      defer: (work) => {
        // deno-lint-ignore no-explicit-any
        const rt = (globalThis as any).EdgeRuntime;
        if (rt?.waitUntil) rt.waitUntil(work); else void work;
      },
    });
    console.log(JSON.stringify({ event: "whs_delete_data_report", report }));
    erased = !report.whs_connections?.error;
  } catch (err) {
    erased = false;
    console.error("[delete-whs-data] erasure failed:", err);
  }
  if (!erased) {
    return new Response(JSON.stringify({ ok: false, error: "delete_failed" }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // The connection rows are gone, so nothing can reach these secrets. Three
  // tries each now; anything left is retried by every scheduled sync run.
  let passwordRemoved = true;
  for (const secretId of secretIds) {
    const gone = await tryPasswordDeletion(admin, { vaultSecretId: secretId, caller: "delete-whs-data", tellMember: true });
    if (!gone) passwordRemoved = false;
  }

  // Clear the WHS-owned figures held on the profile itself (index, connected
  // flag, recent rounds) so nothing synced survives there.
  try {
    await admin
      .from("user_profiles")
      .update({ eg_handicap_index: null, eg_app_connected: false, eg_recent_rounds: null })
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
