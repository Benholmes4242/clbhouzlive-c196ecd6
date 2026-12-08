import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', () => ({ initReactI18next: { type: '3rdParty', init: () => {} }, useTranslation: () => ({ t: (_k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? '' }) }));

const mapbox = vi.hoisted(() => {
  const maps: MockMap[] = [];
  class MockMap {
    options: Record<string, unknown>;
    handlers = new globalThis.Map<string, Array<(event?: unknown) => void>>();
    resize = vi.fn();
    remove = vi.fn();
    addControl = vi.fn();
    setCenter = vi.fn();
    constructor(options: Record<string, unknown>) {
      this.options = options;
      maps.push(this);
    }
    on(event: string, callback: (event?: unknown) => void) {
      this.handlers.set(event, [...(this.handlers.get(event) ?? []), callback]);
      return this;
    }
    emit(event: string, payload?: unknown) {
      (this.handlers.get(event) ?? []).forEach((callback) => callback(payload));
    }
  }
  class MockMarker {
    remove = vi.fn();
    setLngLat() { return this; }
    addTo() { return this; }
  }
  class MockNavigationControl {}
  return { maps, Map: MockMap, Marker: MockMarker, NavigationControl: MockNavigationControl };
});

vi.mock('mapbox-gl', () => ({
  default: {
    Map: mapbox.Map,
    Marker: mapbox.Marker,
    NavigationControl: mapbox.NavigationControl,
    accessToken: '',
  },
}));
vi.mock('@/config/maps', () => ({
  MAP_CONFIG: {
    TOKEN: 'pk.test',
    STYLE_URL: 'mapbox://styles/mapbox/dark-v11',
    STYLE_URL_COLOUR: 'mapbox://styles/mapbox/outdoors-v12',
    ZOOM: { PREVIEW: 13, EXPANDED: 14, MAX: 17, MIN: 2 },
    HEIGHT: { PREVIEW: 200, EXPANDED_MIN: 320 },
  },
  applyClbhouzMapDeclutter: vi.fn(),
  applyClbhouzMapStyle: vi.fn(),
}));
vi.mock('@/utils/analyticsEvents', () => ({ analyticsEvents: { track: vi.fn() } }));
vi.mock('@/components/map/MapPreview', () => ({ MapPreview: () => <div data-testid="map-preview" /> }));
vi.mock('@/utils/median/openMapsUrl', () => ({ openMapsUrl: vi.fn() }));

import { MapExpandedView } from '@/components/map/MapExpandedView';
import WhereItIs from '@/components/courses/course-detail/about/WhereItIs';
import { analyticsEvents } from '@/utils/analyticsEvents';
import { EVENT_LABELS } from '@/features/admin/lib/eventLabels';

type ObserverEntry = {
  callback: ResizeObserverCallback;
  target: Element | null;
  disconnect: ReturnType<typeof vi.fn>;
};
const observers: ObserverEntry[] = [];

class ResizeObserverMock {
  entry: ObserverEntry;
  constructor(callback: ResizeObserverCallback) {
    this.entry = { callback, target: null, disconnect: vi.fn() };
    observers.push(this.entry);
  }
  observe(target: Element) { this.entry.target = target; }
  unobserve() {}
  disconnect() { this.entry.disconnect(); }
}

const track = vi.mocked(analyticsEvents.track);
const originalResizeObserver = window.ResizeObserver;
const baseProps = {
  open: true,
  onOpenChange: vi.fn(),
  lat: 51.5,
  lng: -0.25,
  name: 'Test Course',
  locationText: 'Kent, England',
  colorful: true,
  nearby: [],
  courseId: 'course-1',
  heroPhoto: 'https://images.test/course.jpg',
};

function renderExpanded(props: Partial<React.ComponentProps<typeof MapExpandedView>> = {}) {
  return render(<MemoryRouter><MapExpandedView {...baseProps} {...props} /></MemoryRouter>);
}

function mapObserver() {
  const entry = observers.find((item) => item.target?.hasAttribute('data-map-expanded-canvas'));
  if (!entry) throw new Error('Expanded map ResizeObserver not found');
  return entry;
}

function measure(width: number, height: number) {
  const entry = mapObserver();
  act(() => {
    entry.callback([
      { contentRect: { width, height } } as ResizeObserverEntry,
    ], entry as unknown as ResizeObserver);
  });
}

function expectDestinations() {
  expect(document.querySelectorAll('[data-map-destination]')).toHaveLength(2);
  expect(document.querySelector('[data-map-destination="google"]')).not.toBeNull();
  expect(document.querySelector('[data-map-destination="apple"]')).not.toBeNull();
}

beforeEach(() => {
  cleanup();
  mapbox.maps.length = 0;
  observers.length = 0;
  track.mockReset();
  window.ResizeObserver = ResizeObserverMock;
  globalThis.ResizeObserver = ResizeObserverMock;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.ResizeObserver = originalResizeObserver;
  globalThis.ResizeObserver = originalResizeObserver;
});

describe('Brief 132 — expanded course map', () => {
  it('registers when the container arrives after open and creates on the first non-zero size', () => {
    const { rerender } = renderExpanded({ open: false });
    expect(observers).toHaveLength(0);

    rerender(<MemoryRouter><MapExpandedView {...baseProps} open /></MemoryRouter>);
    expect(mapObserver().target).not.toBeNull();
    expect(mapbox.maps).toHaveLength(0);
    measure(0, 0);
    expect(mapbox.maps).toHaveLength(0);
    measure(390, 379);
    expect(mapbox.maps).toHaveLength(1);
    const mapContainer = mapbox.maps[0].options.container as HTMLElement;
    expect({ position: mapContainer.style.position, inset: mapContainer.style.inset }).toEqual({ position: 'absolute', inset: '0px' });
  });

  it('waits for a non-zero measurement, creates once, and resizes on later measurements', () => {
    renderExpanded();
    expect(mapbox.maps).toHaveLength(0);
    measure(0, 0);
    expect(mapbox.maps).toHaveLength(0);
    expectDestinations();

    measure(390, 300);
    expect(mapbox.maps).toHaveLength(1);
    expect(mapbox.maps[0].options).toMatchObject({ center: [-0.25, 51.5], zoom: 14 });
    expect(document.querySelector('[data-map-expanded-loading]')).not.toBeNull();
    const photo = document.querySelector('[data-map-expanded-loading] > div') as HTMLElement;
    expect(photo.style.filter).toBe('brightness(.55)');
    expect(photo.style.backgroundImage).toContain('course.jpg');

    measure(390, 379);
    expect(mapbox.maps).toHaveLength(1);
    expect(mapbox.maps[0].resize).toHaveBeenCalledTimes(1);
  });

  it('load clears the placeholder and records one loaded outcome', () => {
    renderExpanded();
    measure(390, 379);
    act(() => mapbox.maps[0].emit('load'));
    expect(document.querySelector('[data-map-expanded-loading]')).toBeNull();
    expect(document.querySelector('[data-map-expanded-static]')).toBeNull();
    expect(track).toHaveBeenCalledWith('map_expanded_status', {
      course_id: 'course-1', status: 'loaded', reason: null, ms: expect.any(Number),
    });
    expect(EVENT_LABELS.map_expanded_status).toBe('Expanded map outcome');
    expectDestinations();
  });

  it('a WebGL error swaps to the outdoors static image with the pin and tracks webgl', () => {
    renderExpanded();
    measure(390, 379);
    act(() => mapbox.maps[0].emit('error', { error: { message: 'WebGL context could not be created' } }));
    const image = document.querySelector('[data-map-expanded-static-image]') as HTMLImageElement;
    expect(image.src).toContain('/outdoors-v12/static/-0.25,51.5,14/390x379@2x?access_token=pk.test');
    expect(document.querySelector('[data-map-expanded-static-pin]')).not.toBeNull();
    expect(mapbox.maps[0].remove).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('map_expanded_status', {
      course_id: 'course-1', status: 'static', reason: 'webgl', ms: expect.any(Number),
    });
    expectDestinations();
  });

  it('a lost WebGL context renders the static map and tracks webgl once', () => {
    renderExpanded();
    measure(390, 379);
    act(() => mapbox.maps[0].emit('webglcontextlost'));
    expect(document.querySelector('[data-map-expanded-static-image]')).not.toBeNull();
    expect(document.querySelector('[data-map-expanded-static-pin]')).not.toBeNull();
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('map_expanded_status', {
      course_id: 'course-1', status: 'static', reason: 'webgl', ms: expect.any(Number),
    });
    expectDestinations();
  });

  it('the six-second load timeout renders the static map and tracks timeout', () => {
    vi.useFakeTimers();
    renderExpanded();
    measure(390, 379);
    act(() => { vi.advanceTimersByTime(6000); });
    expect(document.querySelector('[data-map-expanded-static-image]')).not.toBeNull();
    expect(document.querySelector('[data-map-expanded-static-pin]')).not.toBeNull();
    expect(track).toHaveBeenCalledWith('map_expanded_status', {
      course_id: 'course-1', status: 'static', reason: 'timeout', ms: 6000,
    });
    expectDestinations();
  });

  it('unmounts the course preview while the sheet is open and restores it after close', () => {
    render(
      <MemoryRouter>
        <WhereItIs
          courseId="course-1"
          courseName="Test Course"
          locationText="Kent, England"
          coords={{ lat: 51.5, lng: -0.25 }}
          coordsLoading={false}
          nearby={[]}
          heroPhoto="https://images.test/course.jpg"
        />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('map-preview')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Expand map for Test Course' }));
    expect(screen.queryByTestId('map-preview')).toBeNull();
    expect(document.querySelector('[data-where-fallback]')).not.toBeNull();
    fireEvent.click(document.querySelector('[data-map-expanded-close]')!);
    expect(screen.getByTestId('map-preview')).not.toBeNull();
  });

  it('keeps both Open in Maps rows in loading, loaded and static states and tracks only once per open', () => {
    renderExpanded();
    expectDestinations();
    measure(390, 379);
    act(() => mapbox.maps[0].emit('load'));
    expectDestinations();
    act(() => mapbox.maps[0].emit('error', { error: { message: 'Style request failed' } }));
    expect(document.querySelector('[data-map-expanded-static-image]')).not.toBeNull();
    expectDestinations();
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('map_expanded_status', expect.objectContaining({ status: 'loaded' }));
  });
});
