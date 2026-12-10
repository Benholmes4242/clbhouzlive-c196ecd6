import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { isRetryable } from "./selection.ts";

Deno.test("reviewed null row is not retried", () => {
  assertEquals(isRetryable({ golf_course_id: null, match_method: "echo_review", reviewed_at: "2026-11-04T00:00:00Z" }), false);
});
Deno.test("terminal methods are not retried without a review", () => {
  assertEquals(isRetryable({ golf_course_id: null, match_method: "not_a_venue", reviewed_at: null }), false);
  assertEquals(isRetryable({ golf_course_id: null, match_method: "create_new_course_suggested", reviewed_at: null }), false);
});
Deno.test("unreviewed failure rows are still retried", () => {
  assertEquals(isRetryable({ golf_course_id: null, match_method: "no_match_found", reviewed_at: null }), true);
  assertEquals(isRetryable({ golf_course_id: null, match_method: "echo_review", reviewed_at: null }), true);
});
Deno.test("mapped rows are not candidates", () => {
  assertEquals(isRetryable({ golf_course_id: "x", match_method: "exact_name", reviewed_at: null }), false);
});
