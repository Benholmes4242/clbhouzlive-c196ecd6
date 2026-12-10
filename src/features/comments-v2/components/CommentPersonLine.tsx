/**
 * Brief 150 — the identity line for one comment or reply row, and the
 * neutral highlight shared by both rows. Separate from CommentCard so
 * ReplyRow can import it without a cycle.
 */
import { useTranslation } from 'react-i18next';
import { PersonLine } from '@/components/sheets/PersonLine';
import { commentStandingSegment, type CommentIdentity } from '../lib/standing';

/** Brief 150 §3 — deep-link and editing highlight: neutral wash, no amber. */
export const COMMENT_HIGHLIGHT = 'rgba(255,255,255,0.05)';

/** The identity line for one row, or nothing. */
export function CommentPersonLine({ identity }: { identity: CommentIdentity | undefined }) {
  const { t } = useTranslation('common');
  if (!identity) return null;
  return (
    <PersonLine
      hcp={identity.hcp}
      businessLabel={identity.businessLabel}
      standing={commentStandingSegment(identity.standing, t as never)}
      dataAttr="comment-standing"
    />
  );
}
