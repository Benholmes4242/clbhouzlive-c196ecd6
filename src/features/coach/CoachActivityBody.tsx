/** Coach-only Activity sentence and gender-read ownership: ordinary LedgerRow bodies never mount this hook or require its query provider. */
import { ProMemberName } from '@/features/pro-verification/ProLabel';
import type { ActivityFeedRowV2 } from '@/features/activity-v2/hooks/useActivityFeedV2';
import { useCoachActorGender } from './hooks';
import { coachActivitySentence } from './coaching108Rules';

export function CoachActivityBody({ row, viewerId }: { row: ActivityFeedRowV2; viewerId?: string }) {
  const data = (row.data && typeof row.data === 'object' ? row.data : {}) as Record<string, string | undefined>;
  const pronounRow = row.notif_type === 'coach_invite' || (row.notif_type === 'coach_confirmed' && data.requested_by !== 'coach');
  const businessCoach = row.actor_kind === 'business' || data.actor_type === 'business' || !!data.business_id;
  const gender = useCoachActorGender(pronounRow && !businessCoach ? data.coach_user_id ?? row.actor_user_id ?? undefined : undefined, viewerId);
  if (pronounRow && !businessCoach && (gender.isPending || gender.isError)) return null;

  const name = row.actor_display_name?.trim() || 'this coach';
  const sentence = coachActivitySentence(row.notif_type, name, data.requested_by, gender.data, businessCoach);
  const proActorId = row.actor_kind === 'business' ? null : row.actor_route_id ?? row.actor_user_id;
  const businessActorId = row.actor_kind === 'business' ? row.actor_route_id : null;
  return <><ProMemberName businessId={businessActorId} userId={proActorId}><b>{name}</b></ProMemberName>{sentence.slice(name.length)}</>;
}