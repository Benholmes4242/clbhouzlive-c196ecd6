/** Brief 110: type-agnostic business loading shape; only visible lines have skeleton bars. */
import { FallbackCover } from '@/components/profile/hero/FallbackCover';
export function BusinessProfileSkeleton() {
  return <div className="biz110-skeleton" data-business-profile-skeleton aria-hidden="true">
    <div className="biz110-skeleton-cover"><FallbackCover /></div>
    <div className="biz110-skeleton-identity">
      <span className="biz110-bone biz110-skeleton-kicker" />
      <div className="biz110-skeleton-name-row"><span className="biz110-bone biz110-skeleton-avatar" /><div><span className="biz110-bone biz110-skeleton-name" /><span className="biz110-bone biz110-skeleton-social" /></div></div>
    </div>
    <div className="biz110-skeleton-actions">{[0,1,2,3].map(n => <span key={n} className="biz110-bone" />)}</div>
    <div className="biz110-skeleton-bio"><span className="biz110-bone" /><span className="biz110-bone" /></div>
    <section className="biz110-section"><div className="biz110-skeleton-head"><span className="biz110-bone" /><span className="biz110-bone" /><span className="biz110-bone" /></div><div className="biz110-card">{[0,1,2].map(n => <div key={n} className="biz110-row"><span className="biz110-bone biz110-thumb" /><span className="biz110-skeleton-row-lines"><span className="biz110-bone" /><span className="biz110-bone" /></span></div>)}</div></section>
  </div>;
}