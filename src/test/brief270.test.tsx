/** Brief 270 — every face on the Top 100 pages is the app's SquircleAvatar, and a rare stamp says "RARE" in red, no foil edge. */
import React from 'react';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PersonFace } from '@/features/top100-collection/StampSheetExtras';
import { StandingSheet } from '@/features/top100-collection/CollectionExtras';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn(() => Promise.resolve({ data: null, error: null })) } }));
afterEach(cleanup);
const wrap = (ui: React.ReactElement) => render(<QueryClientProvider client={new QueryClient()}><MemoryRouter>{ui}</MemoryRouter></QueryClientProvider>);

describe('Brief 270', () => {
  it('T1 a face is a SquircleAvatar: 1/1.05 at 34% radius, inside its overlap wrapper', () => {
    wrap(<PersonFace person={{ user_id: 'u1', name: 'Thomas Holmes', avatar_url: null }} size={28} />);
    const box = document.querySelector<HTMLElement>('.ts-face .relative.overflow-hidden')!;
    expect(box.style.borderRadius).toBe('34%');
    expect(box.style.width).toBe('28px');
    expect(document.querySelector('.ts-face [data-avatar-fallback]')!.textContent).toBe('TH');
  });
  it('T2 the friends table uses the same squircle faces', () => {
    wrap(<StandingSheet standing={{ place: 1, of: 2, rows: [{ user_id: 'a', name: 'Andrew Yetzes', avatar_url: null, count: 9, place: 1, you: false }, { user_id: 'me', name: 'Ben Holmes', avatar_url: null, count: 4, place: 2, you: true }] }} listName="GB&I Top 100" onClose={vi.fn()} onOpenProfile={vi.fn()} />);
    expect(document.querySelectorAll('[data-standing-row] .ts-face [data-avatar-fallback]')).toHaveLength(2);
  });
  it('T3 no face is drawn as a circle any more', () => {
    for (const f of ['src/features/top100-collection/stampSheet.css', 'src/features/top100-collection/collectionExtras.css']) {
      const css = readFileSync(f, 'utf8');
      expect(css).not.toMatch(/\.(ts|tx)-face\{[^}]*border-radius:50%/);
    }
  });
  it('T4 rare reads "RARE" in red with no border, and the foil edge is gone', () => {
    const css = readFileSync('src/features/top100-collection/collectionExtras.css', 'utf8');
    expect(css).toContain('.tx-rare-stamp{position:absolute;top:2px;right:8px;font-size:9px;font-weight:700;letter-spacing:.14em;line-height:1.2;text-transform:uppercase;color:#E5484D;pointer-events:none}');
    expect(css).not.toMatch(/tp100-logo::after|mask-composite/);
    expect(readFileSync('src/features/top100-collection/Top100CollectionPage.tsx', 'utf8')).toContain('{rare && <span className="tx-rare-stamp" data-rare-stamp>Rare</span>}');
  });
});

describe('Brief 270 level bar', () => {
  it('T5 the "Silver at 50 · 25 to go" bar is gone everywhere', () => {
    expect(readFileSync('src/features/top100-collection/Top100CollectionPage.tsx', 'utf8')).not.toContain('LevelBar');
    expect(readFileSync('src/features/top100-collection/CollectionExtras.tsx', 'utf8')).not.toContain('LevelBar');
    expect(readFileSync('src/features/top100-collection/collectionExtras.css', 'utf8')).not.toContain('.tx-level');
  });
});

describe('Brief 270 stacked sheets', () => {
  it('T6 the people list and its dim sit above the stamp sheet whatever order the stylesheets load in', () => {
    const sheet = readFileSync('src/features/top100-collection/stampSheet.css', 'utf8');
    const page = readFileSync('src/features/top100-collection/top100Collection.css', 'utf8');
    expect(sheet).toContain('.tp100-dim.tl-dim{z-index:10}');
    expect(sheet).toContain('.tp100-sheet.tl-sheet{z-index:11}');
    expect(page).toMatch(/\.tp100-dim\{[^}]*z-index:8/);
    expect(page).toMatch(/\.tp100-sheet\{[^}]*z-index:9/);
    /* the page stylesheet is imported last, so single-class rules there would win */
    const imports = readFileSync('src/features/top100-collection/Top100CollectionPage.tsx', 'utf8');
    expect(imports.indexOf("import './stampSheet.css'")).toBeLessThan(imports.indexOf("import './top100Collection.css'"));
  });
});
