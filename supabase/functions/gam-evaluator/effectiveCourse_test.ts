import { assertEquals, assertRejects } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { resolveEffectiveCourse } from "./effectiveCourse.ts";

function fakeClient(opts: { rpc?: { data: unknown; error: unknown }; course?: { data: unknown; error: unknown } }) {
  const calls: { rpc: unknown[]; from: string[] } = { rpc: [], from: [] };
  const client = {
    rpc: (name: string, args: unknown) => {
      calls.rpc.push([name, args]);
      return Promise.resolve(opts.rpc ?? { data: null, error: null });
    },
    from: (table: string) => {
      calls.from.push(table);
      const chain = {
        select: () => chain,
        eq: () => chain,
        maybeSingle: () => Promise.resolve(opts.course ?? { data: null, error: null }),
      };
      return chain;
    },
  };
  return { client, calls };
}

Deno.test("eligible mapping resolves the course through the gate function", async () => {
  const { client, calls } = fakeClient({
    rpc: { data: "gc-1", error: null },
    course: { data: { id: "gc-1", name: "Etchinghill Golf Club" }, error: null },
  });
  assertEquals(await resolveEffectiveCourse(client, "whs-1"), { id: "gc-1", name: "Etchinghill Golf Club" });
  assertEquals(calls.rpc, [["whs_effective_golf_course", { p_whs_course_id: "whs-1" }]]);
  assertEquals(calls.from.includes("whs_to_golf_course_map"), false);
});

Deno.test("ineligible mapping (gate returns null) leaves the round without a course", async () => {
  const { client, calls } = fakeClient({ rpc: { data: null, error: null } });
  assertEquals(await resolveEffectiveCourse(client, "whs-2"), null);
  assertEquals(calls.from.length, 0);
});

Deno.test("no WHS course id makes no lookup", async () => {
  const { client, calls } = fakeClient({});
  assertEquals(await resolveEffectiveCourse(client, null), null);
  assertEquals(calls.rpc.length, 0);
});

Deno.test("a gate lookup error throws instead of detaching the course", async () => {
  const { client } = fakeClient({ rpc: { data: null, error: new Error("timeout") } });
  await assertRejects(() => resolveEffectiveCourse(client, "whs-3"));
});
