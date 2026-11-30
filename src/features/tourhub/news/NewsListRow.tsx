/** Brief 64 shared News/story list grammar. Failed images unmount; engagement
 * is display-only, and selection/ordering remain the caller's responsibility. */
import { useState } from 'react';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { TourStory } from './useTourStories';
import { joinDateline, storyTime } from './storyTime';
import { readingMinutes } from './readingTime';

export interface NewsListRowProps {
  story: TourStory; onOpen: () => void; isNew: boolean; likes: number;
  liveRound?: number | null; followedName?: string;
}
export function NewsRowKicker({ story, isNew }: Pick<NewsListRowProps, 'story' | 'isNew'>) {
  return <div className="nw64-kicker">{isNew ? <i className="nw64-dot" aria-hidden /> : null}{joinDateline([story.kicker, storyTime(story.published_at)])}</div>;
}
export function NewsRowMeta({ story, likes, liveRound, followedName }: Omit<NewsListRowProps, 'onOpen' | 'isNew'>) {
  const parts = [
    liveRound != null ? <span className="nw64-live" data-news-live>Live · R{liveRound}</span> : null,
    followedName ? <span className="nw64-player" data-news-followed>★ {followedName}</span> : null,
    <span data-news-minutes>{readingMinutes(story.body_blocks)} min read</span>,
    likes > 0 ? <span className="nw64-likes" data-news-likes><Heart size={11} aria-hidden />{likes}</span> : null,
  ].filter(part => part != null);
  return <div className="nw64-meta">{parts.map((part, i) => <span key={i}>{i > 0 ? <span aria-hidden> · </span> : null}{part}</span>)}</div>;
}
export function NewsListRow({ story, onOpen, isNew, likes, liveRound, followedName }: NewsListRowProps) {
  const [failed, setFailed] = useState(false);
  return <Button type="button" variant={null} size={null} className="nw64-row" onClick={onOpen} data-news-list-row={story.id}>
    <div className="nw64-row-copy"><NewsRowKicker story={story} isNew={isNew} /><b>{story.headline}</b><NewsRowMeta story={story} likes={likes} liveRound={liveRound} followedName={followedName} /></div>
    {story.image_url && !failed ? <img className="nw64-thumb" src={story.image_url} alt="" loading="lazy" onError={() => setFailed(true)} /> : null}
  </Button>;
}