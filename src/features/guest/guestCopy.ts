/**
 * GUEST COPY TABLE (brief §7). One pure source for every join-card string.
 * The headline is a list of parts; parts marked amber render in #F7931E.
 * The same English ships in every locale's common.json under `guest.*` for
 * the translators; components read this module so the figures stay live.
 */
import type { GuestAction, GuestSurfaceKey } from './guestGateStore';
import { getGuestCourseContext, getGuestTourContext } from './guestGateStore';

export interface GuestCopyPart {
  text: string;
  amber?: boolean;
}

export interface GuestCardCopy {
  kicker: string;
  headline: GuestCopyPart[];
  body: string;
}

export const GUEST_ISLAND_COPY = {
  login: 'Log in',
  join: 'Join free',
} as const;

export const GUEST_CARD_CHROME_COPY = {
  apple: 'Continue with Apple',
  google: 'Continue with Google',
  email: 'Continue with email',
  login: 'Already a member? Log in',
  close: 'Close',
} as const;

// ---------------------------------------------------------------------------
// Per-surface copy (scroll lock and Join free)
// ---------------------------------------------------------------------------
export function guestSurfaceCopy(surface: GuestSurfaceKey): GuestCardCopy {
  if (surface === 'clubhouse') {
    return {
      kicker: 'Join the community',
      headline: [{ text: 'The global platform for golf' }, { text: '.', amber: true }],
      body: 'Used by the golfers who play it and the businesses behind it.',
    };
  }
  if (surface === 'explore') {
    return {
      kicker: 'Explore',
      headline: [
        { text: 'Real rounds', amber: true },
        { text: ', records and leaderboards from members.' },
      ],
      body: 'Join free to see the boards and where your own rounds would rank.',
    };
  }
  if (surface === 'courses') {
    return {
      kicker: 'Courses',
      headline: [
        { text: '23,000 courses', amber: true },
        { text: ', measured from real rounds.' },
      ],
      body: 'Join free to see how each one plays and review the ones you know.',
    };
  }
  if (surface === 'tour') {
    const liveEvent = getGuestTourContext()?.liveEventName ?? null;
    return {
      kicker: 'Tour',
      headline: liveEvent
        ? [
            { text: 'Follow ' },
            { text: 'every shot', amber: true },
            { text: ' of ' },
            { text: liveEvent, amber: true },
            { text: '.' },
          ]
        : [
            { text: 'Every tour', amber: true },
            { text: ', every leaderboard, in one place.' },
          ],
      body: 'Join free to follow the leaderboards, our picks and the news as it happens.',
    };
  }
  // course:<id>
  const courseId = surface.slice('course:'.length);
  const ctx = getGuestCourseContext(courseId);
  const short = ctx?.shortName ?? 'This course';
  const rounds = ctx?.roundsTracked ?? null;
  return {
    kicker: short,
    headline:
      rounds != null && rounds >= 1
        ? [
            { text: `${rounds.toLocaleString('en-GB')} rounds`, amber: true },
            { text: ' measured here, hole by hole.' },
          ]
        : [{ text: `See what golfers make of ${short}.` }],
    body: 'Join free to see how every hole really plays and how your game would stack up against it.',
  };
}

// ---------------------------------------------------------------------------
// Action card copy
// ---------------------------------------------------------------------------
/** Brief 287 (Ben, 1 Jan 2027): "Sign up to join in" replaces "Join to join in". */
const JOIN_IN_KICKER = 'Sign up to join in';
const SOCIAL_BODY = 'It’s free. Your likes, comments and follows start the moment you’re in.';
const QUICK_BODY = 'It’s free and takes a minute.';

export function guestActionCopy(
  action: GuestAction,
  ctx: { firstName?: string; postKind?: 'post' | 'round' | 'review'; targetKind?: 'person' | 'business' | 'player' } = {},
): GuestCardCopy {
  // Brief 287: with no name the line reads naturally ("Celebrate this post"),
  // never "Celebrate them’s post".
  const named = ctx.firstName?.trim() || null;
  const kind = ctx.postKind ?? 'post';
  switch (action) {
    case 'like':
    case 'comment':
      return {
        kicker: JOIN_IN_KICKER,
        headline: named
          ? [{ text: 'Celebrate ' }, { text: named, amber: true }, { text: `’s ${kind} and leave a comment.` }]
          : [{ text: `Celebrate this ${kind} and leave a comment.` }],
        body: SOCIAL_BODY,
      };
    case 'follow':
      // Brief 288: a tour player is followed for his scores, not his posts.
      if (ctx.targetKind === 'player') {
        return {
          kicker: JOIN_IN_KICKER,
          headline: named
            ? [{ text: 'Follow ' }, { text: named, amber: true }, { text: ' and keep up with every round they play.' }]
            : [{ text: 'Follow the players you want to keep up with.' }],
          body: SOCIAL_BODY,
        };
      }
      return {
        kicker: JOIN_IN_KICKER,
        headline: named
          ? [
              { text: 'Follow ' },
              { text: named, amber: true },
              { text: ctx.targetKind === 'business' ? ' and see everything they post.' : ' and see every round they post.' },
            ]
          : [{ text: ctx.targetKind === 'business' ? 'Follow the clubs and businesses you know and see everything they post.' : 'Follow the golfers you know and see every round they post.' }],
        body: SOCIAL_BODY,
      };
    case 'post':
    case 'rate':
      return {
        kicker: JOIN_IN_KICKER,
        headline: [{ text: 'Post your rounds and review the courses you’ve played.' }],
        body: QUICK_BODY,
      };
    case 'message':
      return {
        kicker: JOIN_IN_KICKER,
        headline: named ? [{ text: 'Message ' }, { text: named, amber: true }, { text: ' directly.' }] : [{ text: 'Message golfers directly.' }],
        body: QUICK_BODY,
      };
    case 'friend':
      return {
        kicker: JOIN_IN_KICKER,
        headline: named ? [{ text: 'Add ' }, { text: named, amber: true }, { text: ' as a friend and see each other’s rounds.' }] : [{ text: 'Add your friends and see each other’s rounds.' }],
        body: SOCIAL_BODY,
      };
    case 'save':
      return {
        kicker: JOIN_IN_KICKER,
        headline: [{ text: 'Save the courses you want to play and tick off the ones you have.' }],
        body: QUICK_BODY,
      };
    case 'view_profile':
      return {
        kicker: JOIN_IN_KICKER,
        headline: named ? [{ text: 'See ' }, { text: named, amber: true }, { text: '’s posts, courses, rounds and handicap.' }] : [{ text: 'See every golfer’s posts, courses, rounds and handicap.' }],
        body: QUICK_BODY,
      };
    case 'alert':
      return {
        kicker: JOIN_IN_KICKER,
        headline: [{ text: 'Get told the moment they tee off.' }],
        body: QUICK_BODY,
      };
    case 'photo':
      return {
        kicker: JOIN_IN_KICKER,
        headline: named
          ? [{ text: 'Add your photos and videos of ' }, { text: named, amber: true }, { text: ' and fill in its hole-by-hole walk.' }]
          : [{ text: 'Add your photos and videos and fill in each course’s hole-by-hole walk.' }],
        body: QUICK_BODY,
      };
    case 'own_profile':
      return {
        kicker: JOIN_IN_KICKER,
        headline: [{ text: 'Build your profile: your rounds, your courses, your handicap.' }],
        body: QUICK_BODY,
      };
    default:
      return {
        kicker: JOIN_IN_KICKER,
        headline: [{ text: 'Join clbhouz to do that.' }],
        body: QUICK_BODY,
      };
  }
}
