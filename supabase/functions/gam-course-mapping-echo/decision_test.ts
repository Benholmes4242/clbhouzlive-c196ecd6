import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { type Consensus, recommendationFor, storedConfidence } from "./decision.ts";

const match = (n: number, confs: number[]): Consensus => ({
  decision: "MATCH", golf_course_id: "g", agreement_count: n,
  confidence: confs.reduce((s, c) => s + c, 0) / confs.length,
  min_confidence: Math.min(...confs), reasoning: "",
});

Deno.test("3/3 whose mean passes but minimum fails does NOT auto-apply", () => {
  const c = match(3, [0.95, 0.95, 0.20]);
  assertEquals(c.confidence >= 0.7, true);
  assertEquals(recommendationFor(c, 0.7), "admin_review");
});
Deno.test("3/3 whose minimum meets the threshold auto-applies", () => {
  assertEquals(recommendationFor(match(3, [0.75, 0.8, 0.85]), 0.7), "auto_apply");
});
Deno.test("unreadable threshold never auto-applies", () => {
  assertEquals(recommendationFor(match(3, [1, 1, 1]), null), "admin_review");
});
Deno.test("2/3 keeps the 0.9 majority bar", () => {
  assertEquals(recommendationFor(match(2, [0.9, 0.95]), 0.7), "auto_apply_majority");
  assertEquals(recommendationFor(match(2, [0.85, 0.95]), 0.7), "admin_review");
});
Deno.test("MATCH stores the minimum, not the mean", () => {
  assertEquals(storedConfidence(match(3, [0.95, 0.95, 0.2])), 0.2);
});
