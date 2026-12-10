import { SquircleAvatar, DARK_HAIRLINE } from '@/components/ui/SquircleAvatar';
import { ProMemberName } from '@/features/pro-verification/ProLabel';
import { PersonLine } from '@/components/sheets/PersonLine';
import type { PersonHit } from '../lib/searchNavigation';
import { Highlight } from './Highlight';
import { ROW_BASE, ROW_SUB, ROW_TITLE } from '../lib/tokens';

/** subline: Brief 26 override (undefined → @username as before).
 *  hcp: Brief 151 §7 — supplied (number or null) → the shared PersonLine with
 *  "@username" in the standing slot; undefined → exactly as before. */
interface Props { person: PersonHit; query: string; onSelect: () => void; subline?: string | null; hcp?: number | null }

export function PersonRow({ person, query, onSelect, subline, hcp }: Props) {
  const sub = subline === undefined ? (person.username ? `@${person.username}` : null) : subline;
  const name = person.display_name ?? person.username ?? 'Unknown';
  return (
    <button
      type="button"
      onClick={onSelect}
      className={ROW_BASE}
    >
      <SquircleAvatar
        src={person.profile_photo_url ?? undefined}
        alt={name}
        userId={person.id}
        size={42}
        hairlineRing
        ringColor={DARK_HAIRLINE}
      />
      <div className="flex-1 min-w-0">
        <ProMemberName userId={person.id}><p className="text-[15px] font-medium truncate" style={ROW_TITLE}>
          <Highlight text={name} query={query} />
        </p></ProMemberName>
        {hcp !== undefined ? (
          <PersonLine
            hcp={hcp}
            standing={person.username ? { text: `@${person.username}`, record: false } : null}
          />
        ) : sub && (
          <p className="text-[13px] truncate" style={ROW_SUB}>
            {sub}
          </p>
        )}
      </div>
    </button>
  );
}
