/**
 * Brief 58 §8: iOS shows a push title on ONE line, so a title is a short,
 * fixed phrase of at most PUSH_TITLE_MAX characters (JS string length — an
 * emoji counts as 2). Names, courses and detail go in the body, which wraps.
 * Every producer's copy lives here so pushTitleLength.test.ts can render each
 * one with worst-case inputs. Pure: no Deno or network imports.
 */
export const PUSH_TITLE_MAX = 28;

export interface PushCopy { title: string; body: string }

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

// ─── gam-weekly-digest ───────────────────────────────────────────────────────
export const digestCrownUnderThreat = (course: string): PushCopy => ({
  title: '👑 Crown under threat',
  body: `Your ${course} crown is under threat. Play a round to defend it.`,
});
export const digestCrownLost = (course: string): PushCopy => ({
  title: '👑 Crown lost',
  body: `You lost your crown at ${course}. Play a round to take it back.`,
});
export const digestRival = (name: string, rounds: number): PushCopy => ({
  title: '🎯 Rival update',
  body: `${name} played ${plural(rounds, 'round', 'rounds')} this week. See how you compare.`,
});
/** sentence: the existing pickActiveBody sentence, else the existing fallback. */
export const digestActiveWeek = (rounds: number, birdies: number, eagles: number, sentence: string): PushCopy => {
  const lead = birdies > 0
    ? `${plural(birdies, 'birdie', 'birdies')}. `
    : eagles > 0 ? `${plural(eagles, 'eagle', 'eagles')}. ` : '';
  return { title: `⛳ Your week: ${plural(rounds, 'round', 'rounds')}`, body: `${lead}${sentence}` };
};

// ─── gam-evaluator ───────────────────────────────────────────────────────────
export const ratePrompt = (course: string): PushCopy => ({
  title: 'How was your round?',
  body: `Rate ${course} and help other members.`,
});

// ─── WHS release (worker on day runs; whs-release after quiet hours) ─────────
export const roundsReleased = (count: number, course: string): PushCopy => ({
  title: 'Your rounds are in',
  body: count === 1
    ? `Your round at ${course} is ready to look at.`
    : `${count} rounds are ready. Most recent at ${course}.`,
});

// ─── played-rating-reminders ─────────────────────────────────────────────────
export const playedReminder = (shortName: string, recent: boolean): PushCopy => ({
  title: 'How was it?',
  body: recent
    ? `You ticked off ${shortName} this week. Rate it in a minute and it counts towards the golfers' order.`
    : `You ticked off ${shortName} on clbhouz. Rate it in a minute and it counts towards the golfers' order.`,
});

// ─── gam-notifications-dispatcher ────────────────────────────────────────────
export const badgeEarned = (badge?: { title?: string | null; description?: string | null } | null): PushCopy => ({
  title: '🏆 Badge unlocked',
  body: badge?.title
    ? (badge.description ? `${badge.title}: ${badge.description}` : badge.title)
    : "Open the app to see what you've earned.",
});
export const legendLost = (taker: string, course: string, category: string): PushCopy => ({
  title: '⚠️ Lowest gross taken',
  body: !category
    ? course
      ? `${taker || 'Someone'} took your ${course} record.`
      : 'Someone took your lowest gross.'
    : taker && course
    ? `${taker} took your ${course} ${category} record.`
    : course
      ? `Someone took your ${course} ${category} record.`
      : `Your ${category} record was beaten.`,
});
export const rivalPlayed = (name: string, course: string): PushCopy => ({
  title: '🎯 Your rival just played',
  body: name && course
    ? `${name} just played ${course}. See how you compare.`
    : name
      ? `${name} just posted a round. See how you compare.`
      : 'See how you compare.',
});
export const streakAtRisk = (label: string): PushCopy => ({
  title: '🔥 Streak at risk',
  body: label ? `Your ${label} streak is at risk. Play one round to keep it alive.` : 'Play one round to keep your streak alive.',
});
export const statusAtRisk = (name: string, index: unknown, cutoff: unknown): PushCopy => ({
  title: '⚠️ Status at risk',
  body: `${name}: you're at ${index}, cut-off ${cutoff}. Time to play.`,
});
export const statusReclaimed = (name: string, index: unknown): PushCopy => ({
  title: '🎉 Status reclaimed',
  body: `${name}: back to ${index}. Welcome back.`,
});
export const crownTaken = (course: string): PushCopy => ({
  title: "👑 You're the Regular",
  body: course ? `Your rounds at ${course} lead the field.` : 'Your rounds at this course lead the field.',
});
export const crownLost = (holder: string, course: string): PushCopy => {
  const who = holder || 'Someone';
  return {
    title: '👑 Crown taken',
    body: course
      ? `${who} took your Regular crown at ${course}. Play a round there to take it back.`
      : `${who} took your Regular crown. Play a round to take it back.`,
  };
};

/** Brief 62 addendum §C: reconcile-course-videos failure notice. */
export const courseVideoFailed = (course: string, where: string): PushCopy => ({
  title: "Your video didn't upload",
  body: `Your ${course} ${where} video couldn't be processed. Please try adding it again.`,
});
