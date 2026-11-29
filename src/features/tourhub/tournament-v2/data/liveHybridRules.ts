/** Brief 57: the live hero's facts line, "<field> players · <purse> · Par <par> · <yards> yards".
 * Each segment is omitted when its value is missing; the purse keeps the
 * retired figures strip's format ($1.5M, or a grouped figure under a million). */
export function formatPurse(purse: number): string {
  return `$${purse >= 1000000 ? `${Number((purse / 1000000).toFixed(1))}M` : purse.toLocaleString('en-GB')}`;
}
export function liveFactsLine({ field, purse, par, yards }: { field: number | null; purse: number | null; par: number | null; yards: number | null }): string | null {
  const parts = [
    field != null && field > 0 ? `${field} players` : null,
    purse != null ? formatPurse(purse) : null,
    par != null ? `Par ${par}` : null,
    yards != null && yards > 0 ? `${yards.toLocaleString('en-GB')} yards` : null,
  ].filter((p): p is string => p != null);
  return parts.length ? parts.join(' · ') : null;
}
