/**
 * Brief 26 — one Pros & coaches row. kind 'pro' reuses PersonRow (42px
 * squircle, ProMemberName → PRO badge) and opens the person; kind
 * 'business' reuses ClubRow and opens the business profile.
 */
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { PersonRow } from './PersonRow';
import { ClubRow } from './ClubRow';
import {
  categoryCityLine,
  navClub,
  navPerson,
  proSubline,
  proToClub,
  proToPerson,
  type ProHit,
} from '../lib/searchNavigation';
import type { RecentEntity } from '../hooks/useRecentSearchesV2';
import { businessEntity, proEntity } from '../lib/rowLines';

/** Brief 151 §3: opening a row saves the entity it opened. */
export type CommitFn = (fn: () => void, entity?: RecentEntity) => void;

interface Props {
  pro: ProHit;
  query: string;
  onCommit: CommitFn;
}

export function ProRow({ pro, query, onCommit }: Props) {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  if (pro.kind === 'business') {
    const club = proToClub(pro);
    const sub = categoryCityLine(pro.category, pro.city);
    return (
      <ClubRow
        club={club}
        query={query}
        subline={sub}
        onSelect={() => onCommit(() => navClub(navigate, club), businessEntity(club, sub))}
      />
    );
  }
  const person = proToPerson(pro);
  const sub = proSubline(pro, {
    tourPro: t('search.tourPro', { defaultValue: 'Tour pro' }),
    teachingPro: t('search.teachingPro', { defaultValue: 'Teaching pro' }),
  });
  return (
    <PersonRow
      person={person}
      query={query}
      subline={sub}
      onSelect={() => onCommit(() => navPerson(navigate, person), proEntity(person, sub))}
    />
  );
}

export function BusinessRow({ business, query, onCommit }: { business: import('../lib/searchNavigation').BusinessHit; query: string; onCommit: CommitFn }) {
  const navigate = useNavigate();
  const club = { id: business.id, name: business.name, slug: business.slug ?? null, logo_url: business.logo_url ?? null, city: business.city ?? null };
  const sub = categoryCityLine(business.category, business.city);
  return (
    <ClubRow
      club={club}
      query={query}
      subline={sub}
      onSelect={() => onCommit(() => navClub(navigate, club), businessEntity(club, sub))}
    />
  );
}
