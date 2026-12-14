import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BottomSheet } from '@/components/ui/BottomSheet';
import type { BusinessRole } from '@/hooks/useBusinessTeam';
import { useBusinessTeamFeed } from '@/hooks/useBusinessTeamFeed';
import { teamInitials } from './teamSummary';
import { feedDayGroups, feedLines, lineTime, MAX_FEED_LINES, ROLE_TABLE, TABLE_ROLES, type FeedLine } from './teamFeed';

/** CB78 section four: the role table (everyone) and Recent team activity
 * (owners/admins). Rules and permission evidence live in teamFeed.ts.
 * Brief 188 §5: the table sits in a sheet behind one card row that says the
 * viewer's role in words. §6: activity lines are grouped under day headings by
 * TeamActivityDays, shared by the card and the Team activity page. */

const P = 'business.team.sectionFour';
const R = 'business.team.rolesRow';

export function TeamRoleTable({ businessName, viewerRole }: { businessName: string; viewerRole: BusinessRole | undefined }) {
  const { t } = useTranslation('common');
  const [open, setOpen] = useState(false);
  if (!viewerRole) return null;
  return <>
    <button type="button" className="team-list team-role-row" data-team-role-row={viewerRole} onClick={() => setOpen(true)}>
      <span className="team-need-tile team-need-tile--icon" aria-hidden="true"><LayoutGrid size={17} strokeWidth={1.9} /></span>
      <span className="team-need-text">
        <span className="team-need-title">{t(`${R}.title`)}</span>
        <span className="team-need-sub" data-team-role-words>{t(`${R}.${viewerRole}`)}</span>
      </span>
      <ChevronRight className="team-role-row-end" size={16} aria-hidden="true" />
    </button>
    <BottomSheet open={open} onClose={() => setOpen(false)} ariaLabelledBy="team-roles-sheet-title" className="team-decision-sheet" scrollBody>
      <div className="team-list-sheet" data-team-roles-sheet>
        <h2 id="team-roles-sheet-title" className="team-sheet-title team-list-title">{t(`${R}.title`)}</h2>
        <p className="team-sheet-line">{t(`${R}.sheetLine`)}</p>
        <div className="team-roles-sheet-table" data-team-role-table>
          <table className="team-s4-table">
            <thead><tr>
              <th />
              {TABLE_ROLES.map(r => <th key={r} data-role-col={r} className={r === viewerRole ? 'team-s4-you' : undefined}>{t(`business.team.sectionTwo.roles.${r}`)}</th>)}
            </tr></thead>
            <tbody>
              {ROLE_TABLE.map(row => <tr key={row.ability} data-ability={row.ability}>
                <td>{t(`${P}.abilities.${row.ability}`, { business: businessName })}</td>
                {row.marks.map((on, i) => <td key={TABLE_ROLES[i]} className={on ? 'team-s4-yes' : 'team-s4-no'} data-mark={on ? 'yes' : 'no'}>{on ? '✓' : '–'}</td>)}
              </tr>)}
            </tbody>
          </table>
        </div>
        <div className="team-sheet-buttons">
          <Button variant="ghost" className="team-sheet-confirm" data-team-roles-done onClick={() => setOpen(false)}>{t(`${R}.done`)}</Button>
        </div>
      </div>
    </BottomSheet>
  </>;
}

/** Brief 186: the one feed line (tile, bold actor, sentence, time), shared by
 * TeamActivityCard and the Team activity page so the two cannot drift.
 * Brief 188 §6: the time column depends on the day the line sits under. */
export function TeamActivityLine({ line: l, businessName, now }: { line: FeedLine; businessName: string; now: Date }) {
  const { t } = useTranslation('common');
  const time = lineTime(l.at, now);
  const timeText = !time ? '' : time.key === 'hours' ? t(`${P}.time.hours`, { count: time.count }) : time.key === 'clock' ? time.text : t(`${P}.time.now`);
  const role = l.role ? t(`business.team.sectionTwo.roles.${l.role}`) : '';
  const folded = l.count > 1 ? '_folded' : '';
  const sentence = t(`${P}.kinds.${l.kind}${folded}`, { business: businessName, person: l.person ?? '', role, count: l.count });
  const name = l.isViewer ? t(`${P}.you`) : l.actorName;
  return <div className="team-s4-act" data-feed-line={l.kind}>
    <div className="team-s4-tile">{l.avatarUrl ? <img src={l.avatarUrl} alt="" /> : teamInitials(l.actorName || '')}</div>
    <div className="team-s4-tx"><b data-feed-actor>{name}</b> {sentence}</div>
    <div className="team-s4-time" data-feed-time>{timeText}</div>
  </div>;
}

/** Brief 188 §6: lines under their day headings. */
export function TeamActivityDays({ lines, businessName, now }: { lines: FeedLine[]; businessName: string; now: Date }) {
  const { t } = useTranslation('common');
  return <div className="team-s4-days" data-feed-days>
    {feedDayGroups(lines, now).map((group, g) => <div key={group.id} data-feed-day-group>
      <div className={g === 0 ? 'team-s4-day team-s4-day--first' : 'team-s4-day'} data-feed-day>{group.day.key === 'text' ? group.day.text : t(`${P}.days.${group.day.key}`)}</div>
      {group.lines.map((l, i) => <TeamActivityLine key={`${l.kind}-${l.at}-${i}`} line={l} businessName={businessName} now={now} />)}
    </div>)}
  </div>;
}

export function TeamActivityCard({ businessId, businessName, canManage, viewerId }: { businessId: string; businessName: string; canManage: boolean; viewerId: string | null | undefined }) {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const feed = useBusinessTeamFeed(businessId, canManage);
  if (!canManage || !feed.isSuccess) return null;
  const all = feedLines(feed.data, viewerId);
  if (!all.length) return null;
  const lines = all.slice(0, MAX_FEED_LINES);
  return <section className="team-list team-s4" data-team-activity-card>
    <div className="team-request-kicker"><span>{t(`${P}.activityKicker`)}</span><span className="team-list-window">{t(`${P}.pageWindow`)}</span></div>
    <TeamActivityDays lines={lines} businessName={businessName} now={new Date()} />
    {all.length > MAX_FEED_LINES && <button type="button" className="team-s4-foot" data-feed-see-all onClick={() => navigate(`/business/${businessId}/activity`)}>
      {t(`${P}.seeAll`)}<ChevronRight size={14} />
    </button>}
  </section>;
}
