/** Confirmation modes retain distinct save ownership while using the real picker surface. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
const h = vi.hoisted(() => ({ saveHome: vi.fn(async () => true) }));
vi.mock('@/features/home-club/useHomeClubSearch', () => ({ useHomeClubSearch: (q: string) => ({ loading: false, error: null, data: q.length >= 2 ? [{ id: 'park', name: 'Park Golf Club', region: 'Kent', sub_country: 'England' }] : [] }) }));
vi.mock('@/features/home-club/useSetHomeClub', () => ({ useSetHomeClub: () => ({ isPending: false, mutateAsync: h.saveHome }) }));
import { HomeClubPickerHost } from '@/features/home-club/HomeClubPickerHost';
import { openHomeClubPicker, closeHomeClubPicker } from '@/features/home-club/homeClubPickerStore';

afterEach(() => { act(() => closeHomeClubPicker()); cleanup(); vi.clearAllMocks(); });
function mount() {
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter><HomeClubPickerHost /></MemoryRouter></QueryClientProvider>);
}
async function choose() {
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Park' } });
  fireEvent.click(await screen.findByRole('button', { name: /Park Golf Club/ }));
}
describe('Brief 59 club confirmation modes', () => {
  it('default home mode confirms through the home-club mutation', async () => {
    mount(); act(() => openHomeClubPicker({ keyboardSearch: true }));
    await choose();
    expect(h.saveHome).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm home club' }));
    await waitFor(() => expect(h.saveHome).toHaveBeenCalledWith({ id: 'park', name: 'Park Golf Club' }));
    await waitFor(() => expect(screen.queryByRole('searchbox')).toBeNull());
  });
  it('additional mode confirms through the caller and never sets the home club', async () => {
    const onSelected = vi.fn(); const onClose = vi.fn();
    mount(); act(() => openHomeClubPicker({ keyboardSearch: true, title: 'Add a club', mode: 'additional', onSelected, onClose }));
    await choose();
    expect(onSelected).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Add club' }));
    expect(onSelected).toHaveBeenCalledWith({ id: 'park', name: 'Park Golf Club' });
    expect(h.saveHome).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('searchbox')).toBeNull());
  });
});