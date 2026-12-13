/**
 * Brief 184 — Business home sections below the header, in order:
 * This week (CB67), Do next (CB68), Reviews, Your posts, Manage.
 * Every section goes here, so page-level tests stub this one component.
 * Renders a fragment so each section stays a direct sibling of the header;
 * only the last element (Manage) sits in the bottom padding. Each panel owns
 * its loading, error and absence, so one failing leaves the rest of the page.
 * BusinessCommandCard is no longer rendered by this page.
 */
import type { BusinessMembership } from '@/hooks/useMyBusinesses';
import { BusinessWeekCard } from './BusinessWeekCard';
import { BusinessDoNextCard } from './BusinessDoNextCard';
import { BusinessReviewsPanel } from './BusinessReviewsPanel';
import { BusinessPostsPanel } from './BusinessPostsPanel';
import { BusinessManageCard } from './BusinessManageCard';

export function BusinessHomeSections({ membership, userId }: { membership: BusinessMembership; userId: string }) {
  const id = membership.business.id;
  return (
    <>
      <BusinessWeekCard key={`week-${id}`} businessId={id} name={membership.business.name} />
      {/* Absent when empty. */}
      <BusinessDoNextCard key={`donext-${id}`} membership={membership} userId={userId} />
      {/* Absent without a club link. */}
      <BusinessReviewsPanel key={`reviews-${id}`} membership={membership} />
      {/* Absent for analysts. */}
      <BusinessPostsPanel key={`posts-${id}`} membership={membership} />
      <div className="pb-8">
        <BusinessManageCard key={`manage-${id}`} membership={membership} />
      </div>
    </>
  );
}
