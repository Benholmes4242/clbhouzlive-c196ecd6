import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlayerPageSkeleton } from '@/components/skeletons/PlayerPageSkeleton';
import { readFileSync } from 'node:fs';

describe('Brief 71A — player skeleton matches the hybrid hero', () => {
  it('wrapper has no --chrome-total-h padding and the cutout bone sits in the cutout box', () => {
    const { container } = render(<PlayerPageSkeleton />);
    const wrapper = container.querySelector<HTMLElement>('[data-player-skeleton]');
    expect(wrapper).not.toBeNull();
    expect(wrapper!.getAttribute('style') ?? '').not.toContain('--chrome-total-h');
    expect(wrapper!.style.paddingTop).toBe('');
    const cutout = container.querySelector<HTMLElement>('[data-player-skeleton-cutout]');
    expect(cutout).not.toBeNull();
    // jsdom drops nested var()/env() values, so the top is read from source.
    expect(readFileSync('src/components/skeletons/PlayerPageSkeleton.tsx', 'utf8')).toMatch(/data-player-skeleton-cutout style=\{\{ position: 'absolute', top: CHROME_CLEARANCE, right: -14, height: 240/);
    // Brief 71A ruling: the name bone is one line.
    expect(container.querySelectorAll('[data-player-skeleton-name] > *').length).toBe(1);
    expect(cutout!.style.right).toBe('-14px');
    expect(cutout!.style.height).toBe('240px');
  });
});
