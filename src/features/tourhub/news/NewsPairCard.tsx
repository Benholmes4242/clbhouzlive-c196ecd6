import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { NewsRowKicker, NewsRowMeta, type NewsListRowProps } from './NewsListRow';

export function NewsPairCard({ story, onOpen, ...meta }: NewsListRowProps) {
  const [failed, setFailed] = useState(false);
  return <Button type="button" variant={null} size={null} className="nw64-pair-card" onClick={onOpen} data-news-pair={story.id}>
    {story.image_url && !failed ? <img className="nw64-pair-image" src={story.image_url} alt="" loading="lazy" onError={() => setFailed(true)} /> : null}
    <div className="nw64-pair-copy"><NewsRowKicker story={story} isNew={meta.isNew} /><b>{story.headline}</b><NewsRowMeta story={story} {...meta} /></div>
  </Button>;
}