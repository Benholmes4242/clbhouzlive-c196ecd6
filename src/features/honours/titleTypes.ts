/** Brief 235 — Honours Phase 4. Shapes returned by the yearly-title reads.
 *  Minimums, places and gaps are ALWAYS read from these payloads. */
export type TitleKind = 'county' | 'top100';

export interface HeldTitle { year: number; kind: TitleKind | string; scope_key: string; label: string; courses: number }

export interface TitleRace {
  kind: TitleKind | string;
  scope_key: string;
  label: string;
  /** Null until the member qualifies. */
  position: number | null;
  courses: number;
  qualified: boolean;
  minimum: number;
  leader_courses: number | null;
  gap: number | null;
  to_qualify: number | null;
  anyone_qualified: boolean;
  /** Members qualified in this race. */
  qualified_count?: number | null;
  /** Leader only: your courses minus second place's. 0 = level on courses,
   *  ahead on helpful votes; null = nobody else in the race. */
  lead_by?: number | null;
  second_courses?: number | null;
}

/** Brief 237: every list is sent, earned or not, in the order to show it. */
export interface Top100Progress {
  scope_key: string; label: string; value: number; tier: string | null; bronze: number | null;
  silver?: number | null; gold?: number | null; next_tier?: string | null; next_at?: number | null;
}

export interface MemberTitles {
  visible: boolean;
  own: boolean;
  year: number;
  first_year: number | null;
  /** False before the first racing year. */
  racing: boolean;
  awarded_on: string | null;
  minimum_county: number | null;
  minimum_top100: number | null;
  held: HeldTitle[];
  races: TitleRace[];
  /** Own only; empty for a visitor. */
  top100_progress: Top100Progress[];
}

export interface TitleStanding {
  position: number;
  courses: number;
  helpful?: number | null;
  is_you: boolean;
  /** Null when the member is hidden. */
  user_id: string | null;
  name: string;
  level_above: boolean;
}

export interface TitleDetail {
  found: boolean;
  kind: TitleKind | string;
  scope_key: string;
  label: string;
  year: number;
  awarded: boolean;
  awarded_on: string | null;
  minimum: number;
  qualified_count: number;
  leader_courses: number | null;
  standings: TitleStanding[];
  you: { position: number | null; courses: number; qualified: boolean; gap: number | null; to_qualify: number | null } | null;
}

export interface TitleCourse { course_id: string; name: string; region: string | null; thumbnail: string | null; list_rank: number | null }

export interface UnseenTitle { id: number; year: number; kind: TitleKind | string; scope_key: string; label: string; courses: number; created_at: string }
