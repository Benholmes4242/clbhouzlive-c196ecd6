/** Transport-level observation preserves the server response and all data.
 * A registered UI handler decides whether the current session is a guest.
 * This module must not import the client/store: the client owns this fetch.
 */
type RefusalHandler = () => boolean;
let refusalHandler: RefusalHandler | undefined;
let suppressError: (() => boolean) | undefined;

export function registerGuestServerHandler(handler: RefusalHandler, suppress: () => boolean): void {
  refusalHandler = handler;
  suppressError = suppress;
}

/* Brief 286: writes the app makes on its own while a guest is reading — marking
   things seen, impressions and views, video positions, presence, course-name
   caching. The server still refuses them for a guest (nothing is written), but
   a refusal here is not something the guest did, so it must never open the
   join card. Before this, 9 guests in 60 days got a card they never asked for. */
const BACKGROUND_RPC = /^(mark_[a-z0-9_]*seen|mark_today_visited|record_post_impressions|update_presence|set_typing_indicator|clear_typing_indicator|upsert_whs_course_alias|echo_v2_touch_chat)$/;
const BACKGROUND_TABLE = /^(analytics_events|business_analytics_events|profile_analytics_events|business_profile_events|creator_profile_events|profile_immersive_telemetry|web_vitals|post_views|post_impressions|video_progress|user_presence|user_surface_last_seen|sr_course_map)$/;

/** True when a request URL is one of the app's own background writes. */
export function isGuestBackgroundWrite(url: string | null | undefined): boolean {
  if (!url) return false;
  let path: string;
  try { path = new URL(url, 'https://x.invalid').pathname; } catch { return false; }
  const rpc = path.match(/\/rest\/v1\/rpc\/([a-z0-9_]+)\/?$/);
  if (rpc) return BACKGROUND_RPC.test(rpc[1]);
  const table = path.match(/\/rest\/v1\/([a-z0-9_]+)\/?$/);
  return !!table && BACKGROUND_TABLE.test(table[1]);
}

export function handleGuestServerError(error: unknown, url?: string | null): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as { code?: unknown; message?: unknown };
  if (candidate.code !== '42501' || candidate.message !== 'guests_cannot_write') return false;
  if (isGuestBackgroundWrite(url)) return false;
  return refusalHandler?.() ?? false;
}

export function suppressGuestServerToast(): boolean {
  return suppressError?.() ?? false;
}

function requestUrl(input: RequestInfo | URL): string | null {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.href;
  return (input as Request)?.url ?? null;
}

export async function guestAwareFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const response = await fetch(input, init);
  if (!response.ok) {
    try { handleGuestServerError(await response.clone().json(), requestUrl(input)); } catch { /* non-JSON failures retain normal handling */ }
  }
  return response;
}
