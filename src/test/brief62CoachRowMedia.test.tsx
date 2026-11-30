import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));
import { HoleWalk } from '@/components/course-media-tab/HoleWalk';
import { ReadyShotCover, viewerVisibleShots } from '@/components/course-media-tab/ReadyShotCover';
import type { CourseHole } from '@/hooks/gam/useCourseHoleAnalysis';
import type { HolePhoto } from '@/lib/courseMedia/holePhotoData';

const css = readFileSync(resolve(__dirname, '../features/coach/coach.css'), 'utf8');
const rule = (sel: string) => { const m = css.split('\n').find(l => l.startsWith(`${sel} {`)); if (!m) throw new Error(`missing ${sel}`); return m; };

describe('Brief 62 §1 coach result row', () => {
  it('only the text column grows; the chevron does not', () => {
    expect(rule('.coach-person-row>.coach-person-text')).toMatch(/flex:1 1 auto/);
    expect(rule('.coach-person-row>.coach-person-chev')).toMatch(/flex:none/);
    expect(css).not.toMatch(/\.coach-person-row>span \{/);
  });
  it('row has min-height 56px and auto height', () => {
    expect(rule('.coach-person-row')).toMatch(/min-height:56px/);
    expect(rule('.coach-person-row')).toMatch(/height:auto/);
  });
  it('subtitle is one line with an ellipsis', () => {
    expect(rule('.coach-person-row small')).toMatch(/white-space:nowrap/);
    expect(rule('.coach-person-row small')).toMatch(/text-overflow:ellipsis/);
  });
});

const hole = (n: number): CourseHole => ({ hole_no: n, par: 4, yards: 400, stroke_index: 1, avg_to_par: 0, avg_gross: 4, rounds: 10, dist: { ace: 0, albatross: 0, eagle: 0, birdie: 0, par: 10, bogey: 0, double: 0 } });
const shot = (id: string, h: number, ready: boolean, user = 'uploader') => ({ id, media_type: 'video', media_url: `https://x/${id}.m3u8`, poster_url: `/${id}.jpg`, stream_id: null, duration_seconds: ready ? 30 : null, hole_no: h, status: 'approved', user_id: user, exif_captured_at: null }) as unknown as HolePhoto;
const holes = [hole(1), hole(8)];

describe('Brief 62 §2 unfinished videos', () => {
  it('non-uploader: a hole whose only shot is unready shows no card and is not counted', () => {
    const rows = [shot('a', 1, true, 'other'), shot('b', 8, false)];
    const view = render(<HoleWalk available holes={holes} rows={rows} totalMedia={2} viewerId="someone" onAddFirst={() => {}} />);
    expect(view.container.querySelectorAll('.media-v2-hole-number')).toHaveLength(1);
    expect(view.container.querySelector('[data-shot="true"]')).not.toBeNull();
    expect(view.container.querySelectorAll('[data-shot="true"]')).toHaveLength(1);
    expect(view.container.textContent).toContain('1 of 2 holes');
    expect(viewerVisibleShots(rows, 'someone').map(r => r.id)).toEqual(['a']);
  });
  it('uploader sees the preparing tile', () => {
    const view = render(<ReadyShotCover viewerId="uploader" shots={[shot('b', 8, false)]} />);
    expect(view.container.querySelector('[data-media-preparing]')).not.toBeNull();
    expect(view.container.querySelector('img')).toBeNull();
  });
  it('ready video renders normally for both', () => {
    for (const viewer of ['uploader', 'someone']) {
      const view = render(<ReadyShotCover viewerId={viewer} shots={[shot('c', 1, true)]} />);
      expect(view.container.querySelector('img')).not.toBeNull();
      view.unmount();
    }
  });
  it('no public surface renders the processing text', () => {
    const view = render(<ReadyShotCover viewerId="someone" shots={[shot('b', 8, false)]} />);
    expect(view.container.querySelector('.media-v2-processing')).toBeNull();
    expect(view.container.querySelector('[data-media-preparing]')).toBeNull();
    for (const f of ['ReadyShotCover.tsx', 'HoleWalk.tsx', 'CoursePlaceTiles.tsx', 'CourseMediaCanonGrid.tsx']) {
      expect(readFileSync(resolve(__dirname, '../components/course-media-tab', f), 'utf8')).not.toMatch(/media\.v2\.processing/);
    }
  });
});
