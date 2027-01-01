import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSupabaseSession } from '@/hooks/useSupabaseSession';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Tag, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCoursePlaceMedia, type PlaceMedia } from './hooks/useCoursePlaceMedia';
import { CoursePlaceTiles, approvedPlaceGroups } from './CoursePlaceTiles';
import { viewerVisibleShots } from './ReadyShotCover';
import { Head86, Section86 } from '@/components/courses/course-detail/about/lower86Bits';
import '@/components/courses/course-detail/you/you89.css';
import './media92.css';
import { courseTitleName } from '@/features/courses/_shared/courseLabel';
import { everythingTitle, mediaHeadTitle, summaryTiles } from '@/lib/courseMedia/media92Rules';
import { useCourseGallery } from './hooks/useCourseGallery';
import { everythingPosts } from '@/lib/courseMedia/courseGallery';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { PLACE_LABELS } from './ShotTagChoices';
import { fetchOwnMediaSources } from '@/lib/courseMedia/holePhotoData';
import { useQuery } from '@tanstack/react-query';
import type { CoursePlace } from '@/lib/courseMedia/places';
import './media-v2.css';
import { useCourseMedia, type CourseMediaFilter } from './hooks/useCourseMedia';
import './media-v3.css';
import { CourseMediaCanonGrid } from './CourseMediaCanonGrid';
import { buildCourseShotTags } from '@/lib/courseMedia/shotTags';
import ScrollToTopGlass from '@/components/common/ScrollToTopGlass';

import { A } from '@/features/courses/components/holes/analytical/tokens';
import { useCourseHoleAnalysis } from '@/hooks/gam/useCourseHoleAnalysis';
import { useHolePhotoTagging } from './hooks/useHolePhotoTagging';
import { HolePhotoTagDialog } from './HolePhotoTagDialog';
import { AdminHoleTagging } from './AdminHoleTagging';
import { capitalPhotoCount, holeMediaKey, holeSourceUrl, type OwnMediaSource, type HolePhoto } from '@/lib/courseMedia/holePhotoData';
import { HoleWalk } from './HoleWalk';
import { courseWalkHoles, deriveHoleWalk } from '@/lib/courseMedia/holeWalk';
import type { FeedPost } from '@/components/media-system/types/media';
import { useQueryClient } from '@tanstack/react-query';
import { useMediaUpload } from '@/uploads/hooks/useMediaUpload';
import { HoleKnownPhotoPath, HolePhotoBatchPath } from './HolePhotoFastPaths';
import { prepareHolePhoto, submitLibraryHolePhoto, submitLibraryHoleVideo, libraryHoleVideoError } from '@/lib/courseMedia/holePhotoData';
import { uploadVideoResilient } from '@/uploads/resilientVideoUpload';
import { pollStreamMetadata } from '@/utils/pollStreamMetadata';
import { orderedBatch, type BatchPhoto } from '@/lib/courseMedia/holePhotoBatch';
import { holePhotoErrorMessage } from '@/lib/courseMedia/holePhotoError';
import { coursePhotoState } from '@/lib/courseMedia/emptyStates';
import { memberTagConfirmation } from '@/lib/courseMedia/holeTagConfirmation';
import { toast } from 'sonner';
import { CoursePhotoRetagPicker, CourseMediaNoShots, CourseMediaNotLive } from './CourseMediaEmptyStates';
import { useAddShotFlow } from './CourseMediaAddShot';
import { linkedGalleryFilter } from '@/lib/courseMedia/courseGallery';
import { gateGuestActionNow } from '@/features/guest/useGuestActionGate';

interface CourseMediaTabNewProps {
  courseId: string;
  courseName?: string;
}

const CourseMediaTabNew: React.FC<CourseMediaTabNewProps> = ({ courseId, courseName }) => {
  const { t } = useTranslation(['courses']);
  const { user } = useSupabaseSession();
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<CourseMediaFilter>('all');
  // Same analysis source as About/You; empty available analysis falls back only in Media.
  const analysis = useCourseHoleAnalysis(user ? courseId : undefined);
  const walkHoles = courseWalkHoles(analysis.data);
  const knownHoles = walkHoles ? [...walkHoles.holes].sort((a, b) => a.hole_no - b.hole_no).map(hole => hole.hole_no) : null;
  const tagging = useHolePhotoTagging(courseId, user?.id, knownHoles);
  const places = useCoursePlaceMedia(courseId, user?.id);
  const placeOnlySources = useQuery({ queryKey: ['own-course-photo-sources', courseId, user?.id], enabled: !!user && analysis.isSuccess && !knownHoles, queryFn: () => user ? fetchOwnMediaSources(courseId, user.id) : Promise.resolve([]) });
  const sources = knownHoles ? tagging.sources : placeOnlySources;
  const tagsReady = tagging.ready || (!knownHoles && sources.isSuccess && places.tags.isSuccess);

  const [tagPost, setTagPost] = useState<FeedPost | null>(null);
  const [addHole, setAddHole] = useState<number | null>(null);
  const [batch, setBatch] = useState<(BatchPhoto & Partial<OwnMediaSource>)[] | null>(null);
  const [retagPhoto, setRetagPhoto] = useState<HolePhoto | null>(null);
  // Route focus is consumed once after both reads settle; HoleWalk owns shot fallback.
  const [searchParams] = useSearchParams();
  const deepLinkFocused = useRef(false);
  const linkedHole = searchParams.get('hole');
  const linkedShot = searchParams.get('shot');
  // Grid Share links carry ?filter=; consumed once with the same deep-link gate as ?shot=.
  const rawLinkedFilter = searchParams.get('filter');
  const linkedFilter = linkedGalleryFilter(rawLinkedFilter);
  const [fastPending, setFastPending] = useState(false);
  const [fastError, setFastError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const cache = useQueryClient();
  const uploader = useMediaUpload();

  const {
    posts,
    postsForFullscreen,
    mediaCounts,
    countsReady,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
    resetSeen,
  } = useCourseMedia({
    userId: user?.id,
    courseId,
    filter: activeFilter,
  });

  const handleFilterChange = (filter: CourseMediaFilter) => {
    setActiveFilter(filter);
    resetSeen();
  };

  useEffect(() => {
    if (countsReady && !(mediaCounts.photos > 0 && mediaCounts.videos > 0) && activeFilter !== 'all') handleFilterChange('all');
  }, [countsReady, mediaCounts.photos, mediaCounts.videos, activeFilter]);

  const gridRef = React.useRef<HTMLDivElement>(null);
  // Untagged identity matches the tag store: raw canonical URL or stream-UID key.
  const combinedTaggedUrls = new Set(tagging.taggedUrls);
  for (const row of places.tags.data ?? []) {
    if (row.user_id !== user?.id) continue;
    combinedTaggedUrls.add(row.media_url);
    combinedTaggedUrls.add(holeMediaKey({ url: row.media_url, mediaType: row.media_type, streamId: row.stream_id }));
  }
  const isTaggedSource = (source: OwnMediaSource) => combinedTaggedUrls.has(source.url) || combinedTaggedUrls.has(holeMediaKey(source));
  const untaggedCount = tagsReady && places.tags.isSuccess ? (sources.data ?? []).filter(source => !isTaggedSource(source)).length : null;
  const ownOptions = (sources.data ?? []).filter(source => !isTaggedSource(source)).map(source => source.url);
  const findSource = (url: string) => sources.data?.find(s => s.url === url);
  const tagPlace = async (url: string, place: CoursePlace) => {
    const source = findSource(url); if (!source) throw new Error('This shot is not yours at this course.');
    const row = await places.submit.mutateAsync({ source, place });
    void analyticsEvents.track('media_place_tag', { place, course_id: courseId }); return row;
  };
  const removePlace = async (row: PlaceMedia) => { await places.remove.mutateAsync({ row }); void analyticsEvents.track('media_place_untag', { place: row.place, course_id: courseId }); };
  const sourcePost = (url: string): FeedPost => {
    const source = sources.data?.find(s => s.url === url);
    const found = posts.find(post => post.userId === user?.id && holeSourceUrl(post.mediaItems[0]) === url);
    if (found && !source) return found;
    return { id: url, userId: user?.id ?? '', actorType: 'personal', actorId: user?.id ?? '', username: '', displayName: '', avatarUrl: '', isVerified: false, creatorRelation: 'none', caption: '', mediaItems: [{ id: url, type: source?.mediaType ?? 'image', imageUrl: url, streamId: source?.streamId ?? undefined, thumbnailUrl: source?.posterUrl ?? undefined, duration: source?.durationSeconds ?? undefined, width: source?.width ?? 0, height: source?.height ?? 0 }], createdAt: source?.createdAt ?? '', likeCount: 0, commentCount: 0, shareCount: 0, review: null, isReview: false, isLikedByMe: false, isFollowedByMe: false };
  };
  const startTag = (post: FeedPost) => { setAddHole(null); tagging.submit.reset(); setTagPost(post); };
  const addFirst = (hole: number) => { if (gateGuestActionNow('photo', { firstName: courseName ?? undefined })) return; tagging.submit.reset(); setFastError(null); setAddHole(hole); setTagPost(null); }; // Brief 288
  const tagKnown = async (url: string) => {
    if (addHole == null) return;
    setFastPending(true); setFastError(null);
    try { await tagging.submit.mutateAsync({ post: sourcePost(url), hole: addHole }); setAddHole(null); }
    catch (error) { console.error('[hole-tag] failed', error); const video = sources.data?.find(s => s.url === url)?.mediaType === 'video'; setFastError(holePhotoErrorMessage(error, `The ${video ? 'video' : 'photo'} could not be tagged. The tag was not saved.`, video ? 'video' : 'image')); }
    finally { setFastPending(false); }
  };
  const tagLibrary = async (file: File, hole = addHole) => {
    if (hole == null || !knownHoles || !user || fastPending) return;
    const video = !file.type.startsWith('image/');
    if (video) {
      const validationError = libraryHoleVideoError(file);
      if (validationError) { setFastError(validationError); return; }
    }
    setFastPending(true); setFastError(null);
    setUploadProgress(video ? 0 : null);
    try {
      if (video) {
        // Mirror the review controller's completion adapter, not its control
        // promise: resilient upload resolves controls before bytes finish.
        const streamId = await new Promise<string>((resolve, reject) => {
          uploadVideoResilient({ file,
            onProgress: (loaded, total) => setUploadProgress(total > 0 ? Math.round((loaded / total) * 100) : 0),
            onSuccess: resolve, onError: reject,
          }).catch(reject);
        });
        await submitLibraryHoleVideo(file, streamId, courseId, user.id, hole, knownHoles);
        void pollStreamMetadata(streamId).then(() => cache.invalidateQueries({ queryKey: ['hole-photo-tags', courseId, user.id] })).catch(() => {});
      } else {
        const uploaded = await uploader.upload(file, { bucketType: 'clbhouz-course-images', destination: 'r2' });
        if (!uploaded.success || !uploaded.mediaUrl) throw new Error('Upload failed');
        await submitLibraryHolePhoto(file, uploaded.mediaUrl, courseId, user.id, hole, knownHoles);
      }
      setAddHole(null);
      await cache.invalidateQueries({ queryKey: ['hole-photo-tags', courseId, user.id] });
      await cache.invalidateQueries({ queryKey: ['course-media-counts', courseId] });
      await cache.invalidateQueries({ queryKey: ['course-media-feed', courseId] });
    } catch (error) { console.error('[hole-tag] failed', error); setFastError(video ? 'The video could not be uploaded. Nothing was saved.' : holePhotoErrorMessage(error)); }
    finally { setFastPending(false); setUploadProgress(null); }
  };
  const beginBatch = async () => {
    if (!sources.isSuccess) return;
    setFastPending(true); setFastError(null);
    try {
      const photos = await Promise.all(sources.data.filter(photo => !isTaggedSource(photo)).map(async photo => ({ ...photo, exif: (await prepareHolePhoto(photo.url)).exif })));
      if (photos.length) setBatch(orderedBatch(photos));
    } catch { setFastError('The photos or videos could not be prepared for tagging. No tags were saved.'); }
    finally { setFastPending(false); }
  };
  const authors = new Map(posts.filter(post => post.actorType === 'personal' && post.displayName).map(post => [post.userId, post.displayName]));
  // Loaded zero is a fact; default/loading zero is not State B or C.
  const photoState = countsReady && analysis.isSuccess && analysis.data
    ? coursePhotoState(mediaCounts.total > 0 || (tagging.tags.data ?? []).some(row => row.status === 'approved') || (places.tags.data ?? []).some(row => row.status === 'approved'), walkHoles != null)
    : null;
  // The member's own non-rejected tags, one entry per tag, so confirmations can
  // say "your second tag on the 9th" (BRIEF_HOLE_TAG_BATCH_V3).
  const ownHoleTags = user ? (tagging.tags.data ?? []).filter(row => row.user_id === user.id && row.status !== 'rejected').map(row => row.hole_no) : [];
  const addShot = useAddShotFlow({ courseId, memberId: user?.id, knownHoles, ownHoleTags });
  const hasTags = (tagging.tags.data ?? []).some(row => row.status === 'approved') || (places.tags.data ?? []).some(row => row.status === 'approved');
  // Public approved tags belong to the shot, not the viewer. Place rows are
  // inserted first so an approved hole tag wins when both exist for one shot.
  const shotTags = useMemo(
    () => buildCourseShotTags(tagging.tags.data ?? [], places.tags.data ?? [], walkHoles?.holes ?? []),
    [places.tags.data, tagging.tags.data, walkHoles],
  );
  // Brief 62 addendum §B: Everything = gallery shot set; tag-only extras add to the server counts.
  const everything = useMemo(() => everythingPosts(posts, tagging.tags.data ?? [], places.tags.data ?? [], courseId, courseName ?? '', user?.id, activeFilter === 'photos' || activeFilter === 'videos' ? activeFilter : 'all'), [posts, tagging.tags.data, places.tags.data, courseId, courseName, user?.id, activeFilter]);
  const shownCounts = useMemo(() => {
    const extra = everythingPosts([], tagging.tags.data ?? [], places.tags.data ?? [], courseId, courseName ?? '', user?.id).filter(post => {
      const key = holeMediaKey(post.mediaItems[0]);
      return !posts.some(row => row.mediaItems.some(item => holeMediaKey(item) === key));
    });
    const videos = extra.filter(post => post.mediaItems[0]?.type === 'video').length;
    return { photos: mediaCounts.photos + extra.length - videos, videos: mediaCounts.videos + videos, total: mediaCounts.total + extra.length };
  }, [posts, tagging.tags.data, places.tags.data, courseId, courseName, user?.id, mediaCounts]);
  const openGallery = useCourseGallery({ courseId, courseName: courseName ?? '', userId: user?.id,
    holes: walkHoles?.holes ?? [], scored: walkHoles?.scored ?? false,
    holeTags: tagging.tags.data ?? [], placeTags: places.tags.data ?? [], pagePosts: posts,
    tagsReady: tagging.tags.isSuccess && places.tags.isSuccess });
  useEffect(() => {
    if (deepLinkFocused.current || !linkedShot && !linkedHole && !rawLinkedFilter || !tagging.tags.isSuccess || !places.tags.isSuccess || !analysis.isSuccess) return;
    if (linkedHole && !knownHoles?.includes(Number(linkedHole))) return;
    deepLinkFocused.current = true;
    const origin = gridRef.current ?? document.querySelector<HTMLElement>('.hole-walk');
    void openGallery(linkedHole ? 'holes' : linkedFilter ?? 'all', linkedShot ?? undefined, origin, 'deep-link', linkedHole ? Number(linkedHole) : undefined);
  }, [linkedHole, linkedShot, rawLinkedFilter, linkedFilter, tagging.tags.isSuccess, places.tags.isSuccess, analysis.isSuccess, knownHoles, openGallery]);

  const titleName = courseTitleName(courseName ?? '') ?? 'this course';
  const noShots = photoState === 'B' || photoState === 'C';
  const headTitle = mediaHeadTitle(!user ? 'signedOut' : noShots ? 'none' : 'shots', titleName);
  const head = (lede: string | null) => <header className="media-v2-top">
    <Head86 kicker={t('media.v2.kicker', { defaultValue: "Through members' eyes" })} title={t(noShots && user ? 'media.empty.headTitleNone' : 'media.empty.headTitle', { course: titleName, defaultValue: headTitle })} />
    {lede && <p className="cp86-lede">{lede}</p>}
  </header>;

  if (!user) {
    return (
      <div className="animate-in fade-in duration-200 flex flex-col" style={{ background: A.CANVAS, minHeight: '100%' }}>
        {head(t('media.signedOutSub', { defaultValue: 'By hole and around the club, from golfers who have played it.' }))}
        <section className="yt89-cta" data-media-signed-out>
          <h3>{t('courses:media.signInTitle', { defaultValue: 'Sign in to see the shots.' })}</h3>
          <p>{t('courses:media.signInBody', { defaultValue: 'Photos and videos from golfers who’ve played here.' })}</p>
          <div className="yt89-btns"><button type="button" className="yt89-btn yt89-solid" onClick={() => navigate('/auth')}>{t('courses:media.signInCta', { defaultValue: 'Sign in' })}</button></div>
        </section>
      </div>
    );
  }

  // Brief 92 §11: bones in the final shape until counts and the hole analysis settle; any error falls through.
  if ((!countsReady || analysis.isPending === true) && !isError && !analysis.isError) {
    return (
      <div className="animate-in fade-in duration-200 flex flex-col" style={{ background: A.CANVAS, minHeight: '100%' }}>
        <div className="md92-shell" aria-busy="true" data-media-shell>
          <div className="md92-shell-head"><div className="md92-bone" style={{ width: '46%', height: 11 }} /><div className="md92-bone" style={{ width: '72%', height: 20 }} /></div>
          <div className="md92-shell-tiles" data-shell-tiles><i /><i /><i /></div>
          <div className="md92-shell-head" style={{ marginTop: 34 }}><div className="md92-bone" style={{ width: '30%', height: 11 }} /><div className="md92-bone" style={{ width: '62%', height: 20 }} /></div>
          <div className="md92-shell-rail" data-shell-rail><i /><i /><i /></div>
          <div className="md92-shell-grid"><i style={{ height: 220 }} /><i style={{ height: 150 }} /></div>
        </div>
      </div>
    );
  }

  const placeGroups = approvedPlaceGroups(places.tags.data ?? [], user.id);
  const tileWalk = walkHoles ? deriveHoleWalk(walkHoles.holes, viewerVisibleShots(tagging.tags.data ?? [], user.id)) : null;
  const tiles = countsReady && shownCounts.total > 0 && !noShots ? summaryTiles({
    counts: shownCounts, walk: tileWalk, holesTotal: walkHoles?.holes.length ?? 0,
    groups: placeGroups.map(group => PLACE_LABELS[group.id]),
  }) : null;
  const lede = noShots ? t('media.empty.headSubNone', { defaultValue: 'Photos and videos from members, by hole and around the club, start with one.' })
    : hasTags ? t('media.empty.headSub', { defaultValue: 'By hole and around the club. Tap any shot to open it.' }) : null;
  const filterOptions = [
    { id: 'all' as const, label: t('media.v3.all', { defaultValue: 'All' }), value: shownCounts.total },
    { id: 'photos' as const, label: t('media.v3.photos', { defaultValue: 'Photos' }), value: shownCounts.photos },
    { id: 'videos' as const, label: t('media.v3.videos', { defaultValue: 'Videos' }), value: shownCounts.videos },
  ];

  return (
    <div className="animate-in fade-in duration-200 flex flex-col" style={{ background: A.CANVAS, minHeight: '100%' }}>
      {head(lede)}
      {tiles && <div className="cp86-tiles md92-tiles" data-media-tiles>{tiles.map(tile => <div key={tile.key} className="cp86-tile" data-media-tile={tile.key}><b>{tile.value}</b><span>{tile.label}</span><small>{tile.small}</small></div>)}</div>}
      {noShots && <CourseMediaNoShots courseName={courseName} hasHoles={photoState === 'B'} onAdd={addShot.open} />}
      {!noShots && walkHoles && tagging.tags.isSuccess && <HoleWalk available viewerId={user?.id} holes={walkHoles.holes} scored={walkHoles.scored} rows={tagging.tags.data ?? []} totalMedia={mediaCounts.total} onAddFirst={addFirst} onChooseFirst={addShot.open} onOpen={(hole, origin, entry) => { void openGallery('holes', undefined, origin, entry, hole); }} />}
      {photoState === 'A' && <p className="cp86-said" data-media-no-rounds>Nobody has logged a round at {titleName}, so clbhouz does not yet know its holes. <b>The first tracked round here opens the hole walk.</b></p>}
      {!noShots && <CoursePlaceTiles viewerId={user?.id} rows={places.tags.data ?? []} onOpen={(place, rows, origin) => { void openGallery(place, rows[0]?.id, origin, 'place-card'); }} />}
      {!noShots && countsReady && mediaCounts.total > 0 && tagging.tags.isSuccess && places.tags.isSuccess && !hasTags && <section className="yt89-cta media-v2-unsorted">
        <h3>{t('media.v2.unsortedTitle', { defaultValue: "Sort them by hole or by place." })}</h3>
        <p>{t('media.v2.unsortedBody', { defaultValue: "Tag a shot to a hole, the clubhouse, the food, the practice ground or anything else, and this page builds itself." })}</p>
        <div className="yt89-btns"><button type="button" className="yt89-btn yt89-solid media-v2-primary" disabled={fastPending} onClick={() => untaggedCount ? void beginBatch() : addShot.open()}>{untaggedCount ? t('media.v2.tagYour', { count: untaggedCount, defaultValue: untaggedCount === 1 ? "Tag your 1 shot" : `Tag your ${untaggedCount} shots` }) : t('media.v2.add', { defaultValue: "Add a photo or video" })}</button></div>
      </section>}
      {countsReady && mediaCounts.total > 0 && !noShots && <Section86 testId="media-everything"><div className="media-v3-everything media-v2-head" data-media-everything>
        <Head86 kicker={t('media.v2.everything', { defaultValue: 'Everything' })} title={everythingTitle({ hasTags, filter: activeFilter, counts: shownCounts })}
          meta={<button type="button" className="media-v3-add" aria-label={t('media.v3.add', { defaultValue: 'Add a photo or video' })} onClick={addShot.open}><Plus size={17} strokeWidth={2.4} /></button>} />
      </div>
      {mediaCounts.photos > 0 && mediaCounts.videos > 0 && <div className="media-v3-filters"><div className="md92-seg" role="tablist" aria-label={t('media.v3.filters', { defaultValue: 'Media filters' })}>
        {filterOptions.map(option => <button key={option.id} type="button" role="tab" aria-selected={activeFilter === option.id} aria-label={`${option.label} ${option.value}`} onClick={() => handleFilterChange(option.id)}>{option.label}<em>{option.value.toLocaleString('en-GB')}</em></button>)}
      </div></div>}
      </Section86>}
      {tagsReady && untaggedCount != null && untaggedCount > 0 && (
        <section>
          <Button variant="ghost" className="media-v2-untagged" disabled={fastPending || !sources.isSuccess} onClick={beginBatch}>
            <span className="md92-ti" aria-hidden="true"><Tag size={15} /></span>
            <span className="md92-tx"><b>{t('media.v2.ownCount', { count: untaggedCount, defaultValue: `${untaggedCount} of yours` })} {t('media.v2.untagged', { count: untaggedCount, defaultValue: untaggedCount === 1 ? "isn’t tagged yet" : "aren’t tagged yet" })}</b><span>{t('media.v2.untaggedSub', { defaultValue: 'Tag them to a hole or a place and they join the walk.' })}</span></span>
            <span className="md92-go">{t('media.v2.tagThem', { defaultValue: "Tag them" })}<span aria-hidden="true"> ›</span></span>
          </Button>
          {fastError && addHole == null && <p role="alert" className="text-sm">{fastError}</p>}
        </section>
      )}
      <AdminHoleTagging key={courseId} courseId={courseId} knownHoles={knownHoles} />
      {!noShots && <div className="media-v3-grid"><CourseMediaCanonGrid
        ref={gridRef}
        posts={everything}
        onOpenGallery={(post, origin) => { const item = post.mediaItems[0]; void openGallery('all', item?.id, origin, 'everything', undefined, item ? holeMediaKey(item) : undefined); }}
        postsForFullscreen={postsForFullscreen}
        isLoading={isLoading}
        isError={isError}
        hasNextPage={hasNextPage ?? false}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
        refetch={refetch}
        courseName={courseName}
        courseId={courseId}
        shotTags={shotTags}
        tagging={tagsReady && user ? { memberId: user.id, holeCount: knownHoles?.length ?? 1, taggedUrls: combinedTaggedUrls, taggedHoles: new Map((tagging.tags.data ?? []).filter(row => row.status === 'approved' && row.user_id === user.id).map(row => [row.media_url, row.hole_no])), onTag: startTag } : undefined}
      /></div>}
      <CourseMediaNotLive rows={tagging.tags.data ?? []} memberId={user.id} courseId={courseId} onRetag={knownHoles && knownHoles.length > 0 ? row => { tagging.retag.reset(); setRetagPhoto(row); } : undefined} />
      {retagPhoto && knownHoles && <CoursePhotoRetagPicker key={retagPhoto.id} row={retagPhoto} knownHoles={knownHoles} pending={tagging.retag.isPending} error={tagging.retag.error ? holePhotoErrorMessage(tagging.retag.error, `The ${retagPhoto.media_type === 'video' ? 'video' : 'photo'} could not be retagged. The new tag was not saved.`) : null} onClose={() => setRetagPhoto(null)} onSubmit={hole => tagging.retag.mutate({ row: retagPhoto, hole }, { onSuccess: () => setRetagPhoto(null) })} />}


      {addHole != null && <HoleKnownPhotoPath hole={addHole} photos={ownOptions} sources={sources.data} pending={fastPending} uploadProgress={uploadProgress} error={fastError} onChoose={tagKnown} onLibrary={tagLibrary} onClose={() => { setAddHole(null); }} />}
      {addShot.node}
      {batch && <HolePhotoBatchPath photos={batch} knownHoles={knownHoles ?? []} existingPlaceTags={(places.tags.data ?? []).filter(row => row.user_id === user.id)} onTagPlace={tagPlace} onRemovePlace={removePlace} existingHoleTags={ownHoleTags} onClose={() => setBatch(null)} onTag={(url, hole) => tagging.submit.mutateAsync({ post: sourcePost(url), hole })} onRemove={row => tagging.remove.mutateAsync({ row })} />}
      {tagPost && (
        <HolePhotoTagDialog key={addHole == null ? tagPost.mediaItems[0]?.id : `add-${addHole}`} imageUrl={holeSourceUrl(tagPost.mediaItems[0])} mediaSource={sources.data?.find(s => s.url === holeSourceUrl(tagPost.mediaItems[0]) || holeMediaKey(s) === holeMediaKey(tagPost.mediaItems[0]))} mediaSources={sources.data}
          initialHole={addHole} imageOptions={addHole == null ? undefined : ownOptions} onImageChange={url => setTagPost(sourcePost(url))}
          holeCount={knownHoles?.length ?? 0} knownHoleNumbers={knownHoles ?? []}
          initialPlaceTag={(places.tags.data ?? []).find(row => row.user_id === user.id && holeMediaKey({ url: row.media_url, mediaType: row.media_type, streamId: row.stream_id }) === holeMediaKey(tagPost.mediaItems[0]))}
          onSubmitPlace={place => { void tagPlace(holeSourceUrl(tagPost.mediaItems[0]), place).then(() => { setTagPost(null); toast(t('media.v2.taggedPlace', { label: PLACE_LABELS[place], defaultValue: `Tagged to ${PLACE_LABELS[place]}.` })); }).catch(() => {}); }}
          onRemovePlace={row => { void removePlace(row).catch(() => {}); }}
          pending={tagging.submit.isPending || places.submit?.isPending || places.remove?.isPending}
          error={places.submit?.error || places.remove?.error ? holePhotoErrorMessage(places.submit?.error ?? places.remove?.error, 'The tag could not be saved. Nothing was changed.') : tagging.submit.error ? holePhotoErrorMessage(tagging.submit.error, `The ${tagPost.mediaItems[0]?.type === 'video' ? 'video' : 'photo'} could not be tagged. The tag was not saved.`, tagPost.mediaItems[0]?.type === 'video' ? 'video' : 'image') : null}
          onClose={() => setTagPost(null)}
          onSubmit={hole => tagging.submit.mutate({ post: tagPost, hole }, { onSuccess: () => { const count = ownHoleTags.filter(h => h === hole).length + 1; setTagPost(null); toast(memberTagConfirmation(hole, count)); } })} />
      )}
      <ScrollToTopGlass />
    </div>
  );
};

export default CourseMediaTabNew;
