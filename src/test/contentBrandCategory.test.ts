import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import { Clapperboard } from 'lucide-react';

const s = vi.hoisted(() => ({ insert: vi.fn(), member: vi.fn(), invoke: vi.fn(), order: [] as string[] }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (table: string) => ({
  insert: (data: unknown) => { s.order.push('insert'); s.insert(data); return { select: () => ({ single: async () => ({ data: { id: 'brand', slug: 'four-golfers-media' }, error: null }) }) }; },
  update: () => ({ eq: async () => ({ error: null }) }),
  upsert: async (...args: unknown[]) => { s.order.push(table); return { error: s.member(...args) ?? null }; },
}), functions: { invoke: async (...args: unknown[]) => { s.order.push('claim'); return { error: s.invoke(...args) ?? null }; } } } }));
vi.mock('@/utils/r2OnlyUpload', () => ({ uploadToR2Only: vi.fn() }));
vi.mock('@/lib/logger', () => ({ AppLog: { error: vi.fn() } }));

import { BUSINESS_CATEGORIES, BUSINESS_CATEGORIES_WITH_ICONS, getBusinessCategoryIcon } from '@/constants/businessCategories';
import { CREATE_CATEGORY_GROUPS, categoryDisplayLabel, initialDraft } from '@/features/business-create/createRules';
import { businessCategoryWord, businessPlaceLine, businessSecondPill, NEARBY_CATEGORIES } from '@/lib/business/businessHero';
import { getFacilitiesForCategory } from '@/components/business/editor/editorTypes';
import { BOOKABLE_CATEGORIES, VENUE_CATEGORIES } from '@/components/business/home/doNext';
import { COACH_CATEGORIES } from '@/features/coach/contracts';
import { createBusiness } from '@/features/business-create/createBusiness';

const t = (_key: string, fallback: string) => fallback;
beforeEach(() => { vi.clearAllMocks(); s.order = []; });

describe('Content brand category (stored value Creator)', () => {
  it('keeps the stored value Creator, labelled Content brand with the Clapperboard icon', () => {
    expect(BUSINESS_CATEGORIES).toContain('Creator');
    expect(BUSINESS_CATEGORIES_WITH_ICONS.find(c => c.value === 'Creator')).toEqual({ value: 'Creator', label: 'Content brand', icon: Clapperboard, subtitle: 'A team or brand that makes golf content' });
    expect(getBusinessCategoryIcon('Creator')).toBe(Clapperboard);
  });
  it('is the seventh Golf tile, after University / College; Around golf is unchanged', () => {
    const golf = CREATE_CATEGORY_GROUPS.find(g => g.key === 'golf')!.tiles;
    expect(golf).toHaveLength(7);
    expect(golf[5].value).toBe('University / College');
    expect(golf[6]).toEqual({ label: 'Content brand', value: 'Creator', icon: Clapperboard });
    expect(CREATE_CATEGORY_GROUPS.find(g => g.key === 'around')!.tiles).toHaveLength(8);
    expect(categoryDisplayLabel('Creator')).toBe('Content brand');
  });
  it('reads Content brand on the profile hero and has no booking pill', () => {
    expect(businessCategoryWord('Creator', t)).toBe('Content brand');
    expect(businessPlaceLine(businessCategoryWord('Creator', t), 'London')).toBe('Content brand · London');
    expect(businessSecondPill({ category: 'Creator' }, t)).toBeNull();
  });
  it('is not a venue, not bookable, not nearby, not a coach, and has no facilities', () => {
    expect(VENUE_CATEGORIES).not.toContain('Creator');
    expect(BOOKABLE_CATEGORIES).not.toContain('Creator');
    expect(NEARBY_CATEGORIES.has('Creator')).toBe(false);
    expect(COACH_CATEGORIES).not.toContain('Creator');
    expect(getFacilitiesForCategory('Creator')).toEqual([]);
  });
  it('creates end to end: one insert with category Creator, the owner added, no club claim, no failure', async () => {
    const d = { ...initialDraft(new URLSearchParams()), category: 'Creator' as const, businessName: '  Four Golfers Media  ' };
    const result = await createBusiness(d, { userId: 'me', queryClient: new QueryClient() });
    expect(s.insert).toHaveBeenCalledOnce();
    expect(s.insert.mock.calls[0][0]).toMatchObject({ name: 'Four Golfers Media', category: 'Creator', is_verified: false });
    expect(s.insert.mock.calls[0][0]).not.toHaveProperty('club_name');
    expect(s.member).toHaveBeenCalledWith({ business_id: 'brand', user_profile_id: 'me', role: 'owner' }, { onConflict: 'business_id,user_profile_id', ignoreDuplicates: true });
    expect(s.invoke).not.toHaveBeenCalled();
    expect(result).toMatchObject({ id: 'brand', slug: 'four-golfers-media', partials: [], claim: 'none' });
    expect(result.ownerless).toBeUndefined();
  });
});
