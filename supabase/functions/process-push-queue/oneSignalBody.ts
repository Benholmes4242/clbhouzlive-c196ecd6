/** Pure OneSignal request body (Brief 159 §6a). Message pushes group per
 * conversation: thread_id (iOS) and android_group carry data.conversation_id. */
export function buildOneSignalBody(opts: {
  appId: string;
  externalId: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  idempotencyKey: string;
  badgeCount: number | null;
}): Record<string, unknown> {
  // iOS badge: always SetTo (never Increase). If the count could not be
  // computed, omit the number but still send SetTo.
  const badgeFields: Record<string, unknown> = { ios_badgeType: 'SetTo' };
  if (typeof opts.badgeCount === 'number' && opts.badgeCount >= 0) {
    badgeFields.ios_badgeCount = opts.badgeCount;
  }
  const data = opts.data || {};
  const grouping: Record<string, unknown> = {};
  const convId = data.conversation_id;
  if (data.type === 'message' && typeof convId === 'string' && convId) {
    grouping.thread_id = convId;
    grouping.android_group = convId;
  }
  return {
    app_id: opts.appId,
    include_aliases: { external_id: [opts.externalId] },
    target_channel: 'push',
    headings: { en: opts.title },
    contents: { en: opts.body || '' },
    data,
    external_id: opts.idempotencyKey,
    ...badgeFields,
    ...grouping,
    priority: 10,
    ttl: 86400,
  };
}
