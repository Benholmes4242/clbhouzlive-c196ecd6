/** Brief 58 §7: pinch zoom in the avatar lightbox. */
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent, act, renderHook } from '@testing-library/react';
import { AvatarLightbox } from '@/components/shared/AvatarLightbox';
import { usePinchZoomPointer } from '@/hooks/usePinchZoomPointer';

const ptr = (el: EventTarget, type: string, id: number, x: number, y: number) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
  Object.defineProperties(e, { pageX: { value: x }, pageY: { value: y }, pointerId: { value: id }, pointerType: { value: 'touch' }, isPrimary: { value: id === 1 } });
  act(() => { el.dispatchEvent(e); });
};
afterEach(() => cleanup());

const open = () => {
  const onClose = vi.fn();
  render(<AvatarLightbox isOpen onClose={onClose} imageUrl="https://x/a.jpg" />);
  const frame = screen.getByTestId('avatar-lightbox-frame');
  const zoom = frame.querySelector('img')!.parentElement!;
  return { onClose, frame, zoom };
};

describe('avatar lightbox pinch', () => {
  it('two spreading pointers zoom without closing', () => {
    const { onClose, frame, zoom } = open();
    ptr(zoom, 'pointerdown', 1, 100, 100);
    ptr(zoom, 'pointerdown', 2, 120, 100);
    ptr(zoom, 'pointermove', 2, 200, 100);
    expect(frame.getAttribute('data-zoomed')).toBe('true');
    expect(onClose).not.toHaveBeenCalled();
  });
  it('one-finger drag past 100px at 1x closes', async () => {
    const { onClose, frame } = open();
    const tick = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
    ptr(frame, 'pointerdown', 1, 100, 100);
    await tick();
    ptr(window, 'pointermove', 1, 100, 160);
    await tick();
    ptr(window, 'pointermove', 1, 100, 260);
    await tick();
    ptr(window, 'pointerup', 1, 100, 260);
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(onClose).toHaveBeenCalled();
  });
  it('a second finger mid-swipe does not close', async () => {
    const { onClose, frame, zoom } = open();
    const tick = () => act(async () => { await new Promise((r) => setTimeout(r, 30)); });
    ptr(frame, 'pointerdown', 1, 100, 100);
    await tick();
    ptr(window, 'pointermove', 1, 100, 160);
    await tick();
    ptr(zoom, 'pointerdown', 2, 140, 160);
    await tick();
    ptr(window, 'pointermove', 1, 100, 300);
    await tick();
    ptr(window, 'pointerup', 1, 100, 300);
    ptr(zoom, 'pointerup', 2, 140, 160);
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    expect(onClose).not.toHaveBeenCalled();
  });
  it('feed consumers keep their rest touch-action', () => {
    const { result } = renderHook(() => usePinchZoomPointer());
    expect(result.current.style.touchAction).toBe('pan-x pan-y pinch-zoom');
  });
});
