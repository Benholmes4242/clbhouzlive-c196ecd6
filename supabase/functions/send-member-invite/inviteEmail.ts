/** Escape all member-authored values before putting them in house-style HTML. */
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export function inviteEmail(record: { inviter_first_name: string; contact: string; message: string; share_url: string }, member: boolean, optout: string, pageUrl: string = optout) {
  const name = record.inviter_first_name.replace(/[\r\n"<>]/g, '');
  const label = member ? 'Open clbhouz' : `Join ${name} on clbhouz`;
  const footer = `You got this because ${name} invited you on clbhouz. Don't want invites from clbhouz members?`;
  return {
    from: `"${name} via clbhouz" <support@clbhouz.co.uk>`, reply_to: 'support@clbhouz.co.uk', to: record.contact,
    subject: `${name} ${member ? 'wants to connect on' : 'invited you to'} clbhouz`,
    text: `${record.message}\n\n${label}: ${record.share_url}\n\n${footer} Stop them: ${pageUrl}`,
    html: `<!doctype html><html><body style="margin:0;padding:24px;background:#F4F6F8;color:#0F172A;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif"><div style="max-width:520px;margin:auto;background:#FFFFFF;border:1px solid rgba(15,23,42,.08);border-radius:16px;padding:24px"><h2 style="font-size:19px">clbhouz</h2><p style="font-size:14.5px;line-height:1.55">${escape(record.message)}</p><p><a href="${escape(record.share_url)}" style="display:inline-block;padding:12px 22px;background:#0F172A;color:#FFFFFF;border-radius:12px;text-decoration:none;font-weight:600">${escape(label)}</a></p><p style="font-size:12px;color:#64748B;line-height:1.5">${escape(footer)} <a href="${escape(pageUrl)}">Stop them</a>.</p></div></body></html>`,
    headers: { 'List-Unsubscribe': `<${optout}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  };
}
