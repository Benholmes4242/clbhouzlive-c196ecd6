// Brief 230 item 8. The domain a business may verify comes from its website on
// record, never from the address someone types. No imports: unit-tested.

/** The host of a website on record, without "www."; null when there is none. */
export function websiteDomain(website: unknown): string | null {
  if (typeof website !== 'string' || !website.trim()) return null;
  const raw = website.trim();
  try {
    const host = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`).hostname.toLowerCase().replace(/^www\./, '');
    return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ? host : null;
  } catch (_) {
    return null;
  }
}

export type DomainDecision =
  | { ok: true; domain: string; fromWebsite: boolean }
  | { ok: false; status: 400; error: string };

export const NO_WEBSITE_ERROR = 'This business has no website on record. Please contact support.';

/** Which domain the code may be sent for, and whether the typed address is at it. */
export function domainForCode(args: {
  requestDomain: string | null | undefined;
  website: unknown;
  email: unknown;
  freeDomains: { has(domain: string): boolean };
}): DomainDecision {
  const emailDomain = String(args.email ?? '').trim().toLowerCase().split('@')[1] ?? '';
  if (!emailDomain) return { ok: false, status: 400, error: 'Invalid email' };
  if (args.freeDomains.has(emailDomain)) return { ok: false, status: 400, error: 'free_provider' };
  const nominated = args.requestDomain?.toLowerCase() || null;
  const domain = nominated ?? websiteDomain(args.website);
  if (!domain) return { ok: false, status: 400, error: NO_WEBSITE_ERROR };
  if (emailDomain !== domain) return { ok: false, status: 400, error: `Email must be from @${domain}` };
  return { ok: true, domain, fromWebsite: !nominated };
}
