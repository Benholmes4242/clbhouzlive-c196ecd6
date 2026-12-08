/** Post/review centre tab: POST / ink-cropped two-way arrows / REVIEW,
 *  aria-label "Post or review", tap opens step 1. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('@/contexts/BottomNavigationContext', () => ({ useBottomNavigation: () => ({ isVisible: true }) }));
vi.mock('@/contexts/ModalContext', () => ({ useModalContext: () => ({ shouldHideHeader: false }) }));
vi.mock('@/hooks/useAppPrefetch', () => ({ useAppPrefetch: () => ({ triggerPrefetch: vi.fn() }) }));
vi.mock('@/components/bottom-navigation/useNavigationHandlers', () => ({ useNavigationHandlers: () => ({ activeTab: 'clubhouse', handleTabClick: vi.fn(), handlePrefetch: vi.fn() }) }));
vi.mock('@/stores/discoverNewStore', () => ({ useDiscoverNewTotal: () => 0 }));
vi.mock('@/hooks/useNavTheme', () => ({ useNavTheme: () => 'dark' }));
vi.mock('@/features/tourhub/hooks/useAnyTourLive', () => ({ useAnyTourLive: () => false }));
vi.mock('@/features/composer-flow/ComposerFlowSheet', () => ({ default: ({ open }: { open: boolean }) => (open ? <div data-composer-flow-sheet /> : null) }));

import GlobalBottomNavigation, { PostReviewMark } from '@/components/GlobalBottomNavigation';
import { navigationTabs } from '@/components/bottom-navigation/navigationTabs';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('Post or review centre tab', () => {
  it('renders POST, the camera and REVIEW in order with cap-trimmed words', () => {
    const { container } = render(<PostReviewMark color="#F7931E" />);
    const rows = [...container.querySelectorAll('[data-post-review-row]')].map((el) => el.getAttribute('data-post-review-row'));
    expect(rows).toEqual(['post', 'camera', 'review']);
    const svg = container.querySelector('svg');
    if (!svg) throw new Error('Missing camera svg');
    expect(svg.getAttribute('data-post-review-row')).toBe('camera');
    expect(svg.getAttribute('width')).toBe('15');
    expect(svg.getAttribute('height')).toBe('15');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.getAttribute('stroke-width')).toBe('2.2');
    const cssText = readFileSync(resolve(__dirname, '../components/bottom-navigation/postReviewMark.css'), 'utf8');
    for (const word of container.querySelectorAll<HTMLElement>('span[data-post-review-row]')) {
      expect(word.style.display).toBe('block');
      expect(word.classList.contains('post-review-word')).toBe(true);
      expect(cssText).toContain('text-box: trim-both cap alphabetic');
    }
  });

  it('labels the tab "Post or review", keeps id post, and opens ComposerFlowSheet on tap', () => {
    render(<MemoryRouter initialEntries={['/']}><GlobalBottomNavigation /></MemoryRouter>);
    expect(navigationTabs.find((t) => t.id === 'post')?.label).toBe('Post or review');
    const button = screen.getByRole('button', { name: 'Post or review' });
    expect(button.style.justifyContent).toBe('center');
    expect(button.style.gap).toBe('3.5px');
    expect(button.style.padding).toBe('0px 3px');
    expect(button.closest('li')?.style.flex).toMatch(/^1\.15/);
    expect(document.querySelector('[data-composer-flow-sheet]')).toBeNull();
    fireEvent.click(button);
    // Brief 135: the tap now opens the picker (ComposerFlowSheet stays mocked).
    expect(document.querySelector('[data-composer-flow-sheet]')).not.toBeNull();
  });
});
