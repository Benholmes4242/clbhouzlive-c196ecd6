/** Brief 227 — Honours Phase 3. Shapes returned by get_member_status and
 *  get_unseen_status. Every line, rank and figure is the server's; nothing in
 *  this folder works a tier out for itself. */
export type StatusTier = 'top1' | 'top5' | 'top10';
export type StatusPoolLabel = 'men' | 'women' | 'members';

export interface StatusLines {
  top1: number | null; top5: number | null; top10: number | null;
  top1_text: string | null; top5_text: string | null; top10_text: string | null;
}

export interface MemberStatus {
  visible: boolean;
  ranked?: boolean;
  own?: boolean;
  tier: StatusTier | null;
  pct?: string | null;
  pool?: string | null;
  pool_label?: StatusPoolLabel | string | null;
  index?: number | null;
  index_text?: string | null;
  rank?: number | null;
  rank_text?: string | null;
  pool_size?: number | null;
  lines?: StatusLines | null;
  /* Owner only. */
  pool_live?: boolean | null;
  pool_min?: number | null;
  pool_count?: number | null;
  tier_since?: string | null;
  next_tier?: StatusTier | null;
  next_pct?: string | null;
  next_line?: number | null;
  next_line_text?: string | null;
  gap?: number | null;
  risk_line?: number | null;
  risk_line_text?: string | null;
  margin?: number | null;
  at_risk?: boolean | null;
  second_index?: number | null;
  second_index_text?: string | null;
}

export interface UnseenStatus {
  id: number;
  tier: StatusTier;
  pct?: string | null;
  index?: number | null;
  index_text?: string | null;
  rank?: number | null;
  rank_text?: string | null;
  pool_size?: number | null;
  pool_label?: StatusPoolLabel | string | null;
  created_at?: string | null;
}
