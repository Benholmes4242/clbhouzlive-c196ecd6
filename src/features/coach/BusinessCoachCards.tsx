import { InlineProMemberName } from '@/features/pro-verification/InlineProMemberName';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useMyCoach, useCoachResults, useCoachGolfers, useMemberCoach } from './hooks';
import { HeadToHeadFace } from '@/components/profile/handicap/whs/sections/compare/HeadToHeadFace';
import { isCoachCategory, coachId, coachRoute, formatCoachChange, coachDate, type CoachBusiness, type CoachResults } from './contracts';
import { CoachNamingFlow } from './CoachSheets';
import { CoachResultsCard, CoachOwnerBlock } from './CoachingSection';
import { CoachLevelsCard } from './CoachLevelsCard';
import { Head86 } from '@/components/courses/course-detail/about/lower86Bits';
import { coachingTitle, coachingLead, coachVoice } from './coaching108Rules';
export { CoachResultsChart } from './CoachingSection';
export { coachChartPoints } from './coaching108Rules';
import './coach.css';
export function BusinessCoachInvite({ business, viewerId, isClub, isTeam, membershipReady }: { business: CoachBusiness; viewerId?: string; isClub: boolean; isTeam: boolean; membershipReady: boolean }) {
  const { t } = useTranslation(); const q = useMyCoach(viewerId, !isClub && isCoachCategory(business.category)); const [open, setOpen] = useState(false);
  if (isClub || !isCoachCategory(business.category) || !viewerId || !membershipReady || isTeam || !q.isSuccess || q.isError || q.data?.business_id === business.id) return null;
  const switching = !!q.data;
  return <><section className="coach-card" data-coach-invite><div className="coach-kicker">{t('coach.inviteKicker')}</div><h2 className="coach-title">{t(switching ? 'coach.inviteSwitch' : 'coach.inviteTitle', { name: business.name })}</h2><p className="coach-lead">{t('coach.inviteLead')}</p><div className="coach-foot-row"><Button variant="ghost" className="coach-link" data-coach-how onClick={() => setOpen(true)}>{t('coach.how')}</Button><Button className="coach-action" data-coach-invite-action onClick={() => setOpen(true)}>{t(switching ? 'coach.switchAction' : 'coach.nameAction')}</Button></div></section>{open && <CoachNamingFlow business={business} viewerId={viewerId} current={q.data} onClose={() => setOpen(false)} />}</>;
}
export function CoachProfileLine({ profileUserId, viewerId }: { profileUserId?: string; viewerId?: string }) {
  const { t } = useTranslation(); const navigate = useNavigate(); const q = useMemberCoach(profileUserId, viewerId);
  if (!q.isSuccess || q.isError || !q.data) return null;
  const coach = q.data;
  return <Button variant="ghost" className="coach-profile-line" data-coach-profile data-coach-kind={coach.kind ?? 'business'} onClick={() => navigate(coachRoute(coach))}><HeadToHeadFace id={coachId(coach) ?? coach.name} name={coach.name} src={coach.logo_url} dataAttrs={{ 'data-coach-face': '' }} />{coach.kind === 'pro' ? <span>{t('coach.coachedBy', { defaultValue: 'Coached by' })} <b><InlineProMemberName userId={coach.coach_user_id}>{coach.name}</InlineProMemberName></b></span> : <span>{t('coach.coachedAt')} <b>{coach.name}</b></span>}</Button>;
}
export function BusinessCoachResults({ business, viewerId, isClub, isTeam }: { business: CoachBusiness; viewerId?: string; isClub: boolean; isTeam: boolean }) {
  const eligible = !isClub && isCoachCategory(business.category);
  const [publicOverride, setPublicOverride] = useState<boolean | null>(null);
  const target = { businessId: business.id };
  const q = useCoachResults(target, viewerId, eligible); const golfers = useCoachGolfers(target, viewerId, eligible && isTeam);
  if (!eligible) return null;
  const results = q.isSuccess && !q.isError ? q.data ?? null : null;
  const team = isTeam && golfers.isSuccess && !golfers.isError ? golfers.data ?? null : null;
  return isTeam && viewerId ? <section className="coach108" data-coaching><Head86 kicker="Coaching" title={coachingTitle(results, business.name, true)} /><p className="coach108-lead">{coachingLead(results, coachVoice(business.name, null, true), true, (team?.requests?.length ?? 0) + (team?.date_changes?.length ?? 0), publicOverride ?? (typeof team?.results_public === 'boolean' ? team.results_public : null), typeof team?.former === 'number' ? team.former : 0)}</p><CoachOwnerBlock results={results} golfers={team} target={target} viewerId={viewerId} onPublicChange={setPublicOverride} /></section> : results && results.hidden !== true ? <><CoachResultsCard results={results} name={business.name} /><CoachLevelsCard target={target} viewerId={viewerId} results={results} name={business.name} business /></> : null;
}
export function coachStrip(results: CoachResults | null, followers: number, posts: number) {
  /* Three figures at most: four do not fit the row under the buttons on a 320 phone (no wrap, no sideways scroll). */
  return [...(results && results.hidden !== true && results.coached >= 1 ? [{ key: 'coached', value: String(results.coached), improved: false, worsened: false }, { key: 'avgChange', value: results.avg_change == null ? '—' : formatCoachChange(results.avg_change), improved: results.avg_change != null && results.avg_change < 0, worsened: results.avg_change != null && results.avg_change > 0 }] : []), ...(followers > 0 ? [{ key: 'followers', value: followers.toLocaleString(), improved: false, worsened: false }] : []), ...(posts > 0 ? [{ key: 'posts', value: posts.toLocaleString(), improved: false, worsened: false }] : [])].slice(0, 3);
}
export function scrollToCoachResults() { document.querySelector('[data-coach-results]')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }); }
