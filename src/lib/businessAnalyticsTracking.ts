import { supabase } from '@/integrations/supabase/client';
import { AppLog } from '@/lib/logger';
import type { Database, Json } from '@/integrations/supabase/types';

export type BusinessEventType = 
  | 'profile_visit'
  | 'action'
  | 'content_impression'
  | 'content_engagement'
  | 'review_submitted'
  | 'follow';

export type ActionType = 'call' | 'website' | 'directions' | 'message' | 'email' | 'save' | 'share_profile';
export type SourceType = 'search' | 'content' | 'course_page' | 'share' | 'direct' | 'directory' | 'feed';

interface TrackEventParams {
  businessId: string;
  userId?: string | null;
  eventType: BusinessEventType;
  actionType?: ActionType;
  source?: SourceType;
  contentId?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Track a business analytics event. Resolve only an omitted identity from the session;
 * explicit null remains anonymous, and session failures never block the insert.
 */
export async function trackBusinessAnalyticsEvent(params: TrackEventParams): Promise<void> {
  try {
    let userId = params.userId;
    if (userId === undefined) {
      try {
        const { data, error } = await supabase.auth.getSession();
        userId = error ? null : data?.session?.user?.id ?? null;
      } catch {
        userId = null;
      }
    }
    const payload: Database['public']['Tables']['business_analytics_events']['Insert'] = {
      business_id: params.businessId,
      user_id: userId ?? null,
      event_type: params.eventType,
      action_type: params.actionType || null,
      source: params.source || null,
      content_id: params.contentId || null,
      metadata: (params.metadata || {}) as Json,
    };

    const { error } = await supabase
      .from('business_analytics_events')
      .insert(payload);

    if (error) {
      AppLog.error('[Analytics]', 'Failed to track event:', error);
    }
  } catch (err) {
    AppLog.error('[Analytics]', 'Error tracking event:', err);
  }
}

/**
 * Track a profile visit
 */
export function trackBusinessProfileVisit(
  businessId: string, 
  userId?: string | null, 
  source?: SourceType,
  metadata?: Record<string, unknown>
) {
  return trackBusinessAnalyticsEvent({
    businessId,
    userId,
    eventType: 'profile_visit',
    source: source || 'direct',
    metadata,
  });
}

/**
 * Track a business action (call, website, directions, message)
 */
export function trackBusinessAction(
  businessId: string,
  actionType: ActionType,
  userId?: string | null
) {
  return trackBusinessAnalyticsEvent({
    businessId,
    userId,
    eventType: 'action',
    actionType,
  });
}

/**
 * Track content impression
 */
export function trackContentImpression(
  businessId: string,
  contentId: string,
  userId?: string | null
) {
  return trackBusinessAnalyticsEvent({
    businessId,
    userId,
    eventType: 'content_impression',
    contentId,
  });
}

/**
 * Track content engagement (like, comment, save)
 */
export function trackContentEngagement(
  businessId: string,
  contentId: string,
  userId?: string | null,
  engagementType?: string
) {
  return trackBusinessAnalyticsEvent({
    businessId,
    userId,
    eventType: 'content_engagement',
    contentId,
    metadata: { engagement_type: engagementType },
  });
}

/**
 * Track new follower
 */
export function trackBusinessFollow(businessId: string, userId: string) {
  return trackBusinessAnalyticsEvent({
    businessId,
    userId,
    eventType: 'follow',
  });
}

/**
 * Track review submission
 */
export function trackReviewSubmitted(businessId: string, userId: string) {
  return trackBusinessAnalyticsEvent({
    businessId,
    userId,
    eventType: 'review_submitted',
  });
}
