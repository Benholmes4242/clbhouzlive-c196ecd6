import { createHash, timingSafeEqual } from 'node:crypto';

// Type-only runtime contract also permits importing this gate in Vitest.
declare const Deno: { env: { get(name: string): string | undefined } };

// Shared fail-closed gate for internal edge functions. Hashing both values
// to fixed-length digests permits constant-time comparison without length exits.
//
// Every internal cron/backfill/maintenance function should call this
// immediately after CORS preflight. Returns a Response to return
// immediately if the caller is not authorized, or null if the caller
// is authorized to proceed.
//
// FAIL CLOSED: if INTERNAL_FN_SECRET is not configured the function
// refuses to run (returns 500). This is intentional so a mis-deployed
// function cannot run unguarded.

export function requireInternalSecret(
  req: Request,
  corsHeaders: Record<string, string>,
): Response | null {
  const expected = Deno.env.get("INTERNAL_FN_SECRET");
  if (!expected) {
    return new Response(
      JSON.stringify({ error: "Server misconfigured: internal secret unset" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
  const provided = req.headers.get("x-internal-secret");
  if (provided === null || !timingSafeEqual(
    createHash('sha256').update(provided).digest(),
    createHash('sha256').update(expected).digest(),
  )) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  return null;
}

function sameSecret(provided: string, expected: string): boolean {
  return timingSafeEqual(
    createHash('sha256').update(provided).digest(),
    createHash('sha256').update(expected).digest(),
  );
}

/** True when the request carries the internal secret or the service-role key.
 * Never throws and never logs either value. */
export function isInternalOrServiceRole(req: Request): boolean {
  const expected = Deno.env.get("INTERNAL_FN_SECRET");
  const provided = req.headers.get("x-internal-secret");
  if (expected && provided !== null && sameSecret(provided, expected)) return true;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const bearer = (req.headers.get("Authorization") ?? "").match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  return !!serviceKey && !!bearer && sameSecret(bearer, serviceKey);
}

// Brief 228 1a. For functions only a scheduled job, a database trigger or
// another function may call. Passes on the internal secret, or on the
// service-role key as the Bearer token (one database trigger sends that).
// The public app key and every member token fail with 401.
// FAIL CLOSED: 500 when INTERNAL_FN_SECRET is not configured.
export function requireInternalOrServiceRole(
  req: Request,
  corsHeaders: Record<string, string>,
): Response | null {
  const headers = { ...corsHeaders, "Content-Type": "application/json" };
  if (!Deno.env.get("INTERNAL_FN_SECRET")) {
    return new Response(
      JSON.stringify({ error: "Server misconfigured: internal secret unset" }),
      { status: 500, headers },
    );
  }
  if (isInternalOrServiceRole(req)) return null;
  return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers });
}

/** Headers a server function sends when it calls another internal function. */
export function internalCallHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return { ...extra, "x-internal-secret": Deno.env.get("INTERNAL_FN_SECRET") ?? "" };
}
