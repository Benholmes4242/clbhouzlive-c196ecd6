/** Brief 121: every new coach string lives in common.json under coach.c121; this map is the English default, pre-interpolated so mocks and missing keys still read correctly. */
import { Fragment, createElement, type ReactNode } from 'react';
import { monthLabel, shortMonth } from './coachPeriodRules';

export const COPY121 = {
  changeDates: 'Change dates',
  waitingFor: 'Waiting for {{first}}',
  waitingForYou: 'Waiting for you',
  askedFirst: '{{first}} asked first',
  cancelChange: 'Cancel change',
  coachSentStart: 'You changed {{his}} start to **{{month}}**. Until {{he}} {{confirms}}, {{his}} progress counts from **{{current}}**.',
  coachSentEnd: 'You changed {{his}} dates to **{{start}} to {{end}}**. Until {{he}} {{confirms}}, {{his}} current dates stand.',
  golferAskedStart: '{{first}} changed when you started coaching {{him}} to **{{month}}** (was {{was}}).',
  golferAskedEnd: '{{first}} changed your coaching dates to **{{start}} to {{end}}** (was from {{was}}).',
  indexThenNow: 'Index then {{a}}, now {{b}}.',
  indexRange: 'Index {{a}} to {{b}}.',
  rowDatesEnd: 'Changed your coaching dates to **{{start}} to {{end}}** (was from {{was}}).',
  sheetTitle: 'Which dates have you coached {{first}}?',
  sheetBody: '{{first}} confirms the new dates. Until {{he}} {{does}}, {{his}} progress still counts from **{{current}}**.',
  stillPro: 'I still coach {{first}}',
  stillBusiness: 'We still coach {{first}}',
  endNote: 'Once {{first}} confirms, {{he}} {{moves}} to your former golfers. {{His}} time with you, {{start}} to {{end}}, still counts towards your results.',
  send: 'Send to {{first}}',
  back: 'Back',
  sentToast: 'Sent. {{first}} will be asked to confirm {{period}}.',
  overlapCoach: 'That overlaps time {{first}} has with another coach. Choose a later month, or ask {{first}} to check {{his}} past coaches.',
  noHandicap: '{{first}} has no official handicap for {{month}}. Choose a later month.',
  ownerWaiting: 'Waiting for {{first}}: {{period}}',
  editStart: '{{first}} changed when {{he}} started coaching you to **{{month}}**. It was {{was}}.',
  editEnd: '{{first}} changed your dates to **{{start}} to {{end}}**. Once you confirm, {{he}} {{becomes}} a past coach and your results count over those dates.',
  boxStart: '{{first}} changed when {{he}} started coaching you to **{{month}}**. Until you confirm, your progress counts from **{{current}}**.',
  ownEnd: 'You changed your dates to **{{start}} to {{end}}**. Until {{first}} {{confirms}}, your current dates stand.',
  manageStart: '{{first}} changed your start to **{{month}}**. Answer it above the Coach row, or here.',
  manageEnd: '{{first}} changed your dates to **{{start}} to {{end}}**. Answer it above the Coach row, or here.',
  confirmedToast: 'Dates confirmed. Your progress counts from {{month}}.',
  confirmedEndToast: 'Dates confirmed. {{first}} is now a past coach.',
  declinedToast: 'Declined. Your start stays {{current}}.',
  respondOverlap: 'These dates now overlap another coach. Ask {{first}} to send new dates.',
  golferSheetTitle: 'Which dates has {{first}} coached you?',
  golferSheetBody: '{{first}} confirms the new dates. Until {{he}} {{does}}, your progress counts from **{{current}}**.',
  golferStill: '{{first}} still coaches me',
  previewNow: 'Now',
  previewChange: 'Change',
  shareTitle: 'Show me to {{first}}’s golfers',
  shareSubManage: 'Your name, photo and start month. You see theirs too.',
  shareSubName: 'Off to start. You see theirs once yours is on.',
  peersPromptTitle: 'See who else {{first}} coaches?',
  peersPromptBody: 'Show your name to {{first}}’s other golfers, and see the ones who do the same. Visitors still never see names.',
  peersPromptAction: 'Show my name to them',
  peersHead: 'Also coached by {{first}}',
  peersHeadBusiness: 'Also coached at {{first}}',
  peerSince: 'Since {{month}}',
  peersHiddenOne: '1 more of {{first}}’s golfers keeps their name private. Only golfers who show their own name see this list.',
  peersHiddenMany: '{{n}} more of {{first}}’s golfers keep their names private. Only golfers who show their own name see this list.',
  peersHiddenNone: 'Only golfers who show their own name see this list.',
  peersEmpty: 'None of {{first}}’s other golfers show their names yet. They’ll appear here when they do.',
} as const;
export type Copy121Key = keyof typeof COPY121;
type Vars = Record<string, string | number>;
type T = (key: string, options?: Record<string, unknown>) => string;
export const fill121 = (template: string, vars: Vars = {}) => template.replace(/\{\{(\w+)\}\}/g, (_, k: string) => (k in vars ? String(vars[k]) : ''));
/** English when no translator is passed; otherwise common.json wins and the filled English is the fallback. */
export function c121(key: Copy121Key, vars: Vars = {}, t?: T) {
  const english = fill121(COPY121[key], vars);
  if (!t) return english;
  return t(`coach.c121.${key}`, { ...vars, defaultValue: english }) || english;
}
/** Renders **bold** spans as <b> (or another tag) for the mock's bright emphasis. */
export function rich121(text: string, tag: 'b' | 'em' = 'b'): ReactNode {
  return text.split('**').map((part, i) => i % 2 ? createElement(tag, { key: i }, part) : createElement(Fragment, { key: i }, part));
}
/** Verb agreement for a coachVoice pronoun: "he confirms", "they confirm". */
export function verbs121(he: string) {
  const they = he === 'they';
  return { confirms: they ? 'confirm' : 'confirms', does: they ? 'do' : 'does', moves: they ? 'move' : 'moves', becomes: they ? 'become' : 'becomes' };
}
/** "March 2024 to October 2025" (long) or "Mar 2024 – Oct 2025" (short); start only when no end. */
export function datesPhrase121(start: string, end?: string | null, short = false) {
  if (short) return end ? `${shortMonth(start)} – ${shortMonth(end)}` : shortMonth(start);
  return end ? `${monthLabel(start)} to ${monthLabel(end)}` : monthLabel(start);
}
/** Peers footer for the hidden count; non-numeric counts read as zero. */
export function peersFooter121(hidden: unknown, first: string, t?: T) {
  const n = typeof hidden === 'number' && Number.isFinite(hidden) && hidden > 0 ? Math.floor(hidden) : 0;
  return n === 0 ? c121('peersHiddenNone', {}, t) : n === 1 ? c121('peersHiddenOne', { first }, t) : c121('peersHiddenMany', { first, n }, t);
}
