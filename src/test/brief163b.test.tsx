/** Brief 163b: pure HTML and email contracts; no live requests or existing test edits. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { optoutPage } from '../../supabase/functions/invite-optout/optoutPage';
import { inviteEmail } from '../../supabase/functions/send-member-invite/inviteEmail';

const token = '123e4567-e89b-42d3-a456-426614174000';
const page = (html: string) => new DOMParser().parseFromString(html, 'text/html');

describe('Brief 163b', () => {
  it('confirm carries a POST form with the query token and Stop invites, not Done', () => {
    const doc = page(optoutPage('confirm', token));
    const form = doc.querySelector('form');
    expect(form?.getAttribute('method')).toBe('POST');
    expect(form?.getAttribute('action')).toBe(`?t=${encodeURIComponent(token)}`);
    expect(form?.querySelector('button')?.textContent).toBe('Stop invites');
    expect(doc.body.textContent).toContain('Stop invites from clbhouz members?');
    expect(doc.body.textContent).toContain("You won't get any more invites to clbhouz from anyone, to this address.");
    expect(doc.body.textContent).not.toContain('Done.');
  });

  it('done and expired carry their exact lines without a form', () => {
    const done = page(optoutPage('done'));
    const expired = page(optoutPage('expired'));
    expect(done.body.textContent).toBe("Done. You won't get any more invites from clbhouz members.");
    expect(expired.body.textContent).toBe('That link has expired.');
    expect(done.querySelector('form')).toBeNull();
    expect(expired.querySelector('form')).toBeNull();
  });

  it('escapes markup tokens inside the URL-encoded confirm action', () => {
    const markup = `"><script>alert('x')</script>&`;
    const html = optoutPage('confirm', markup);
    const doc = page(html);
    expect(html).not.toContain(markup);
    expect(html).toContain('&#39;');
    expect(doc.querySelector('script')).toBeNull();
    expect(doc.querySelector('form')?.getAttribute('action')).toBe(`?t=${encodeURIComponent(markup)}`);
    expect(doc.querySelectorAll('form')).toHaveLength(1);
  });

  it('source invokes invite_optout only inside the POST branch, never reachable from GET', () => {
    const source = readFileSync('supabase/functions/invite-optout/index.ts', 'utf8');
    const getStart = source.indexOf("if (req.method === 'GET')");
    const postStart = source.indexOf("if (req.method === 'POST')");
    const rpc = "admin.rpc('invite_optout', { p_token: parsed.data })";
    expect(getStart).toBeGreaterThan(-1);
    expect(postStart).toBeGreaterThan(getStart);
    const getBranch = source.slice(getStart, postStart);
    expect(getBranch).toContain('return new Response(optoutPage(');
    expect(getBranch).not.toMatch(/\.rpc\s*\(/);
    expect(source.slice(0, postStart)).not.toContain(rpc);
    expect(source.slice(postStart, source.indexOf("return new Response(optoutPage('expired'), { status: 405"))).toContain(rpc);
    expect(source.split(rpc)).toHaveLength(2);
    expect(source).not.toMatch(/req\.(json|text|formData|arrayBuffer|body)\b/);
  });

  it('email headers carry the unsubscribe URL and mail-app one-click POST contract', () => {
    const url = `https://example.test/functions/v1/invite-optout?t=${token}`;
    const email = inviteEmail({ inviter_first_name: 'Ben', contact: 'friend@example.test', message: 'Join me', share_url: 'https://clbhouz.co.uk/i/example' }, false, url);
    expect(email.headers['List-Unsubscribe']).toBe(`<${url}>`);
    expect(email.headers['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click');
  });
});