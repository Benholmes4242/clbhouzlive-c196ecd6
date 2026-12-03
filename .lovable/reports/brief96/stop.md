# Brief 96 — focused-suite stop

Brief 96 implementation is incomplete. Typecheck and the new `speed96.test.ts` / `speed95.test.ts` / `tourOverviewGate.test.tsx` focused run passed 26/26. Both pre/post skeleton SSR snapshots matched byte-for-byte for `all` and `europe`.

A broader comments-focused run then failed: **11 failed / 333 passed (344), five failed files out of 30**, with one unhandled error. No full shard was started and no existing test was edited.

Common loader error, in the tool's words:

```text
Error: [vitest] No "default" export is defined on the "@/features/comments-v2/CommentsSheetV2" mock. Did you forget to return it from "vi.mock"?
```

Failed files and representative locations:

- `src/test/brief31TopTen.test.tsx` — course deep links/comments identity.
- `src/test/brief34ProfileTenRail.test.tsx:92:19` — `expect(screen.getByRole('dialog')).toBeInTheDocument();` could not find the dialog.
- `src/test/brief64Story.test.tsx:156:80` — `AssertionError: expected null not to be null` for the comments target; five tests in this file failed.
- `src/test/tourNewsCard.test.tsx` — three tests failed with the same missing-default-export mock error.
- `src/test/profileRailFollowup.test.tsx:158:72` — expected an element, received null; the same unhandled mock error originated here.

Proposed app-only correction: retain `loadCommentsSheetV2`, but initialize React.lazy with `loadCommentsSheetV2().then((m) => ({ default: m.CommentsSheetV2 }))`. This matches the named export used by every caller and the existing named-only mocks. No test edit is proposed or needed. Rerun the focused comments suite before any full shard.
