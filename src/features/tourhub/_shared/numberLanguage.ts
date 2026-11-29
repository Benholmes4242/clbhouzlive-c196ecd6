/** Tour position/count grammar is locale-owned; injectable translation keeps
 * pure headline builders and event narratives on the same vocabulary. */
import i18next from 'i18next';
import en from '@/locales/en/tourhub.json';

export type NumberTranslator = (key: string, options?: Record<string, unknown>) => string;
const translate: NumberTranslator = (key, options) => {
  const path = key.split('.').slice(1);
  let value: unknown = en.numberLanguage;
  for (const part of path) value = value && typeof value === 'object' ? (value as Record<string, unknown>)[part] : undefined;
  const fallback = typeof value === 'string' ? Object.entries(options ?? {}).reduce((s, [k, v]) => s.split(`{{${k}}}`).join(String(v)), value) : '';
  return i18next.t(key, { ns: 'tourhub', ...options, defaultValue: fallback }) || fallback;
};
export function numberWord(n: number, t: NumberTranslator = translate): string {
  return Number.isInteger(n) && n >= 0 && n <= 10 ? t(`numberLanguage.words.${n}`) : String(n);
}
export function positionNumber(n: number, t: NumberTranslator = translate): string {
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'other' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'other';
  return t(`numberLanguage.ordinal.${suffix}`, { n });
}
export function positionWord(n: number, t: NumberTranslator = translate): string {
  return n >= 1 && n <= 10 ? t(`numberLanguage.positions.${n}`) : positionNumber(n, t);
}
export function leadPhrase(margin: number, t: NumberTranslator = translate): string {
  return margin === 0 ? t('numberLanguage.lead.tied') : t('numberLanguage.lead.by', { words: numberWord(Math.abs(margin), t) });
}