/** Notification actor data owns business identity; RPC person columns must never
 * fill a business identity. Shared by Activity and outgoing push data only. */
export interface ActivityActorSource {
  data?: Record<string, unknown> | null;
  actor_user_id?: string | null;
  actor_display_name?: string | null;
  actor_username?: string | null;
  actor_avatar_url?: string | null;
}
export interface ActivityActor {
  kind: 'business' | 'personal';
  id: string | null;
  name: string | null;
  avatarUrl: string | null;
}
const text = (value: unknown): string | null => typeof value === 'string' ? value : null;
export function resolveActivityActor(row: ActivityActorSource): ActivityActor {
  const d = row.data ?? {};
  const businessKey = d.actor_type === 'business' ? 'actor_id'
    : d.follower_actor_type === 'business' ? 'follower_actor_id'
    : d.commenter_actor_type === 'business' ? 'commenter_actor_id' : null;
  if (businessKey) return {
    kind: 'business', id: text(d[businessKey]),
    name: text(d.actor_name) ?? text(d.follower_name),
    avatarUrl: text(d.actor_avatar_url) ?? text(d.actor_avatar) ?? text(d.follower_avatar_url),
  };
  return { kind: 'personal', id: row.actor_user_id ?? null,
    name: row.actor_display_name ?? row.actor_username ?? null,
    avatarUrl: row.actor_avatar_url ?? null };
}

/** Only outgoing additional data is normalised. Stored notifications/queue rows
 * and server-built liker stacks stay untouched; no provider image is invented. */
export function activityPushActorData(data: Record<string, unknown>): Record<string, unknown> {
  const actor = resolveActivityActor({ data });
  if (actor.kind !== 'business') return data;
  return { ...data, actor_type: 'business', actor_id: actor.id,
    actor_name: actor.name, actor_avatar_url: actor.avatarUrl, actor_avatar: actor.avatarUrl };
}