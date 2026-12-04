/**
 * Brief 99 — the golfer Posts tab head: shared Head86 (kicker "Posts", the
 * data sentence), then the chip scroller and the fixed Grid / Feed switch.
 */
import React from 'react';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { CHIP_LABEL, type PostChip } from './postsTabRules';
import './profilePosts99.css';

export type PostsView = 'grid' | 'feed';
export const VIEW_KEY = 'clbhouz.profilePosts.view';

export function readPostsView(): PostsView {
  try {
    const v = window.localStorage.getItem(VIEW_KEY);
    return v === 'feed' ? 'feed' : 'grid';
  } catch {
    return 'grid';
  }
}
export function writePostsView(v: PostsView): void {
  try { window.localStorage.setItem(VIEW_KEY, v); } catch { /* private mode: session only */ }
}

const GridIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="currentColor" aria-hidden>
    <rect x="1" y="1" width="5.6" height="5.6" rx="1.6" /><rect x="8.4" y="1" width="5.6" height="5.6" rx="1.6" />
    <rect x="1" y="8.4" width="5.6" height="5.6" rx="1.6" /><rect x="8.4" y="8.4" width="5.6" height="5.6" rx="1.6" />
  </svg>
);
const FeedIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
    <rect x="1.8" y="1.3" width="11.4" height="7.6" rx="1.8" fill="currentColor" stroke="none" />
    <path d="M2 11.2h11M2 13.7h7" />
  </svg>
);

export const ProfilePostsHead: React.FC<{
  title: string;
  chips?: PostChip[] | null;
  chip?: PostChip;
  onChip?: (c: PostChip) => void;
  view?: PostsView;
  onView?: (v: PostsView) => void;
}> = ({ title, chips, chip = 'all', onChip, view = 'grid', onView }) => (
  <div data-pp99-head>
    <Head86 kicker="Posts" title={title} />
    {chips && onView ? (
      <div className="pp99-row" data-pp99-row>
        <div className="pp99-chips" data-pp99-chips>
          {chips.map((c) => (
            <button key={c} type="button" className="pp99-chip" data-pp99-chip={c} aria-pressed={chip === c} onClick={() => onChip?.(c)}>
              {CHIP_LABEL[c]}
            </button>
          ))}
        </div>
        <div className="pp99-view" data-pp99-view>
          <button type="button" aria-label="Grid" aria-pressed={view === 'grid'} onClick={() => onView('grid')}><GridIcon /></button>
          <button type="button" aria-label="Feed" aria-pressed={view === 'feed'} onClick={() => onView('feed')}><FeedIcon /></button>
        </div>
      </div>
    ) : null}
  </div>
);
