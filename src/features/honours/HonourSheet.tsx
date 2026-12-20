/** Brief 225 §4 — one honour, opened from its tile, a closest-next row, the
 *  Activity row or the `?honour=` link. Painted on the app's sheet canon. */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { afterSheetHistorySettled } from '@/components/ui/sheetHistory';
import Pressable from '@/components/ui/Pressable';
import { CourseImageFallback } from '@/components/explore-tab-new/courseled/CourseImageFallback';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { HonourMedal } from './HonourMedal';
import { DETAIL_PAGE, useHonourDetail } from './useHonours';
import {
  TIERS, barWidth, explainer, itemRight, itemSub, listEyebrow, monthYear, rarityLine, seeAllLabel,
  sheetSub, showsProgress, showsRarity, showsTierRows, thresholdLine, tierName, tierRank,
} from './honourRules';
import type { HonourItem, HonourRow } from './honourTypes';
import './honours.css';

interface Props {
  userId: string;
  kind: string;
  scope: string;
  /** The tile's row, so the header paints before the detail read lands. */
  seed?: HonourRow;
  isSelf: boolean;
  onClose: () => void;
}

/** The Top 100 page opens on the list it last showed; point that at this one. */
function rememberTop100List(scope: string) {
  try {
    const saved = JSON.parse(sessionStorage.getItem('top100-last-filters') ?? '{}') ?? {};
    sessionStorage.setItem('top100-last-filters', JSON.stringify({ ...saved, list: scope || 'global' }));
  } catch { /* the page falls back to its own default */ }
}

const Thumb: React.FC<{ kind: string; item: HonourItem }> = ({ kind, item }) => {
  const [broken, setBroken] = React.useState(false);
  if (kind === 'hole_photos' && item.image_url && !broken) {
    return <img className="hon-thumb" src={item.image_url} alt="" loading="lazy" onError={() => setBroken(true)} />;
  }
  return <CourseImageFallback courseId={item.course_id} courseName={item.course_name} imageUrl={item.thumbnail} cssWidth={40} initialsSize={13}
    style={{ width: 40, height: 40, borderRadius: 10, flex: 'none' }} />;
};

export const HonourSheet: React.FC<Props> = ({ userId, kind, scope, seed, isSelf, onClose }) => {
  const navigate = useNavigate();
  const [all, setAll] = React.useState(false);
  const first = useHonourDetail(userId, kind, scope, { all: false });
  const full = useHonourDetail(userId, kind, scope, { all: true, enabled: all });
  const detail = (all && full.data) || first.data || null;
  const titleId = React.useId();

  /* A refused or failed read closes the sheet; it never shows a fault. */
  const refused = first.isFetched && (!first.data || first.data.visible === false);
  React.useEffect(() => { if (refused) onClose(); }, [refused, onClose]);
  if (refused) return null;

  const head = detail ?? seed ?? null;
  const own = detail ? detail.own !== false && isSelf : isSelf;
  const tier = head?.tier ?? null;
  const value = Number(head?.value) || 0;
  const nextAt = head?.next_at == null ? null : Number(head.next_at);
  const rarity = head && showsRarity(kind) ? rarityLine(head) : null;
  const explain = explainer(kind, own);
  const items = detail?.items ?? [];
  const total = Number(detail?.total_items) || 0;
  const showButton = !!detail && (kind === 'top100' ? true : total > DETAIL_PAGE && !(all && full.data));

  return (
    <BottomSheet open onClose={onClose} scrollBody ariaLabelledBy={titleId}>
      <div className="hon-sheet" data-honour-sheet={kind} data-honour-scope={scope} data-own={own ? 'true' : 'false'}>
        <div className="hon-dhead">
          <HonourMedal kind={kind} tier={tier ?? head?.next_tier ?? 'bronze'} size={88} locked={!tier} />
          <div>
            <h3 id={titleId}>{head?.label ?? ''}</h3>
            {head ? <p data-honour-sub>{sheetSub({ kind, tier, value, total_items: detail?.total_items })}</p>
              : <span className="hon-sheet-sk" style={{ width: 120, height: 14, marginTop: 6 }} aria-hidden="true" />}
          </div>
        </div>

        {own && showsProgress(kind) && head?.next_tier && nextAt != null && nextAt > 0 && (
          <div className="hon-dprog" data-honour-progress>
            <div className="hon-dl"><span>{tierName(head.next_tier)} at {nextAt}</span><b>{Math.max(0, nextAt - value)} to go</b></div>
            <span className="hon-bar big" aria-hidden="true"><i style={{ width: barWidth(value, nextAt) }} /></span>
          </div>
        )}

        {head && showsTierRows(kind) && (
          <div className="hon-tiers" data-honour-tiers>
            {TIERS.filter((t) => head[t] != null).map((t) => {
              const done = tierRank(tier) >= tierRank(t);
              const when = done ? (kind === 'course_regular' ? 'Held now' : monthYear(detail?.tier_dates?.[t])) : '—';
              return (
                <div className={`hon-tl${done ? ' done' : ''}`} key={t} data-honour-tier={t} data-done={done ? 'true' : 'false'}>
                  <HonourMedal kind={kind} tier={t} size={30} locked={!done} />
                  <span>{tierName(t)}</span>
                  <em>{thresholdLine(kind, Number(head[t]))}</em>
                  <b>{when}</b>
                </div>
              );
            })}
          </div>
        )}

        {(rarity || explain) && (
          <div className="hon-rarity" data-honour-rarity>
            {rarity && <b>{rarity}</b>}
            {explain && <span>{explain}</span>}
          </div>
        )}

        {!detail && <div aria-hidden="true" data-honour-sheet-loading>
          {[0, 1, 2].map((i) => <span key={i} className="hon-sheet-sk" style={{ height: 40, marginTop: 12 }} />)}
        </div>}

        {items.length > 0 && <>
          <div className="ov48-kicker hon-top">{listEyebrow(kind, own)}</div>
          <div className="hon-ilist" data-honour-items>
            {items.map((item, i) => (
              <div className="hon-irow" key={`${item.course_id ?? ''}:${item.date ?? ''}:${i}`} data-honour-item>
                <Thumb kind={kind} item={item} />
                <div className="hon-grow"><b>{item.course_name ?? ''}</b><span>{itemSub(kind, item)}</span></div>
                <em>{itemRight(kind, item)}</em>
              </div>
            ))}
          </div>
        </>}

        {showButton && (
          <div className="hon-btns">
            <Pressable as="button" className="hon-btn ghost wide" innerClassName="hon-btn-in" data-honour-see-all
              onPress={() => {
                void analyticsEvents.track('honour_sheet_see_all', { kind, scope, own });
                if (kind === 'top100') { rememberTop100List(scope); onClose(); afterSheetHistorySettled(() => navigate('/courses?tab=top100')); return; }
                setAll(true);
              }}>{seeAllLabel(kind, total)}</Pressable>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};

export default HonourSheet;
