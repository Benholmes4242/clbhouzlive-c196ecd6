# Brief 163b live GET confirmation stop

No failing tests: 5/5 focused, 13,554/13,554 across 1,118 files; only brief163b +5/+1. All four JSONs committed separately. Both requested functions successfully deployed.

Source: supabase/functions/invite-optout/index.ts:11 sets text/html; GET at :14 returns the confirmation form.
Actual live GET headers: Content-Type: text/plain; Content-Security-Policy: default-src 'none'; sandbox; Cache-Control: no-store; status 200.
Chromium actual: one literal HTML text node, zero Stop invites buttons. This blocks §1a’s usable confirmation form. Browser evidence: live-checks.json; the safe fabricated UUID was used only with GET and no contact was opted out.

No app-route workaround, source adjustment, existing test edit or rerun followed the finding. Await Ben’s scope decision; proposed app-served confirmation form with deliberate POST to the existing function. Real mail delivery, successful real opt-out and mail-app one-click remain unverified.
