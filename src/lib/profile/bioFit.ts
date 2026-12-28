/** Brief 266 — the collapsed bio ends "… More" on its last line. Finds the
 *  longest word-boundary start of the bio that still fits once "… More" is
 *  added after it. `fits` does the measuring; this stays pure for tests. */
export function fitBio(bio: string, fits: (candidate: string) => boolean): string {
  if (fits(bio)) return bio;
  const ends: number[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(bio)) !== null) ends.push(m.index + m[0].length);
  let lo = 0, hi = ends.length - 1, best = '';
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const candidate = bio.slice(0, ends[mid]).trimEnd();
    if (fits(candidate)) { best = candidate; lo = mid + 1; } else { hi = mid - 1; }
  }
  return best;
}
