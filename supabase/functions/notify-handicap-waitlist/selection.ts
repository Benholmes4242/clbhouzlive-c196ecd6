/**
 * Brief 77E: pure rules for notify-handicap-waitlist, importable by Vitest.
 * LIVE_COUNTRIES MUST mirror every WHS_COUNTRIES entry with supported: true in
 * src/lib/whs/whsCountries.ts (src/ does not deploy with functions);
 * enforced by src/test/brief77eWaitlistNotify.test.tsx.
 */
export const LIVE_COUNTRIES: ReadonlyArray<{ id: string; name: string; body: string }> = [
  { id: 'gb-eng', name: 'England', body: 'England Golf' },
];
export const LIVE_COUNTRY_IDS: readonly string[] = LIVE_COUNTRIES.map((c) => c.id);

export const NOTIF_TYPE = 'handicap_country_live';
export const CONNECT_PATH = '/manage/handicap';
export const EMAIL_ORIGIN = 'https://clbhouz.co.uk';

export interface WaitlistRow { id: string; user_id: string; country_id: string; notified_live: boolean }

/** Rows still owed a message: a live country and not yet notified. */
export function selectPending(rows: WaitlistRow[]): WaitlistRow[] {
  return rows.filter((r) => !r.notified_live && LIVE_COUNTRY_IDS.includes(r.country_id));
}

export function copyFor(countryId: string) {
  const c = LIVE_COUNTRIES.find((x) => x.id === countryId);
  if (!c) return null;
  return {
    title: `${c.name} is now available on clbhouz`,
    message: `You can now connect your ${c.body} handicap.`,
    subject: `${c.name} is now available on clbhouz`,
    link: `${EMAIL_ORIGIN}${CONNECT_PATH}`,
    country: c,
  };
}
