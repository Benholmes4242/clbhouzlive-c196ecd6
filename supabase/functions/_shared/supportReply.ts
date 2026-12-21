// Brief 236. The support reply email carries the admin's own stored reply,
// never text from the request: the newest admin message on the ticket written
// by the calling admin within the last ten minutes.
// No imports on purpose: the module is unit-tested under vitest.
export const SUPPORT_REPLY_WINDOW_MS = 10 * 60 * 1000;
export const SUPPORT_REPLY_MAX_CHARS = 4000;

/** The reply text to email, or null when there is nothing to send. */
export async function loadRecentAdminReply(
  db: any,
  ticketId: string,
  adminId: string,
  now: number = Date.now(),
): Promise<string | null> {
  const since = new Date(now - SUPPORT_REPLY_WINDOW_MS).toISOString();
  const { data, error } = await db
    .from("support_messages")
    .select("body, created_at")
    .eq("ticket_id", ticketId)
    .eq("sender_role", "admin")
    .eq("sender_id", adminId)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data || typeof data.body !== "string" || data.body.length === 0) return null;
  return data.body.slice(0, SUPPORT_REPLY_MAX_CHARS);
}
