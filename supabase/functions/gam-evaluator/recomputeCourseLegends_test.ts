// recompute_course_legends: dry run by default, validated ids, no trigger
// round passed (so crown notices stay silent).
import { assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
const src = await Deno.readTextFile(new URL("./index.ts", import.meta.url));
const block = src.slice(src.indexOf('body?.action === "recompute_course_legends"'), src.indexOf("// Cron drain"));

Deno.test("action exists and is dry run unless apply === true", () => {
  assert(block.length > 0);
  assert(/if \(body\?\.apply !== true\) return json\(\{ ok: true, dry_run: true/.test(block));
});
Deno.test("recomputes every LEGEND_CATS category with no trigger round", () => {
  assert(/for \(const cfg of LEGEND_CATS\) await recomputeLegend\(c\.id, cfg\);/.test(block));
});
Deno.test("rejects non-uuid or empty course_ids with 400", () => {
  assert(/UUID\.test\(x\)/.test(block) && /, 400\)/.test(block));
});
Deno.test("only courses found in golf_courses are processed", () => {
  assert(/for \(const c of found \?\? \[\]\)/.test(block));
});
