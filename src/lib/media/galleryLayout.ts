/** Brief 79B: every fullscreen open shares gallery MEDIA geometry, gradient
 * and scrims. This must never select chrome or synthetic request gates;
 * courseGallery and syntheticPosts retain those independent authorities. */
export function usesGalleryLayout(_s: { courseGallery: unknown; syntheticPosts: boolean }): boolean {
  return true;
}