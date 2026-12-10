// Effective course for a WHS score (mapping batch 4).
// The round's clbhouz course comes ONLY from public.whs_effective_golf_course,
// the single gate (whs_mapping_row_eligible): reviewed, or >= threshold and not
// already claimed by an earlier qualified sibling. Never read
// whs_to_golf_course_map directly here: that was the ungated third disagreement.
// A lookup error throws (the queue retries) rather than resolving to null, so a
// transient failure can never detach a round's course.

export interface EffectiveCourse {
  id: string;
  name: string | null;
}

// deno-lint-ignore no-explicit-any
type Client = any;

export async function resolveEffectiveCourse(
  supabase: Client,
  whsCourseId: string | null | undefined,
): Promise<EffectiveCourse | null> {
  if (!whsCourseId) return null;
  const { data: courseId, error } = await supabase.rpc("whs_effective_golf_course", {
    p_whs_course_id: whsCourseId,
  });
  if (error) throw error;
  if (!courseId) return null;
  const { data: gc, error: gcErr } = await supabase
    .from("golf_courses")
    .select("id,name")
    .eq("id", courseId)
    .maybeSingle();
  if (gcErr) throw gcErr;
  if (!gc) return null;
  return { id: gc.id, name: gc.name ?? null };
}
