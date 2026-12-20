/** Brief 157 §2 — one row for a burst (3+ same-actor reviews, or 3+ follows,
 * in one section). Brief 224 §7.4 adds crown changes: 2+ at one course on one
 * London day, drawn with the crown tile and course photo of a single crown row. Row grammar matches LedgerRow (§1). The row only reports
 * the tap: it never navigates and never marks read; opening is the page's
 * openFolds concern. No long-press sheet. */
import React from 'react';
import { Crown } from 'lucide-react';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { ProMemberName } from '@/features/pro-verification/ProLabel';
import { formatRelativeMonths as relativeTime } from '@/i18n/format';
import { shortCourseName } from '@/lib/courses/shortCourseName';
import { ACT } from './ledgerKinds';
import { burstOpenOrder, burstTopRated, crownBurstCounts, crownBurstCourseName, crownBurstLine, crownBurstTotal, crownCourseId, followBurstNames, reviewScore, rowCourseId, type BurstKind } from '../activityFoldRules';
import type { ActivityFeedRowV2 } from '../hooks/useActivityFeedV2';

interface Props {
  burst: BurstKind;
  rows: ActivityFeedRowV2[];
  courseThumbs?: Map<string, string | null> | null;
  onOpen: () => void;
}

const B: React.CSSProperties = { fontWeight: 600 };
const nameOf = (r: ActivityFeedRowV2) => r.actor_display_name ?? r.actor_username ?? 'Someone';
const proWrap = (r: ActivityFeedRowV2, node: React.ReactElement) => (
  <ProMemberName businessId={r.actor_kind === 'business' ? r.actor_route_id : null} userId={r.actor_kind === 'business' ? null : r.actor_route_id ?? r.actor_user_id}>{node}</ProMemberName>
);

export const ActivityBurstRow: React.FC<Props> = ({ burst, rows, courseThumbs, onOpen }) => {
  const newest = rows[0];
  const n = rows.length;
  const unread = rows.some((r) => !r.is_read);
  const age = relativeTime(newest.created_at);

  let left: React.ReactNode;
  let sentence: React.ReactNode;
  let meta: React.ReactNode = age;
  let strip: React.ReactNode = null;
  let right: React.ReactNode = null;

  if (burst === 'crowns') {
    // Same tile as a single crown row: gold when a crown was taken, red when every change is a loss.
    const { took } = crownBurstCounts(rows);
    const fg = took > 0 ? ACT.GOLD : ACT.RED;
    const bg = took > 0 ? ACT.GOLD_SOFT : ACT.RED_SOFT;
    left = (
      <div data-testid="activity-burst-crown-tile" style={{ width: 40, height: 40, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Crown size={18} color={fg} strokeWidth={2.2} />
      </div>
    );
    sentence = <>{crownBurstTotal(rows)} crown changes at <span style={B}>{crownBurstCourseName(rows)}</span></>;
    meta = <><span data-crown-burst-line>{crownBurstLine(rows)}</span> · {age}</>;
    const courseId = crownCourseId(newest);
    const photo = (courseId ? courseThumbs?.get(courseId) : null) || newest.target_course_image || null;
    if (photo) right = <div data-activity-course-photo style={{ width: 44, height: 44, borderRadius: 10, backgroundImage: `url(${photo})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: ACT.NEUTRAL, border: `1px solid ${ACT.HAIR}`, flexShrink: 0 }} />;
  } else if (burst === 'review') {
    left = <SquircleAvatar size={40} src={newest.actor_avatar_url} alt={nameOf(newest)} userId={newest.actor_user_id} hairlineRing />;
    sentence = <>{proWrap(newest, <span style={B}>{nameOf(newest)}</span>)} reviewed <span style={B}>{n} courses</span></>;
    const top = burstTopRated(rows);
    const topScore = top ? reviewScore(top) : null;
    if (top && topScore != null) {
      const name = typeof top.data?.course_name === 'string' ? shortCourseName(top.data.course_name) : '';
      meta = <>Top rated: {name} <span data-activity-rating style={{ fontWeight: 700, color: ACT.INK }}>{topScore.toFixed(1)}</span> · {age}</>;
    }
    const ordered = burstOpenOrder('review', rows);
    strip = (
      <div data-testid="activity-burst-strip" style={{ display: 'flex', gap: 4, marginTop: 9 }}>
        {ordered.slice(0, 5).map((r) => {
          const id = rowCourseId(r);
          const src = (id ? courseThumbs?.get(id) : null) || r.target_course_image || null;
          return <span key={r.notif_id} data-burst-photo style={{ width: 34, height: 34, borderRadius: 8, border: `1px solid ${ACT.HAIR}`, flex: 'none', backgroundColor: ACT.NEUTRAL, backgroundImage: src ? `url(${src})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }} />;
        })}
        {n > 5 && (
          <span data-burst-more style={{ width: 34, height: 34, borderRadius: 8, border: `1px solid ${ACT.HAIR}`, flex: 'none', background: ACT.NEUTRAL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'rgba(248,250,252,0.72)' }}>+{n - 5}</span>
        )}
      </div>
    );
  } else {
    left = (
      <div className="activity-fold-stack" data-testid="activity-burst-stack" style={{ paddingTop: 5 }}>
        {rows.slice(0, 3).map((r) => (
          <SquircleAvatar key={r.notif_id} size={30} src={r.actor_avatar_url} alt={nameOf(r)} userId={r.actor_user_id} ringColor={ACT.CANVAS} ringWidth={2} />
        ))}
      </div>
    );
    const { names, others } = followBurstNames(rows);
    const shown = rows.slice(0, names.length);
    const bolds = shown.map((r, i) => <React.Fragment key={r.notif_id}>{proWrap(r, <span style={B}>{names[i]}</span>)}</React.Fragment>);
    sentence = others > 0
      ? <>{bolds[0]}, {bolds[1]} and {others} others started following you</>
      : <>{bolds[0]}, {bolds[1]} and {bolds[2]} started following you</>;
  }

  return (
    <div
      className={unread ? 'activity-unread' : undefined}
      data-testid="activity-burst-row"
      data-burst={burst}
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } }}
      style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 16px', position: 'relative', cursor: 'pointer', userSelect: 'none', borderBottom: `0.5px solid ${ACT.HAIR}` }}
    >
      {left}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div data-activity-sentence style={{ fontSize: 14.5, fontWeight: 400, lineHeight: 1.4, color: ACT.INK, wordBreak: 'break-word' }}>{sentence}</div>
        <div data-activity-time style={{ fontSize: 12.5, lineHeight: 1.4, color: ACT.INK_45, marginTop: 3, fontVariantNumeric: 'tabular-nums' }}>{meta}</div>
        {strip}
        <div style={{ marginTop: 8, fontSize: 13.5, fontWeight: 600, color: ACT.INK }}>See all {n} ›</div>
      </div>
      {right}
    </div>
  );
};

export default ActivityBurstRow;
