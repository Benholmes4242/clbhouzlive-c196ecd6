/**
 * Member wording for the handicap connect flow. Every string is Ben's
 * (reply of 20 Dec 2026, 21:00) and is used exactly as written: never edit,
 * shorten or add to one here. Screens read these; nothing is worked out from
 * the wording.
 *
 * The engineer's reason a failed attempt records on the server (for example
 * the lapsed-token note) is never sent to the app and never shown.
 */

/** In session, while the retries run. */
export const CONNECT_CONNECTING = 'Connecting your handicap\u2026';

/** Handed off, up to and including the 1 hour rung. Manage screen and handicap screen. */
export const CONNECT_STILL_CONNECTING = {
  heading: "We're still connecting your handicap",
  body: "This is taking a little longer than usual. You can carry on using clbhouz \u2014 we'll let you know the moment it's done.",
} as const;

/** Past the 1 hour rung, still trying. */
export const CONNECT_STILL_WORKING = {
  heading: 'Still working on your handicap',
  body: "This is taking longer than we'd like. We're still trying, and we'll let you know as soon as it's connected.",
} as const;

/** Twelve hours with no success. Shown with a Reconnect button. */
export const CONNECT_COULD_NOT = {
  heading: "We couldn't connect your handicap",
  body: "Your England Golf details weren't the problem \u2014 this was at our end. Try again whenever suits you.",
} as const;

/** error_code eg_connection_refreshing: our own connection is between tokens. */
export const CONNECT_MAINTENANCE =
  "We're doing some maintenance on the handicap connection. Please try again shortly.";

/** error_code eg_auth_failed: England Golf refused the details. */
export const CONNECT_DETAILS_REFUSED =
  "England Golf didn't accept those details. Check your membership number and password, then try again.";
