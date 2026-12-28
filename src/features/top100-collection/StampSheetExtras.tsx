/** Brief 267 — the stamp sheet's new parts (passport_stamp_sheet_mock.html):
 *  your golf there, Played with, friends who have played it, and how many
 *  members hold the stamp. Each part shows only when it has something to say;
 *  a failed read leaves them all out. Tapping a people tile stacks a list. */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Pressable from '@/components/ui/Pressable';
import { SquircleAvatar } from '@/components/ui/SquircleAvatar';
import { pushSheetEntry, releaseSheetEntry } from '@/components/ui/sheetHistory';
import { useTop100CourseCard, type CardPerson } from './useTop100Card';
import { HOW_LABEL, faceOverflow, firstName, membersLine, namesLine, playedWithSub, statValue, wentLabel, whenLabel } from './stampCardRules';

/** Brief 270: every face is the app's squircle avatar (SquircleAvatar), never a circle. */
export const PersonFace = ({ person, size = 28, className = 'ts-face' }: { person: Pick<CardPerson, 'user_id' | 'name' | 'avatar_url'>; size?: number; className?: string }) => (
  <i className={className}><SquircleAvatar size={size} src={person.avatar_url} alt={person.name} userId={person.user_id} hairlineRing /></i>
);
const Face = ({ person }: { person: Pick<CardPerson, 'user_id' | 'name' | 'avatar_url'> }) => <PersonFace person={person} />;

const Faces = ({ people, total }: { people: CardPerson[]; total: number }) => (
  <span className="ts-faces" aria-hidden="true">
    {people.slice(0, 3).map((p) => <Face key={p.user_id} person={p} />)}
    {faceOverflow(total) > 0 && <i className="ts-face more">+{faceOverflow(total)}</i>}
  </span>
);

const Chev = () => <span className="ts-chev" aria-hidden="true">›</span>;

interface PeopleList { title: string; sub: string; rows: { person: CardPerson; line: string }[] }

function PeopleSheet({ list, onClose, onOpenProfile }: { list: PeopleList; onClose: () => void; onOpenProfile: (userId: string) => void }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const entry = pushSheetEntry(() => closeRef.current());
    return () => releaseSheetEntry(entry);
  }, []);
  return (
    <>
      <Pressable as="button" variant="media" className="tp100-dim tl-dim" aria-label="Back to the stamp" onPress={onClose} />
      <section className="tp100-sheet tl-sheet" data-stamp-people-sheet role="dialog" aria-modal="true" aria-labelledby="tl-title">
        <span className="tp100-grab" aria-hidden="true" />
        <h3 id="tl-title" className="tl-title">{list.title}</h3>
        <p className="tl-sub">{list.sub}</p>
        <div className="tl-list">
          {list.rows.map(({ person, line }) => (
            <Pressable as="button" variant="row" key={person.user_id} className="tl-row" innerClassName="tl-row-in" innerStyle={{ display: 'flex' }} data-stamp-person={person.user_id} onPress={() => onOpenProfile(person.user_id)}>
              <span className="ts-faces" aria-hidden="true"><Face person={person} /></span>
              <span className="ts-txt"><b>{person.name}</b>{line && <span>{line}</span>}</span>
              <Chev />
            </Pressable>
          ))}
        </div>
      </section>
    </>
  );
}

export function StampSheetExtras({ userId, courseId, slug, courseName, collected, own, holderName, onOpenProfile }: {
  userId: string;
  courseId: string;
  slug: string;
  courseName: string;
  collected: boolean;
  own: boolean;
  holderName: string;
  onOpenProfile: (userId: string) => void;
}) {
  const card = useTop100CourseCard(userId, courseId, slug);
  const [list, setList] = useState<PeopleList | null>(null);
  /* The list stacks over the whole collection page, not inside the scrolling stamp sheet. */
  const rootRef = useRef<HTMLDivElement | null>(null);
  const host = list ? (rootRef.current?.closest('[data-top100-collection]') as HTMLElement | null) : null;

  if (card.isLoading) {
    return (
      <div data-stamp-extras="loading" aria-hidden="true">
        {own && collected && <div className="ts-stats">{[22, 22, 30].map((w, i) => (
          <div key={i}><span className="ts-sk" style={{ width: w, height: 20, margin: '0 auto' }} /><span className="ts-sk" style={{ width: [46, 40, 60][i], height: 9, margin: '7px auto 0' }} /></div>
        ))}</div>}
        <div className="ts-people ts-shell"><span className="ts-sk" style={{ width: 74, height: 32, borderRadius: 16 }} /><span className="ts-txt"><span className="ts-sk" style={{ width: '60%', height: 12 }} /><span className="ts-sk" style={{ width: '40%', height: 10, marginTop: 6 }} /></span></div>
      </div>
    );
  }
  const data = card.data;
  if (!data) return null;

  const you = own && collected ? data.you : null;
  const pw = collected && data.played_with && data.played_with.people.length > 0 ? data.played_with : null;
  const friends = data.friends;
  const members = membersLine(data, slug);
  const pwLead = own ? 'Played with' : `${firstName(holderName)} played with`;
  const frLead = own ? 'Friends who have played it' : 'Your friends who have played it';
  const lead = friends.people[0];

  const openPlayedWith = () => pw && setList({
    title: pwLead,
    sub: `${courseName} · ${pw.people.length} ${pw.people.length === 1 ? 'golfer' : 'golfers'}`,
    rows: pw.people.map((person) => ({ person, line: playedWithSub(pw.source, pw.date, own, holderName) })),
  });
  const openFriends = () => setList({
    title: frLead,
    sub: `${courseName} · ${friends.total} ${friends.total === 1 ? 'friend' : 'friends'}`,
    rows: friends.people.map((person) => ({ person, line: [person.how ? HOW_LABEL[person.how] : null, whenLabel(person.date)].filter(Boolean).join(' · ') })),
  });

  return (
    <div ref={rootRef} data-stamp-extras={own ? 'own' : 'visitor'}>
      {you && (
        <div className="ts-stats" data-stamp-stats>
          <div><b>{statValue(you.rounds)}</b><span>Rounds</span></div>
          <div><b>{statValue(you.best)}</b><span>Best</span></div>
          <div><b>{statValue(you.rating, 1)}</b><span>Your rating</span></div>
        </div>
      )}
      {pw && <>
        <span className="ts-k">{pwLead}</span>
        <Pressable as="button" variant="row" className="ts-people" innerClassName="ts-people-in" innerStyle={{ display: 'flex' }} data-stamp-played-with onPress={openPlayedWith}>
          <Faces people={pw.people} total={pw.people.length} />
          <span className="ts-txt"><b>{namesLine(pw.people, pw.people.length)}</b><span>{playedWithSub(pw.source, pw.date, own, holderName)}</span></span>
          <Chev />
        </Pressable>
      </>}
      {friends.total > 0 && <>
        <span className="ts-k">{frLead}</span>
        <Pressable as="button" variant="row" className="ts-people" innerClassName="ts-people-in" innerStyle={{ display: 'flex' }} data-stamp-friends={friends.total} onPress={openFriends}>
          <Faces people={friends.people} total={friends.total} />
          <span className="ts-txt"><b>{namesLine(friends.people, friends.total)}</b>{lead && wentLabel(lead.date) && <span>{firstName(lead.name)} {wentLabel(lead.date)}</span>}</span>
          <Chev />
        </Pressable>
      </>}
      <div className="ts-members" data-stamp-members={members.rare ? 'rare' : 'common'}>
        <span className="ts-txt"><b>{members.title}</b><span>{members.sub}</span></span>
        {members.rare && <span className="ts-rare">Rare stamp</span>}
      </div>
      {list && (() => { const sheet = <PeopleSheet list={list} onClose={() => setList(null)} onOpenProfile={(id) => { setList(null); onOpenProfile(id); }} />; return host ? createPortal(sheet, host) : sheet; })()}
    </div>
  );
}

export default StampSheetExtras;
