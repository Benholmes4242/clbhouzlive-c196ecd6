// Shared fail-closed caller identification for USER-FACING edge functions.
//
// Companion to internalAuth.ts (which guards cron/maintenance functions with a
// shared secret). Use this when the caller is a signed-in member.
//
// Why this exists: the Functions gateway no longer pre-validates legacy HS256
// JWTs, so `verify_jwt = false` is set on functions that validate in code. A
// function that self-validates MUST do it fail-closed, on every path, before it
// touches any data.
//
// The token is checked with auth.getUser(jwt): the auth server answers, so it
// works under the legacy shared secret and asymmetric signing keys alike, and it
// exists on every client version this project pins. getClaims() does NOT exist
// on the version imported below (auth-js 2.65.0): calling it threw, the catch
// returned null, and every signed-in caller was refused (found 20 Dec 2026).
// Never switch back without bumping the import and proving the method exists.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { isInternalOrServiceRole } from "./internalAuth.ts";

export interface Caller {
  id: string;
  email?: string;
  jwt: string;
  /** True for a guest (anonymous) session, read from the user's is_anonymous flag. */
  isAnonymous?: boolean;
}

function admin() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );
}

/** Returns the authenticated caller, or null when the token is absent/invalid. */
export async function resolveCaller(req: Request): Promise<Caller | null> {
  const authHeader = req.headers.get("Authorization") ?? req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const jwt = authHeader.slice(7).trim();
  if (!jwt) return null;

  const client = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: `Bearer ${jwt}` } }, auth: { persistSession: false } },
  );

  try {
    const { data, error } = await client.auth.getUser(jwt);
    const user = data?.user as { id?: string; email?: string; is_anonymous?: boolean } | null | undefined;
    const sub = user?.id;
    if (error || !sub) return null;
    return {
      id: sub,
      email: user?.email ?? undefined,
      jwt,
      isAnonymous: user?.is_anonymous === true,
    };
  } catch (_) {
    return null;
  }
}

export function unauthorized(
  corsHeaders: Record<string, string>,
  message = "Unauthorized",
): Response {
  return new Response(JSON.stringify({ error: message }), {
    status: 401,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export function forbidden(
  corsHeaders: Record<string, string>,
  message = "Forbidden",
): Response {
  return new Response(JSON.stringify({ error: message }), {
    status: 403,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

/** Panel admin check, matching the admin_memberships pattern used elsewhere. */
export async function isPanelAdmin(userId: string): Promise<boolean> {
  const { data, error } = await admin()
    .from("admin_memberships")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    console.error("[callerAuth] admin check failed", error);
    return false;
  }
  return !!data && ["super_admin", "admin", "moderator"].includes(data.role as string);
}

// ---------------------------------------------------------------------------
// Brief 228 guards. Each is called straight after the CORS preflight, before
// any read, write or outbound call, on every code path.
// ---------------------------------------------------------------------------

/** 1b. A signed-in member, or a 401. `allowGuest: false` refuses guest sessions.
 * The public app key is not a member: it carries no `sub`. */
export async function requireMember(
  req: Request,
  corsHeaders: Record<string, string>,
  opts: { allowGuest?: boolean } = {},
): Promise<Caller | Response> {
  const caller = await resolveCaller(req);
  if (!caller) return unauthorized(corsHeaders);
  if (opts.allowGuest === false && caller.isAnonymous) return unauthorized(corsHeaders);
  return caller;
}

/** True when the project's own full-admin check (`admin_is_full`, the one
 * admin_run_cron_job uses) passes for this caller. Asked as the caller, so the
 * database decides from the token, never from an id we pass. Fails closed. */
export async function isFullAdmin(caller: Caller): Promise<boolean> {
  try {
    const scoped = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: `Bearer ${caller.jwt}` } }, auth: { persistSession: false } },
    );
    const { data, error } = await scoped.rpc("admin_is_full");
    return !error && data === true;
  } catch (_) {
    return false;
  }
}

/** 1c. A FULL admin (Ben's ruling, 20 Dec 2026): 401 with no valid user, 403
 * for everyone else, moderators and limited admins included. */
export async function requireAdmin(
  req: Request,
  corsHeaders: Record<string, string>,
): Promise<Caller | Response> {
  const caller = await resolveCaller(req);
  if (!caller) return unauthorized(corsHeaders);
  if (caller.isAnonymous || !(await isFullAdmin(caller))) return forbidden(corsHeaders);
  return caller;
}

/** The named exceptions only: a function whose admin screen accepts more than
 * full admins passes the exact roles that screen accepts. Unexpired rows only. */
export async function requireAdminRole(
  req: Request,
  corsHeaders: Record<string, string>,
  roles: readonly string[],
): Promise<Caller | Response> {
  const caller = await resolveCaller(req);
  if (!caller) return unauthorized(corsHeaders);
  if (caller.isAnonymous) return forbidden(corsHeaders);
  const { data, error } = await admin()
    .from("admin_memberships")
    .select("role, expires_at")
    .eq("user_id", caller.id)
    .maybeSingle();
  if (error || !data) return forbidden(corsHeaders);
  const expires = data.expires_at ? Date.parse(data.expires_at as string) : null;
  if (expires !== null && !(expires > Date.now())) return forbidden(corsHeaders);
  return roles.includes(data.role as string) ? caller : forbidden(corsHeaders);
}

/** 1d. The internal secret or service-role key, else a full admin.
 * Returns null to proceed, or the refusal to send back. */
export async function internalOrAdmin(
  req: Request,
  corsHeaders: Record<string, string>,
): Promise<Response | null> {
  if (isInternalOrServiceRole(req)) return null;
  const admin = await requireAdmin(req, corsHeaders);
  return admin instanceof Response ? admin : null;
}
