/**
 * PLACEHOLDERS. Ben writes every word a member reads about their stored
 * password (16 Dec 2026); these are replaced with his wording, never edited
 * or improved here. The notice sent when the password is finally gone lives in
 * supabase/functions/_shared/vaultDeletion.ts (PASSWORD_GONE_NOTICE).
 */
export const PASSWORD_NOT_YET_REMOVED =
  '[Placeholder: wording to come from Ben. Says the stored password is not removed yet, that we keep trying, and that we will say when it is gone.]';

/** Older replies carry no field; only an explicit false means "not yet". */
export const passwordStillStored = (res: { password_removed?: boolean }): boolean => res.password_removed === false;
