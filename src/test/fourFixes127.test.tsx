/**
 * Brief 127 — four fixes: no line under Picked for you, no duplicate of the
 * Round of the week on Home, comment likes count straight away, Reply on replies.
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const MEMBER = 'member-1';
const OTHER = 'member-2';
const { db, rpc } = vi.hoisted(() => ({
  db: { likes: [] as Array<{ comment_id: string; user_id: string; actor_type: string; actor_id: string }> },
  rpc: vi.fn(),
}));
const COMMENTS = [
  { id: 'c1', target_type: 'round', target_id: 'score-1', parent_id: null, content: 'nice', user_id: OTHER, actor_type: 'personal', actor_id: OTHER, created_at: '2026-10-08T00:00:00Z' },
  { id: 'r1', target_type: 'round', target_id: 'score-1', parent_id: 'c1', content: 'yes', user_id: OTHER, actor_type: 'personal', actor_id: OTHER, created_at: '2026-10-08T01:00:00Z' },
];
function chain(table: string): unknown {
  const pick = () => (table === 'comments_v2' ? COMMENTS : table === 'comment_likes_v2' ? db.likes.slice() : []);
  const proxy: unknown = new Proxy(function () {}, {
    get: (_t, prop) => (prop === 'then' ? (r: (v: unknown) => void) => { const data = pick(); r({ data, error: null, count: data.length }); } : () => proxy),
    apply: () => proxy,
  });
  return proxy;
}
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (t: string) => chain(t), rpc } }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: MEMBER } }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: MEMBER }, availableActors: [], setActiveActor: () => {} }) }));
vi.mock('@/hooks/useBlockedUserIds', () => ({ useBlockedUserIds: () => new Set<string>() }));
vi.mock('@/lib/engagementCache', () => ({ patchEngagement: vi.fn() }));
vi.mock('@/components/explore-tab-new/courseled/hooks/useReactionPostIds', () => ({ useReactionPostIds: () => () => null }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <div data-testid="avatar" />, DARK_HAIRLINE: 'rgba(255,255,255,0.22)' }));
vi.mock('@/i18n/format', () => ({ formatRelativeMonths: () => '2h', formatRelativeWithSeconds: () => '2h' }));

import { useCommentsV2, type CommentV2 } from '@/features/comments-v2/hooks/useCommentsV2';
import { ReplyRow } from '@/features/comments-v2/components/ReplyRow';
import { replyTargetForComment, replyTargetForReply, nextReplyText, mentionPrefill } from '@/features/comments-v2/lib/replyTarget';
import { filterWeekPickRoundPost, weekPickSlabQualifies } from '@/components/feed/weekPickFilter';
import { homeRailAfter } from '@/components/feed/homeRailCadence';
import { serializeMention } from '@/lib/mentions/format';

const src = (p: string) => readFileSync(p, 'utf8');

describe('Brief 127 §1 Picked for you has no lead line', () => {
  const who = src('src/components/courses/browse/WhoPlayingSection.tsx');
  it('has no [data-ct118-lead] in the section', () => {
    expect(who).not.toContain('data-ct118-lead');
    expect(who).not.toContain('PLAYED_SUBLINE');
  });
  // Brief 206 §1.2: the chips lead the block with no top margin of their own (the block sits 16px under the switch).
  it('puts the area chips first with no top margin', () => {
    expect(who).toContain(`className="played79-pills" style={{ padding: '0 16px' }}`);
  });
  // Brief 206 §4.2: the shell has no head bars at all, so no lead bone either.
  it('renders WhoPlayingShell without a head or lead bone', () => {
    const shells = src('src/components/courses/browse/sectionShells.tsx');
    expect(shells).not.toContain('<Head118Shell who>');
    expect(shells).not.toContain('<Head118Shell lead who>');
  });
});

describe('Brief 127 §2 Home leaves out the week pick round post', () => {
  const posts = Array.from({ length: 8 }, (_, i) => ({ id: `p${i}` }));
  const map = new Map([['p2', 'pick'], ['p4', 'other']]);
  const base = { signedIn: true, weekPickScoreId: 'pick' as string | null | undefined, hasNextPage: false, postScoreIdMap: map, painted: new Set<string>() };
  it('drops the pick round post while the slab qualifies', () => {
    expect(filterWeekPickRoundPost(posts, base).map((p) => p.id)).not.toContain('p2');
    expect(filterWeekPickRoundPost(posts, base)).toHaveLength(7);
  });
  it('keeps it with no pick, for a guest, or with six or fewer posts and no next page', () => {
    expect(filterWeekPickRoundPost(posts, { ...base, weekPickScoreId: null })).toBe(posts);
    expect(filterWeekPickRoundPost(posts, { ...base, signedIn: false })).toBe(posts);
    const six = posts.slice(0, 6);
    expect(filterWeekPickRoundPost(six, base)).toBe(six);
    expect(filterWeekPickRoundPost(six, { ...base, hasNextPage: true }).map((p) => p.id)).not.toContain('p2');
    expect(weekPickSlabQualifies({ signedIn: true, weekPickScoreId: 'pick', postCount: 7, hasNextPage: false })).toBe(true);
  });
  it('keeps a photo post that only attaches the round (not in the round-post map)', () => {
    const withPhoto = [...posts, { id: 'photo' }];
    expect(filterWeekPickRoundPost(withPhoto, base).map((p) => p.id)).toContain('photo');
  });
  it('keeps the slab after the sixth visible card', () => {
    expect(homeRailAfter(5)).toBe('featuredRound');
    expect(homeRailAfter(4)).toBeNull();
    const club = src('src/pages/Clubhouse.tsx');
    expect(club).toContain('posts={feedList}');
    expect(club).toContain('mergeOwnFeedPosts(acceptedOwn, displayPosts)');
    expect(club).toContain('postsLenRef.current = displayPosts.length;');
    expect(club).toContain('injectWireStories(\n        feedList,');
    expect(club).toContain('const feedPostIds = useMemo(() => posts.map((p) => p.id), [posts]);');
  });
  it('gates on the pick when signed in and not when signed out', () => {
    expect(src('src/pages/Clubhouse.tsx')).toContain('(!user?.id || weekPickScoreId !== undefined)');
  });
  it('latches an already painted round post', () => {
    expect(filterWeekPickRoundPost(posts, { ...base, painted: new Set(['p2']) }).map((p) => p.id)).toContain('p2');
    expect(src('src/pages/Clubhouse.tsx')).toContain('paintedRoundPosts.current.clear();');
  });
});

function mountHook() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const hook = renderHook(() => useCommentsV2({ targetType: 'round', targetId: 'score-1', enabled: true }), {
    wrapper: ({ children }) => React.createElement(QueryClientProvider, { client: qc }, children),
  });
  return { ...hook, qc };
}
function find(threads: unknown, id: string): any {
  let hit: any = null;
  const walk = (v: any) => { if (!v || typeof v !== 'object' || hit) return; if (v.id === id && 'has_liked' in v) { hit = v; return; } Object.values(v).forEach(walk); };
  walk(threads);
  return hit;
}

describe.each(['c1', 'r1'])('Brief 127 §3 comment likes (%s)', (id) => {
  beforeEach(() => {
    db.likes = [{ comment_id: id, user_id: OTHER, actor_type: 'personal', actor_id: OTHER }];
    rpc.mockReset();
  });
  it('1 → tap → 2 at once; RPC count 1 leaves 2; enrichment invalidated', async () => {
    let resolve!: (v: unknown) => void;
    rpc.mockImplementation(() => new Promise((r) => { resolve = r; }));
    const { result, qc } = mountHook();
    await waitFor(() => expect(find(result.current.threads, id)?.likes_count).toBe(1));
    const spy = vi.spyOn(qc, 'invalidateQueries');
    act(() => { result.current.toggleLike.mutate(id); });
    await waitFor(() => expect(find(result.current.threads, id).likes_count).toBe(2));
    db.likes.push({ comment_id: id, user_id: MEMBER, actor_type: 'personal', actor_id: MEMBER });
    await act(async () => { resolve({ data: { liked: true, count: 1 }, error: null }); });
    await waitFor(() => expect(spy).toHaveBeenCalledWith(expect.objectContaining({ refetchType: 'active' })));
    expect(find(result.current.threads, id).likes_count).toBe(2);
    expect(find(result.current.threads, id).has_liked).toBe(true);
  });
  it('like then unlike quickly returns to 1', async () => {
    const resolvers: Array<(v: unknown) => void> = [];
    rpc.mockImplementation(() => new Promise((r) => { resolvers.push(r); }));
    const { result } = mountHook();
    await waitFor(() => expect(find(result.current.threads, id)?.likes_count).toBe(1));
    act(() => { result.current.toggleLike.mutate(id); });
    act(() => { result.current.toggleLike.mutate(id); });
    await waitFor(() => expect(resolvers).toHaveLength(2));
    await act(async () => { resolvers[0]({ data: { liked: true, count: 2 }, error: null }); });
    await act(async () => { resolvers[1]({ data: { liked: false, count: 1 }, error: null }); });
    await waitFor(() => expect(find(result.current.threads, id).likes_count).toBe(1));
    expect(find(result.current.threads, id).has_liked).toBe(false);
  });
  it('an error restores the snapshot', async () => {
    rpc.mockResolvedValue({ data: null, error: new Error('nope') });
    const { result } = mountHook();
    await waitFor(() => expect(find(result.current.threads, id)?.likes_count).toBe(1));
    await act(async () => { result.current.toggleLike.mutate(id); });
    await waitFor(() => expect(result.current.toggleLike.isError).toBe(true));
    expect(find(result.current.threads, id).likes_count).toBe(1);
    expect(find(result.current.threads, id).has_liked).toBe(false);
  });
});

const reply = {
  id: 'r9', user_id: 'u-enda', actor_type: 'personal', actor_id: 'u-enda', display_name: 'Enda Lonergan',
  avatar_url: null, slug: null, content: 'shot', media_url: null, media_type: null,
  created_at: new Date().toISOString(), is_edited: false, likes_count: 0, has_liked: false, reply_count: 0, parent_id: 'top-1',
} as unknown as CommentV2;
const renderRow = (c: CommentV2, onReply = vi.fn()) =>
  render(<MemoryRouter><ReplyRow comment={c} currentUserId={MEMBER} onLike={() => {}} onMore={() => {}} onReply={onReply} /></MemoryRouter>);

describe('Brief 127 §4 Reply on replies', () => {
  it('shows Reply on a reply, in the like row, and not on a deleted reply', () => {
    const { container, unmount } = renderRow(reply);
    const btn = container.querySelector('[data-reply-row-reply]') as HTMLButtonElement;
    expect(btn).not.toBeNull();
    expect(btn.tagName).toBe('BUTTON');
    expect(btn.parentElement?.className).toContain('flex items-center');
    expect([btn.parentElement!.style.gap, btn.parentElement!.style.marginTop]).toEqual(['18px', '9px']);
    expect(btn.parentElement?.className).not.toContain('flex-wrap');
    unmount();
    const { container: c2 } = renderRow({ ...reply, user_id: null, display_name: 'Deleted user' } as unknown as CommentV2);
    expect(c2.querySelector('[data-reply-row-reply]')).toBeNull();
  });
  it('tapping Reply targets the top-level comment with the author mention', () => {
    const onReply = vi.fn();
    const { container } = renderRow(reply, onReply);
    fireEvent.click(container.querySelector('[data-reply-row-reply]')!);
    expect(onReply).toHaveBeenCalledWith(reply);
    const target = replyTargetForReply(reply, MEMBER);
    expect(target.id).toBe('top-1');
    expect(target.displayName).toBe('Enda Lonergan');
    expect(target.mention).toEqual({ entityType: 'user', entityId: 'u-enda', display: 'Enda Lonergan' });
    expect(replyTargetForReply({ ...reply, actor_type: 'business', actor_id: 'b1' } as CommentV2, MEMBER).mention?.entityType).toBe('business');
  });
  it('prefills the composer with the mention markup', () => {
    const t = replyTargetForReply(reply, MEMBER);
    const r = nextReplyText('', null, t);
    expect(r.text).toBe(`${serializeMention(t.mention!)} `);
    expect(nextReplyText(`${serializeMention(t.mention!)} hi`, null, t).text).toBe(`${serializeMention(t.mention!)} hi`);
    const composer = src('src/features/comments-v2/components/CommentComposer.tsx');
    expect(composer).toContain('nextReplyText(cur, insertedRef.current, replyingTo)');
    expect(composer).toContain('{replyingTo.displayName}');
  });
  it('has no mention when the reply is the viewer\'s own', () => {
    const own = replyTargetForReply({ ...reply, user_id: MEMBER, actor_id: MEMBER } as CommentV2, MEMBER);
    expect(own).toEqual({ id: 'top-1', displayName: 'Enda Lonergan' });
    expect(nextReplyText('', null, own).text).toBe('');
  });
  it('clearing removes an untouched mention and keeps edited text', () => {
    const t = replyTargetForReply(reply, MEMBER);
    const pre = mentionPrefill(t.mention!);
    expect(nextReplyText(pre, pre, null).text).toBe('');
    expect(nextReplyText(`${pre}great`, pre, null).text).toBe(`${pre}great`);
    const other = replyTargetForReply({ ...reply, actor_id: 'u-x', user_id: 'u-x', display_name: 'X' } as CommentV2, MEMBER);
    expect(nextReplyText(pre, pre, other).text).toBe(mentionPrefill(other.mention!));
  });
  it('leaves the top-level Reply unchanged', () => {
    const top = { ...reply, id: 'top-1', parent_id: null } as unknown as CommentV2;
    expect(replyTargetForComment(top)).toEqual({ id: 'top-1', displayName: 'Enda Lonergan' });
  });
});
