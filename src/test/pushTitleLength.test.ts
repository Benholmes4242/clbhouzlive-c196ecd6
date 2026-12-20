/** Brief 58 §8.4: every push title is a fixed phrase ≤ PUSH_TITLE_MAX; detail lives in the body. */
import { describe, expect, it } from 'vitest';
import * as P from '../../supabase/functions/_shared/pushCopy';
import { reminderCopy } from '../../supabase/functions/played-rating-reminders/selection';

const COURSE = 'Royal County Down Golf Club (Championship)';
const PERSON = 'Alexander Montgomery-Smithson';

const cases: [string, P.PushCopy, string[]][] = [
  ['digest crown under threat', P.digestCrownUnderThreat(COURSE), [COURSE]],
  ['digest crown lost', P.digestCrownLost(COURSE), [COURSE]],
  ['digest rival', P.digestRival(PERSON, 12), [PERSON, '12 rounds']],
  ['digest active week', P.digestActiveWeek(12, 12, 12, `You took the crown at ${COURSE}.`), ['12 birdies.', COURSE]],
  ['rate prompt', P.ratePrompt(COURSE), [COURSE]],
  ['rounds released', P.roundsReleased(3, COURSE), ['3 rounds', COURSE]],
  ['played reminder', reminderCopy(COURSE, new Date().toISOString(), new Date()), ['Royal County Down Golf Club']],
  ['legend lost', P.legendLost(PERSON, COURSE, 'Lowest gross (all-time)'), [PERSON, COURSE]],
  ['crown taken', P.crownTaken(COURSE), [COURSE]],
  ['crown lost', P.crownLost(PERSON, COURSE), [PERSON, COURSE]],
];

describe('push title length', () => {
  it.each(cases)('%s: title fits and body names in full', (_n, copy, names) => {
    expect(copy.title.length).toBeLessThanOrEqual(P.PUSH_TITLE_MAX);
    for (const n of names) expect(copy.body).toContain(n);
  });
  it('crown lost names Someone when the holder is missing', () => {
    expect(P.crownLost('', COURSE).body.startsWith('Someone')).toBe(true);
  });
  it('unknown record category drops the label with taker and course', () => {
    expect(P.legendLost(PERSON, COURSE, '').body).toBe(`${PERSON} took your ${COURSE} record.`);
  });
  it('unknown record category without taker names Someone', () => {
    expect(P.legendLost('', COURSE, '').body).toBe(`Someone took your ${COURSE} record.`);
  });
  it('unknown record category without course uses the course-record fallback', () => {
    expect(P.legendLost(PERSON, '', '').body).toBe('Someone took your lowest gross.');
  });
});
