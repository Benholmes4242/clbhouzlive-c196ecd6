/**
 * CONSENT SCREEN WORDING. LEGALLY OPERATIVE. DO NOT EDIT.
 *
 * Ben wrote every string here (signed-off mock, 17 Dec 2026). Each is exact,
 * including punctuation and capitalisation, and has to match the published
 * Privacy Policy. If something does not fit, change the layout, never the
 * words. If a string looks wrong, say so and stop; do not fix it.
 *
 * The sentence beside the tick box is the one the server records and the only
 * one it accepts, so it is read from the shared rules, not typed again here.
 */
import { CONSENT_STATEMENT } from '../../../../../../supabase/functions/_shared/whsConsentRules';

export const CONSENT_COPY = {
  /** Two lines, hard break between them. */
  title: ['Permission to connect', 'England Golf'],
  lede: 'To keep your handicap current, clbhouz signs in to England Golf as you. Here is exactly what that involves.',
  rows: [
    { label: 'We store', value: 'Your England Golf sign-in details', sub: 'Encrypted. Never shown to anyone, including us.' },
    { label: 'We take', value: 'Your handicap record, your rounds, your England Golf profile and your England Golf friends list', sub: null },
    { label: 'How often', value: 'Up to four times a day', sub: 'Whether or not the app is open.' },
    { label: 'Stopping', value: 'Any time, in Manage handicap', sub: 'Disconnect, or remove your handicap data as well.' },
  ],
  /** Qualifier: [before, the phrase in white, after]. */
  qualifier: [
    'From your England Golf friends list we keep ',
    'only golfers who are already clbhouz members',
    ' and have connected their own handicap. Everyone else is discarded the moment it reaches us.',
  ],
  statement: CONSENT_STATEMENT,
  /** Ben, 20 Dec 2026. One line beneath the sentence, shown ONLY when the
   * background retries are in play. The signed-off text above does not change. */
  backgroundRetry: "If England Golf is slow to respond we'll hold your details securely while we keep trying, and remove them if it doesn't connect.",
  /** Links line: text, then a linked title, alternating. */
  links: {
    before: 'Read the ',
    first: { slug: 'handicap-data', title: 'Handicap and Third-Party Data Policy' },
    between: ' and the ',
    second: { slug: 'privacy', title: 'Privacy Policy' },
    after: '.',
  },
  connect: 'Connect',
  notNow: 'Not now',
} as const;
