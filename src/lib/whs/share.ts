import { toast } from '@/lib/toast';

export async function shareInvite(invite: {
  share_url: string;
  share_message: string;
  invitee_name: string;
}): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({
        title: `Invite ${invite.invitee_name} to clbhouz`,
        text: invite.share_message.split(invite.share_url).join('').trim(),
        url: invite.share_url,
      });
      toast.success(`Shared invite to ${firstName(invite.invitee_name)}`);
      return true;
    } catch (err) {
      if ((err as Error).name === 'AbortError') return false;
      // fall through to clipboard
    }
  }
  try {
    await navigator.clipboard.writeText(invite.share_message);
    toast.success('Invite copied — paste it anywhere');
    return true;
  } catch {
    toast.error("Couldn't share invite");
    return false;
  }
}

export function firstName(fullName: string): string {
  if (!fullName) return '';
  // Normalize EG "Surname, Given" → "Given Surname" first, then take the
  // leading word. This avoids brittle pop()/split() logic and keeps a single
  // canonical normalization path.
  const normalized = normalizeName(fullName);
  return normalized.split(/\s+/)[0] ?? normalized;
}

/** Convert "Holmes, Tom" → "Tom Holmes"; pass-through otherwise. */
function normalizeName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.includes(',')) {
    const [surname, ...rest] = trimmed.split(',');
    const given = rest.join(',').trim();
    if (given && surname) return `${given} ${surname.trim()}`;
  }
  return trimmed;
}

/**
 * Open a consolidated share sheet for multiple invites at once.
 * Each invitee gets their own share URL but they're concatenated
 * into a single share message so the user only triggers one share
 * dialogue. Returns false if neither share nor clipboard succeed.
 */
export async function shareInvitesBulk(
  invites: Array<{
    share_url: string;
    share_message: string;
    invitee_name: string;
  }>,
): Promise<boolean> {
  if (invites.length === 0) return false;
  if (invites.length === 1) {
    await shareInvite(invites[0]);
    return true;
  }
  const names = invites.map((i) => firstName(i.invitee_name));
  const namesJoined =
    names.length === 2
      ? names.join(' and ')
      : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  const links = invites
    .map((i) => `${firstName(i.invitee_name)}: ${i.share_url}`)
    .join('\n');
  const combinedMessage = `Join me on clbhouz, ${namesJoined} — your invite links below:\n\n${links}`;
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({
        title: `Invite ${invites.length} friends to clbhouz`,
        text: combinedMessage,
      });
      toast.success(`Shared ${invites.length} invites`);
      return true;
    } catch (err) {
      if ((err as Error).name === 'AbortError') return true;
    }
  }
  try {
    await navigator.clipboard.writeText(combinedMessage);
    toast.success(`${invites.length} invites copied — paste them anywhere`);
    return true;
  } catch {
    toast.error("Couldn't share invites");
    return false;
  }
}
