/**
 * CONSENT SCREEN WORDING. PLACEHOLDER ONLY.
 *
 * Ben writes every word here: this text is the legally operative description of
 * what clbhouz collects and holds. Nothing in this file is to be drafted,
 * improved or filled in by anyone else. Replace each placeholder with his
 * wording, exactly.
 *
 * The server refuses to record a consent whose sentence still starts with the
 * placeholder mark (whsConsentRules.ts), so this screen cannot connect anyone
 * until the real wording is in.
 */
export const CONSENT_COPY = {
  kicker: '[Placeholder kicker]',
  title: '[Placeholder heading]',
  /** The explanation: what is collected, what is kept, how often it syncs. */
  body: [
    '[Placeholder paragraph. Ben is writing this. It will say what clbhouz collects when you connect, what it keeps and for how long, and how often it checks England Golf. This filler is here only so the screen is laid out around a real paragraph of about this length and nothing in it is to be read as a description of anything.]',
  ],
  linksLabel: '[Placeholder links label]',
  /** The sentence beside the tick box. Stored with every consent record. */
  statement: '[Placeholder consent sentence beside the tick box.]',
} as const;
