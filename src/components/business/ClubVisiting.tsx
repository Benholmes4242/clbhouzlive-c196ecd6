/** CB118: shared card; nonClub opts into precise Directions and category booking.
 * The page passes the hero booking callback so tracking cannot drift. Defaults preserve CB107.
 * CB107: stored contact data. Shared hours/social definitions preserve About;
 * booking is always toast-only, including when a real booking URL is stored.
 * The signed-off week offset (-2px) and en-dash time separator are local exceptions.
 * CB107.2: an address is the Directions TITLE only at address/poi/postcode
 * precision; any coarser precision (city/region/country/pin/null) shows the
 * hero's place value (shared clubPlace) as the sub instead.
 * CB108: the club Team tab becomes a "Meet the team" row (last row, before the
 * facilities chips) shown only when the page's public team count is > 0; it opens
 * the existing BusinessTeamTab in a bottom sheet.
 */
import { SECTION_TITLE } from '@/lib/tokens/type';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { businessSecondPill } from '@/lib/business/businessHero';
import { BusinessTeamTab } from '@/components/business/BusinessTeamTab';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { ArrowUpRight, CalendarDays, Users, ChevronDown, ChevronUp, ChevronRight, Clock, Globe, Mail, MapPin, Phone, type LucideIcon } from 'lucide-react';
import type { BusinessProfile } from '@/hooks/useBusinessProfile';
import { Button } from '@/components/ui/button';
import { toast } from '@/lib/toast';
import { trackBusinessAction } from '@/lib/businessAnalyticsTracking';
import { openExternalUrl } from '@/utils/median/openExternalUrl';
import { SOCIAL_CONFIG, ensureProtocol } from '@/lib/business/socialLinks';
import { displaysOpeningHours, OPENING_HOURS_DAY_KEYS, OPENING_HOURS_DAY_LABELS, formatOpeningHours } from '@/lib/business/openingHours';
import { clubPlace } from '@/components/business/hero/ClubProfileHero';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { useNavigate } from 'react-router-dom';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { addressTitle, businessPlace, formatPhoneDisplay, openingStatus, websiteDisplay } from '@/lib/business/businessFormat';
import { useVerificationEvidence } from './verification/useVerificationEvidence';
import { PHRASE } from './verification/evidenceLine';

function VisitingRow({ id, Icon, title, sub, marker, onClick, expanded, soon = id === 'book' }: {
  id: string; Icon: LucideIcon; title: string; sub?: string; marker: ReactNode; onClick: () => void; expanded?: boolean; soon?: boolean;
}) {
  return <Button type="button" variant="ghost" className={`club-visiting-row${soon ? ' club-visiting-soon' : ''}`} data-visiting-row={id} onClick={onClick} aria-expanded={expanded} aria-controls={expanded === undefined ? undefined : 'club-visiting-week'}>
    <span className="club-visiting-icon"><Icon size={16} strokeWidth={1.9} /></span>
    <span className="club-visiting-text"><b>{title}</b>{sub && <i>{sub}</i>}</span>
    <span className="club-visiting-marker">{marker}</span>
  </Button>;
}

function ClubVisitingLegacy({ business, viewerId, firstCourseRegion, publicTeamCount = 0, nonClub = false, onBook }: {
  business: BusinessProfile; viewerId?: string | null; firstCourseRegion?: string | null; publicTeamCount?: number; nonClub?: boolean; clubVariant?: boolean; onBook?: () => void;
}) {
  const { t } = useTranslation();
  const copy = (key: string, fallback: string) => nonClub ? t(`business.visiting.${key}`, { defaultValue: fallback }) : fallback;
  const [weekOpen, setWeekOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const todayKey = OPENING_HOURS_DAY_KEYS[(new Date().getDay() + 6) % 7];
  const hours = business.opening_hours ?? {};
  const today = hours[todayKey];
  const hoursTitle = !today ? copy('hours', 'Opening hours') : today.closed ? copy('closedToday', 'Closed today') : nonClub ? t('business.visiting.openToday', { time: formatOpeningHours(today, '–'), defaultValue: 'Open today · {{time}}' }) : `Open today · ${formatOpeningHours(today, '–')}`;
  const address = business.address_label || [business.address_line1, business.city, business.postcode].filter(Boolean).join(', ');
  const place = clubPlace({ city: business.city, region: business.region, country: business.country, firstCourseRegion });
  const addressIsTitle = business.location_precision === 'address' || business.location_precision === 'poi' || business.location_precision === 'postcode';
  const hasDirections = (!!business.location || (business.lat != null && business.lng != null)) && (!nonClub || addressIsTitle || business.location_precision === 'pin');
  const socials = SOCIAL_CONFIG.filter(({ key }) => !!business.social_links?.[key]?.trim());
  const hasHours = displaysOpeningHours(business);
  const second = nonClub ? businessSecondPill(business, (key, fallback) => t(key, { defaultValue: fallback })) : null;
  const booking = second?.kind === 'book' || second?.kind === 'soon' ? second : null;
  const coaches = business.category === 'Golf Academy' || business.category === 'Coach / Instructor';
  const kicker = copy(hasDirections || hasHours ? 'visiting' : 'contact', hasDirections || hasHours ? 'Visiting' : 'Contact');
  const teamTitle = copy(coaches ? 'meetCoaches' : 'meetTeam', coaches ? 'Meet the coaches' : 'Meet the team');
  const sheetTitle = copy(coaches ? 'coaches' : 'team', coaches ? 'The coaches' : 'The team');
  const handleBook = () => {
    if (onBook) { onBook(); return; }
    if (booking?.kind === 'soon') { if (booking.soonToast) toast(booking.soonToast); return; }
    if (booking?.kind === 'book' && business.booking_url) {
      trackBusinessAction(business.id, 'website', viewerId);
      openExternalUrl(ensureProtocol(business.booking_url));
    }
  };
  const handleDirections = () => {
    if (!hasDirections) return;
    trackBusinessAction(business.id, 'directions', viewerId);
    const q = business.location ? encodeURIComponent(business.location) : `${business.lat},${business.lng}`;
    openExternalUrl(`https://www.google.com/maps/search/?api=1&query=${q}`, 'external');
  };
  if (nonClub && !booking && !hasDirections && !business.website && !business.phone && !business.email && !hasHours && publicTeamCount <= 0 && !business.amenities?.length && !socials.length) return null;
  return <section className="club-visiting-card" data-club-visiting data-visiting-variant={nonClub ? 'business' : undefined} aria-label={nonClub ? kicker : 'Visiting'}>
    <div className="club-visiting-kicker">{nonClub ? kicker : 'Visiting'}</div>
    {!nonClub && <VisitingRow id="book" Icon={CalendarDays} title="Book a tee time" sub="Coming soon to clbhouz" marker={<span className="club-visiting-tag">Soon</span>} onClick={() => toast('Tee-time booking is coming soon.')} />}
    {nonClub && booking && <VisitingRow id="book" Icon={CalendarDays} title={booking.label} sub={booking.kind === 'book' ? business.booking_url?.replace(/^https?:\/\//i, '').replace(/\/$/, '') : copy('comingSoon', 'Coming soon to clbhouz')} soon={booking.kind === 'soon'} marker={booking.kind === 'soon' ? <span className="club-visiting-tag">{copy('soon', 'Soon')}</span> : <ArrowUpRight size={15} />} onClick={handleBook} />}
    {hasDirections && <VisitingRow id="directions" Icon={MapPin} title={addressIsTitle && address ? address : copy('directions', 'Directions')} sub={addressIsTitle && address ? copy('directions', 'Directions') : place} marker={<ArrowUpRight size={15} />} onClick={handleDirections} />}
    {business.website && <VisitingRow id="website" Icon={Globe} title={copy('website', 'Website')} sub={business.website.replace(/^https?:\/\//i, '').replace(/\/$/, '')} marker={<ArrowUpRight size={15} />} onClick={() => {
      if (!business.website) return;
      trackBusinessAction(business.id, 'website', viewerId);
      openExternalUrl(ensureProtocol(business.website));
    }} />}
    {business.phone && <VisitingRow id="phone" Icon={Phone} title={nonClub ? copy('call', 'Call') : 'Call the club'} sub={business.phone} marker={<ChevronRight size={15} />} onClick={() => {
      if (!business.phone) return;
      trackBusinessAction(business.id, 'call', viewerId);
      window.location.href = `tel:${business.phone}`;
    }} />}
    {business.email && <VisitingRow id="email" Icon={Mail} title={nonClub ? copy('email', 'Email') : 'Email the club'} sub={business.email} marker={<ChevronRight size={15} />} onClick={() => { if (business.email) window.location.href = `mailto:${business.email}`; }} />}
    {hasHours && <>
      <VisitingRow id="hours" Icon={Clock} title={hoursTitle} sub={today ? copy('hours', 'Opening hours') : undefined} expanded={weekOpen} marker={weekOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />} onClick={() => setWeekOpen((v) => !v)} />
      {weekOpen && <div className="club-visiting-week" id="club-visiting-week">
        {OPENING_HOURS_DAY_KEYS.map((key) => <div key={key} data-day={key} className={key === todayKey ? 'today' : undefined}>
          <span>{copy(`days.${key}`, OPENING_HOURS_DAY_LABELS[key])}</span><span>{hours[key] ? hours[key].closed ? copy('closed', 'Closed') : formatOpeningHours(hours[key], '–') : ''}</span>
        </div>)}
      </div>}
    </>}
    {publicTeamCount > 0 && <VisitingRow id="team" Icon={Users} title={nonClub ? teamTitle : 'Meet the team'} sub={nonClub ? t('business.visiting.people', { count: publicTeamCount, defaultValue: publicTeamCount === 1 ? '{{count}} person' : '{{count}} people' }) : publicTeamCount === 1 ? '1 person at the club' : `${publicTeamCount} people at the club`} marker={<ChevronRight size={15} />} onClick={() => setTeamOpen(true)} />}
    {publicTeamCount > 0 && <BottomSheet open={teamOpen} onClose={() => setTeamOpen(false)} ariaLabelledBy="club-team-sheet-title">
      <div data-club-team-sheet style={{ padding: '0 16px 26px' }}>
        <div id="club-team-sheet-title" style={{ ...SECTION_TITLE, color: 'var(--club-visiting-ink)', marginBottom: 12 }}>{nonClub ? sheetTitle : 'The team'}</div>
        <BusinessTeamTab businessId={business.id} />
      </div>
    </BottomSheet>}
    {!!business.amenities?.length && <div className="club-visiting-amenities">{business.amenities.map((amenity, index) => <span key={`${index}-${amenity}`}>{amenity}</span>)}</div>}
    {!!socials.length && <div className="club-visiting-socials">{socials.map(({ key, Icon, label, buildUrl }) => <Button key={key} type="button" variant="ghost" size="icon" aria-label={label} onClick={() => {
      const value = business.social_links?.[key]?.trim();
      if (value) openExternalUrl(buildUrl(value));
    }}><Icon size={16} /></Button>)}</div>}
  </section>;
}

/** Brief 110/115: the 110 card is opt-in for non-clubs and the new club page;
 * a direct legacy club call keeps its original output and reads.
 */
export function ClubVisiting(props: Parameters<typeof ClubVisitingLegacy>[0]) {
  return props.nonClub || props.clubVariant ? <BusinessVisiting110 {...props} /> : <ClubVisitingLegacy {...props} />;
}
function BusinessVisiting110({ business, viewerId, publicTeamCount = 0, clubVariant = false, firstCourseRegion }: Parameters<typeof ClubVisitingLegacy>[0]) {
  const { t } = useTranslation();
  const [weekOpen, setWeekOpen] = useState(false); const [teamOpen, setTeamOpen] = useState(false);
  const evidence = useVerificationEvidence(business.id, business.is_verified);
  const signals = (evidence.signals ?? []).map(k => PHRASE[k]).join(' · ');
  const confirmed = signals ? signals[0].toUpperCase() + signals.slice(1) : '';
  const hasHours = displaysOpeningHours(business); const status = openingStatus(hasHours ? business.opening_hours : null);
  const addressIsTitle = ['address','poi','postcode'].includes(business.location_precision ?? '');
  const hasDirections = (!!business.location || (business.lat != null && business.lng != null)) && (addressIsTitle || business.location_precision === 'pin');
  const socials = SOCIAL_CONFIG.filter(({ key }) => !!business.social_links?.[key]?.trim());
  const amenities = Array.isArray(business.amenities) ? business.amenities.filter(a => typeof a === 'string') : [];
  const copy = (key: string, defaultValue: string) => t(`business.visiting.${key}`, { defaultValue });
  const kicker = clubVariant ? 'Visiting' : copy(hasDirections || hasHours ? 'visiting' : 'contact', hasDirections || hasHours ? 'Visiting' : 'Contact');
  const coaches = business.category === 'Golf Academy' || business.category === 'Coach / Instructor';
  const teamTitle = copy(coaches ? 'meetCoaches' : 'meetTeam', coaches ? 'Meet the coaches' : 'Meet the team');
  const teamCount = clubVariant ? 0 : publicTeamCount;
  const place = clubVariant ? clubPlace({ city: business.city, region: business.region, country: business.country, firstCourseRegion }) : businessPlace(business.city,business.region,business.country);
  const row = (id: string, Icon: LucideIcon, title: string, sub: string, marker: ReactNode, tap: () => void, expanded?: boolean) => <button type="button" className="biz110-visiting-row" data-visiting-row={id} onClick={tap} aria-expanded={expanded} aria-controls={expanded === undefined ? undefined : 'business-visiting-week'}>
    <span className="biz110-visiting-icon"><Icon size={17} strokeWidth={1.9} /></span><span className="biz110-visiting-text"><b>{title}</b>{sub && <i>{sub}</i>}</span><span className="biz110-visiting-marker">{marker}</span>
  </button>;
  if (!business.is_verified && !hasDirections && !business.website && !business.phone && !business.email && !hasHours && teamCount <= 0 && !amenities.length && !socials.length) return null;
  return <section className="biz110-section" data-club-visiting data-visiting-variant={clubVariant ? 'club' : 'business'} aria-label={kicker}>
    <Head86 kicker={kicker} title={copy('title110', status.title ?? 'Get in touch')} />
    <div className="biz110-card biz110-visiting">
      {business.is_verified && <BusinessVerifiedRow title={copy('verified', 'Verified business')} confirmed={confirmed} />}
      {hasDirections && row('directions', MapPin, addressIsTitle ? addressTitle(business) || place || copy('directions', 'Directions') : copy('directions', 'Directions'), addressIsTitle ? addressTitle(business) ? [business.postcode, copy('directions', 'Directions')].filter(Boolean).join(' · ') : place : place, '↗', () => {
        trackBusinessAction(business.id, 'directions', viewerId); const q = business.location ? encodeURIComponent(business.location) : `${business.lat},${business.lng}`; openExternalUrl(`https://www.google.com/maps/search/?api=1&query=${q}`, 'external');
      })}
      {business.website && row('website', Globe, copy('website', 'Website'), websiteDisplay(business.website), '↗', () => { if (!business.website) return; trackBusinessAction(business.id,'website',viewerId); openExternalUrl(ensureProtocol(business.website)); })}
      {business.phone && row('phone', Phone, copy('call', 'Call'), formatPhoneDisplay(business.phone), '›', () => { trackBusinessAction(business.id,'call',viewerId); window.location.href = `tel:${business.phone}`; })}
      {business.email && row('email', Mail, copy('email', 'Email'), business.email, '›', () => { window.location.href = `mailto:${business.email}`; })}
      {hasHours && <>{row('hours', Clock, copy('hours', 'Opening hours'), copy('hoursSub110', status.sub), weekOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />, () => setWeekOpen(v => !v), weekOpen)}
        {weekOpen && <div className="biz110-week" id="business-visiting-week">{OPENING_HOURS_DAY_KEYS.map(key => <div key={key} data-day={key} className={status.todayKey === key ? 'today' : undefined}><span>{copy(`days.${key}`,OPENING_HOURS_DAY_LABELS[key])}</span><span>{business.opening_hours?.[key] ? formatOpeningHours(business.opening_hours[key], '–') : ''}</span></div>)}</div>}
      </>}
      {teamCount > 0 && row('team', Users, teamTitle, t('business.visiting.people', { count: teamCount, defaultValue: teamCount === 1 ? '1 person' : `${teamCount} people` }), '›', () => setTeamOpen(true))}
      {clubVariant && amenities.length > 0 && <div className="biz110-amenities">{amenities.map((amenity,i) => <span key={`${i}-${amenity}`}>{amenity}</span>)}</div>}
      {socials.length > 0 && <div className="biz110-socials">{socials.map(({ key, Icon, label, buildUrl }) => <button type="button" key={key} aria-label={label} onClick={() => { const value = business.social_links?.[key]?.trim(); if (value) openExternalUrl(buildUrl(value)); }}><Icon size={17} /></button>)}</div>}
      {!clubVariant && amenities.length > 0 && <div className="biz110-amenities">{amenities.map((amenity,i) => <span key={`${i}-${amenity}`}>{amenity}</span>)}</div>}
    </div>
    {teamCount > 0 && <BottomSheet open={teamOpen} onClose={() => setTeamOpen(false)} ariaLabelledBy="club-team-sheet-title"><div data-club-team-sheet className="business-mention-sheet"><div id="club-team-sheet-title">{copy(coaches ? 'coaches' : 'team', coaches ? 'The coaches' : 'The team')}</div><BusinessTeamTab businessId={business.id} /></div></BottomSheet>}
  </section>;
}
/** Only the verified row needs routing; ordinary standalone contact cards stay provider-independent.
 * Brief 53 owns the seal artwork even in this action tile; Brief 110's outline-icon instruction was withdrawn. */
function BusinessVerifiedRow({ title, confirmed }: { title: string; confirmed: string }) {
  const navigate = useNavigate();
  return <button type="button" className="biz110-visiting-row" data-visiting-row="verified" onClick={() => navigate('/legal/business-verification')}>
    <span className="biz110-visiting-icon"><VerifiedBadge size="xl" /></span><span className="biz110-visiting-text"><b>{title}</b>{confirmed && <i>{confirmed}</i>}</span><span className="biz110-visiting-marker">›</span>
  </button>;
}
