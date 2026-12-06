/** Brief 110: pure rules and non-club interactions; existing tests are never rewritten here. */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, useLocation } from 'react-router-dom';
import type { BusinessProfile } from '@/hooks/useBusinessProfile';
import type { FeedPost } from '@/components/media-system/types/media';
const state = vi.hoisted(() => ({
  business: null as BusinessProfile | null, viewer: 'me' as string | null, posts: [] as FeedPost[], feedProps: null as Record<string, unknown> | null,
  next: vi.fn(), rpc: vi.fn(), followerGolf: null as unknown, mentions: null as unknown,
  nearby: [] as unknown[], members: [] as unknown[], batch: [] as unknown[],
  circle: [] as string[], follows: [] as unknown[], profiles: [] as unknown[], indexes: [] as unknown[],
  myCoach: null as unknown, hcp: null as number | null, signals: [] as Array<'domain' | 'document' | 'presence'>,
}));
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  from: (table: string) => { const q: Record<string, unknown> = {}; for (const name of ['select','eq','in','order','limit','maybeSingle']) q[name] = () => q;
    q.then = (ok: (v: unknown) => unknown, fail?: (e: unknown) => unknown) => Promise.resolve({ data: table === 'follows' ? state.follows : table === 'user_profiles' ? state.profiles : table === 'course_top100_memberships' ? state.members : [], error: null }).then(ok,fail); return q; },
  rpc: async (name: string, args: unknown) => { state.rpc(name,args); return { data: name === 'get_business_follower_golf' ? state.followerGolf : name === 'get_business_mentions' ? state.mentions : name === 'get_nearby_courses' ? state.nearby : name === 'get_course_stats_batch' ? state.batch : name === 'get_visible_handicaps' ? state.indexes : null, error: null }; },
} }));
vi.mock('@/lib/social/circle', () => ({ fetchCircleIds: async () => state.circle }));
vi.mock('@/features/coach/hooks', async original => ({ ...(await original<Record<string,unknown>>()), useMyCoach: () => ({ isSuccess:true, isError:false, data:state.myCoach }), useCoachResults: () => ({isSuccess:true,isError:false,data:null}) }));
vi.mock('@/lib/whs/hooks', () => ({ useWhsConnection: () => ({ data:{ id:'connection' } }), useHandicapTrend: () => ({ data:{ current:state.hcp } }) }));
vi.mock('@/components/business/verification/useVerificationEvidence', () => ({ useVerificationEvidence: () => ({ line:null, signals:state.signals }) }));
vi.mock('@/components/business/BusinessTeamTab', () => ({ BusinessTeamTab: () => null }));
vi.mock('@/hooks/useSupabaseSession', () => ({ useSupabaseSession: () => ({ user:state.viewer ? { id:state.viewer, is_anonymous:false } : null, loading:false }) }));
vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor:null, availableActors:[], setActiveActor:vi.fn() }) }));
vi.mock('@/components/posts-tab/hooks/useProfilePosts', () => ({ useProfilePosts: () => ({ posts:state.posts,isLoading:false,isError:false,hasNextPage:true,isFetchingNextPage:false,fetchNextPage:state.next,refetch:vi.fn() }) }));
vi.mock('@/features/review-v2/hooks/usePendingReviews', () => ({ usePendingReviews: () => ({ data: [] }) }));
vi.mock('@/uploads/usePendingPostsForActor', () => ({ usePendingPostsForActor: () => [] }));
vi.mock('@/hooks/feed/usePostCourseContext', () => ({ usePostCourseContext: () => new Map(), resolvePostCourseId: () => null }));
vi.mock('@/hooks/feed/usePostRounds', () => ({
  usePostScoreIds: () => Object.assign(new Map(), { settled: true, fetching: false }),
  usePostRounds: () => Object.assign(new Map(), { settled: true, fetching: false }),
}));
vi.mock('@/hooks/feed/useRoundChainGate', () => ({ useRoundChainGate: () => true }));
vi.mock('@/components/explore-tab-new/courseled/hooks/useCourseCardMeta', () => ({ useCourseCardMeta: () => ({ data: new Map(), isFetched: true }) }));
vi.mock('@/components/explore-tab-new/courseled/hooks/useRoundHoleShapes', () => ({ useRoundHoleShapes: () => null }));
vi.mock('@/features/explore-magazine/useBatchRoundMedals', () => ({ useBatchRoundMedals: () => ({ isSuccess: false }) }));
vi.mock('@/features/explore-magazine/useBatchRoundCompetition', () => ({ useBatchRoundCompetition: () => ({ isSuccess: false }) }));
vi.mock('@/components/topTen/useTenBlocks', () => ({ useTenPostBlocks: () => ({ map: new Map(), settled: true, fetching: false }) }));
vi.mock('@/components/clubhouse/hooks/useClubhouseLikes', () => ({ useClubhouseLikes: () => ({ handleLike: vi.fn(), getActiveLikeState: () => null }) }));
vi.mock('@/components/clubhouse/hooks/useClubhouseFollows', () => ({ useClubhouseFollows: () => ({ handleFollow: vi.fn(), getFollowState: () => null }) }));
vi.mock('@/components/clubhouse/hooks/useClubhouseComments', () => ({ useClubhouseComments: () => ({ commentsOpen: false, openComments: vi.fn(), closeComments: vi.fn(), getCommentCount: () => 0 }) }));
vi.mock('@/components/clubhouse/hooks/useClubhouseShare', () => ({ useClubhouseShare: () => ({ moreOptionsOpen: false, setMoreOptionsOpen: vi.fn(), handleShare: vi.fn(), handleReport: vi.fn(), handleNotInterested: vi.fn() }) }));
vi.mock('@/components/clubhouse/hooks/useActivePostDerived', () => ({ useActivePostDerived: () => ({ activePost: null }) }));
vi.mock('@/components/fullscreen-feed/useViewerEngagement', () => ({ reviewEngagementPost: () => null, useViewerEngagement: () => ({ handleViewerLike: vi.fn(), handleViewerShare: vi.fn(), getViewerLikeState: () => ({ isLiked: false, count: 0 }), getViewerCommentCount: () => 0 }) }));
vi.mock('@/features/comments-v2/LazyCommentsSheetV2', () => ({ LazyCommentsSheetV2: () => null }));
vi.mock('@/components/clubhouse/MoreOptionsDrawer', () => ({ MoreOptionsDrawer: () => null }));
vi.mock('@/components/profile/handicap/whs/sections/round-detail/RoundDetailSheet', () => ({ RoundDetailSheet: () => null }));
vi.mock('@/components/posts-tab/LightCardFeed', () => ({ LightCardFeed: (props: Record<string, unknown>) => { state.feedProps = props; return <div data-light-feed />; } }));
vi.mock('@/lib/openWithOrigin', () => ({ openWithOrigin: vi.fn() }));
vi.mock('@/features/guest/useGuestActionGate', () => ({ gateGuestActionNow: () => false, useGuestActionGate: () => () => false }));
vi.mock('@/stores/reviewSheetStore', () => ({ useReviewSheetStore: () => vi.fn() }));
vi.mock('@/hooks/useReviewerStats', () => ({ useReviewerStats: () => ({ data: null }) }));
vi.mock('@/hooks/useManageableBusinessIds', () => ({ useManageableBusinessIds: () => new Set(), useTeamBusinessIds: () => new Set() }));
vi.mock('@/lib/impressions/useImpressionObserver', () => ({ useImpressionObserver: () => {} }));
vi.mock('@/components/ui/SquircleAvatar', () => ({ SquircleAvatar: () => <span data-avatar /> }));
vi.mock('@/components/feed/FeedActorPicker', () => ({ FeedActorPicker: () => null }));
vi.mock('@/components/likes/LikedByRow', () => ({ LikedByRow: () => null }));
vi.mock('@/components/feed/MediaCarousel', () => ({ MediaCarousel: () => null }));
vi.mock('@/components/feed/InlineVideo', () => ({ InlineVideo: () => null }));
vi.mock('@/components/feed/CourseStatsSheet', () => ({ CourseStatsSheet: () => null }));
vi.mock('@/components/feed/PostCourseBand', () => ({ PostCourseBand: () => null }));
vi.mock('@/components/feed/FeedCommentPreview', () => ({ FeedCommentPreview: () => null }));
vi.mock('@/components/feed/FeedFollowPill', () => ({ FeedFollowPill: () => <span data-follow-pill /> }));
vi.mock('@/components/feed/HeartBurst', () => ({ HeartBurst: () => null }));
vi.mock('@/components/posts/PostOwnerMenu', () => ({ PostOwnerMenu: () => <button type="button" data-owner-menu /> }));
vi.mock('@/features/explore-magazine/ExploreCard', () => ({ ExploreCard: () => null }));
vi.mock('@/features/explore-magazine/FeaturedRoundCard', () => ({ FeaturedRoundCard: () => null }));


vi.mock('@/hooks/useBusinessProfile', () => ({ useBusinessProfile: () => ({data:state.business,isLoading:false,error:null,refetch:vi.fn()}) }));
vi.mock('@/hooks/useBusinessMembership', () => ({ useBusinessMembership: () => ({data:null,isSuccess:true,isError:false}) }));
vi.mock('@/hooks/useBusinessPosts', () => ({useBusinessPostsCount: () => ({data:0}),useBusinessPosts: () => ({data:[]})}));
vi.mock('@/hooks/useBusinessFollow', () => ({useBusinessFollowersCount: () => ({data:0})}));
vi.mock('@/hooks/useBusinessTeam', () => ({useBusinessTeam: () => ({data:[]})}));
vi.mock('@/hooks/useBusinessReviewStats', () => ({useBusinessReviewStats: () => ({data:null})}));
vi.mock('@/hooks/useBusinessClubMemberCount', () => ({useBusinessClubMemberCount: () => ({data:null})}));
vi.mock('@/hooks/useClubRoundsTracked', () => ({useClubRoundsTracked: () => null}));
vi.mock('@/hooks/useFollowState', () => ({useFollowState: () => ({isFollowing:false})}));
vi.mock('@/hooks/useToggleFollow', () => ({useToggleFollow: () => ({mutate:vi.fn()})}));
vi.mock('@/hooks/messaging/useStartConversation', () => ({useStartConversation: () => ({start:vi.fn(),isStarting:false})}));
vi.mock('@/hooks/useHeaderVisibility', () => ({useHideHeader: () => {},useHeaderVisibility: () => ({}),useHeaderVariant: () => ({})}));
vi.mock('@/lib/businessAnalyticsTracking', () => ({trackBusinessProfileVisit:vi.fn(),trackBusinessAction:vi.fn()}));
vi.mock('@/utils/analyticsEvents', () => ({analyticsEvents:{track:vi.fn()}}));
vi.mock('@/utils/median/openExternalUrl', () => ({openExternalUrl:vi.fn()}));
vi.mock('@/lib/toast', () => ({toast:Object.assign(vi.fn(),{success:vi.fn(),error:vi.fn(),warning:vi.fn(),info:vi.fn()})}));
vi.mock('@/lib/business/shareBusinessProfile', () => ({shareBusinessProfile:vi.fn(),withShareSource:(u:string)=>u}));
vi.mock('@/components/business/ClubHowItPlays', () => ({ClubHowItPlays: () => null}));
vi.mock('@/components/business/ClubWhatGolfersSay', () => ({ClubWhatGolfersSay: () => null}));
vi.mock('@/components/business/ClubYouCard', () => ({ClubYouCard: () => null}));
vi.mock('@/components/moderation/ReportSheet', () => ({ReportSheet: () => null}));
vi.mock('@/components/shared/AvatarLightbox', () => ({AvatarLightbox: () => null}));
vi.mock('@/components/common/ScrollToTopGlass', () => ({default: () => null}));
import BusinessProfilePage from '@/pages/BusinessProfilePage';
import { openExternalUrl } from '@/utils/median/openExternalUrl';
import { trackBusinessAction } from '@/lib/businessAnalyticsTracking';
import { toast } from '@/lib/toast';

import { businessPlace,addressTitle,formatPhoneDisplay,websiteDisplay,followSince,followersHeadline,nearbyLead,openingStatus } from '@/lib/business/businessFormat';
import { BusinessProfileHero } from '@/components/business/hero/BusinessProfileHero';
import { BusinessYouCard, BusinessYouContent } from '@/components/business/BusinessYouCard';
import { BusinessNearbyCourses } from '@/components/business/BusinessNearbyCourses';
import { BusinessFollowersCard } from '@/components/business/BusinessFollowersCard';
import { BusinessMentionsRail } from '@/components/business/BusinessMentionsRail';
import { ClubVisiting } from '@/components/business/ClubVisiting';
import { ClubFromTheClub } from '@/components/business/ClubFromTheClub';
import PostsTabContent from '@/components/posts-tab/PostsTabContent';
import { BusinessProfileSkeleton } from '@/components/skeletons/BusinessProfileSkeleton';
import { openWithOrigin } from '@/lib/openWithOrigin';
const NOW=new Date('2026-12-06T09:45:00Z');
const fixture=(over:Partial<BusinessProfile>={}):BusinessProfile=>({ id:'biz',name:'MasterGolf Travel',slug:'mastergolf',category:'Golf Travel',location:null,lat:null,lng:null,club_id:null,club_key:null,club_name:null,address_label:null,address_line1:null,address_line2:null,city:'Tavira',region:'08',postcode:null,country:'Portugal',mapbox_place_id:null,location_precision:null,location_updated_at:null,description:null,website:null,email:null,phone:null,logo_url:null,cover_image_url:null,is_verified:false,is_deleted:false,deleted_at:null,created_at:null,updated_at:null,founded_year:null,booking_url:null,opening_hours:null,social_links:null,amenities:null,show_opening_hours:false,primary_action:null,...over });
function Loc(){return <span data-test-location>{useLocation().pathname}</span>;}
const mount=(ui:React.ReactNode)=>render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter>{ui}<Loc/></MemoryRouter></QueryClientProvider>);
function node(selector:string){ const el=document.querySelector(selector); if(!(el instanceof HTMLElement)) throw new Error(`Missing ${selector}`); return el; }
const heroProps=()=>({name:'MasterGolf Travel',verified:false,placeLine:'Golf travel · Tavira, Portugal',followers:5,posts:2,isFollowing:false,onAvatarTap:vi.fn(),onFollowers:vi.fn(),onPosts:vi.fn(),onFollowToggle:vi.fn(),onMessage:vi.fn(),onOpenCoaching:vi.fn(),renderMore:(trigger:React.ReactElement)=>trigger});
const post=(id:string)=>({id,userId:'me',actorId:'biz',actorType:'business',displayName:'Business',createdAt:'2026-12-05',caption:'',mediaItems:[{id:`m${id}`,type:'image',imageUrl:`/p${id}.jpg`}],isReview:false,likeCount:0}) as FeedPost;
beforeEach(()=>{Object.assign(state,{business:null,viewer:'me',posts:[],feedProps:null,followerGolf:null,mentions:null,nearby:[],members:[],batch:[],circle:[],follows:[],profiles:[],indexes:[],myCoach:null,hcp:null,signals:[]});vi.clearAllMocks();});
afterEach(cleanup);
describe('businessFormat section 2',()=>{
  it.each([
    ['Oxted','ENG','United Kingdom','Oxted, England'],['Tavira','08','Portugal','Tavira, Portugal'],['Deal','Kent','United Kingdom','Deal, Kent'],['Tavira','08','PT','Tavira, Portugal'],['London',null,null,'London'],
    ['St Andrews','SCT','GB','St Andrews, Scotland'],['Cardiff','WLS','UK','Cardiff, Wales'],['Belfast','NIR','United Kingdom','Belfast, Northern Ireland'],['Paris','IDF','FR','Paris, France'],['Kent','Kent',null,'Kent'],[null,null,null,''],
  ])('place %s / %s / %s → %s',(city,region,country,result)=>expect(businessPlace(city,region,country)).toBe(result));
  it.each([
    [{address_label:'RH8 9DZ, Oxted, Surrey, England, United Kingdom',postcode:'RH8 9DZ',country:'United Kingdom'},'Oxted, Surrey'],
    [{address_label:'Urbanização Mato Santo Espírito, 8800-591, Tavira, Portugal',postcode:'8800-591',country:'Portugal'},'Urbanização Mato Santo Espírito, Tavira'],
    [{address_line1:'High Street',city:'Deal'},'High Street, Deal'],[{address_label:'Oxted, ENG, Oxted, UK',country:'UK'},'Oxted'],[{},''],
  ])('address %j',(input,result)=>expect(addressTitle(input)).toBe(result));
  it.each([['+447778352280','07778 352280'],['+351913425090','+351 913 425 090'],['01304612400','01304 612 400'],['02079460000','020 7946 0000'],['+1 (202) 555-0123','+1 202 555 012 3'],['+33123456789','+33 123 456 789'],['555-12','555-12']])('phone %s',(raw,result)=>expect(formatPhoneDisplay(raw)).toBe(result));
  it.each([['https://www.mastergolf.se/','mastergolf.se'],['http://site.com///','site.com'],['site.com','site.com']])('website %s',(raw,result)=>expect(websiteDisplay(raw)).toBe(result));
  it.each([['2026-12-02T12:00:00Z','2 Dec'],['2026-03-10T12:00:00Z','March'],['2025-09-12T12:00:00Z','Sep 2025'],['invalid',''],[null,'']])('follow since %s',(iso,result)=>expect(followSince(iso,NOW)).toBe(result));
  it('London calendar boundary is not browser timezone',()=>expect(followSince('2026-06-01T23:30:00Z',new Date('2026-06-03T12:00:00Z'))).toBe('2 Jun'));
  it.each([[60,'Most'],[59,'Over half'],[50,'Over half'],[49,'49%'],[40,'40%'],[39,'A third'],[30,'A third'],[29,'A quarter'],[23,'A quarter'],[22,'22%']])('headline threshold %i',(count,prefix)=>expect(followersHeadline({b10:count},100,null).title).toBe(`${prefix} play off 10 to 15`));
  it('tie prefers the lower handicap band',()=>expect(followersHeadline({b5:20,b10:20},40,null).largest).toBe('b5'));
  it('same viewer group',()=>expect(followersHeadline({under5:8},10,'under5').lead).toBe("From 10 followers who show their handicap publicly. You're in that group too."));
  it('different viewer group',()=>expect(followersHeadline({under5:8},10,'b20').lead).toBe("From 10 followers who show their handicap publicly. You're in the 20 or more group."));
  it('one public follower',()=>expect(followersHeadline({under5:1},1,null).lead).toBe('From 1 follower who shows their handicap publicly.'));
  it.each([0,1,2,9,10])('nearby Top 100 count %i',n=>{const result=nearbyLead(Array.from({length:n},()=>({isTop100:true}))); expect(result).toBe(n===0?'':`${n===1?'One':n===2?'Two':n===9?'Nine':'10'} ${n===1?'is':'are'} in the clbhouz Top 100.`);});
  it('nearest distance and one decimal retained',()=>expect(nearbyLead([{distanceKm:3},{distanceKm:1.609344}])).toBe('The closest is 1.0 miles away.'));
  it('Top100 and distance combine',()=>expect(nearbyLead([{isTop100:true,distanceKm:1.609344}])).toBe('One is in the clbhouz Top 100. The closest is 1.0 miles away.'));
  it('open today',()=>expect(openingStatus({Sun:{open:'7:00',close:'23:00',closed:false}},NOW)).toEqual({title:'Open today, 7:00–23:00',sub:'Closes at 23:00',todayKey:'Sun'}));
  it('closed today and next weekday',()=>expect(openingStatus({Sun:{open:'',close:'',closed:true},Mon:{open:'8:00',close:'18:00',closed:false}},NOW)).toEqual({title:'Closed today',sub:'Opens Monday at 8:00',todayKey:'Sun'}));
  it('same hours every day',()=>expect(openingStatus(Object.fromEntries(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>[day,{open:'8:00',close:'20:00',closed:false}])),NOW).sub).toBe('Every day'));
  it.each([null,[],{},'bad',{Sun:{open:'8:00'}}])('missing/malformed hours %j',raw=>expect(openingStatus(raw,NOW).title).toBeNull());
});
describe('non-club hero controls',()=>{
  it('visitor business action, follow, message, more',()=>{const p=heroProps();const tap=vi.fn();mount(<BusinessProfileHero {...p} secondAction={{label:'Plan a trip',arrow:true,onTap:tap}}/>);expect([...document.querySelectorAll('[data-biz110-action]')].map(e=>e.getAttribute('data-biz110-action'))).toEqual(['follow','business','message','more']);fireEvent.click(node('[data-biz110-action="follow"]'));fireEvent.click(node('[data-biz110-action="business"]'));fireEvent.click(node('[data-biz110-action="message"]'));expect(p.onFollowToggle).toHaveBeenCalledOnce();expect(tap).toHaveBeenCalledOnce();expect(p.onMessage).toHaveBeenCalledOnce();});
  it('without business action',()=>{mount(<BusinessProfileHero {...heroProps()}/>);expect(document.querySelector('[data-biz110-action="business"]')).toBeNull();});
  it.each([0,1,2,3,4,5,6,7])('team gate bitmask %i',bits=>{const p=heroProps();const team={onInsights:bits&1?vi.fn():undefined,onPost:bits&2?vi.fn():undefined,onEdit:bits&4?vi.fn():undefined};mount(<BusinessProfileHero {...p} team={team}/>);expect(document.querySelector('[data-biz110-action="follow"]')).toBeNull();const expected=[bits&1?'insights':null,bits&2?'post':null,bits&4?'edit':null,'more'].filter(Boolean);expect([...document.querySelectorAll('[data-biz110-action]')].map(e=>e.getAttribute('data-biz110-action'))).toEqual(expected);});
  it.each([false,true])('explicit verification %s',verified=>{mount(<BusinessProfileHero {...heroProps()} verified={verified}/>);expect(!!document.querySelector('[data-testid="identity-verified-tick"]')).toBe(verified);});
  it('zero followers and posts omit social line',()=>{mount(<BusinessProfileHero {...heroProps()} followers={0} posts={0}/>);expect(document.querySelector('[data-biz110-social]')).toBeNull();});
  it('social figures retain their targets',()=>{const p=heroProps();mount(<BusinessProfileHero {...p}/>);fireEvent.click(node('[data-biz110-stat="followers"]'));fireEvent.click(node('[data-biz110-stat="posts"]'));expect(p.onFollowers).toHaveBeenCalledOnce();expect(p.onPosts).toHaveBeenCalledOnce();});
  it.each([-1.8,0,1.2,null])('coaching figures retain null/level/signed values %s',avg=>{const p=heroProps();mount(<BusinessProfileHero {...p} posts={0} coachingResults={{coached:14,n:avg==null?0:14,avg_change:avg}}/>);expect(document.querySelectorAll('[data-coach-tile]')).toHaveLength(2);fireEvent.click(node('[data-coach-tile="coached"]'));fireEvent.click(node('[data-coach-tile="change"]'));expect(p.onOpenCoaching).toHaveBeenCalledTimes(2);expect(node('[data-coach-tile="change"] b').textContent).toBe(avg===null?'—':avg<0?'−1.8':avg>0?'+1.2':'0.0');expect(node('[data-biz110-stat="posts"] b').textContent).toBe('0');});
  it.each([null,{hidden:true,coached:14,n:14},{coached:0,n:0}])('hidden/absent coaching %j',results=>{mount(<BusinessProfileHero {...heroProps()} coachingResults={results as never}/>);expect(document.querySelector('[data-biz110-tiles]')).toBeNull();});
});
describe('page hero booking ownership',()=>{
  it.each(['Hotel / Accommodation','Resort','Restaurant / Cafe','Bar / Pub','Golf Academy','Coach / Instructor','Driving Range','Brand / Manufacturer'])('%s hero opens normalized booking link with tracking',category=>{
    state.business=fixture({category,booking_url:'stay.example/path/'});mount(<BusinessProfilePage/>);
    fireEvent.click(node('[data-biz110-action="business"]'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://stay.example/path/');
    expect(trackBusinessAction).toHaveBeenCalledWith('biz','website','me');
    expect(document.querySelector('[data-visiting-row="book"]')).toBeNull();
  });
  it.each([['Golf Academy','Lesson booking is coming soon.'],['Coach / Instructor','Lesson booking is coming soon.'],['Driving Range','Bay booking is coming soon.']])('%s hero retains Soon toast', (category,message)=>{
    state.business=fixture({category});mount(<BusinessProfilePage/>);fireEvent.click(node('[data-biz110-action="business"]'));
    expect(toast).toHaveBeenCalledWith(message);expect(openExternalUrl).not.toHaveBeenCalled();expect(trackBusinessAction).not.toHaveBeenCalled();
  });
  it.each(['follow','message'])('signed-out %s opens sign-in without sending or booking',action=>{
    state.viewer=null;state.business=fixture({booking_url:'https://booking.test'});mount(<BusinessProfilePage/>);fireEvent.click(node(`[data-biz110-action="${action}"]`));
    expect(node('[data-test-location]').textContent).toBe('/auth');expect(openExternalUrl).not.toHaveBeenCalled();expect(trackBusinessAction).not.toHaveBeenCalled();
  });
  it('signed-out business action opens booking without sign-in',()=>{
    state.viewer=null;state.business=fixture({booking_url:'https://booking.test'});mount(<BusinessProfilePage/>);fireEvent.click(node('[data-biz110-action="business"]'));
    expect(openExternalUrl).toHaveBeenCalledWith('https://booking.test');expect(node('[data-test-location]').textContent).not.toBe('/auth');
  });
});
describe('You and business',()=>{
  it.each([{isTeam:true,isClub:false,viewerId:'me'},{isTeam:false,isClub:true,viewerId:'me'},{isTeam:false,isClub:false,viewerId:undefined}])('ineligible %j',props=>{mount(<BusinessYouCard business={fixture()} {...props}/>);expect(document.querySelector('[data-business-you]')).toBeNull();expect(state.rpc).not.toHaveBeenCalled();});
  it('three rows, index only when returned, overflow foot and profile navigation',()=>{const players=Array.from({length:5},(_,i)=>({user_id:`g${i}`,display_name:`Golfer ${i}`,created_at:'2026-12-02',profile_photo_url:null}));mount(<BusinessYouContent kicker="You and Business" first="Followed" players={players} indexes={{g0:2.8}}/>);expect(document.querySelectorAll('[data-biz110-you-row]')).toHaveLength(3);expect(document.querySelectorAll('[data-biz110-you-index]')).toHaveLength(1);expect(node('[data-biz110-you-more]')).toBeInTheDocument();fireEvent.click(node('[data-biz110-you-row="g0"]'));expect(node('[data-test-location]').textContent).toBe('/profile/g0');});
  it('one followed golfer reads public index in one batch',async()=>{state.circle=['g'];state.follows=[{follower_actor_id:'g',created_at:'2026-12-02'}];state.profiles=[{id:'g',display_name:'Golfer',profile_photo_url:null}];state.indexes=[{user_id:'g',handicap_index:4.5}];mount(<BusinessYouCard isClub={false} viewerId="me" business={fixture()}/>);await waitFor(()=>expect(document.querySelector('[data-biz110-you-index]')).not.toBeNull());expect(state.rpc).toHaveBeenCalledWith('get_visible_handicaps',{p_ids:['g']});expect(state.rpc.mock.calls.filter(c=>c[0]==='get_visible_handicaps')).toHaveLength(1);});
});
describe('nearby and follower rows',()=>{
  it('nearest three sorted, inline Top100, all opens sheet',async()=>{state.nearby=[4,1,3,2].map(n=>({course_id:`c${n}`,course_name:`Course ${n}`,distance_km:n,rating_avg:8.2,review_count:3}));state.members=[{course_id:'c1'}];mount(<BusinessNearbyCourses isClub={false} business={fixture({category:'Hotel / Accommodation',lat:51,lng:0})}/>);await waitFor(()=>expect(document.querySelectorAll('[data-nearby-row]')).toHaveLength(3));expect([...document.querySelectorAll('[data-nearby-row]')].map(e=>e.getAttribute('data-nearby-row'))).toEqual(['c1','c2','c3']);expect(node('[data-nearby-top100]').parentElement).toHaveAttribute('data-nearby-name');fireEvent.click(node('[data-nearby-all]'));await waitFor(()=>expect(node('[data-nearby-sheet]').querySelectorAll('[data-nearby-row]')).toHaveLength(4));});
  it('exactly three nearby courses omit All',async()=>{
    state.nearby=[1,2,3].map(n=>({course_id:`c${n}`,course_name:`Course ${n}`,distance_km:n}));
    mount(<BusinessNearbyCourses isClub={false} business={fixture({category:'Hotel / Accommodation',lat:51,lng:0})}/>);
    await waitFor(()=>expect(document.querySelectorAll('[data-nearby-row]')).toHaveLength(3));expect(document.querySelector('[data-nearby-all]')).toBeNull();
  });
  it.each([true,false])('mix %s keeps courses tappable and figures',async mix=>{state.followerGolf={handicap_count:mix?20:null,bands:mix?{under5:2,b5:4,b10:10,b15:2,b20:2}:null,courses:[{course_id:'c1',name:'Royal Course',rounds:89,golfers:4,thumbnail_image:null}]};mount(<BusinessFollowersCard isClub={false} businessId="biz" viewerId="me"/>);await waitFor(()=>expect(document.querySelector('[data-followers-course]')).not.toBeNull());expect(!!document.querySelector('[data-followers-mix]')).toBe(mix);expect(node('[data-followers-meta] b').textContent).toBe('89');fireEvent.click(node('[data-followers-course]'));expect(node('[data-test-location]').textContent).toBe('/courses/c1');});
  it('malformed followers is suppressed quietly',async()=>{state.followerGolf={courses:'bad'};mount(<BusinessFollowersCard isClub={false} businessId="biz"/>);await waitFor(()=>expect(state.rpc).toHaveBeenCalled());expect(document.querySelector('[data-business-followers]')).toBeNull();});
});
describe('Visiting',()=>{
  it.each([{signals:[]},{signals:['domain']},{signals:['domain','document','presence']}] as Array<{signals:Array<'domain'|'document'|'presence'>}> )('verified signals %j',({signals})=>{state.signals=[...signals];mount(<ClubVisiting nonClub business={fixture({is_verified:true})}/>);expect(!!document.querySelector('[data-visiting-row="verified"] i')).toBe(signals.length>0);fireEvent.click(node('[data-visiting-row="verified"]'));expect(node('[data-test-location]').textContent).toBe('/legal/business-verification');});
  it('bare listing omits contact',()=>{mount(<ClubVisiting nonClub business={fixture()}/>);expect(document.querySelector('[data-club-visiting]')).toBeNull();});
  it('booking appears only in hero, never contact',()=>{mount(<ClubVisiting nonClub business={fixture({booking_url:'https://booking.test',website:'https://www.mastergolf.se/',phone:'+447778352280'})}/>);expect(document.querySelector('[data-visiting-row="book"]')).toBeNull();expect(node('[data-visiting-row="phone"] i').textContent).toBe('07778 352280');expect(node('[data-visiting-row="website"] i').textContent).toBe('mastergolf.se');});
  it.each(['RH8 9DZ, Oxted, Surrey, England, United Kingdom','Urbanização Mato Santo Espírito, 8800-591, Tavira, Portugal'])('precise address %s',address_label=>{mount(<ClubVisiting nonClub business={fixture({address_label,postcode:address_label.startsWith('RH8')?'RH8 9DZ':'8800-591',country:address_label.startsWith('RH8')?'United Kingdom':'Portugal',location_precision:'address',lat:51,lng:0})}/>);expect(node('[data-visiting-row="directions"] b').textContent).not.toContain('United Kingdom');expect(node('[data-visiting-row="directions"] i').textContent).toContain('Directions');});
  it('hours expansion preserves all seven days',()=>{mount(<ClubVisiting nonClub business={fixture({show_opening_hours:true,opening_hours:{Sun:{open:'8:00',close:'20:00',closed:false}}})}/>);fireEvent.click(node('[data-visiting-row="hours"]'));expect(document.querySelectorAll('[data-day]')).toHaveLength(7);});
});
describe('Mentions and Posts',()=>{
  it.each([1,14])('mentions keep server count %i and permalink',async count=>{state.mentions={count,posts:[{post_id:'p',author_id:'g',display_name:'Golfer',media_type:'image',media_url:'/p.jpg',hidden:false}]};mount(<BusinessMentionsRail businessId="biz" viewerId="me" isClub={false}/>);await waitFor(()=>expect(document.querySelector('[data-mention-open]')).not.toBeNull());expect(node('[data-mentions-count]').textContent).toBe(String(count));fireEvent.click(node('[data-mention-open]'));expect(node('[data-test-location]').textContent).toBe('/post/p');});
  it.each([null,{posts:null},{posts:'bad'}])('malformed mentions %j',payload=>{state.mentions=payload;mount(<BusinessMentionsRail businessId="biz" viewerId="me" isClub={false}/>);expect(document.querySelector('[data-business-mentions]')).toBeNull();});
  it.each([false,true])('empty team=%s only team gets Post',team=>{const tap=vi.fn();mount(<ClubFromTheClub businessId="biz" businessName="Business" kicker="Posts" title="From Business" isOwner={team} onPost={team?tap:undefined} postsCount={0}/>);expect(!!document.querySelector('[data-club-feed-post]')).toBe(team);if(team){fireEvent.click(node('[data-club-feed-post]'));expect(tap).toHaveBeenCalledOnce();}expect(document.querySelector('[data-biz110-posts-grid]')).toBeNull();});
  it('six-post preview has no paging and opens loaded media only',()=>{state.posts=Array.from({length:9},(_,i)=>post(String(i)));mount(<PostsTabContent actorType="business" actorId="biz" previewCount={6}/>);expect(document.querySelectorAll('[data-biz110-post]')).toHaveLength(6);expect(state.next).not.toHaveBeenCalled();fireEvent.click(node('[data-biz110-post="0"]'));expect(openWithOrigin).toHaveBeenCalledWith(expect.objectContaining({options:{hasNextPage:false},posts:state.posts.slice(0,6)}));});
  it('See all replaces preview in place and restores existing paging',()=>{state.posts=Array.from({length:9},(_,i)=>post(String(i)));mount(<ClubFromTheClub businessId="biz" businessName="Business" kicker="Posts" title="From Business" isOwner={false} postsCount={9}/>);fireEvent.click(node('[data-biz110-see-all]'));expect(document.querySelector('[data-biz110-posts-grid]')).toBeNull();expect(state.feedProps?.hasNextPage).toBe(true);const near=state.feedProps?.onNearEnd;if(typeof near!=='function')throw new Error('Missing paging');near();expect(state.next).toHaveBeenCalledOnce();expect(node('[data-test-location]').textContent).toBe('/');});
  it('omitted previewCount keeps uncapped feed',()=>{state.posts=Array.from({length:9},(_,i)=>post(String(i)));mount(<PostsTabContent actorType="business" actorId="biz"/>);expect((state.feedProps?.posts as unknown[]).length).toBe(9);});
});

describe('Skeleton and non-club palette',()=>{
  it('loading reserves only the visible hero and first-section lines',()=>{mount(<BusinessProfileSkeleton/>);expect(document.querySelector('[data-business-profile-skeleton]')).not.toBeNull();expect(document.querySelector('[data-fallback-cover]')).not.toBeNull();expect(document.querySelectorAll('.biz110-skeleton-actions > span')).toHaveLength(4);expect(document.querySelectorAll('.biz110-skeleton-head > span')).toHaveLength(3);expect(document.querySelectorAll('.biz110-skeleton .biz110-row')).toHaveLength(3);});
  it('new surfaces render no amber inline values or classes',()=>{mount(<><BusinessProfileHero {...heroProps()}/><BusinessYouContent kicker="You and Business" first="Followed" players={[]} indexes={{}}/><ClubVisiting nonClub business={fixture({is_verified:true})}/><ClubFromTheClub businessId="biz" businessName="Business" kicker="Posts" title="From Business" isOwner={false}/></>);for(const el of document.querySelectorAll('[style],[class]'))expect(`${el.getAttribute('style')??''} ${el.getAttribute('class')??''}`).not.toMatch(/F7931E|amber/i);});
});
