/** Browser-only screenshot fixture for Brief 241; not imported by the app or
 * registered as a route. The runner (src/test/brief241Shots.browser.py) serves
 * its entry document locally and answers every data read with fixture data. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/i18n';
import { FeedCard } from '@/components/feed/FeedCard';
import { BoardHeaderRow, BoardRowView } from '@/components/explore-tab-new/courseled/BoardRows';
import type { BoardRow } from '@/components/explore-tab-new/courseled/hooks/useBoardPage';
import { CommentCard } from '@/features/comments-v2/components/CommentCard';
import type { CommentV2 } from '@/features/comments-v2/hooks/useCommentsV2';
import { MessageBubble } from '@/pages/messaging-v2/MessageBubble';
import type { FeedPost } from '@/components/media-system/types/media';
import type { ThreadMessage } from '@/types/messaging';
import '@/index.css';

const part = new URLSearchParams(window.location.search).get('part') ?? 'feed';
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const noop = () => {};
const U = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;

const POST = { id: 'post-1', userId: U(1), actorId: U(1), actorType: 'personal', username: 'sam', displayName: 'Sam Carter', avatarUrl: '', createdAt: new Date(Date.now() - 3 * 3600_000).toISOString(),
  caption: 'Back nine in the dark at the weekend. Worth it for the fourteenth alone.', postType: 'standard', isReview: false, mediaItems: [], likeCount: 12, commentCount: 3, isLikedByMe: false } as unknown as FeedPost;

const row = (pos: number, id: string, name: string, gross: number): BoardRow => ({
  pos, is_tie: false, user_id: id, display_name: name, profile_photo_url: null, whs_score_id: `s${pos}`, play_date: '2026-12-19', course_id: 'c', course_name: 'Royal St George\u2019s',
  gross_score: gross, course_par: 70, net_score: null, stableford_points: null, delta_index: null, birdies: null, holes_in_one: null, albatrosses: null, eagles: null, clean_card: null, beat_par: null,
  sub_80: null, is_competition: null, hcp_at_time: null, sort_value: null, total_count: 3, pool_rounds: 3, pool_courses: 1, pool_members: 3 } as unknown as BoardRow);

const COMMENT = { id: 'c1', user_id: U(2), actor_type: 'personal', actor_id: U(2), display_name: 'Priya Nair', avatar_url: null, slug: null, content: 'That fourteenth is the best hole on the course.', media_url: null, media_type: null,
  created_at: new Date(Date.now() - 40 * 60_000).toISOString(), is_edited: false, likes_count: 2, has_liked: false, reply_count: 0, replies: [] } as unknown as CommentV2;

const msg = (id: string, over: Partial<ThreadMessage>): ThreadMessage => ({ id, conversation_id: 'conv', sender_actor_type: 'personal', sender_actor_id: 'me', sender_user_id: 'me', sender_name: null, sender_avatar_url: null,
  sender_username: null, sender_verified: null, type: 'video', body: null, metadata: null, reply_to_id: null, reply_preview: null, edited_at: null, deleted_at: null, created_at: new Date().toISOString(), reactions: [], ...over } as ThreadMessage);
const SENT = msg('m1', { attachments: [{ path: 'conv/clip.mp4', kind: 'video', w: 720, h: 960, duration: 83, poster: 'conv/clip-poster.jpg', uploadStatus: 'uploaded' }] as never });
const FAILED = msg('optimistic-c2', { client_id: 'c2', status: 'failed', attachments: [{ path: '', kind: 'video', w: null, h: null, localUrl: '', uploadStatus: 'uploading', size: 61 * 1024 * 1024 }] as never });

const shell: React.CSSProperties = { background: '#0A0A0C', minHeight: '100vh', color: '#F8FAFC' };
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}><MemoryRouter>
    {part === 'feed' ? <div style={shell} data-shot><FeedCard post={POST} liked={false} likeCount={12} commentCount={3} onLike={noop} onComment={noop} onShare={noop} onProfile={noop} onOpenMedia={noop} currentUserId="viewer" layout="mediaFirst" /></div>
      : part === 'board' ? <div style={{ ...shell, padding: '12px 0' }} data-shot><BoardHeaderRow board="gross" />
        <BoardRowView row={row(1, U(3), 'Tom Ashby', 68)} board="gross" isSelf={false} onPress={noop} />
        <BoardRowView row={row(2, U(1), 'Sam Carter', 70)} board="gross" isSelf={false} onPress={noop} />
        <BoardRowView row={row(3, U(2), 'Priya Nair', 71)} board="gross" isSelf={false} onPress={noop} /></div>
        : part === 'comment' ? <div style={{ ...shell, padding: '12px 16px' }} data-shot><CommentCard comment={COMMENT} currentUserId={null} isFirst onReply={noop} onLike={noop} onMore={noop} /></div>
          : <div style={{ ...shell, padding: 16, display: 'flex', flexDirection: 'column', gap: 18 }} data-shot>
            <div data-shot-video="sent"><MessageBubble message={SENT} isOutgoing isFirstOfRun isLastOfRun showTicks /></div>
            <div data-shot-video="failed"><MessageBubble message={FAILED} isOutgoing isFirstOfRun isLastOfRun showTicks={false} onRetry={noop} /></div></div>}
  </MemoryRouter></QueryClientProvider>,
);
