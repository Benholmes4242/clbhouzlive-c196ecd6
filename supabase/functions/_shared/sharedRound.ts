/**
 * Shared score links: the pure rules for the share-import path.
 *
 * Ownership: this file decides (1) whether a shared URL is a score link on one
 * of the four home-union sites, (2) how the score id and code are read from
 * the canonical link, and (3) how a GetMyScoreDetails answer becomes a round.
 * It writes nothing and never touches the database, so the storage contract
 * lives with the endpoint, not here. The app carries none of these rules: it
 * hands the raw URL to the server (Ben, 1 Jan 2027).
 *
 * Rulings encoded here (Ben, 31 Dec 2026 and 1 Jan 2027):
 * - HCDiff is never read. The differential is (113 / Slope) x (AdjustedGross
 *   - CourseRating - Pcc).
 * - HandicapIndex is the index BEFORE the round, never its outcome.
 * - CountedInHandicap, ConsideredInHandicap and ShowDetails are never read.
 * - Hole figures arrive as strings and are cast; dates are DD/MM/YYYY.
 * - The score code is digits of any length.
 * - A null or empty answer is an invalid or expired link, not an error.
 * - Actual gross is the strokes actually played, summed from the holes.
 */

export const SHARE_HOSTS = [
  "englandgolf.org",
  "golfireland.ie",
  "scottishgolf.org",
  "walesgolf.org",
] as const;
export type ShareHost = (typeof SHARE_HOSTS)[number];

export interface ScoreRef {
  host: ShareHost;
  scoreId: string;
  scoreCode: string;
}

export type ShareLink =
  | { kind: "short"; host: ShareHost; url: string }
  | { kind: "canonical"; ref: ScoreRef };

const DIGITS = /^\d+$/;

function hostOf(url: URL): ShareHost | null {
  if (url.protocol !== "https:") return null;
  if (url.username || url.password || url.port) return null;
  const h = url.hostname.toLowerCase().replace(/^www\./, "");
  return (SHARE_HOSTS as readonly string[]).includes(h) ? (h as ShareHost) : null;
}

/** Reads a shared URL. Null means "this isn't a round we can read". */
export function readShareLink(raw: unknown): ShareLink | null {
  if (typeof raw !== "string") return null;
  const text = raw.trim();
  if (!text || text.length > 2048) return null;
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  const host = hostOf(url);
  if (!host) return null;

  const path = url.pathname.replace(/\/+$/, "");
  if (path.toLowerCase() === "/score") {
    const scoreId = url.searchParams.get("scoreid") ?? "";
    const scoreCode = url.searchParams.get("scorecode") ?? "";
    if (!DIGITS.test(scoreId) || !DIGITS.test(scoreCode)) return null;
    return { kind: "canonical", ref: { host, scoreId, scoreCode } };
  }
  if (/^\/p\/app-score\/[^/]+$/i.test(path)) {
    return { kind: "short", host, url: `https://www.${host}${url.pathname}` };
  }
  return null;
}

/**
 * Where a short link's redirect points. The target must be a canonical score
 * link on the SAME site; anything else is refused, so a redirect can never
 * send the server to another host.
 */
export function readRedirectTarget(from: { host: ShareHost; url: string }, location: string | null): ScoreRef | null {
  if (!location) return null;
  let abs: string;
  try {
    abs = new URL(location, from.url).toString();
  } catch {
    return null;
  }
  const link = readShareLink(abs);
  if (!link || link.kind !== "canonical" || link.ref.host !== from.host) return null;
  return link.ref;
}

export function scoreDetailsRequest(ref: ScoreRef): { url: string; init: { method: "POST"; headers: Record<string, string>; body: string } } {
  return {
    url: `https://www.${ref.host}/api/Score/GetMyScoreDetails`,
    init: {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" },
      body: JSON.stringify({ ScoreId: ref.scoreId, ScoreCode: ref.scoreCode }),
    },
  };
}

export interface SharedHole {
  holeNo: number;
  alias: string | null;
  par: number | null;
  strokes: number | null;
  distance: number | null;
}

export interface SharedRound {
  playDate: string; // YYYY-MM-DD
  courseName: string;
  marker: string | null;
  totalHoles: number;
  actualGross: number | null;
  adjustedGross: number | null;
  courseRating: number | null;
  slope: number | null;
  pcc: number | null;
  differential: number | null;
  indexBeforeRound: number | null;
  courseHandicap: number | null;
  stablefordPoints: number | null;
  holes: SharedHole[];
}

export type SharedRoundResult =
  | { ok: true; round: SharedRound }
  | { ok: false; reason: "invalid_link" | "unreadable" };

function num(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string") return null;
  const t = v.trim();
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

function wholeNumber(v: unknown): number | null {
  const n = num(v);
  return n != null && Number.isInteger(n) ? n : null;
}

function text(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t ? t : null;
}

/** DD/MM/YYYY to YYYY-MM-DD; null when it is not a real calendar day. */
export function readPlayDate(v: unknown): string | null {
  const t = text(v);
  const m = t ? /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t) : null;
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

/**
 * (113 / Slope) x (AdjustedGross - CourseRating - Pcc), to one decimal, an
 * exact half rounded away from zero (Ben, 1 Jan 2027).
 */
export function computeDifferential(
  adjustedGross: number | null,
  courseRating: number | null,
  slope: number | null,
  pcc: number | null,
): number | null {
  if (adjustedGross == null || courseRating == null || slope == null || slope <= 0) return null;
  const raw = (113 / slope) * (adjustedGross - courseRating - (pcc ?? 0));
  const rounded = Math.round(Math.abs(raw) * 10) / 10;
  return raw < 0 && rounded !== 0 ? -rounded : rounded;
}

/** Turns a GetMyScoreDetails answer into a round. Reads only named fields. */
export function readScoreDetails(body: unknown): SharedRoundResult {
  if (body == null || body === "") return { ok: false, reason: "invalid_link" };
  if (typeof body !== "object" || Array.isArray(body)) return { ok: false, reason: "unreadable" };
  const p = body as Record<string, unknown>;

  const playDate = readPlayDate(p.PlayDate);
  const courseName = text(p.CourseName);
  const totalHoles = wholeNumber(p.TotalHoles);
  if (!playDate || !courseName || totalHoles == null || totalHoles < 1 || totalHoles > 18) {
    return { ok: false, reason: "unreadable" };
  }

  const holes: SharedHole[] = [];
  for (let i = 1; i <= totalHoles; i++) {
    const strokes = wholeNumber(p[`Hole${i}Score`]);
    holes.push({
      holeNo: i,
      alias: text(p[`Hole${i}Alias`]),
      par: wholeNumber(p[`Hole${i}Par`]),
      strokes: strokes != null && strokes > 0 ? strokes : null,
      distance: wholeNumber(p[`Hole${i}Distance`]),
    });
  }
  const complete = holes.every((h) => h.strokes != null);
  const actualGross = complete ? holes.reduce((s, h) => s + (h.strokes as number), 0) : null;

  const adjustedGross = wholeNumber(p.AdjustedGross);
  const courseRating = num(p.CourseRating);
  const slope = wholeNumber(p.Slope);
  const pcc = num(p.Pcc);

  return {
    ok: true,
    round: {
      playDate,
      courseName,
      marker: text(p.Marker),
      totalHoles,
      actualGross,
      adjustedGross,
      courseRating,
      slope,
      pcc,
      differential: computeDifferential(adjustedGross, courseRating, slope, pcc),
      indexBeforeRound: num(p.HandicapIndex),
      courseHandicap: wholeNumber(p.CourseHandicap),
      stablefordPoints: wholeNumber(p.StablefordPoints),
      holes,
    },
  };
}
