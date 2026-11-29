/** Brief 58 §1, §2, §5, §6. */
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor, act } from '@testing-library/react';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }));
const h = vi.hoisted(() => ({ exportShareCard: vi.fn(), toastError: vi.fn() }));
vi.mock('@/components/profile/hero/topTenShare/exportShareCard', () => ({ exportShareCard: h.exportShareCard }));
vi.mock('@/lib/toast', () => ({ toast: { error: h.toastError, success: vi.fn() } }));
vi.mock('@/features/pro-verification/InlineProMemberName', () => ({ InlineProMemberName: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/hooks/useTop100ProgressForUser', () => ({
  useTop100ProgressForUser: () => ({ data: { lists: [
    { listSlug: 'a', listName: 'A', played: 5, total: 100 },
    { listSlug: 'b', listName: 'B', played: 0, total: 100 },
  ] } }),
}));

import BreakdownsPrompt from '@/components/profile/courses/BreakdownsPrompt';
import { TheChaseSection, ZERO_FILL } from '@/components/profile/courses/TheChaseSection';
import { CourseLegacyCard } from '@/components/profile/courses/CourseLegacyCard';
import { countTop100Played } from '@/hooks/countTop100Played';
import { A } from '@/features/courses/components/holes/analytical/tokens';

const colour = (el: HTMLElement) => { const d = document.createElement('div'); d.style.color = A.INK; return el.style.color === d.style.color; };
const bg = (v: string) => { const d = document.createElement('div'); d.style.background = v; return d.style.background; };

afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('§1 Still to rate', () => {
  it('tops photos on one line and paints the action ink', () => {
    const courses = [
      { id: '1', name: 'Rye', thumbnail_image: null },
      { id: '2', name: 'Royal County Down Golf Club (Championship Links)', thumbnail_image: null },
    ] as never;
    const { container } = render(<BreakdownsPrompt missingCount={2} courses={courses} onTap={() => {}} />);
    const scroller = container.querySelector('.still-to-rate-scroller') as HTMLElement;
    expect(getComputedStyle(scroller).alignItems).toBe('flex-start');
    for (const tile of screen.getAllByTestId('still-to-rate-tile')) expect(getComputedStyle(tile).justifyContent).toBe('flex-start');
    const action = container.querySelector('.archive-control') as HTMLElement;
    expect(colour(action)).toBe(true);
  });
});

describe('§2 The chase bars', () => {
  it('fills non-zero lists ink and zero lists neutral', () => {
    const { container } = render(<TheChaseSection userId="u" />);
    const fills = Array.from(container.querySelectorAll('[style*="height: 7px"] > div')) as HTMLElement[];
    expect(fills[0].style.background).toBe(bg(A.INK));
    expect(fills[1].style.background).toBe(bg(ZERO_FILL));
  });
});

describe('§5 Create card', () => {
  const props = { isOwnProfile: true, coursesPlayed: 40, countriesPlayed: 3, top100Played: 28, points: [], names: {}, ratings: [] };
  let share: ReturnType<typeof vi.fn>;
  let canShare: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    share = vi.fn(() => Promise.resolve());
    canShare = vi.fn(() => true);
    Object.assign(navigator, { share, canShare });
    h.exportShareCard.mockResolvedValue(new Blob(['x'], { type: 'image/png' }));
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
  });

  it('exports the card once and shares my-courses.png', async () => {
    render(<CourseLegacyCard {...props} />);
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    expect(h.exportShareCard).toHaveBeenCalledWith(screen.getByTestId('legacy-card'));
    expect((share.mock.calls[0][0] as { files: File[] }).files[0].name).toBe('my-courses.png');
  });

  it('falls back to a download when files cannot be shared', async () => {
    canShare.mockReturnValue(false);
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(<CourseLegacyCard {...props} />);
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
    expect(share).not.toHaveBeenCalled();
    click.mockRestore();
  });

  it('a cancelled share shows no toast', async () => {
    share.mockRejectedValue(Object.assign(new Error('x'), { name: 'AbortError' }));
    render(<CourseLegacyCard {...props} />);
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(share).toHaveBeenCalled());
    await act(async () => {});
    expect(h.toastError).not.toHaveBeenCalled();
  });

  it('ignores a second tap while busy', async () => {
    let resolve!: (b: Blob) => void;
    h.exportShareCard.mockReturnValue(new Promise<Blob>((r) => { resolve = r; }));
    render(<CourseLegacyCard {...props} />);
    const btn = screen.getByRole('button');
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(h.exportShareCard).toHaveBeenCalledTimes(1);
    expect((btn as HTMLButtonElement).disabled).toBe(true);
    await act(async () => { resolve(new Blob(['x'])); });
  });
});

describe('§6 countTop100Played', () => {
  it('counts distinct Top 100 courses only', () => {
    expect(countTop100Played([
      { course_id: 'a', is_top100: true }, { course_id: 'a', is_top100: true },
      { course_id: 'b', is_top100: true }, { course_id: 'c', is_top100: true },
      { course_id: 'x', is_top100: false },
    ])).toBe(3);
  });
});
