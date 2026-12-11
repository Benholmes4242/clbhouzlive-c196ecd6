/** Brief 163 attribution: no clipboard-get bridge is implemented in this build.
 * Use saved attribution only; never read the browser clipboard on startup.
 * A reservation prevents StrictMode/parallel sessions from claiming twice.
 */
import { supabase } from '@/integrations/supabase/client';
const running = new Set<string>();
export function savedInviteCode(text: string | null): string | null {
  if (!text) return null;
  const value = text.trim();
  if (/^[A-Za-z0-9_-]+$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.hostname !== 'clbhouz.co.uk' || url.protocol !== 'https:') return null;
    const match = url.pathname.match(/^\/i\/([A-Za-z0-9_-]+)$/);
    if (match) return match[1];
    const ref = url.pathname === '/join' ? url.searchParams.get('ref') : null;
    return ref && /^[A-Za-z0-9_-]+$/.test(ref) ? ref : null;
  } catch { return null; }
}
export async function claimSavedInvite(userId: string, createdAt: string | null | undefined) {
  const created = new Date(createdAt ?? '').getTime();
  if (!Number.isFinite(created) || created > Date.now() || Date.now() - created > 30 * 86400000 || running.has(userId)) return;
  const key = `clbhouz_invite_claimed:${userId}`;
  try {
    if (localStorage.getItem(key)) return;
    running.add(userId);
    const code = savedInviteCode(localStorage.getItem('clbhouz_invite_ref'));
    try { if (code) await supabase.rpc('claim_invite_code', { p_code: code }); }
    finally { localStorage.setItem(key, '1'); localStorage.removeItem('clbhouz_invite_ref'); }
  } catch { /* Silent and fail closed, including inaccessible storage. */ }
}
export function copyInviteForDownload(link?: string | null) {
  if (!link) return;
  try { void navigator.clipboard?.writeText(link).catch(() => {}); } catch { /* Store navigation is never blocked. */ }
}
