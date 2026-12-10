// Echo auto-attach decision rule (mapping-triggers item 5, Ben's ruling).
// The 3/3 path auto-applies only when the MINIMUM confidence of the agreeing
// answers meets whs_mapping_attach_threshold() — the gate's own number, read
// from the database, never hardcoded — so Echo can never write an attached row
// the gate would refuse. A mean would launder a dissent (0.95/0.95/0.20 → 0.70).
// MATCH rows store that minimum as match_confidence.
// MAJORITY_AUTO_APPLY_MIN_CONFIDENCE (0.9) is the one deliberate threshold
// outside the gate: a 2/3 match is held to a higher bar than a unanimous one.

export type Decision = "MATCH" | "NO_MATCH" | "CREATE_NEW";

export interface Consensus {
  decision: Decision;
  golf_course_id: string | null;
  agreement_count: number;
  confidence: number;
  min_confidence: number; // min confidence across the top-voting LLMs (MATCH only)
  reasoning: string;
}

export type Recommendation =
  | "auto_apply"
  | "auto_apply_majority"
  | "admin_review"
  | "no_match"
  | "suggest_create_new";

export const MAJORITY_AUTO_APPLY_MIN_CONFIDENCE = 0.9;

/** attachThreshold: whs_mapping_attach_threshold(); null when unreadable, which never auto-applies. */
export function recommendationFor(c: Consensus, attachThreshold: number | null): Recommendation {
  if (c.decision === "MATCH" && c.agreement_count === 3) {
    return attachThreshold != null && c.min_confidence >= attachThreshold ? "auto_apply" : "admin_review";
  }
  if (c.decision === "MATCH" && c.agreement_count === 2) {
    return c.min_confidence >= MAJORITY_AUTO_APPLY_MIN_CONFIDENCE ? "auto_apply_majority" : "admin_review";
  }
  if (c.decision === "MATCH") return "admin_review";
  if (c.decision === "NO_MATCH" && c.agreement_count >= 2) return "no_match";
  if (c.decision === "CREATE_NEW" && c.agreement_count >= 2) return "suggest_create_new";
  return "admin_review";
}

/** The value written to match_confidence: the least sure agreeing model for MATCH. */
export function storedConfidence(c: Consensus): number {
  return c.decision === "MATCH" ? c.min_confidence : c.confidence;
}
