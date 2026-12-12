/** Brief 171: shot geometry and reorder thresholds come from media dimensions,
 * never DOM measurements. The strip and single-video tile share these rules. */
export function wizardTileSize(item: { naturalWidth?: number; naturalHeight?: number }, count: number) {
  const height = count === 1 ? 360 : 300;
  const aspect = item.naturalWidth > 0 && item.naturalHeight > 0 ? item.naturalWidth / item.naturalHeight : .75;
  return { height, width: Math.round(height * Math.max(.6, Math.min(1, aspect))) };
}
export function wizardDragSlot(widths: number[], from: number, dx: number) {
  const direction = dx < 0 ? -1 : 1;
  let slot = from, distance = 0;
  for (let next = from + direction; next >= 0 && next < widths.length; next += direction) {
    const step = widths[next] + 10;
    if (Math.abs(dx) < distance + step / 2) break;
    distance += step; slot = next;
  }
  return slot;
}
export function wizardDragDistance(widths: number[], from: number, to: number) {
  const direction = to < from ? -1 : 1;
  let distance = 0;
  for (let next = from + direction; direction > 0 ? next <= to : next >= to; next += direction) distance += (widths[next] + 10) * direction;
  return distance;
}