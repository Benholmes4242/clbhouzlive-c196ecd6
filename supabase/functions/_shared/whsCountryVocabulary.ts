/**
 * WHS country -> the set of catalogue `sub_country` values it may match.
 *
 * WHY A SET. England Golf's country and the catalogue's `sub_country` sit at
 * different levels of geography: `sub_country` holds a UK nation or a US
 * state, while England Golf sends a country. Comparing the two as strings
 * flags every US course and every course sent under a UK-wide code as a
 * mismatch (the December 2026 audit returned twelve rows, all correct
 * matches). So a country resolves to every value it may legitimately sit in.
 *
 * READ `country` AND `sub_country` ONLY. `golf_courses.country_code` is a dead
 * column (one value, with a trailing space); nothing may be built on it.
 *
 * FAIL CLOSED. A code or name that is not listed resolves to nothing, and a
 * candidate with no `sub_country` is refused. Where a row carries both a
 * known code and a known name, a candidate must satisfy both.
 *
 * The audit statement Ben runs is written from these same tables; change one,
 * change the other. `src/lib/whs/countryVocabulary.ts` is the older name-only
 * table used by the admin screens; every pair it allows is allowed here
 * (pinned by whsCountryVocabulary.test.ts).
 */

export const UK_NATIONS = ['England', 'Scotland', 'Wales', 'Northern Ireland'] as const;

/** England Golf publishes Northern Irish courses under Ireland. */
const IRELAND = ['Ireland', 'Northern Ireland'] as const;

export const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
  'Connecticut', 'Delaware', 'District of Columbia', 'Florida', 'Georgia',
  'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
  'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
  'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire',
  'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota',
  'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island',
  'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont',
  'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
] as const;

/** Keys are upper case. */
export const WHS_CODE_TO_SUB_COUNTRIES: Record<string, readonly string[]> = {
  ENG: ['England'],
  'GB-ENG': ['England'],
  SCO: ['Scotland'],
  'GB-SCT': ['Scotland'],
  WAL: ['Wales'],
  'GB-WLS': ['Wales'],
  NIR: ['Northern Ireland'],
  'GB-NIR': ['Northern Ireland'],
  GB: UK_NATIONS,
  UK: UK_NATIONS,
  IE: IRELAND,
  IRL: IRELAND,
  US: US_STATES,
  USA: US_STATES,
  PT: ['Portugal'],
  ES: ['Spain'],
  FR: ['France'],
  GR: ['Greece'],
  IT: ['Italy'],
  MX: ['Mexico'],
  // The catalogue files Canada as one value, not by province (unlike the
  // United States). Both shapes are valid; a set of one covers this one.
  CA: ['Canada'],
  CAN: ['Canada'],
};

/** Keys are lower case. */
export const WHS_NAME_TO_SUB_COUNTRIES: Record<string, readonly string[]> = {
  england: ['England'],
  scotland: ['Scotland'],
  wales: ['Wales'],
  'northern ireland': ['Northern Ireland'],
  'united kingdom': UK_NATIONS,
  'great britain': UK_NATIONS,
  ireland: IRELAND,
  'united states': US_STATES,
  'united states of america': US_STATES,
  usa: US_STATES,
  portugal: ['Portugal'],
  spain: ['Spain'],
  france: ['France'],
  greece: ['Greece'],
  italy: ['Italy'],
  mexico: ['Mexico'],
  canada: ['Canada'],
};

export type WhsCountry = {
  country_code?: string | null;
  country_name?: string | null;
};

export type CountryVerdict =
  | 'compatible'
  | 'not_in_vocabulary'
  | 'catalogue_has_no_nation'
  | 'nations_disagree';

function forCode(code: string | null | undefined): readonly string[] | null {
  const k = code?.trim().toUpperCase();
  return k ? WHS_CODE_TO_SUB_COUNTRIES[k] ?? null : null;
}

function forName(name: string | null | undefined): readonly string[] | null {
  const k = name?.trim().toLowerCase();
  return k ? WHS_NAME_TO_SUB_COUNTRIES[k] ?? null : null;
}

/**
 * Every `sub_country` a course from this country may sit in. Empty when
 * neither the code nor the name is known. When both are known the result is
 * what they have in common, so a row whose code and name contradict each
 * other matches nothing.
 */
export function allowedSubCountriesFor(whs: WhsCountry): readonly string[] {
  const byCode = forCode(whs.country_code);
  const byName = forName(whs.country_name);
  if (byCode && byName) return byCode.filter((s) => byName.includes(s));
  return byCode ?? byName ?? [];
}

export function countryVerdict(
  whs: WhsCountry,
  candidateSubCountry: string | null | undefined,
): CountryVerdict {
  if (!forCode(whs.country_code) && !forName(whs.country_name)) return 'not_in_vocabulary';
  const sub = candidateSubCountry?.trim().toLowerCase();
  if (!sub) return 'catalogue_has_no_nation';
  return allowedSubCountriesFor(whs).some((a) => a.toLowerCase() === sub)
    ? 'compatible'
    : 'nations_disagree';
}

export function isWhsCountryCompatible(
  whs: WhsCountry,
  candidateSubCountry: string | null | undefined,
): boolean {
  return countryVerdict(whs, candidateSubCountry) === 'compatible';
}
