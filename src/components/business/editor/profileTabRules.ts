/** Brief 200 pure row rules for the Edit business Profile tab. The hours
 * summary reads the same per-day fallback as the Hours sheet; a day without
 * both times counts as closed, matching the completion measure. */
import { DAYS_ORDER, DEFAULT_OPENING_HOURS, type OpeningHours, type SocialFields } from './editorTypes';

/** Null means the row reads "Hidden": not shown, or no open day. */
export function hoursSummary(hours: OpeningHours, shown: boolean): string | null {
  const days = DAYS_ORDER.map(key => {
    const entry = hours[key] ?? DEFAULT_OPENING_HOURS[key];
    return { key, text: !entry.closed && entry.open && entry.close ? `${entry.open}–${entry.close}` : 'closed' };
  });
  if (!shown || days.every(day => day.text === 'closed')) return null;
  const runs: { from: string; to: string; text: string }[] = [];
  for (const day of days) {
    const last = runs[runs.length - 1];
    if (last && last.text === day.text) last.to = day.key; else runs.push({ from: day.key, to: day.key, text: day.text });
  }
  return runs.map(run => `${run.from === run.to ? run.from : `${run.from}–${run.to}`} ${run.text}`).join(' · ');
}

/** Linked networks in the row's fixed order with their square's letters. */
const SOCIAL_MARKS: [keyof SocialFields, string][] = [['instagram', 'IG'], ['tiktok', 'TT'], ['twitter', 'X'], ['youtube', 'YT'], ['facebook', 'f']];
export function socialMarks(social: SocialFields): string[] {
  return SOCIAL_MARKS.filter(([field]) => !!social[field]?.trim()).map(([, mark]) => mark);
}

/** Foot line under On your profile; null while a main button exists. */
export function mainButtonFoot(hasMainButton: boolean, contact: { phone?: string | null; email?: string | null; website?: string | null }): string | null {
  if (hasMainButton) return null;
  return contact.phone || contact.email || contact.website
    ? 'Choose a main button so golfers have one thing to tap.'
    : 'Add a phone, email or website to give golfers a main button.';
}
