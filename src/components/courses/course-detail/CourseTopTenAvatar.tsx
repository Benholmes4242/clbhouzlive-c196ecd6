import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import type { CourseTopTenMember } from './courseTopTenRules';

/** Brief 54: every Ten member uses the canonical squircle, fallback and initials. */
export function CourseTopTenAvatar({ member, size }: { member: CourseTopTenMember; size: 24 | 26 | 36 }) {
  return <SquircleAvatar
    src={member.avatar_url}
    userId={member.user_id}
    alt={member.display_name}
    size={size}
    hairlineRing
  />;
}
