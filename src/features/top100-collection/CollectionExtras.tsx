/** Brief 269 — the collection page's six additions (top100_extras_mock.html):
 *  the next level under the count, your place among friends, your rarest stamp,
 *  the closest courses still to collect, your targets with friends' news, and the
 *  sheets they open (the friends table, a nation complete). Each part shows only
 *  when it has something to say; a failed read leaves the page as it was. */
import { useEffect, useRef } from 'react';
import Pressable from '@/components/ui/Pressable';
import { pushSheetEntry, releaseSheetEntry } from '@/components/ui/sheetHistory';
import { CollectionLogo } from './CollectionLogo';
import type { CollectionCourse, CollectionNation } from './collectionRules';
import { closestToCollect, levelLine, milesLabel, pctLabel, rarestStamp, standingLines } from './extrasRules';
import { firstName, whenLabel } from './stampCardRules';
import type { Top100Extras } from './useTop100Card';

const HOW_DID: Record<string, string> = { played: 'played', rated: 'reviewed', ticked: 'ticked off' };

const Face = ({ name, url, you = false }: { name: string; url: string | null; you?: boolean }) => (
  <i className={`tx-face${you ? ' you' : ''}`}>{url ? <img src={url} alt="" loading="lazy" /> : firstName(name).charAt(0).toUpperCase()}</i>
);

/** Under "Collected": the next level, a hairline bar and how many to go. */
export function LevelBar({ collected, total, tiers }: { collected: number; total: number; tiers: { bronze: number; silver: number; gold: number } }) {
  const level = levelLine(collected, tiers, total);
  return (
    <div className="tx-level" data-collection-level={level.done ? 'done' : level.at}>
      <span className="tx-level-bar" aria-hidden="true"><span style={{ width: `${level.pct}%` }} /></span>
      <span className="tx-level-text">{level.done ? level.label : <>{level.label} · <b>{level.to_go} to go</b></>}</span>
    </div>
  );
}

export function CollectionExtras({ extras, courses, scopeLabel, own, onOpenCourse, onOpenStanding }: {
  extras: Top100Extras;
  courses: CollectionCourse[];
  scopeLabel: string | null;
  own: boolean;
  onOpenCourse: (course: CollectionCourse) => void;
  onOpenStanding: () => void;
}) {
  const rarest = rarestStamp(courses, extras.rarity);
  const closest = own ? closestToCollect(courses, extras.home) : [];
  const targets = own && extras.wishlist ? courses.filter((c) => !c.collected && extras.wishlist!.includes(c.course_id)) : [];
  const news = own && extras.target_news ? extras.target_news.filter((n) => targets.some((t) => t.course_id === n.course_id)).slice(0, 2) : [];
  const standing = own && extras.friends && extras.friends.of > 0 ? extras.friends : null;
  const lines = standing ? standingLines(standing.rows, standing.place, standing.of) : null;
  const byId = new Map(courses.map((c) => [c.course_id, c]));
  if (!standing && !rarest && closest.length === 0 && targets.length === 0) return null;
  return (
    <div className="tx" data-collection-extras={own ? 'own' : 'visitor'}>
      {(standing || rarest) && <div className="tx-rows">
        {standing && lines && <Pressable as="button" variant="row" className="tx-row" innerClassName="tx-row-in" innerStyle={{ display: 'flex' }} data-collection-standing={standing.place} onPress={onOpenStanding}>
          <span className="tx-faces" aria-hidden="true">{standing.rows.slice(0, 3).map((r) => <Face key={r.user_id} name={r.name} url={r.avatar_url} you={r.you} />)}</span>
          <span className="tx-txt"><b>{lines.title}</b><span>{lines.sub}</span></span>
          <span className="tx-chev" aria-hidden="true">›</span>
        </Pressable>}
        {rarest && <Pressable as="button" variant="row" className="tx-row" innerClassName="tx-row-in" innerStyle={{ display: 'flex' }} data-collection-rarest={rarest.course.course_id} onPress={() => onOpenCourse(rarest.course)}>
          <span className="tx-mini" aria-hidden="true"><CollectionLogo src={rarest.course.logo_url} shortName={rarest.course.short_name} size={44} /></span>
          <span className="tx-txt"><b>{own ? 'Your rarest' : 'Rarest'}: {rarest.course.short_name}</b><span>Held by {pctLabel(rarest.pct)} of collectors on this list</span></span>
          <span className="tx-chev" aria-hidden="true">›</span>
        </Pressable>}
      </div>}
      {closest.length > 0 && extras.home && <section className="tx-block" data-collection-closest>
        <div className="tx-head"><span className="tp100-kicker">Closest to collect{scopeLabel ? ` · ${scopeLabel}` : ''}</span><span className="tx-from">from {extras.home.name}</span></div>
        <div className="tx-cards">{closest.map(({ course, miles }) => (
          <Pressable as="button" variant="media" className="tx-card" key={course.course_id} data-closest-course={course.course_id} onPress={() => onOpenCourse(course)}>
            <CollectionLogo src={course.logo_url} shortName={course.short_name} size={72} ghost ghostOpacity={0.32} />
            <span className="tx-card-name">{course.short_name}</span>
            <span className="tx-card-sub">{milesLabel(miles)}{extras.wishlist?.includes(course.course_id) ? ' · ★' : ''}</span>
          </Pressable>
        ))}</div>
      </section>}
      {targets.length > 0 && <section className="tx-block" data-collection-targets={targets.length}>
        <div className="tx-head"><span className="tp100-kicker">Your targets</span><span className="tx-from">{targets.length}</span></div>
        {news.map((n) => <p className="tx-news" key={`${n.user_id}-${n.course_id}`} data-target-news={n.course_id}>
          <Face name={n.name} url={n.avatar_url} />
          <span><b>{firstName(n.name)}</b> {HOW_DID[n.how] ?? 'played'} {byId.get(n.course_id)?.short_name ?? 'one of your targets'}{whenLabel(n.date) ? ` · ${whenLabel(n.date)}` : ''}</span>
        </p>)}
        <div className="tx-cards scroll">{targets.map((course) => (
          <Pressable as="button" variant="media" className="tx-card" key={course.course_id} data-target-course={course.course_id} onPress={() => onOpenCourse(course)}>
            <CollectionLogo src={course.logo_url} shortName={course.short_name} size={72} ghost ghostOpacity={0.32} />
            <span className="tx-card-name">{course.short_name}</span>
            <span className="tx-card-sub">No. {course.rank}</span>
          </Pressable>
        ))}</div>
      </section>}
    </div>
  );
}

export function ExtrasShell() {
  return (
    <div className="tx" data-collection-extras="loading" aria-hidden="true">
      <div className="tx-rows"><div className="tx-row-in tx-shell"><span className="ts-sk" style={{ width: 70, height: 28, borderRadius: 14 }} /><span className="tx-txt"><span className="ts-sk" style={{ width: '55%', height: 12 }} /><span className="ts-sk" style={{ width: '35%', height: 10, marginTop: 6 }} /></span></div></div>
    </div>
  );
}

function useBackClose(onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const entry = pushSheetEntry(() => closeRef.current());
    return () => releaseSheetEntry(entry);
  }, []);
}

/** The whole friends table for this list. */
export function StandingSheet({ standing, listName, onClose, onOpenProfile }: {
  standing: NonNullable<Top100Extras['friends']>;
  listName: string;
  onClose: () => void;
  onOpenProfile: (userId: string) => void;
}) {
  useBackClose(onClose);
  return (
    <>
      <Pressable as="button" variant="media" className="tp100-dim" aria-label="Close" onPress={onClose} />
      <section className="tp100-sheet tl-sheet tx-standing" data-collection-standing-sheet role="dialog" aria-modal="true" aria-labelledby="tx-standing-title">
        <span className="tp100-grab" aria-hidden="true" />
        <h3 id="tx-standing-title" className="tl-title">You and your friends</h3>
        <p className="tl-sub">{listName} · stamps collected</p>
        <div className="tl-list">{standing.rows.map((r) => (
          <Pressable as="button" variant="row" key={r.user_id} className={`tl-row${r.you ? ' tx-you' : ''}`} innerClassName="tl-row-in" innerStyle={{ display: 'flex' }} data-standing-row={r.user_id} onPress={() => { if (!r.you) onOpenProfile(r.user_id); }}>
            <span className="tx-place">{r.place}</span>
            <span className="ts-faces" aria-hidden="true"><i className="ts-face">{r.avatar_url ? <img src={r.avatar_url} alt="" loading="lazy" /> : firstName(r.name).charAt(0).toUpperCase()}</i></span>
            <span className="ts-txt"><b>{r.you ? 'You' : r.name}</b></span>
            <b className="tx-count">{r.count}</b>
          </Pressable>
        ))}</div>
      </section>
    </>
  );
}

/** The first time a nation is complete. */
export function NationCompleteSheet({ nation, courses, listName, onClose }: {
  nation: CollectionNation;
  courses: CollectionCourse[];
  listName: string;
  onClose: () => void;
}) {
  useBackClose(onClose);
  const mine = courses.filter((c) => c.nation === nation.nation).sort((a, b) => a.rank - b.rank);
  const shown = mine.slice(0, 6);
  return (
    <>
      <Pressable as="button" variant="media" className="tp100-dim" aria-label="Close" onPress={onClose} />
      <section className="tp100-sheet tx-complete" data-nation-complete={nation.nation} role="dialog" aria-modal="true" aria-labelledby="tx-complete-title">
        <span className="tp100-grab" aria-hidden="true" />
        <span className="tx-seal big" aria-hidden="true">✓</span>
        <span className="tx-complete-kicker">Complete</span>
        <h3 id="tx-complete-title" className="tl-title">{nation.nation}</h3>
        <p className="tl-sub">Every one of its {nation.total} {listName} courses</p>
        <div className="tx-complete-logos">{shown.map((c) => <span className="tx-complete-logo" key={c.course_id}><CollectionLogo src={c.logo_url} shortName={c.short_name} size={84} /></span>)}</div>
        {mine.length > shown.length && <p className="tl-sub">and {mine.length - shown.length} more</p>}
        <Pressable as="button" variant="media" className="tp100-open-course" data-nation-complete-done onPress={onClose}>Carry on</Pressable>
      </section>
    </>
  );
}
