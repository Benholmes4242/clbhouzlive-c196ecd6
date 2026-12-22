/** Brief 225 — Honours Phase 2. Shapes returned by the honours read functions.
 *  Thresholds (bronze / silver / gold / next_at) are ALWAYS read from these
 *  payloads; nothing in this folder writes one down. */
export type HonourTier = 'bronze' | 'silver' | 'gold';

export type HonourKind =
  | 'courses_played' | 'top100' | 'courses_rated' | 'hole_photos' | 'eagles'
  | 'holes_in_one' | 'albatrosses' | 'course_records' | 'crowns' | 'course_regular'
  /* Brief 245: tour pros and teaching pros. */
  | 'wins' | 'top10s' | 'world_rank' | 'golfers_coached' | 'golfers_improved';

export interface HonourRow {
  kind: HonourKind | string;
  scope_key: string | null;
  label: string;
  value: number;
  tier: HonourTier | null;
  tier_since?: string | null;
  bronze: number | null;
  silver: number | null;
  gold: number | null;
  next_tier: HonourTier | null;
  next_at: number | null;
  holders: number | null;
  rarity_pct: number | null;
  /** Brief 245: true only for world_rank, where the value is a place. */
  lower_is_better?: boolean | null;
  /** Brief 245: a verified pro's own not-yet-started pro honour (value 0, no tier). */
  placeholder?: boolean | null;
}

export interface MemberHonours {
  visible: boolean;
  own: boolean;
  /** Owner only; null for a visitor. */
  connected: boolean | null;
  honours: HonourRow[];
}

export interface HonourCrown { category: string; value: number | null; date?: string | null }

export interface HonourItem {
  course_id?: string | null;
  course_name?: string | null;
  region?: string | null;
  thumbnail?: string | null;
  date?: string | null;
  count?: number | null;
  how?: string | null;
  rank?: number | null;
  rating?: number | null;
  hole_no?: number | null;
  image_url?: string | null;
  category?: string | null;
  value?: number | null;
  members_at_course?: number | null;
  crowns?: HonourCrown[] | null;
  rounds?: number | null;
  next_best?: number | null;
  /* Brief 245: wins and top10s. */
  event_name?: string | null;
  tour_name?: string | null;
  finish?: string | null;
  venue?: string | null;
  /* Brief 245: golfers coached and improved; name is null when the golfer keeps it off. */
  name?: string | null;
  avatar_url?: string | null;
  start_index?: number | null;
  now_index?: number | null;
  change?: number | null;
  ended_at?: string | null;
}

export interface HonourDetail extends HonourRow {
  visible: boolean;
  own: boolean;
  tier_dates: Partial<Record<HonourTier, string | null>> | null;
  total_items: number;
  items: HonourItem[];
  /* Brief 245: world_rank. */
  current_rank?: number | null;
  best_rank_date?: string | null;
  source?: string | null;
  /* Brief 245: golfers coached and improved. */
  average_change?: number | null;
  /** Brief 245: every event the pro has played, when the read sends it. */
  total_events?: number | null;
}

export interface UnseenHonour {
  id: number;
  kind: HonourKind | string;
  scope_key: string | null;
  label: string;
  tier: HonourTier;
  value: number;
  next_tier: HonourTier | null;
  next_at: number | null;
  holders: number | null;
  rarity_pct: number | null;
  created_at: string;
}
