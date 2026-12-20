/** Brief 225 — Honours Phase 2. Shapes returned by the honours read functions.
 *  Thresholds (bronze / silver / gold / next_at) are ALWAYS read from these
 *  payloads; nothing in this folder writes one down. */
export type HonourTier = 'bronze' | 'silver' | 'gold';

export type HonourKind =
  | 'courses_played' | 'top100' | 'courses_rated' | 'hole_photos' | 'eagles'
  | 'holes_in_one' | 'albatrosses' | 'course_records' | 'crowns' | 'course_regular';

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
}

export interface HonourDetail extends HonourRow {
  visible: boolean;
  own: boolean;
  tier_dates: Partial<Record<HonourTier, string | null>> | null;
  total_items: number;
  items: HonourItem[];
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
