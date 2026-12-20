// Badge catalogue
export type BadgeRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type BadgeKind = 'binary' | 'counter' | 'tiered' | 'streak';

// Streaks
export type StreakType = 'round_played' | 'no_up' | 'cutting' | 'counter' | 'sub_par' | 'sub_80' | 'birdie_round';

// Course legends — 16 mixed categories + 2 women's-division gross records (L4)
export type LegendCategory =
  | 'lowest_gross_90d'         | 'lowest_gross_all_time'
  | 'best_score_diff_90d'      | 'best_score_diff_all_time'
  | 'most_birdies_90d'         | 'most_birdies_all_time'
  | 'best_stableford_90d'      | 'best_stableford_all_time'
  | 'most_eagles_90d'          | 'most_eagles_all_time'
  | 'most_aces_90d'            | 'most_aces_all_time'
  | 'most_albatrosses_90d'     | 'most_albatrosses_all_time'
  | 'most_rounds_90d'          | 'most_rounds_all_time'
  | 'lowest_gross_women_90d'   | 'lowest_gross_women_all_time'
  /*
   * BRIEF_STANDING_TAP 2b - THE NET BOARD. Not a gam_course_legends category:
   * it is served by get_course_net_board (docs/sql/champions_net_board.sql),
   * which shares board_pool/board_qualifies with get_viewer_standing so the
   * standing shelf and this board can never state different ranks. All-time
   * only - there is no 90-day net board on either surface.
   */
  | 'lowest_net_all_time';

export type LegendWindow = '90d' | 'all_time';

export interface CourseLegendRow {
  category: LegendCategory;
  rank: number;
  user_id: string;
  user_display_name: string | null;
  user_photo_url: string | null;
  user_home_club: string | null;
  /** @deprecated use user_home_club */
  home_club?: string | null;
  value: number;
  attained_at: string;
  is_self: boolean;
  /** Total visible rows in this category (echoed on every row). */
  total_count_in_category?: number | null;
  /** Rank on the same board 30 days ago; null = absent from the 30d board. */
  rank_30d: number | null;
  /** rank_30d - rank_now. Positive = climbed, negative = dropped, 0 = unchanged, null = new. */
  delta: number | null;
}

export interface UserLegendStatus {
  legend_titles: number;
  podium_positions: number;
  top_10_positions: number;
  best_course_id: string | null;
  best_course_name: string | null;
  best_category: LegendCategory | null;
  best_rank: number | null;
  best_attained_at: string | null;
}

// Rivalry
export interface RivalryCourseBreakdown {
  course_id: string;
  course_name: string;
  rounds_played: number;
  user_wins: number;
  rival_wins: number;
  ties: number;
  last_played: string;
  leader_side: 'you' | 'them' | 'tied';
}

// Notifications
export type NotificationUrgency = 'low' | 'medium' | 'high';
export type NotificationStatus = 'pending' | 'sent' | 'failed' | 'bundled' | 'suppressed';

export interface NotificationRow {
  id: string;
  notification_type: string;
  template_id: string;
  template_payload: Record<string, unknown>;
  urgency: NotificationUrgency;
  status: NotificationStatus;
  created_at: string;
  sent_at: string | null;
}
