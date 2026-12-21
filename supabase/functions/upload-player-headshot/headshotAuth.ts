// Brief 229 item 3: the caller check for upload-player-headshot, answered as a
// status instead of thrown into the general catch (which turned it into a 500).
// No runtime imports, so the app's test suite exercises it with fakes.

export type HeadshotCaller =
  | { ok: true; userId: string }
  | { ok: false; status: 401; error: 'Unauthorized' }
  | { ok: false; status: 403; error: 'Admin access required' };

export async function headshotCaller(
  authHeader: string | null,
  userIdFor: (token: string) => Promise<string | null>,
  isAdmin: (userId: string) => Promise<boolean>,
): Promise<HeadshotCaller> {
  const token = (authHeader ?? '').replace('Bearer ', '').trim();
  if (!token) return { ok: false, status: 401, error: 'Unauthorized' };
  let userId: string | null = null;
  try { userId = await userIdFor(token); } catch (_) { userId = null; }
  if (!userId) return { ok: false, status: 401, error: 'Unauthorized' };
  let admin = false;
  try { admin = await isAdmin(userId); } catch (_) { admin = false; }
  if (!admin) return { ok: false, status: 403, error: 'Admin access required' };
  return { ok: true, userId };
}
