/** Height the on-screen keyboard covers, from visualViewport; 0 when it is down.
 * Shared by the post/review picker and club search (Brief 170 §3). */
export function keyboardInset(innerHeight: number, vv: { height: number; offsetTop: number } | null | undefined): number {
  if (!vv) return 0;
  const covered = innerHeight - (vv.height + vv.offsetTop);
  return covered > 40 ? covered : 0;
}
