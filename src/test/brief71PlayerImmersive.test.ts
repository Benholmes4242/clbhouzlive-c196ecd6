import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('Brief 71 — player page shells', () => {
  it('every TourHubShell opening tag carries immersive and immersiveStatusBar', () => {
    const src = readFileSync('src/features/tourhub/player-v2/PlayerPage.tsx', 'utf8');
    const tags = src.match(/<TourHubShell\b[^>]*>/g) ?? [];
    expect(tags.length).toBe(3);
    for (const tag of tags) {
      expect(tag).toMatch(/\bimmersive\b(?!StatusBar)/);
      expect(tag).toMatch(/\bimmersiveStatusBar\b/);
    }
  });
});
