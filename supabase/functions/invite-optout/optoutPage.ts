/** Pure opt-out HTML owns presentation only; GET never performs an opt-out.
 * URL encoding plus HTML escaping keeps even untrusted helper inputs inert.
 */
const escape = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);

export function optoutPage(state: 'confirm' | 'done' | 'expired', token?: string): string {
  const content = state === 'confirm'
    ? `<p style="font-size:16px;font-weight:600;margin:0">Stop invites from clbhouz members?</p><p style="font-size:14px;line-height:1.5;color:#64748B;margin:8px 0 0">You won't get any more invites to clbhouz from anyone, to this address.</p><form method="POST" action="?t=${escape(encodeURIComponent(token ?? ''))}"><button type="submit" style="margin-top:20px;height:44px;padding:0 22px;border-radius:12px;background:#0F172A;color:#FFFFFF;font-size:15px;font-weight:600;border:none">Stop invites</button></form>`
    : `<p>${state === 'done' ? "Done. You won't get any more invites from clbhouz members." : 'That link has expired.'}</p>`;
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="background:#F8FAFC;color:#0F172A;font-family:system-ui;padding:32px">${content}</body></html>`;
}