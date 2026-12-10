import { describe, it, expect, vi, beforeEach } from 'vitest';

// Item 3: mapping first, alias fallback; fuzzy hits never stored.
const state: { rpc: Record<string, { data: unknown; error: unknown }>; tables: Record<string, unknown[]>; reads: string[]; rpcCalls: string[] } = {
  rpc: {}, tables: {}, reads: [], rpcCalls: [],
};

function chain(table: string) {
  let pattern: RegExp | null = null;
  const rows = () => (state.tables[table] ?? []).filter((r: any) => !pattern || pattern.test(r.name ?? ''));
  const q: any = {
    select: () => q, eq: () => q, in: () => q,
    ilike: (_c: string, p: string) => {
      pattern = new RegExp('^' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*') + '$', 'i');
      return q;
    },
    limit: () => Promise.resolve({ data: rows(), error: null }),
    maybeSingle: () => Promise.resolve({ data: rows()[0] ?? null, error: null }),
  };
  return q;
}

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (t: string) => { state.reads.push(t); return chain(t); },
    rpc: (name: string) => { state.rpcCalls.push(name); return Promise.resolve(state.rpc[name] ?? { data: null, error: null }); },
  },
}));

import { resolveCourseFromWhsName } from '@/lib/whs/courseNameMatcher';

const mapped = { id: 'mapped', name: 'Essendon (New)', thumbnail_image: null, region: null, sub_country: 'England' };
const aliased = { id: 'aliased', name: 'Essendon (Old)', thumbnail_image: null, region: null, sub_country: 'England' };

beforeEach(() => { state.rpc = {}; state.tables = {}; state.reads = []; state.rpcCalls = []; });

describe('item 3 mapping-first alias reads', () => {
  it('an eligible mapping wins and the alias cache is never read', async () => {
    state.rpc.resolve_whs_course_effective = { data: 'mapped', error: null };
    state.tables.golf_courses = [mapped];
    state.tables.whs_course_aliases = [{ golf_courses: aliased }];
    const r = await resolveCourseFromWhsName('Essendon - New');
    expect(r?.id).toBe('mapped');
    expect(state.reads).not.toContain('whs_course_aliases');
  });

  it('an RPC error falls back to the alias', async () => {
    state.rpc.resolve_whs_course_effective = { data: null, error: { message: 'missing' } };
    state.tables.whs_course_aliases = [{ golf_courses: aliased }];
    const r = await resolveCourseFromWhsName('Essendon - New');
    expect(r?.id).toBe('aliased');
  });

  it('no eligible mapping (null) falls back to the alias', async () => {
    state.tables.whs_course_aliases = [{ golf_courses: aliased }];
    const r = await resolveCourseFromWhsName('Essendon - New');
    expect(r?.id).toBe('aliased');
  });

  it('a fuzzy (suffix) hit is returned but not stored', async () => {
    state.tables.golf_courses = [{ id: 's', name: 'Hawkstone Park Hawkstone', thumbnail_image: null, region: null, sub_country: 'England' }];
    const r = await resolveCourseFromWhsName('Hawkstone Park');
    expect(r?.id).toBe('s');
    expect(state.rpcCalls).not.toContain('upsert_whs_course_alias');
  });

  it('an exact hit is still stored', async () => {
    state.tables.golf_courses = [{ id: 'e', name: 'Hawkstone Park', thumbnail_image: null, region: null, sub_country: 'England' }];
    await resolveCourseFromWhsName('Hawkstone Park');
    expect(state.rpcCalls).toContain('upsert_whs_course_alias');
  });
});
