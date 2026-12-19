/** BRIEF_MEMBER_SHOTS_VERTICAL_PAGING — Latest holes owns one page per shot;
 * course rail owns one page per course. HoleWalk/place runs remain horizontal.
 * memberShot captions belong to media items.
 * Latest holes maps the rail snapshot; HoleWalk keeps get_hole_media. Shared
 * hole captions split course title from scored detail, avoiding entrypoint drift.
 * Every caller sets syntheticPosts. Source-post actions resolve media-local ids; synthetic ids never
 * enter real-post requests; real-post and vertical paging behaviour is frozen. */
import { toFeedPosts, type HubRpcRow } from '@/features/watch-v2/utils/toFeedPost';
import type { FeedPost, MediaItem } from '@/components/media-system/types/media';
import { addedMonthLabel } from './addedMonth';
import { holeOrdinal } from './holeWalk';
import { shareCourseName } from '@/lib/courses/shareCourseName';
import { mapRowToFeedPost } from '@/components/media-system/utils/feedMapper';
import type { LatestCourseMedia } from '@/components/courses/browse/LatestCoursesSection';
import { placeShotLabel } from './placeShotLabel';

export interface MemberShotRow {
  id: string;
  course_id: string;
  course_name?: string | null;
  media_type: string;
  media_url: string;
  poster_url?: string | null;
  stream_id?: string | null;
  duration_seconds?: number | null;
  width?: number | null;
  height?: number | null;
  added_at?: string | null;
  member_id?: string | null;
  member_name?: string | null;
  member_avatar_url?: string | null;
  /* BUSINESS AUTHORSHIP: get_hole_media / get_latest_hole_media return the
     business as member_name / member_avatar_url when the shot came from a
     business post, plus these credit columns naming the real actor. The
     credit line keeps reading member_*; the ACTOR fields route taps. */
  credit_actor_type?: 'business' | 'personal' | null;
  credit_actor_id?: string | null;
  credit_is_verified?: boolean | null;
  /* Null on a place shot (get_latest_course_shots). */
  hole_no?: number | null;
  par?: number | null;
  yards?: number | null;
  /* Carried from every tag path; the viewer acts on it only once the
     viewer's batch read confirms the post. */
  source_post_id?: string | null;
  /* get_latest_course_shots only: 'hole' | 'place', and the place id on a place shot. */
  kind?: string | null;
  place?: string | null;
}


const ready = (item: MediaItem) => item.type !== 'video' ||
  (!item.isProcessing && !!(item.hlsUrl || item.mp4Url || item.streamId));
const credit = (name: string | null | undefined, date: string | null | undefined) =>
  [name, addedMonthLabel(date)].filter(Boolean).join(' · ');

function syntheticPost(id: string, courseId: string, courseName: string, displayName: string,
  avatarUrl: string | null | undefined, shots: Array<{ item: MediaItem; date?: string | null }>): FeedPost[] {
  if (!shots.length) return [];
  const newest = shots.reduce<string>((latest, shot) => {
    const date = shot.date ?? '';
    return Number.isFinite(Date.parse(date)) && (!latest || Date.parse(date) > Date.parse(latest)) ? date : latest;
  }, '');
  return [{
    id, userId: '', actorType: 'personal', actorId: '', username: '', displayName,
    avatarUrl: avatarUrl ?? '', isVerified: false, creatorRelation: 'none', caption: '',
    createdAt: newest, mediaItems: shots.map(shot => shot.item),
    likeCount: 0, commentCount: 0, shareCount: 0, review: null, isReview: false,
    isLikedByMe: false, isFollowedByMe: false, courseId, courseName,
    courseThumbnailImage: avatarUrl ?? null,
  }];
}

// H1: rail names and viewer titles share this exact short/variant presentation.
export const shortCoursePart = (name: string) => {
  const { short, variant } = shareCourseName(name);
  return short + (variant ? ` (${variant})` : '');
};
const holeDetail = (row: MemberShotRow) => row.par != null
  ? `Par ${row.par}${row.yards != null ? ` · ${row.yards} yards` : ''}` : undefined;

/** One hole row → one hub row. Exported so the business-credit mapping is
 *  testable without rendering the synthetic carousel. */
export function memberShotToHubRow(row: MemberShotRow, courseName: string, perItemCourse = false): HubRpcRow {
  const creditActorType = row.credit_actor_type ?? 'personal';
  const businessShot = creditActorType === 'business';
  return {
    post_id: row.id, media_id: row.id, post_created_at: row.added_at ?? null,
    post_user_id: row.member_id ?? null,
    post_actor_type: creditActorType,
    post_actor_id: row.credit_actor_id ?? row.member_id ?? null,
    post_status: 'published',
    media_type: row.media_type, media_url: row.media_url, poster_url: row.poster_url ?? null,
    stream_id: row.stream_id ?? null, duration_seconds: row.duration_seconds ?? null,
    width: row.width ?? null, height: row.height ?? null, creator_display_name: row.member_name ?? null,
    /* Business shots carry the business in member_*; mirror it into the
       business_* fields so postAuthor never reads the uploader's creator_*. */
    ...(businessShot ? {
      business_name: row.member_name ?? null,
      business_logo_url: row.member_avatar_url ?? null,
      business_is_verified: row.credit_is_verified ?? null,
    } : {}),
    review_course_id: row.course_id, review_course_name: perItemCourse ? row.course_name ?? '' : courseName,
    like_count: 0, comment_count: 0, share_count: 0,
  };
}

/** One mapping owns ready-video filtering, item ids and hole caption facts. */
function holeShotItems(rows: readonly MemberShotRow[], courseName: string, holeNo: number,
  perItemCourse = false) {
  const readyRows = rows.filter(row => row.media_type !== 'video' || row.duration_seconds != null);
  const hubRows: HubRpcRow[] = readyRows.map(row => memberShotToHubRow(row, courseName, perItemCourse));
  return toFeedPosts(hubRows).flatMap((post, index) => {
    const row = readyRows[index];
    if (!row) return [];
    return post.mediaItems.map(item => ({
      item: { ...item, memberShot: {
        kicker: `The ${holeOrdinal(row.hole_no ?? holeNo)}`,
        title: shortCoursePart(perItemCourse ? row.course_name ?? '' : courseName),
        detail: holeDetail(row),
        credit: credit(row.member_name, row.added_at),
        avatarUrl: row.member_avatar_url ?? null,
        memberName: row.member_name ?? '',
        memberUserId: row.credit_actor_type === 'business' ? null : row.credit_actor_id ?? row.member_id ?? null,
        sourcePostId: row.source_post_id ?? null,
        ...(perItemCourse ? { courseId: row.course_id, courseName: row.course_name ?? '' } : {}),
      } }, date: row.added_at,
    }));
  });
}

/** Preserve get_hole_media / hole-walk order, skipping null-duration videos. */
export function holeShotsToFeedPosts(rows: readonly MemberShotRow[], courseName = '',
  courseId = rows[0]?.course_id ?? '', holeNo = 0, thumbnail?: string | null): FeedPost[] {
  return syntheticPost(`shots:hole:${courseId}:${holeNo}`, courseId, courseName,
    `${courseName} · The ${holeOrdinal(holeNo)}`, thumbnail, holeShotItems(rows, courseName, holeNo));
}

/** The one place presentation: the place's name as the kicker, the short course name as the
 * title and no hole detail, so a place shot is never captioned as a hole. */
function asPlaceShot<T extends { item: MediaItem }>(shot: T, label: string, courseName: string): T {
  return { ...shot, item: { ...shot.item, memberShot: { ...shot.item.memberShot,
    kicker: label, title: shortCoursePart(courseName), detail: undefined,
    credit: shot.item.memberShot?.credit ?? '', memberName: shot.item.memberShot?.memberName ?? '',
    avatarUrl: shot.item.memberShot?.avatarUrl ?? null,
    sourcePostId: shot.item.memberShot?.sourcePostId ?? null,
  } } };
}

/** Place rows arrive with contributor identity resolved by the public-profile
 * read. One place is one ready-only sideways run, never a real post. */
export function placeShotsToFeedPosts(rows: readonly MemberShotRow[], courseName: string,
  courseId: string, place: string, label: string): FeedPost[] {
  const ordered = [...rows].sort((a, b) => Date.parse(b.added_at ?? '') - Date.parse(a.added_at ?? ''));
  const shots = holeShotItems(ordered, courseName, 0).map(shot => asPlaceShot(shot, label, courseName));
  return syntheticPost(`shots:place:${courseId}:${place}`, courseId, courseName, label, null, shots);
}

/** Every ready rail row is one slide, in RPC order; the header follows its course. */
export function latestHolesToFeedPosts(rows: readonly MemberShotRow[]): FeedPost[] {
  return syntheticPost('shots:latest-holes', '', '', 'Latest holes', null,
    holeShotItems(rows, '', 0, true));
}

/** One full-screen page per ready shot in the loaded rail snapshot, RPC order.
 * Brief 222 §3: a place shot (kind 'place') takes the place presentation above. */
export function latestHoleRowsToFeedPosts(rows: readonly MemberShotRow[]): FeedPost[] {
  return rows.flatMap(row => {
    const shots = holeShotItems([row], '', 0, true);
    return syntheticPost(`shots:latest-hole:${row.id}`, '', '', 'Latest holes', null,
      row.kind === 'place' ? shots.map(shot => asPlaceShot(shot, placeShotLabel(row.place), row.course_name ?? '')) : shots);
  });
}

/** Rail placeholders use the gallery mapper and ready filter; full reads only
 * append missing ids, so tile order and the visible slide cannot move. */
export function courseTilesToShotPost(row: Pick<LatestCourseMedia, 'course_id' | 'course_name' | 'tiles'>): FeedPost {
  const shots = row.tiles.flatMap(tile => mapRowToFeedPost({
    post_content: null, post_user_id: '', post_actor_type: 'personal', post_actor_id: '',
    post_status: 'published', source_review_id: null, width: null, height: null, display_order: null,
    creator_username: null, creator_display_name: null, creator_avatar_url: null, creator_is_verified: false,
    business_name: null, business_logo_url: null, business_is_verified: false,
    like_count: 0, comment_count: 0, share_count: 0, review_rating: null,
    review_course_id: row.course_id, review_course_name: row.course_name, review_course_image: null,
    creator_relation: 'none', is_liked_by_me: false, is_followed_by_me: false, engagement_score: 0,
    post_id: tile.post_id, media_id: tile.media_id, media_type: tile.media_type,
    media_url: tile.media_url, poster_url: tile.poster_url, stream_id: tile.stream_id,
    duration_seconds: tile.duration_seconds, post_created_at: tile.created_at,
  }).mediaItems.filter(ready).map(item => ({
    item: { ...item, memberShot: {
      kicker: "Through members' eyes", title: row.course_name,
      courseId: row.course_id, courseName: row.course_name,
      credit: '', memberName: '', avatarUrl: null, sourcePostId: tile.post_id,
    } }, date: tile.created_at,
  })));
  // Keep a typed placeholder even if every tile is processing; open() owns
  // media-less page exclusion and preserves the intended tapped post.
  return syntheticPost(`shots:course:${row.course_id}`, row.course_id, row.course_name,
    row.course_name, null, shots)[0] ?? {
    id: `shots:course:${row.course_id}`, userId: '', actorId: '', actorType: 'personal',
    username: '', displayName: row.course_name, avatarUrl: '', isVerified: false,
    creatorRelation: 'none', caption: '', createdAt: '', mediaItems: [],
    likeCount: 0, commentCount: 0, shareCount: 0, review: null, isReview: false,
    isLikedByMe: false, isFollowedByMe: false, courseId: row.course_id, courseName: row.course_name,
  };
}

/** Preserve Media-tab post-then-media order and the existing ready-source filter. */
export function coursePostsToShotPosts(posts: readonly FeedPost[],
  courseId = posts[0]?.courseId ?? '', courseName = posts[0]?.courseName ?? '',
  thumbnail = posts.find(post => post.courseThumbnailImage)?.courseThumbnailImage): FeedPost[] {
  const shots = posts.flatMap(post => post.mediaItems.filter(ready).map(item => ({
    item: { ...item, memberShot: {
      kicker: "Through members' eyes", title: courseName,
      credit: credit(post.displayName, post.createdAt),
      avatarUrl: post.avatarUrl || null, memberName: post.displayName,
      sourcePostId: post.id,
      memberUserId: post.actorType === 'business' || post.actorType === 'system' ? null : post.userId,
    } }, date: post.createdAt,
  })));
  return syntheticPost(`shots:course:${courseId}`, courseId, courseName, courseName, thumbnail, shots);
}
