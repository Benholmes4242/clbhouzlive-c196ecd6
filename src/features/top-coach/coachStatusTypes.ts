/** Brief 245 — Honours Phase 5. The shape get_coach_status returns. Every
 *  figure, label and check is the server's; nothing here works one out. */
export interface CoachCheck { key: string; label: string; need: string; value_text: string; met: boolean }

export interface CoachStatus {
  visible: boolean;
  own?: boolean;
  coach?: boolean;
  held: boolean;
  quarter?: string | null;
  quarter_label?: string | null;
  next_check?: string | null;
  /* Visitors get these when held; the owner always. */
  measured?: number | null;
  improved?: number | null;
  improved_pct?: number | null;
  average_change?: number | null;
  /* Owner only. */
  started?: string | null;
  first_quarter_label?: string | null;
  next_quarter_label?: string | null;
  on_track?: boolean | null;
  checks?: CoachCheck[] | null;
}
