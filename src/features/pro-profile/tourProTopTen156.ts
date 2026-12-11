/** Brief 156: a tour pro's Overview also exists for a Top 10 the viewer may
 * see. Inputs are the rail's own reads (useTenBlock + useTopTenVisibility);
 * visitors need three courses because the rail renders nothing below that. */
export function tourOverviewGate156(i: {
  isTourPro: boolean; isSelf: boolean; resultsVisible: boolean;
  canView: boolean; visibilityLoading: boolean; blockPending: boolean; count: number | null;
}): { visible: boolean; loading: boolean } {
  const loading = i.isTourPro && (i.blockPending || i.visibilityLoading);
  const topTen = i.isTourPro && i.canView && i.count != null && (i.isSelf || i.count >= 3);
  return { visible: i.resultsVisible || topTen, loading };
}
