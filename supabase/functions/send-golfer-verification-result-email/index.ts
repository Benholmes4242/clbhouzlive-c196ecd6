/**
 * BRIEF_VERIFICATION_PHASE_5B §5.3 — the golfer is EMAILED.
 *
 * Same Resend path and shell as the business result email; a missing key or
 * address is logged and skipped, never fatal to the decision that caused it.
 */
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

import { corsFor } from '../_shared/cors.ts';
import { GOLFER_REASON_LABEL } from '../_shared/verificationRevocationReasons.ts';
import { requireInternalOrServiceRole } from '../_shared/internalAuth.ts';

export const GOLFER_EMAIL_FROM = "clbhouz <support@clbhouz.co.uk>";
export const GOLFER_EMAIL_REPLY_TO = "support@clbhouz.co.uk";

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

type Outcome = "approved" | "rejected" | "removed";

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] ?? c));
}

function shell(inner: string) {
  return `<!DOCTYPE html><html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#0f172a;background:#f8fafc;margin:0;padding:24px;">
    <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#0f172a;color:#fff;padding:18px 22px;font-weight:700;">clbhouz</div>
      <div style="padding:22px;">
        ${inner}
        <p style="margin-top:24px;color:#64748b;font-size:12px;">This is an automated message from clbhouz.</p>
      </div>
    </div>
    <style>.cta{display:inline-block;background:#0f172a;color:#fff!important;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:600;}</style>
  </body></html>`;
}

// The sender and all result copy are built once for the actual Resend payload.
export function buildGolferEmail(recipient: string, outcome: Outcome, proKind: string | null, reason: string | null, admin_note: string | null, appBase: string) {
  const cause = reason ? GOLFER_REASON_LABEL[reason] ?? "" : "";
  const isPro = proKind === "tour_pro" || proKind === "teaching_pro";
  const proLabel = proKind === "teaching_pro" ? "teaching professional" : "tour professional";

  let subject: string;
  let inner: string;
  let text: string;

  if (outcome === "approved") {
    subject = isPro ? "You're verified as a pro on clbhouz" : "You're verified on clbhouz";
    const approvedBody = isPro
    ? `Your profile now shows you're a verified ${proLabel}. Your PRO label is live and no handicap is needed.`
    : "Your verified badge is now live across your profile, posts and reviews.";
    text = `${approvedBody}\n\n${appBase}`;
    inner = `<h2 style="margin:0 0 8px;color:#0f172a;">You're verified</h2>
    <p style="margin:0 0 16px;color:#334155;">${approvedBody}</p>
    <a class="cta" href="${appBase}">Open clbhouz</a>`;
  } else {
    subject = outcome === "removed"
    ? (isPro ? "Your clbhouz pro verification has been removed" : "Your clbhouz verification has been removed")
    : (isPro ? "About your clbhouz pro verification" : "About your clbhouz verification");
    const body = [cause || (outcome === "removed"
    ? (isPro ? "Your pro verification has been removed." : "Your verified badge has been removed.")
    : (isPro ? "Your pro verification was declined." : "Your verification was not granted.")), admin_note].filter(Boolean).join(" ");
    text = `${body}\n\n${appBase}`;
    inner = `<h2 style="margin:0 0 8px;color:#0f172a;">Verification update</h2>
    <p style="margin:0 0 12px;color:#334155;">${escapeHtml(body)}</p>`;
  }

  return { from: GOLFER_EMAIL_FROM, reply_to: GOLFER_EMAIL_REPLY_TO, to: recipient, subject, text, html: shell(inner) };
}

serve(async (req) => {
  const corsHeaders = corsFor(req.headers.get('Origin'));
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  // Brief 228: scheduled jobs, database triggers and other functions only.
  const internalDenied = requireInternalOrServiceRole(req, corsHeaders);
  if (internalDenied) return internalDenied;


  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    // Brief 228: a decision is read from the request row by id, never from the
    // request. Only a badge removal, which has no request row, passes its note.
    const input = await req.json() as {
      request_id?: string; user_id?: string; removal?: boolean; reason?: string | null; admin_note?: string | null;
    };
    let user_id: string;
    let outcome: Outcome;
    let reason: string | null;
    let admin_note: string | null;
    let rowKind: string | null = null;
    if (input?.removal === true) {
      if (!input.user_id) return json({ ok: false, error: "Missing fields" }, 400);
      user_id = input.user_id;
      outcome = "removed";
      reason = input.reason ?? null;
      admin_note = input.admin_note ?? null;
    } else {
      if (!input?.request_id) return json({ ok: false, error: "Missing fields" }, 400);
      const { data: row } = await supabaseAdmin
        .from("golfer_verification_requests")
        .select("user_id, status, review_reason, admin_note, kind")
        .eq("id", input.request_id)
        .maybeSingle();
      if (!row) return json({ ok: false, error: "Request not found" }, 404);
      if (row.status !== "approved" && row.status !== "rejected") {
        console.warn("[golfer-result-email] request holds no decision; nothing sent", row.status);
        return json({ ok: true, skipped: "no_decision_on_row" });
      }
      user_id = row.user_id as string;
      outcome = row.status as Outcome;
      reason = (row.review_reason as string | null) ?? null;
      admin_note = (row.admin_note as string | null) ?? null;
      rowKind = (row.kind as string | null) ?? null;
    }

    let recipient: string | null = null;
    try {
      const { data: u } = await supabaseAdmin.auth.admin.getUserById(user_id);
      recipient = u?.user?.email ?? null;
    } catch (_) { /* fall through */ }
    if (!recipient) {
      const { data: p } = await supabaseAdmin.from("user_profiles").select("email").eq("id", user_id).maybeSingle();
      recipient = (p?.email as string | undefined) ?? null;
    }
    if (!recipient) return json({ ok: true, skipped: "no_recipient" });

    const appBase = Deno.env.get("APP_BASE_URL") || "https://www.clbhouz.co.uk";

    /* BRIEF 1 §9 — a pro request gets pro-specific copy. The caller passes
       only user_id, so the member's latest request supplies the kind. */
    let proKind: string | null = rowKind;
    if (!proKind) try {
      const { data: reqRow } = await supabaseAdmin
        .from("golfer_verification_requests")
        .select("kind")
        .eq("user_id", user_id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      proKind = (reqRow?.kind as string | undefined) ?? null;
    } catch (_) { /* fall through */ }
    const payload = buildGolferEmail(recipient, outcome, proKind, reason ?? null, admin_note ?? null, appBase);

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      console.log("[golfer-result-email] RESEND_API_KEY not set; email not sent");
      return json({ ok: true, skipped: "no_resend_key" });
    }

    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendApiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!r.ok) {
      const errText = await r.text();
      console.error("[golfer-result-email] resend failed", r.status, errText);
      return json({ ok: false, error: errText }, 502);
    }
    return json({ ok: true });
  } catch (e: any) {
    console.error("[golfer-result-email] error", e);
    return json({ ok: false, error: e?.message ?? String(e) }, 500);
  }
});
