/**
 * Brief 150 — Comments and Likes sheets: one person, one grammar.
 */
import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const st = vi.hoisted(() => ({ rpc: [] as Array<{ fn: string; args: unknown }>, from: [] as string[] }));
vi.mock('@/integrations/supabase/client', () => {
  const chain = (table: string) => {
    st.from.push(table);
    const c: any = { select: () => c, in: () => Promise.resolve({ data: [{ id: 'biz1', category: 'golf_club' }], error: null }) };
    return c;
  };
  return { supabase: {
    rpc: (fn: string, args: unknown) => { st.rpc.push({ fn, args }); return Promise.resolve({ data: [{ user_id: 'u1', handicap_index: 5.4 }], error: null }); },
    from: chain,
  } };
});
vi.mock('@/features/pro-verification/ProLabel', () => ({ ProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { id: 'me', type: 'personal' }, availableActors: [{ id: 'me', type: 'personal' }, { id: 'b', type: 'business' }], setActiveActor: () => {} }) }));
vi.mock('@/components/mentions/MentionsComposerInput', () => ({
  MentionsComposerInput: ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
    <textarea data-testid="field" value={value} onChange={(e) => onChange(e.target.value)} />
  ),
}));
vi.mock('@/hooks/usePostLikers', () => ({ usePostLikers: () => lk.state }));
const lk = vi.hoisted(() => ({ state: { likers: [] as any[], isLoading: true } }));
const ls = vi.hoisted(() => ({ data: null as Map<string, unknown> | null }));
vi.mock('@/features/comments-v2/hooks/useCommentsContext', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/comments-v2/hooks/useCommentsContext')>()),
  useLikerStandings: () => ({ data: ls.data }),
}));

import { PersonLine, businessCategoryLabel } from '@/components/sheets/PersonLine';
import { CommentCard } from '@/features/comments-v2/components/CommentCard';
import { CommentComposer } from '@/features/comments-v2/components/CommentComposer';
import { DeleteCommentSheetV2, deleteCommentLine } from '@/features/comments-v2/components/DeleteCommentSheetV2';
import { firstAppearanceIdentities } from '@/features/comments-v2/lib/standing';
import { useThreadIdentities } from '@/features/comments-v2/hooks/useCommentsContext';
import { LikesSheet } from '@/components/likes/LikesSheet';
import { SC_FILL_GOLD } from '@/features/courses/components/holes/_constants';
import type { CommentV2 } from '@/features/comments-v2/hooks/useCommentsV2';

const rgb = (hex: string) => { const p = document.createElement('div'); p.style.color = hex; return p.style.color; };

const C = (id: string, over: Partial<CommentV2> = {}): CommentV2 => ({
  id, user_id: 'u1', actor_type: 'personal', actor_id: 'u1', display_name: 'Ann', avatar_url: null, slug: null,
  content: 'hello', media_url: null, media_type: null, created_at: new Date().toISOString(), is_edited: false,
  likes_count: 0, has_liked: false, reply_count: 0, replies: [], ...over,
} as unknown as CommentV2);

const wrap = (ui: React.ReactElement) => render(<MemoryRouter><QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider></MemoryRouter>);

beforeEach(() => { st.rpc = []; st.from = []; });

describe('(a) PersonLine', () => {
  it('business renders the label only', () => {
    const { container } = render(<PersonLine businessLabel="Golf club" hcp={4} standing={{ text: 'x', record: false }} />);
    expect(container.textContent).toBe('Golf club');
  });
  it('personal: HCP, figure, dot, standing', () => {
    const { container } = render(<PersonLine hcp={5.4} standing={{ text: 'Played here 3 times', record: false }} />);
    const spans = [...container.querySelectorAll('[data-person-line] > span')].map((s) => s.textContent);
    expect(spans).toEqual(['HCP', '5.4', '\u00B7', 'Played here 3 times']);
  });
  it('record standing is gold at 700', () => {
    const { container } = render(<PersonLine hcp={1} standing={{ text: 'R', record: true }} dataAttr="x-standing" />);
    const el = container.querySelector<HTMLElement>('[data-x-standing="record"]')!;
    expect(el.style.color).toBe(rgb(SC_FILL_GOLD));
    expect(el.style.fontWeight).toBe('700');
  });
  it('nothing at all with no data', () => {
    const { container } = render(<PersonLine />);
    expect(container.innerHTML).toBe('');
  });
  it('standing without hcp has no leading dot', () => {
    const { container } = render(<PersonLine standing={{ text: 'S', record: false }} />);
    expect(container.textContent).toBe('S');
  });
});

describe('(b) businessCategoryLabel', () => {
  it('maps empty and other to Business, sentence-cases the rest', () => {
    expect(businessCategoryLabel(null)).toBe('Business');
    expect(businessCategoryLabel('')).toBe('Business');
    expect(businessCategoryLabel('other')).toBe('Business');
    expect(businessCategoryLabel('golf_club')).toBe('Golf club');
  });
});

describe('(c) CommentCard', () => {
  const noop = () => {};
  it('avatar button is align-self flex-start', () => {
    const { container } = wrap(<CommentCard comment={C('c1')} currentUserId={null} onReply={noop} onLike={noop} onMore={noop} />);
    expect(container.querySelector<HTMLElement>('[data-comment-avatar]')!.style.alignSelf).toBe('flex-start');
  });
  it('a business comment has no BUSINESS chip and shows its category line', () => {
    const c = C('c1', { actor_type: 'business', actor_id: 'biz1', display_name: 'Club' } as Partial<CommentV2>);
    const ids = new Map([['c1', { hcp: null, standing: null, businessLabel: 'Golf club' }]]);
    const { container } = wrap(<CommentCard comment={c} currentUserId={null} onReply={noop} onLike={noop} onMore={noop} identities={ids} />);
    expect(container.textContent).not.toMatch(/BUSINESS/);
    expect(container.querySelector('[data-person-business]')!.textContent).toBe('Golf club');
  });
  it("the viewer's name is the only amber element", () => {
    const { container } = wrap(<CommentCard comment={C('c1', { user_id: 'me', actor_id: 'me' } as Partial<CommentV2>)} currentUserId="me" onReply={noop} onLike={noop} onMore={noop} highlightedId="c1" />);
    const amber = rgb('#F7931E');
    const hits = [...container.querySelectorAll<HTMLElement>('*')].filter((el) => el.style.color === amber || el.style.background.includes('247, 147, 30') || el.style.backgroundColor === amber);
    expect(hits).toHaveLength(1);
    expect(hits[0].textContent).toContain('Ann');
  });
});

describe('(d) first appearance', () => {
  it('identity line on the first comment only, not the later reply', () => {
    const reply = C('r1');
    const threads = [C('c1', { replies: [reply] } as Partial<CommentV2>)];
    const out = firstAppearanceIdentities(threads, new Map(), new Map([['u1', 5]]), new Map(), businessCategoryLabel);
    expect(out.has('c1')).toBe(true);
    expect(out.has('r1')).toBe(false);
  });
});

describe('(e) useThreadIdentities', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;
  it('one handicap call and one business read for a whole thread', async () => {
    const { result } = renderHook(() => useThreadIdentities(['u2', 'u1', 'u1'], ['biz1'], true), { wrapper });
    await waitFor(() => expect(result.current.data).toBeTruthy());
    expect(st.rpc.filter((c) => c.fn === 'get_visible_handicaps')).toEqual([{ fn: 'get_visible_handicaps', args: { p_ids: ['u1', 'u2'] } }]);
    expect(st.from.filter((t) => t === 'business_accounts')).toHaveLength(1);
  });
  it('no call when the thread is empty', async () => {
    renderHook(() => useThreadIdentities([], [], true), { wrapper });
    await new Promise((r) => setTimeout(r, 10));
    expect(st.rpc).toHaveLength(0);
    expect(st.from).toHaveLength(0);
  });
});

describe('(f) edit in composer', () => {
  function Harness({ onSave }: { onSave: (t: string) => Promise<void> }) {
    const [editing, setEditing] = React.useState<{ id: string; initialText: string } | null>(null);
    return (
      <>
        <button onClick={() => setEditing({ id: 'c1', initialText: 'published' })}>Edit comment</button>
        <CommentComposer
          replyingTo={null} onClearReply={() => {}} onSubmit={async () => {}} isSubmitting={false}
          editing={editing}
          onEditTextChange={(t) => setEditing((e) => (e ? { ...e, initialText: t } : e))}
          onSaveEdit={async (t) => { await onSave(t); setEditing(null); }}
          onCancelEdit={() => setEditing(null)}
        />
      </>
    );
  }
  it('shows the edit row, seeds the text, hides attach and picker, saves and restores', async () => {
    const save = vi.fn(async () => {});
    wrap(<Harness onSave={save} />);
    const field = screen.getByTestId('field') as HTMLTextAreaElement;
    fireEvent.change(field, { target: { value: 'new draft' } });
    fireEvent.click(screen.getByText('Edit comment'));
    expect(screen.getByText('Editing your comment')).toBeTruthy();
    expect(screen.getByText('Cancel')).toBeTruthy();
    expect((screen.getByTestId('field') as HTMLTextAreaElement).value).toBe('published');
    expect(screen.queryByLabelText('Attach image')).toBeNull();
    expect(screen.queryByLabelText('Change actor')).toBeNull();
    expect(document.querySelector('[role="alertdialog"]')).toBeNull();
    fireEvent.change(screen.getByTestId('field'), { target: { value: 'changed' } });
    await act(async () => { fireEvent.click(screen.getByLabelText('Save')); });
    expect(save).toHaveBeenCalledWith('changed');
    expect((screen.getByTestId('field') as HTMLTextAreaElement).value).toBe('new draft');
    fireEvent.click(screen.getByText('Edit comment'));
    fireEvent.click(screen.getByText('Cancel'));
    expect((screen.getByTestId('field') as HTMLTextAreaElement).value).toBe('new draft');
  });
});

describe('(g) delete sheet', () => {
  it('lines for no reply, one and three replies', () => {
    expect(deleteCommentLine(0)).toBe("This can't be undone.");
    expect(deleteCommentLine(1)).toBe("Its 1 reply will go with it. This can't be undone.");
    expect(deleteCommentLine(3)).toBe("Its 3 replies will go with it. This can't be undone.");
  });
  it('Delete confirms once and no AlertDialog renders', () => {
    const confirm = vi.fn();
    render(<DeleteCommentSheetV2 open replyCount={3} pending={false} onCancel={() => {}} onConfirm={confirm} />);
    expect(screen.getByText("Its 3 replies will go with it. This can't be undone.")).toBeTruthy();
    fireEvent.click(screen.getByText('Delete'));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[role="alertdialog"]')).toBeNull();
  });
});

describe('(h) Likes', () => {
  it('loading renders four skeleton rows and no Loading text', () => {
    lk.state = { likers: [], isLoading: true };
    wrap(<LikesSheet open onClose={() => {}} postId="p" count={3} />);
    expect(document.querySelectorAll('[data-likes-skeleton-row]')).toHaveLength(4);
    expect(document.body.textContent).not.toMatch(/Loading/);
  });
  it('eyebrows and count line are 11px / 0.16em; an other business reads Business', () => {
    lk.state = { likers: [
      { userId: 'f', actorId: 'f', actorType: 'personal', displayName: 'F', username: 'f', avatarUrl: null, isViewer: false, isFollowing: true, handicapIndex: null },
      { userId: 'b', actorId: 'b', actorType: 'business', displayName: 'Biz', username: 'b', avatarUrl: null, isViewer: false, isFollowing: false, handicapIndex: null, businessType: 'other' },
    ], isLoading: false };
    wrap(<LikesSheet open onClose={() => {}} postId="p" count={2} />);
    const count = document.querySelector<HTMLElement>('[data-likes-count]')!;
    expect([count.style.fontSize, count.style.letterSpacing]).toEqual(['11px', '0.16em']);
    const eyebrows = [...document.querySelectorAll<HTMLElement>('[data-eyebrow="likes-sheet-1"]')];
    expect(eyebrows.length).toBe(2);
    for (const e of eyebrows) expect([e.style.fontSize, e.style.letterSpacing]).toEqual(['11px', '0.16em']);
    expect(document.querySelector('[data-person-business]')!.textContent).toBe('Business');
  });
  it('a personal liker with no handicap and a best standing has no identity line', () => {
    ls.data = new Map([['f', { kind: 'best', value: 82 }]]);
    lk.state = { likers: [
      { userId: 'f', actorId: 'f', actorType: 'personal', displayName: 'Simon', username: 'f', avatarUrl: null, isViewer: false, isFollowing: false, handicapIndex: null },
    ], isLoading: false };
    wrap(<LikesSheet open onClose={() => {}} postId="p" count={1} subject={{ courseId: 'c' } as any} />);
    expect(document.querySelector('[data-liker-standing]')).toBeNull();
    expect(document.querySelector('[data-person-line]')).toBeNull();
    ls.data = null;
  });
});

describe('(i) View earlier comments', () => {
  it('carries no amber', async () => {
    vi.resetModules();
    vi.doMock('@/features/comments-v2/hooks/useCommentsV2', () => ({ useCommentsV2: () => ({ threads: [C('c1')], visibleCount: 1, hiddenCount: 0, threadFetched: true, totalCountFetched: true, isFetched: true, isLoading: false, hasNextPage: true, isFetchingNextPage: false, fetchNextPage: () => {}, addComment: { isPending: false }, editComment: { isPending: false }, deleteComment: { isPending: false }, toggleLike: { isPending: false }, hideComment: { isPending: false }, reportComment: { isPending: false } }) }));
    vi.doMock('@/features/comments-v2/hooks/useCommentsRealtimeV2', () => ({ useCommentsRealtimeV2: () => {} }));
    vi.doMock('@/hooks/messaging/useKeyboardHeight', () => ({ useKeyboardHeight: () => 0 }));
    const { CommentsSheetV2 } = await import('@/features/comments-v2/CommentsSheetV2');
    wrap(<CommentsSheetV2 isOpen onClose={() => {}} targetType="post" targetId="p" />);
    const btn = document.querySelector<HTMLElement>('[data-comments-view-earlier]')!;
    expect(btn).not.toBeNull();
    expect(btn.style.color).not.toBe(rgb('#F7931E'));
  });
});
