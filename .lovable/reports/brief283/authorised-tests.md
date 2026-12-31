# Brief 283 — authorised test changes

Patch commit: `99c3b4220a`. Required commit diff check printed nothing.

Baseline: **1,276 files / 17,128 tests**, including Phase 4 continuation’s eight tests. New `brief283.test.tsx` adds T1–T12: expected **1,277 files / 17,140 tests**. No existing case deleted or renamed; all existing file case counts unchanged.

Only Brief 277 T16’s provider assertion changes: `expect(read(f)).toContain('<FeedPostStampsProvider posts={posts} viewerId={currentUserId} stamps={heldStamps}>')`, so it checks host-supplied held stamps.

The four other existing files only gain the explicitly supplied complete late-read result mock fields; their assertions remain unchanged. Profile’s mocks additionally expose the existing golf-context state and new Top 100 read. Every authorised diff is quoted below. No other existing tests or KNOWN lists changed.

## brief277.test.tsx

```diff
diff --git a/src/test/brief277.test.tsx b/src/test/brief277.test.tsx
index cdb14ce45f..276bb9837d 100644
--- a/src/test/brief277.test.tsx
+++ b/src/test/brief277.test.tsx
@@ -237,7 +237,7 @@ describe('Brief 277 source', () => {
     expect(css).not.toMatch(/font-weight: (300|800|900)/);
   });
   it('T16 both feeds mount the stamps; a passport link opens on anyone\'s profile, other honour links stay the owner\'s', () => {
-    for (const f of ['components/feed/CardFeed.tsx', 'components/posts-tab/LightCardFeed.tsx']) expect(read(f)).toContain('<FeedPostStampsProvider posts={posts} viewerId={currentUserId}>');
+    for (const f of ['components/feed/CardFeed.tsx', 'components/posts-tab/LightCardFeed.tsx']) expect(read(f)).toContain('<FeedPostStampsProvider posts={posts} viewerId={currentUserId} stamps={heldStamps}>');
     const page = read('pages/ProfilePageV2.tsx');
     expect(page).toContain('const passportLink = !!honourIntent && isCollectionTop100Honour(honourIntent.kind, honourIntent.scope);');
     expect(page.match(/isSelf \|\| passportLink \? honourIntent : null/g)?.length).toBe(2);
```

## ownPostsInFeed131.test.tsx

```diff
diff --git a/src/test/ownPostsInFeed131.test.tsx b/src/test/ownPostsInFeed131.test.tsx
index 349efe6ea3..f6dbe237ba 100644
--- a/src/test/ownPostsInFeed131.test.tsx
+++ b/src/test/ownPostsInFeed131.test.tsx
@@ -23,7 +23,7 @@ vi.mock('@/components/feed/FeedCard', () => ({
   ),
 }));
 vi.mock('@/components/feed/HomeRail', () => ({ HomeRail: ({ kind }: any) => <div data-testid={`home-rail-${kind}`} /> }));
-vi.mock('@/hooks/feed/useFeedCommentPreview', () => ({ useFeedCommentPreview: () => ({ map: new Map() }) }));
+vi.mock('@/hooks/feed/useFeedCommentPreview', () => ({ useFeedCommentPreview: () => ({ map: new Map(), isSettled: () => true }) }));
 vi.mock('@/hooks/feed/usePostGolfTags', () => ({ usePostGolfTags: () => ({ withByPost: new Map(), slideTags: new Map() }) }));
 vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'u1' } }) }));
 vi.mock('@/components/media-system/utils/feedMapper', async (importOriginal) => ({
```

## ownSeen139.test.tsx

```diff
diff --git a/src/test/ownSeen139.test.tsx b/src/test/ownSeen139.test.tsx
index d1bcfa9503..7bc671f69b 100644
--- a/src/test/ownSeen139.test.tsx
+++ b/src/test/ownSeen139.test.tsx
@@ -23,7 +23,7 @@ vi.mock('@/components/feed/FeedCard', () => ({
   ),
 }));
 vi.mock('@/components/feed/HomeRail', () => ({ HomeRail: ({ kind }: any) => <div data-testid={`home-rail-${kind}`} /> }));
-vi.mock('@/hooks/feed/useFeedCommentPreview', () => ({ useFeedCommentPreview: () => ({ map: new Map() }) }));
+vi.mock('@/hooks/feed/useFeedCommentPreview', () => ({ useFeedCommentPreview: () => ({ map: new Map(), isSettled: () => true }) }));
 vi.mock('@/hooks/feed/usePostGolfTags', () => ({ usePostGolfTags: () => ({ withByPost: new Map(), slideTags: new Map() }) }));
 vi.mock('@/context/ActiveActorContext', () => ({ useActiveActor: () => ({ activeActor: { type: 'personal', id: 'u1' } }) }));
 vi.mock('@/components/media-system/utils/feedMapper', async (importOriginal) => ({
```

## profileFeedInViewGate.test.tsx

```diff
diff --git a/src/test/profileFeedInViewGate.test.tsx b/src/test/profileFeedInViewGate.test.tsx
index 3d5b98580d..476e31f61e 100644
--- a/src/test/profileFeedInViewGate.test.tsx
+++ b/src/test/profileFeedInViewGate.test.tsx
@@ -30,13 +30,14 @@ vi.mock('@/perf/vperf', () => ({
   vperfSupersede: vi.fn(),
   vperfFeedScrollTick: vi.fn(),
 }));
-vi.mock('@/hooks/feed/useFeedCommentPreview', () => ({ useFeedCommentPreview: () => ({ map: new Map() }) }));
+vi.mock('@/hooks/feed/useFeedCommentPreview', () => ({ useFeedCommentPreview: () => ({ map: new Map(), isSettled: () => true }) }));
 vi.mock('@/hooks/feed/usePostGolfTags', () => ({ usePostGolfTags: () => ({ withByPost: new Map(), slideTags: new Map() }) }));
-vi.mock('@/hooks/feed/usePostGolfContext', () => ({ usePostGolfContext: () => null, usePostGolfHoleMeta: () => new Map() }));
+vi.mock('@/hooks/feed/usePostGolfContext', () => ({ usePostGolfContext: () => null, usePostGolfContextState: () => ({ map: null, settled: true, ids: [] }), usePostGolfHoleMeta: () => new Map() }));
 vi.mock('@/hooks/feed/useTop100CourseIds', () => ({
   FeedReviewTop100Provider: ({ children }: { children: React.ReactNode }) => children,
   useFeedReviewTop100: () => new Set<string>(),
   useTop100CourseIds: () => new Set<string>(),
+  useTop100CourseIdsRead: () => ({ ids: new Set<string>(), settled: true }),
 }));
 vi.mock('@/lib/getScrollParent', () => ({ getPrimaryScrollElement: () => document.body }));
 vi.mock('react-virtuoso', () => ({
```

## wf2FeedRail.test.tsx

```diff
diff --git a/src/test/wf2FeedRail.test.tsx b/src/test/wf2FeedRail.test.tsx
index 0165c5f28d..4f64382613 100644
--- a/src/test/wf2FeedRail.test.tsx
+++ b/src/test/wf2FeedRail.test.tsx
@@ -62,7 +62,7 @@ vi.mock('react-virtuoso', () => ({
 vi.mock('@/components/feed/FeedCard', () => ({
   FeedCard: ({ post }: any) => <div data-testid={`feed-card-${post.id}`} />,
 }));
-vi.mock('@/hooks/feed/useFeedCommentPreview', () => ({ useFeedCommentPreview: () => ({ map: new Map() }) }));
+vi.mock('@/hooks/feed/useFeedCommentPreview', () => ({ useFeedCommentPreview: () => ({ map: new Map(), isSettled: () => true }) }));
 vi.mock('@/hooks/feed/usePostGolfTags', () => ({ usePostGolfTags: () => ({ withByPost: new Map(), slideTags: new Map() }) }));
 
 import { WhoToFollowRail, resetWhoToFollowRailSessionForTests } from '@/features/find-people/WhoToFollowRail';
```
