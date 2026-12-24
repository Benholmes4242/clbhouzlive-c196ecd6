/** Brief 241: status plates beside names, and video messages. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const h = vi.hoisted(() => ({
  rpc: vi.fn(), upload: vi.fn(), pick: vi.fn(), viewer: vi.fn(), signed: vi.fn(),
  pros: new Set<string>(), ams: new Set<string>(), verified: new Set<string>(), tiers: new Map<string, string>(),
  failMarks: false, own: false, meta: { duration: 83.4, width: 720, height: 1280 } as { duration: number | null; width: number | null; height: number | null },
  poster: true, posterUploadFails: false,
}));
vi.mock('@/integrations/supabase/client', () => ({ SUPABASE_URL: 'http://localhost', supabase: {
  rpc: h.rpc,
  auth: { getSession: async () => ({ data: { session: { user: { id: 'me' } } } }) },
  storage: { from: () => ({ upload: h.upload, createSignedUrl: async (path: string) => ({ data: { signedUrl: `signed:${path}` }, error: null }) }) },
  from: vi.fn(() => ({ select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), in: vi.fn().mockReturnThis(), maybeSingle: vi.fn(async () => ({ data: null, error: null })) })),
} }));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn(async () => undefined) } }));
vi.mock('@/hooks/messaging/useMessagingActor', () => ({ useMessagingActor: () => ({ actorType: 'personal', actorId: 'me' }) }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user: { id: 'me' } }) }));
vi.mock('@/hooks/messaging/useKeyboardHeight', () => ({ useKeyboardHeight: () => 0 }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data: null }), useAllScores: () => ({ data: [] }) }));
vi.mock('@/utils/media/pickMediaFiles', () => ({ pickMediaFiles: h.pick, validateMediaFiles: async (files: File[]) => files }));
vi.mock('@/pages/messaging-v2/ShareSheets', () => ({
  ShareActionSheet: ({ open, onPickMedia }: { open: boolean; onPickMedia: () => void }) => (open ? <button type="button" data-testid="pick-media" onClick={onPickMedia}>pick</button> : null),
  ShareRoundSheet: () => null, ShareCourseSheet: () => null,
}));
vi.mock('@/hooks/messaging/useSignedUrl', () => ({
  useSignedUrl: (path: string | null) => ({ url: path ? `signed:${path}` : null, loading: false, error: null }),
  getSignedUrl: h.signed,
}));
vi.mock('@/components/shared/media/MediaPreviewViewer', () => ({ MediaPreviewViewer: (props: { items: unknown[] }) => { h.viewer(props.items); return <div data-testid="viewer" />; } }));
vi.mock('@/components/moderation/ReportSheet', () => ({ ReportSheet: () => null }));
vi.mock('@/hooks/messaging/messageVideo', async (orig) => {
  const actual = await orig<typeof import('@/hooks/messaging/messageVideo')>();
  return { ...actual, readVideoMeta: async () => h.meta, makeVideoPoster: async () => (h.poster ? new Blob(['jpeg'], { type: 'image/jpeg' }) : null) };
});

import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { ProMemberName } from '@/features/pro-verification/ProLabel';
import { ProOrVerifiedMark } from '@/features/pro-verification/ProOrVerifiedMark';
import { MemberStatusMark, statusMarkLabel } from '@/features/pro-verification/StatusMark';
import { useStatusMembers } from '@/features/pro-verification/useStatusMembers';
import { STATUS_MEMBERS_CHUNK, cachedStatusMember, invalidateStatusMembers, readStatusMembers } from '@/features/pro-verification/statusMembersCache';
import { invalidateVerifiedMembers } from '@/features/pro-verification/verifiedMembersCache';
import { invalidateProMembers } from '@/features/pro-verification/proMembersCache';
import { uploadMessageMedia } from '@/hooks/messaging/uploadMessageMedia';
import { MESSAGE_VIDEO_MAX_BYTES, MESSAGE_VIDEO_TOO_LARGE_LINE, MessageVideoTooLargeError, isVideoTooLarge, videoExtFromMime } from '@/hooks/messaging/messageVideo';
import { __resetPendingStore, getPendingMessages } from '@/hooks/messaging/threadCache';
import { Composer } from '@/pages/messaging-v2/Composer';
import { MessageVideo } from '@/pages/messaging-v2/MessageVideo';
import { MessageBubble } from '@/pages/messaging-v2/MessageBubble';
import { resolvePreview } from '@/pages/messaging-v2/messagePreview';
import type { InboxConversation, MessageAttachment, ThreadMessage } from '@/types/messaging';

const read = (path: string) => readFileSync(path, 'utf8');
const rows = (ids: string[], set: Set<string>, extra = {}) => ids.filter(id => set.has(id)).map(user_id => ({ user_id, ...extra }));
const STATUS = (own: boolean) => ({ visible: true, ranked: true, own, tier: 'top5', pct: '5%', pool_label: 'men', index_text: '2.1', rank_text: '14th', pool_size: 412,
  lines: { top1: 0.4, top5: 2.6, top1_text: '0.4', top5_text: '2.6' } });
const marksCalls = () => h.rpc.mock.calls.filter(c => c[0] === 'get_status_marks');
const sendCalls = () => h.rpc.mock.calls.filter(c => c[0] === 'msg_send');
const plate = (c: Element) => c.querySelector('[data-status-mark]');
const settle = () => act(async () => { for (let i = 0; i < 8; i += 1) await Promise.resolve(); });

beforeEach(() => {
  invalidateStatusMembers(); invalidateVerifiedMembers(); invalidateProMembers(); __resetPendingStore();
  h.pros.clear(); h.ams.clear(); h.verified.clear(); h.tiers.clear();
  h.failMarks = false; h.own = false; h.poster = true; h.posterUploadFails = false; h.meta = { duration: 83.4, width: 720, height: 1280 };
  for (const f of [h.rpc, h.upload, h.pick, h.viewer, h.signed]) f.mockReset();
  h.signed.mockImplementation(async (path: string) => `signed:${path}`);
  h.upload.mockImplementation(async (path: string) => (h.posterUploadFails && path.endsWith('-poster.jpg') ? { error: new Error('refused') } : { error: null }));
  h.rpc.mockImplementation(async (name: string, args: { p_user_ids: string[] }) => {
    if (name === 'get_status_marks') return h.failMarks ? { data: null, error: new Error('down') } : { data: args.p_user_ids.filter(id => h.tiers.has(id)).map(user_id => ({ user_id, tier: h.tiers.get(user_id) })), error: null };
    if (name === 'get_verified_members') return { data: rows(args.p_user_ids, h.verified), error: null };
    if (name === 'get_pro_members') return { data: rows(args.p_user_ids, h.pros, { pro_kind: 'tour_pro' }), error: null };
    if (name === 'get_verified_amateurs') return { data: rows(args.p_user_ids, h.ams), error: null };
    if (name === 'get_member_status') return { data: STATUS(h.own), error: null };
    if (name === 'msg_send') return { data: { id: 'server-1', sender_user_id: 'me', body: null, attachments: (args as unknown as { p_attachments: unknown }).p_attachments, metadata: null, edited_at: null, deleted_at: null, created_at: '2026-12-21T20:00:00Z' }, error: null };
    return { data: null, error: null };
  });
  (URL as unknown as { createObjectURL: unknown }).createObjectURL = vi.fn(() => 'blob:local');
  (URL as unknown as { revokeObjectURL: unknown }).revokeObjectURL = vi.fn();
});
afterEach(() => cleanup());

const NAMES = [['ProMemberName', ProMemberName], ['InlineProMemberName', InlineProMemberName]] as const;

describe('Brief 241 item 1: the status read', () => {
  it('batches ids into one get_status_marks call, keeps only known tiers and caches misses', async () => {
    h.tiers.set('a', 'top1'); h.tiers.set('c', 'platinum');
    expect([...(await readStatusMembers(['a', 'b', 'c']))]).toEqual([['a', 'top1']]);
    expect(marksCalls()).toHaveLength(1);
    expect(marksCalls()[0][1]).toEqual({ p_user_ids: ['a', 'b', 'c'] });
    expect(cachedStatusMember('b')).toBeNull();
    await readStatusMembers(['a', 'b']);
    expect(marksCalls()).toHaveLength(1);
  });
  it('sends at most 300 ids per call', async () => {
    const ids = Array.from({ length: 650 }, (_, i) => `m${i}`);
    await readStatusMembers(ids);
    expect(STATUS_MEMBERS_CHUNK).toBe(300);
    expect(marksCalls().map(c => c[1].p_user_ids.length)).toEqual([300, 300, 50]);
  });
  it('a failed read settles with no tiers and does not throw', async () => {
    h.failMarks = true;
    const { result } = renderHook(() => useStatusMembers(['a']));
    await settle();
    expect(result.current.members.size).toBe(0);
    expect(result.current.isLoading).toBe(false);
  });
});

describe('Brief 241 item 1: the plate beside a name', () => {
  for (const [title, Comp] of NAMES) {
    it(`${title}: Top 10% is gone, so a top10 answer shows no plate`, async () => {
      h.tiers.set('g', 'top10'); h.tiers.set('k', 'top1');
      const { container } = render(<><span data-id="g"><Comp userId="g">Sam Golfer</Comp></span><span data-id="k"><Comp userId="k">Kim Holder</Comp></span></>);
      await waitFor(() => expect(plate(container.querySelector('[data-id="k"]')!)).not.toBeNull());
      await settle();
      expect(plate(container.querySelector('[data-id="g"]')!)).toBeNull();
      expect(container.querySelector('[data-id="g"]')!.textContent).toBe('Sam Golfer');
    });
    it.each([['top1', 'gold', '1%'], ['top5', 'silver', '5%']] as const)(`${title}: %s shows the %s plate reading %s, at the small PRO size, with no text after it`, async (tier, kind, pct) => {
      h.tiers.set('g', tier);
      const { container } = render(<Comp userId="g">Sam Golfer</Comp>);
      await waitFor(() => expect(plate(container)).not.toBeNull());
      const mark = plate(container)!;
      expect(mark.getAttribute('data-status-mark')).toBe(tier);
      expect(mark.getAttribute('data-size')).toBe('small');
      expect(mark.querySelector('.st-plate')!.getAttribute('data-kind')).toBe(kind);
      expect(mark.textContent).toBe(pct);
      expect(mark.getAttribute('role')).toBe('button');
      expect(mark.getAttribute('aria-label')).toBe(`Top ${pct} on clbhouz, what this means`);
      expect(container.textContent).toBe(`Sam Golfer${pct}`);
      expect(container.querySelector('.pro-label')).toBeNull();
    });
    it(`${title}: a WAGR link shows the plate and no AM, and PRO shows without a plate`, async () => {
      h.tiers.set('am', 'top1'); h.tiers.set('pro', 'top1'); h.ams.add('am'); h.pros.add('pro');
      const { container } = render(<>{['am', 'pro'].map(id => <div key={id} data-id={id}><Comp userId={id}>Name</Comp></div>)}</>);
      const cell = (id: string) => container.querySelector(`[data-id="${id}"]`)!;
      await waitFor(() => expect(plate(cell('am'))).not.toBeNull());
      await waitFor(() => expect(cell('pro').querySelector('.pro-label')).not.toBeNull());
      await settle();
      expect(cell('am').querySelector('.pro-label')).toBeNull();
      expect(cell('pro').querySelector('.pro-label')!.getAttribute('data-kind')).toBe('pro');
      expect(plate(cell('am'))!.getAttribute('data-status-mark')).toBe('top1');
      expect(plate(cell('pro'))).toBeNull();
    });
    it(`${title}: the verified tick and the plate show together, tick first`, async () => {
      h.tiers.set('g', 'top5'); h.verified.add('g');
      const { container } = render(<Comp userId="g">Name</Comp>);
      await waitFor(() => expect(plate(container)).not.toBeNull());
      await waitFor(() => expect(container.querySelector('.member-verified-tick')).not.toBeNull());
      const tick = container.querySelector('.member-verified-tick')!;
      expect(tick.compareDocumentPosition(plate(container)!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
    it(`${title}: a failed read shows no plate and the name still renders`, async () => {
      h.failMarks = true; h.tiers.set('g', 'top1');
      const { container } = render(<Comp userId="g">Sam Golfer</Comp>);
      await waitFor(() => expect(marksCalls().length).toBeGreaterThan(0));
      await settle();
      expect(plate(container)).toBeNull();
      expect(container.textContent).toBe('Sam Golfer');
    });
    it(`${title}: a member with no tier, a business and a name with no id show no plate`, async () => {
      h.tiers.set('biz', 'top1');
      const { container } = render(<><Comp userId="none">A</Comp><Comp businessId="biz">B</Comp><Comp>C</Comp></>);
      await settle(); await settle();
      expect(plate(container)).toBeNull();
    });
  }
  it('ProOrVerifiedMark: the plate after the tick; PRO alone for a pro', async () => {
    h.tiers.set('g', 'top5'); h.tiers.set('p', 'top5'); h.pros.add('p');
    const a = render(<ProOrVerifiedMark userId="g" verified name="Sam" />);
    await waitFor(() => expect(plate(a.container)).not.toBeNull());
    expect(a.container.querySelector('svg')).not.toBeNull();
    const b = render(<ProOrVerifiedMark userId="p" verified name="Pro" />);
    await waitFor(() => expect(b.container.querySelector('.pro-label')).not.toBeNull());
    await settle();
    expect(plate(b.container)).toBeNull();
  });
  it('the label names the tier held', () => {
    expect([statusMarkLabel('top1'), statusMarkLabel('top5')]).toEqual([
      'Top 1% on clbhouz, what this means', 'Top 5% on clbhouz, what this means']);
  });
  it('the plate component and its stylesheet are untouched, and the mark never changes size when pressed', () => {
    const css = read('src/features/pro-verification/status-mark.css');
    expect(css).not.toMatch(/:active|scale\(|transform/);
    expect(css).toMatch(/\.st-mark\[data-size="small"\] \.st-plate \{ --lg-h:12px; height:12px; padding:0 4px; border-radius:4\.1px; \}/);
    expect(read('src/features/pro-verification/pro-label.css')).toMatch(/\.pro-label\[data-size="small"\] \{ --lg-h:12px; height:12px; padding:0 4px; border-radius:4\.1px; \}/);
    expect(read('src/features/pro-verification/StatusMark.tsx')).toContain('<StatusPlate tier={tier} size="small" />');
  });
});

describe('Brief 241 item 1: the tap', () => {
  const mount = (onRow: () => void) => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(<QueryClientProvider client={client}><MemoryRouter>
      <button type="button" data-testid="row" onClick={onRow} onPointerDown={onRow} onMouseDown={onRow}><ProMemberName userId="g">Sam Golfer</ProMemberName></button>
    </MemoryRouter></QueryClientProvider>);
  };
  it.each([[false, 'false'], [true, 'true']] as const)('opens the status sheet for that member (own %s) and never the row behind it', async (own, flag) => {
    h.tiers.set('g', 'top5'); h.own = own;
    const onRow = vi.fn();
    const { container } = mount(onRow);
    await waitFor(() => expect(plate(container)).not.toBeNull());
    const mark = plate(container)!;
    fireEvent.pointerDown(mark); fireEvent.mouseDown(mark); fireEvent.click(mark);
    const sheet = await waitFor(() => { const el = document.querySelector('[data-status-sheet]'); expect(el).not.toBeNull(); return el!; });
    expect(sheet.getAttribute('data-status-sheet')).toBe('top5');
    expect(sheet.getAttribute('data-own')).toBe(flag);
    expect(h.rpc.mock.calls.filter(c => c[0] === 'get_member_status').map(c => c[1])).toEqual([{ p_user_id: 'g' }]);
    if (!own) expect(sheet.textContent).toContain("Sam's Handicap Index is");
    fireEvent.click(sheet);
    expect(onRow).not.toHaveBeenCalled();
    expect(mark.getAttribute('aria-expanded')).toBe('true');
  });
  it('Enter and Space open it too', async () => {
    h.tiers.set('g', 'top1');
    const onRow = vi.fn();
    const { container } = mount(onRow);
    await waitFor(() => expect(plate(container)).not.toBeNull());
    fireEvent.keyDown(plate(container)!, { key: 'Enter' });
    await waitFor(() => expect(document.querySelector('[data-status-sheet]')).not.toBeNull());
    expect(onRow).not.toHaveBeenCalled();
  });
});

describe('Brief 241 item 1: placement', () => {
  it('the feed caption name is plain text with no plate; the post header name carries the marks', () => {
    const src = read('src/components/feed/FeedCard.tsx');
    expect(src).toContain("{lead ? <><span data-caption-lead style={{ fontWeight: 600, color: T100 }}>{lead}</span>{' '}</> : null}");
    expect(src).toMatch(/lead\?: string \| null;/);
    const block = src.slice(src.indexOf('const CaptionBlock: React.FC<CaptionBlockProps>'), src.indexOf('data-caption-lead') + 200);
    expect(block).not.toMatch(/ProMemberName|InlineProMemberName|ProOrVerifiedMark|StatusMark|ProLabel/);
    expect(src).toMatch(/<ProMemberName businessId=\{post\.actorType === 'business' \? post\.actorId : null\} userId=\{post\.actorType === 'business' \? null : post\.actorId \?\? post\.userId\}><button/);
  });
  it('the profile hero and the account island gain no plate beside the name', () => {
    for (const file of ['src/components/profile/hero/ProfileCoverBand.tsx', 'src/features/chrome-v2/ChromeIsland.tsx']) {
      expect(read(file), file).not.toMatch(/StatusMark|useStatusMembers|ProMemberName|InlineProMemberName|ProOrVerifiedMark/);
    }
  });
  it('MemberStatusMark is the one owner of the order of marks', async () => {
    h.tiers.set('g', 'top1');
    const { container } = render(<MemberStatusMark userId="g" name="Sam" />);
    await waitFor(() => expect(plate(container)).not.toBeNull());
    for (const file of ['ProLabel.tsx', 'InlineProMemberName.tsx', 'ProOrVerifiedMark.tsx']) {
      expect(read(`src/features/pro-verification/${file}`).split('<MemberStatusMark').length - 1, file).toBe(1);
    }
  });
});

const videoFile = (type = 'video/mp4', bytes = 1024) => { const f = new File(['x'], 'clip', { type }); Object.defineProperty(f, 'size', { value: bytes }); return f; };

describe('Brief 241 item 2: uploadMessageMedia', () => {
  it.each([['video/mp4', 'mp4'], ['video/quicktime', 'mov'], ['video/webm', 'webm']] as const)('%s is stored as .%s, uncompressed, with its metadata and poster', async (type, ext) => {
    const file = videoFile(type, 4096);
    const att = await uploadMessageMedia({ conversationId: 'conv', file, kind: 'video' });
    expect(att.path).toMatch(new RegExp(`^conv/[^/]+\\.${ext}$`));
    expect(att).toMatchObject({ kind: 'video', w: 720, h: 1280, duration: 83.4, size: 4096, uploadStatus: 'uploaded' });
    expect(att.poster).toBe(att.path.replace(new RegExp(`\\.${ext}$`), '-poster.jpg'));
    expect(h.upload).toHaveBeenCalledTimes(2);
    expect(h.upload.mock.calls[0][0]).toBe(att.path);
    expect(h.upload.mock.calls[0][1]).toBe(file);
    expect(h.upload.mock.calls[0][2]).toEqual({ contentType: type, upsert: false });
    expect(h.upload.mock.calls[1][0]).toBe(att.poster);
    expect(h.upload.mock.calls[1][2]).toEqual({ contentType: 'image/jpeg', upsert: false });
  });
  it('the extension comes from the type', () => {
    expect([videoExtFromMime('video/mp4'), videoExtFromMime('video/quicktime'), videoExtFromMime('video/webm; codecs=vp9'), videoExtFromMime('video/x-matroska'), videoExtFromMime('')]).toEqual(['mp4', 'mov', 'webm', 'bin', 'bin']);
  });
  it('a video over 50 MB is not uploaded', async () => {
    expect(MESSAGE_VIDEO_MAX_BYTES).toBe(50 * 1024 * 1024);
    expect([isVideoTooLarge(MESSAGE_VIDEO_MAX_BYTES), isVideoTooLarge(MESSAGE_VIDEO_MAX_BYTES + 1), isVideoTooLarge(null)]).toEqual([false, true, false]);
    await expect(uploadMessageMedia({ conversationId: 'conv', file: videoFile('video/mp4', MESSAGE_VIDEO_MAX_BYTES + 1), kind: 'video' })).rejects.toBeInstanceOf(MessageVideoTooLargeError);
    expect(h.upload).not.toHaveBeenCalled();
    const ok = await uploadMessageMedia({ conversationId: 'conv', file: videoFile('video/mp4', MESSAGE_VIDEO_MAX_BYTES), kind: 'video' });
    expect(ok.kind).toBe('video');
  });
  it('sends the video without a poster when the frame cannot be made or stored', async () => {
    h.poster = false;
    const a = await uploadMessageMedia({ conversationId: 'conv', file: videoFile(), kind: 'video' });
    expect(a.poster).toBeNull();
    expect(h.upload).toHaveBeenCalledTimes(1);
    h.poster = true; h.posterUploadFails = true;
    const b = await uploadMessageMedia({ conversationId: 'conv', file: videoFile(), kind: 'video' });
    expect(b.poster).toBeNull();
    expect(b.path).toMatch(/^conv\/.+\.mp4$/);
  });
});

describe('Brief 241 item 2: the composer', () => {
  const mountComposer = () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(<QueryClientProvider client={client}><Composer conversationId="conv" /></QueryClientProvider>);
  };
  const stageAndSend = async (file: File) => {
    h.pick.mockResolvedValue([file]);
    const view = mountComposer();
    fireEvent.click(view.container.querySelector('button[aria-label]')!.parentElement!.querySelector('button')!);
    fireEvent.click(await screen.findByTestId('pick-media'));
    await waitFor(() => expect(view.container.querySelector('[data-send-ready="true"]')).not.toBeNull());
    fireEvent.click(view.container.querySelector('[data-send-ready="true"]')!);
    return view;
  };
  it('offers videos in the picker and sends a staged video with kind video, as p_type video', async () => {
    await stageAndSend(videoFile('video/quicktime', 2048));
    await waitFor(() => expect(sendCalls()).toHaveLength(1));
    expect(h.pick).toHaveBeenCalledWith({ accept: 'image/*,video/*', multiple: true, maxFiles: 10 });
    const args = sendCalls()[0][1] as { p_type: string; p_attachments: MessageAttachment[] };
    expect(args.p_type).toBe('video');
    expect(args.p_attachments).toHaveLength(1);
    expect(args.p_attachments[0]).toMatchObject({ kind: 'video', duration: 83.4, w: 720, h: 1280 });
    expect(args.p_attachments[0].path).toMatch(/^conv\/.+\.mov$/);
    expect(args.p_attachments[0].poster).toMatch(/^conv\/.+-poster\.jpg$/);
  });
  it('a video over 50 MB is never sent; its pending message fails and carries its size', async () => {
    await stageAndSend(videoFile('video/mp4', MESSAGE_VIDEO_MAX_BYTES + 1));
    await waitFor(() => expect(getPendingMessages('conv')[0]?.status).toBe('failed'));
    expect(sendCalls()).toHaveLength(0);
    expect(h.upload).not.toHaveBeenCalled();
    const pending = getPendingMessages('conv')[0];
    expect(pending.type).toBe('video');
    expect((pending.attachments as unknown as MessageAttachment[])[0]).toMatchObject({ kind: 'video', size: MESSAGE_VIDEO_MAX_BYTES + 1 });
  });
  it('the source sends each staged attachment with its own kind', () => {
    const src = read('src/pages/messaging-v2/Composer.tsx');
    expect(src).toContain('await sendMedia({ file: att.file, kind: att.kind });');
    expect(src).not.toContain("kind: 'image' });");
  });
});

describe('Brief 241 item 2: MessageVideo', () => {
  const att = (over: Partial<MessageAttachment> = {}): MessageAttachment => ({ path: 'conv/v.mp4', kind: 'video', w: 720, h: 1280, duration: 83.4, poster: 'conv/v-poster.jpg', uploadStatus: 'uploaded', ...over });
  it('sent: the poster through the signed-URL hook, a 44px play glyph, the duration bottom left, and a tap opens', () => {
    const onOpen = vi.fn();
    render(<MessageVideo attachment={att()} onOpen={onOpen} radius="20px 6px 20px 20px" />);
    const box = screen.getByTestId('message-video');
    expect(box.getAttribute('data-video-state')).toBe('ready');
    expect(box.style.width).toBe('240px'); expect(box.style.maxWidth).toBe('100%'); expect(box.style.maxHeight).toBe('320px');
    expect(box.style.borderRadius).toBe('20px 6px 20px 20px'); expect(box.style.aspectRatio).toBe('720 / 1280');
    expect((screen.getByTestId('message-video-poster') as HTMLImageElement).getAttribute('src')).toBe('signed:conv/v-poster.jpg');
    const play = screen.getByTestId('message-video-play');
    expect([play.style.width, play.style.height, play.style.borderRadius]).toEqual(['44px', '44px', '22px']);
    const chip = screen.getByTestId('message-video-duration');
    expect(chip.textContent).toBe('1:23');
    expect(chip.parentElement!.style.left).toBe('6px'); expect(chip.parentElement!.style.bottom).toBe('6px');
    fireEvent.click(box);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
  it('no poster: a plain dark tile, still playable', () => {
    render(<MessageVideo attachment={att({ poster: null, duration: null })} />);
    expect(screen.queryByTestId('message-video-poster')).toBeNull();
    expect(screen.queryByTestId('message-video-local')).toBeNull();
    expect(screen.queryByTestId('message-video-duration')).toBeNull();
    expect(screen.getByTestId('message-video-play')).not.toBeNull();
    expect(screen.getByTestId('message-video').style.background).not.toBe('transparent');
  });
  it('uploading: the spinner, no play glyph, and a tap does nothing', () => {
    const onOpen = vi.fn();
    render(<MessageVideo attachment={att({ path: '', poster: null, localUrl: 'blob:local', uploadStatus: 'uploading' })} onOpen={onOpen} />);
    expect(screen.getByTestId('message-video-uploading')).not.toBeNull();
    expect(screen.queryByTestId('message-video-play')).toBeNull();
    fireEvent.click(screen.getByTestId('message-video'));
    expect(onOpen).not.toHaveBeenCalled();
  });
  it('failed: tap to retry, and never opens', () => {
    const onOpen = vi.fn(); const onRetry = vi.fn();
    render(<MessageVideo attachment={att({ path: '', poster: null, localUrl: 'blob:local', uploadStatus: 'failed', size: 1024 })} onOpen={onOpen} onRetry={onRetry} />);
    const failed = screen.getByTestId('message-video-failed');
    expect(screen.queryByTestId('message-video-too-large')).toBeNull();
    fireEvent.click(failed.querySelector('button')!);
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onOpen).not.toHaveBeenCalled();
  });
  it('failed over 50 MB: the line "Videos can be up to 50 MB"', () => {
    render(<MessageVideo attachment={att({ path: '', poster: null, localUrl: 'blob:local', uploadStatus: 'failed', size: MESSAGE_VIDEO_MAX_BYTES + 1 })} />);
    expect(MESSAGE_VIDEO_TOO_LARGE_LINE).toBe('Videos can be up to 50 MB');
    expect(screen.getByTestId('message-video-too-large').textContent).toBe('Videos can be up to 50 MB');
  });
  it('in a bubble: a video message draws MessageVideo, and a tap opens the fullscreen viewer playing the video', async () => {
    const message = { id: 'm1', conversation_id: 'conv', sender_actor_type: 'personal', sender_actor_id: 'them', sender_user_id: 'them', sender_name: 'Sam', sender_avatar_url: null, sender_username: null, sender_verified: null,
      type: 'video', body: null, attachments: [att()], metadata: null, reply_to_id: null, reply_preview: null, edited_at: null, deleted_at: null, created_at: '2026-12-21T20:00:00Z', reactions: [] } as unknown as ThreadMessage;
    render(<MemoryRouter><MessageBubble message={message} isOutgoing={false} isFirstOfRun isLastOfRun showTicks={false} /></MemoryRouter>);
    expect(screen.queryByText('Image unavailable')).toBeNull();
    fireEvent.click(screen.getByTestId('message-video'));
    await screen.findByTestId('viewer');
    expect(h.viewer.mock.calls[0][0]).toEqual([{ id: 'conv/v.mp4', type: 'video', previewUrl: 'signed:conv/v.mp4', thumbnailUrl: 'signed:conv/v-poster.jpg', order: 0 }]);
  });
  it('in a bubble: your own failed video shows the failed state', () => {
    const message = { id: 'optimistic-c1', client_id: 'c1', conversation_id: 'conv', sender_actor_type: 'personal', sender_actor_id: 'me', sender_user_id: 'me', sender_name: null, sender_avatar_url: null, sender_username: null, sender_verified: null,
      type: 'video', body: null, attachments: [att({ path: '', poster: null, localUrl: 'blob:local', uploadStatus: 'uploading', size: MESSAGE_VIDEO_MAX_BYTES + 5 })], metadata: null, reply_to_id: null, reply_preview: null, edited_at: null, deleted_at: null, created_at: '2026-12-21T20:00:00Z', reactions: [], status: 'failed' } as unknown as ThreadMessage;
    const onRetry = vi.fn();
    render(<MemoryRouter><MessageBubble message={message} isOutgoing isFirstOfRun isLastOfRun showTicks={false} onRetry={onRetry} /></MemoryRouter>);
    expect(screen.getByTestId('message-video').getAttribute('data-video-state')).toBe('failed');
    expect(screen.getByTestId('message-video-too-large').textContent).toBe('Videos can be up to 50 MB');
    fireEvent.click(screen.getByTestId('message-video-failed').querySelector('button')!);
    expect(onRetry).toHaveBeenCalledWith('c1');
  });
});

describe('Brief 241 item 2: inbox preview', () => {
  it('a video message reads "Video"', () => {
    const t = (_k: string, o?: Record<string, unknown>) => String(o?.defaultValue ?? '');
    expect(resolvePreview({ last_message_preview: 'Video', type: 'direct' } as InboxConversation, t)).toBe('Video');
    expect(resolvePreview({ last_message_preview: 'Voice message', type: 'direct' } as InboxConversation, t)).toBe('Voice message');
    expect(JSON.parse(read('src/locales/en/messaging.json')).preview.video).toBe('Video');
  });
});
