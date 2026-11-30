/** Brief 65: the overview News lead, a rounded photo card mid-page (never full
 * bleed, so nothing runs under the islands). A failed image drops the card to
 * plain copy in flow, never a grey box. Selection and opening stay the caller's. */
import { useEffect, useState } from 'react';
import type { TourStory } from '../../news/useTourStories';
import { joinDateline, storyTime } from '../../news/storyTime';
import { readingMinutes } from '../../news/readingTime';
import { fullTourLabel } from '../../_shared/tourOrder';

/** onSettled fires once the lead photo has loaded or failed (or there is none):
 * the overview's StoriesReady gate waits on it in place of the retired band. */
export function OverviewLeadCard({ story, isNew, onOpen, onSettled }: { story: TourStory; isNew: boolean; onOpen: () => void; onSettled?: (id: string) => void }) {
  const [failedId, setFailedId] = useState<string | null>(null);
  const photo = !!story.image_url && failedId !== story.id;
  useEffect(() => { if (!story.image_url) onSettled?.(story.id); }, [story.id, story.image_url, onSettled]);
  const facts = [story.tour_slug ? fullTourLabel(story.tour_slug) : null, `${readingMinutes(story.body_blocks)} min read`].filter(Boolean).join(' · ');
  return <button type="button" className={photo ? 'ov65-lead ov65-lead-photo' : 'ov65-lead'} data-overview-lead={story.id} data-news-shape="hero" data-lead-plain={photo ? undefined : true} onClick={onOpen}>
    {photo ? <img className="ov65-lead-img" src={story.image_url as string} alt="" loading="eager" decoding="async" onLoad={() => onSettled?.(story.id)} onError={() => { setFailedId(story.id); onSettled?.(story.id); }} /> : null}
    <span className="ov65-lead-copy">
      <span className="ov65-lead-kicker">{isNew ? <i className="ov65-dot" data-lead-new aria-hidden /> : null}{joinDateline([story.kicker, storyTime(story.published_at)])}</span>
      <h3 className="ov65-lead-title">{story.headline}</h3>
      {story.standfirst ? <p className="ov65-lead-standfirst">{story.standfirst}</p> : null}
      <span className="ov65-lead-facts" style={{ display: 'block' }}>{facts}</span>
    </span>
  </button>;
}
