/** Route loading reads only skeleton-owned markup, never the mounted overview tree. */
import { readOverviewShape, TourOverviewShell } from './tourOverviewSkeletonShell';
export const TourHubOverviewSkeleton = ({ lens = 'all' }: { lens?: string | null }) => <TourOverviewShell shape={readOverviewShape(lens)} />;
export default TourHubOverviewSkeleton;
