/** Shared tourhub country helpers (moved from player-v2/playerRules, Brief 75).
 * A stored code or name resolves to its English region name; unknown values pass through. */
import { countryCodeToFlag } from '../utils/countryFlags';
export const countryIso = (name:string) => {const flag=countryCodeToFlag(name);return flag ? [...flag].map(c=>String.fromCharCode((c.codePointAt(0)??0)-127397)).join('') : '';};
/** Display-name overrides (ruling): Hong Kong reads "Hong Kong", not "Hong Kong SAR China"; flags unaffected. */
const NAME_OVERRIDES: Record<string, string> = { HK: 'Hong Kong' };
export const countryName = (name:string) => {const iso=countryIso(name);return iso ? NAME_OVERRIDES[iso] ?? new Intl.DisplayNames(['en'],{type:'region'}).of(iso)??name : name;};
