/**
 * GUEST ANALYTICS (brief §8). Thin wrappers so the five event names and their
 * param shapes have exactly one writer each. Labels live in
 * src/features/admin/lib/eventLabels.ts.
 */
import { analyticsEvents } from '@/utils/analyticsEvents';
import type { GuestAction, GuestSurfaceKey } from './guestGateStore';

/** 'scroll' stays for the history of the old scroll limit (removed in Brief 286). */
export type GuestGateTrigger = 'scroll' | 'action' | 'join_button' | 'server' | 'feed_card';

export const GUEST_GATE_TRIGGER_LABELS: Record<GuestGateTrigger, string> = {
  scroll: 'Scroll limit', action: 'Account action', join_button: 'Join button', server: 'Server refused guest write', feed_card: 'Clubhouse feed card',
};
export type GuestGateChoice = 'apple' | 'google' | 'email' | 'login' | 'close';

export function trackGuestSessionStarted(): void {
  analyticsEvents.track('guest_session_started');
}

export function trackGuestSessionFailed(reason: string): void {
  analyticsEvents.track('guest_session_failed', { reason });
}

export function trackGuestGateShown(args: {
  surface: GuestSurfaceKey | null;
  trigger: GuestGateTrigger;
  action?: GuestAction;
}): void {
  analyticsEvents.track('guest_gate_shown', {
    surface: args.surface,
    trigger: args.trigger,
    ...(args.action ? { action: args.action } : {}),
  });
}

export function trackGuestGateChoice(args: {
  surface: GuestSurfaceKey | null;
  choice: GuestGateChoice;
  /** Brief 286: only the feed reminder card names itself, so its taps can be told apart. */
  trigger?: GuestGateTrigger;
}): void {
  analyticsEvents.track('guest_gate_choice', {
    surface: args.surface,
    choice: args.choice,
    ...(args.trigger ? { trigger: args.trigger } : {}),
  });
}

export function trackGuestConverted(args: {
  method: 'apple' | 'google' | 'email' | 'login';
  linked: boolean;
  surface: GuestSurfaceKey | null;
  guestUserId: string | null;
}): void {
  analyticsEvents.track('guest_converted', {
    method: args.method,
    linked: args.linked,
    surface: args.surface,
    guest_user_id: args.guestUserId,
  });
}
