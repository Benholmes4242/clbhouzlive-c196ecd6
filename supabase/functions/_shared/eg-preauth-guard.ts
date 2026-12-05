// supabase/functions/_shared/eg-preauth-guard.ts
//
// Opening guard shared by the sweep and the nightly worker: abort before any
// connection when EG_PREAUTH_TOKEN is missing or about to expire, so a lapsed
// shared token is never written onto members' rows.

import { preAuthExpiry } from "./eg-api.ts";

/* SWEEP MARGIN. Deliberately wider than eg-api.ts's PREAUTH_EXPIRY_MARGIN_MS:
   the opening guard runs before any connection, so it needs room for the
   token not to die between the guard and the first connection's request.
   Two margins over ONE decoder (preAuthExpiry) is correct; two decoders is not. */
const TOKEN_EXPIRY_MARGIN_S = 120;
export function preAuthTokenProblem(): { reason: "missing" | "expired"; expiredAt?: string } | null {
  const tok = Deno.env.get("EG_PREAUTH_TOKEN");
  if (!tok || !tok.trim()) return { reason: "missing" };
  const expiresAt = preAuthExpiry(tok);
  if (expiresAt != null && expiresAt - TOKEN_EXPIRY_MARGIN_S * 1000 <= Date.now()) {
    return { reason: "expired", expiredAt: new Date(expiresAt).toISOString() };
  }
  return null;
}

