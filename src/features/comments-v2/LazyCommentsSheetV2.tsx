import { lazy, Suspense, type ComponentProps } from 'react';
import type { CommentsSheetV2 as CommentsSheetV2Component } from './CommentsSheetV2';

/** One loader shared by the lazy sheet, pointerdown warm-up and idle preload. */
export const loadCommentsSheetV2 = () => import('./CommentsSheetV2').then((m) => ({ default: m.CommentsSheetV2 }));
const CommentsSheetV2 = lazy(loadCommentsSheetV2);

export type LazyCommentsSheetV2Props = ComponentProps<typeof CommentsSheetV2Component>;

/** Same props and unmount-on-close ownership as the eager sheet; no loading UI. */
export const LazyCommentsSheetV2 = (props: LazyCommentsSheetV2Props) => (
  <Suspense fallback={null}><CommentsSheetV2 {...props} /></Suspense>
);

export default LazyCommentsSheetV2;
