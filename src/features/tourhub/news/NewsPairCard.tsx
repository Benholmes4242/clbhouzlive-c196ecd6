import { useState } from 'react';
import { NewsRowKicker, NewsRowMeta, type NewsListRowProps } from './NewsListRow';

export function NewsPairCard({ story, onOpen, ...meta }: NewsListRowProps) {
  const [failed, setFailed] = useState(false);
  return <button type="button" className="nw64-pair-card active:opacity-70" onClick={onOpen} data-news-pair={story.id}>
    {story.image_url && !failed ? <img className="nw64-pair-image" src={story.image_url} alt="" loading="lazy" onError={() => setFailed(true)} /> : null}
    <div className="nw64-pair-copy"><NewsRowKicker story={story} isNew={meta.isNew} /><b>{story.headline}</b><NewsRowMeta story={story} {...meta} /></div>
  </button>;
}