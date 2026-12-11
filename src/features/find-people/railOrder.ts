/** Brief 153: one Clubhouse mount owns the seed and prior-lead snapshot.
 * Storage writes never change that snapshot, so independently mounted slots
 * share an order and following/dismissing cannot reshuffle the visit. */
export function mulberry32(seed: number): () => number {
  return () => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function orderForVisit<T>(items: T[], idOf: (t: T) => string, seed: number, lastLead: ReadonlySet<string>): T[] {
  const random = mulberry32(seed);
  return items.map((item, i) => {
    const weight = (1 / (i + 3)) * (lastLead.has(idOf(item)) ? 0.25 : 1);
    const key = Math.max(Number.MIN_VALUE, random()) ** (1 / weight);
    return { item, key };
  }).sort((a, b) => b.key - a.key).map(({ item }) => item);
}

type RailKey = 'who' | 'pros' | 'creators';
const STORAGE_KEY = 'clbhouz.rail-lead.v1';
let visitSeed: number | null = null;
const priorLeads = new Map<RailKey, ReadonlySet<string>>();

export function beginRailVisit(): void {
  visitSeed = Math.floor(Math.random() * 4294967296);
  priorLeads.clear();
  for (const key of ['who', 'pros', 'creators'] as const) priorLeads.set(key, readRailLead(key));
}
export function railVisitSeed(): number | null { return visitSeed; }

export function readRailLead(key: RailKey): ReadonlySet<string> {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    return new Set(Array.isArray(data?.[key]) ? data[key].filter((id: unknown) => typeof id === 'string') : []);
  } catch { return new Set(); }
}
export function lastRailLead(key: RailKey): ReadonlySet<string> {
  return priorLeads.get(key) ?? new Set();
}
export function writeRailLead(key: RailKey, ids: string[]): void {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    const data = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, [key]: ids.slice(0, 3) }));
  } catch { /* Storage is optional; the visit order remains usable. */ }
}