import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { Button } from '@/components/ui/button';
import { Pressable } from '@/components/ui/Pressable';

const VARIANTS = ['default', 'orange', 'dark', 'outline', 'outlineOrange', 'muted', 'ghost', 'primary', 'secondary'] as const;

describe('Brief 56 — press feedback never scales', () => {
  it.each(VARIANTS)('Button variant %s carries no scale class', (variant) => {
    const { getByRole } = render(<Button variant={variant as any}>x</Button>);
    const cls = getByRole('button').className.split(/\s+/);
    expect(cls.filter((c) => c.includes('scale'))).toEqual([]);
  });

  it.each(['card', 'icon', 'toggle'] as const)('Pressable %s sets no transform on pointerdown', (variant) => {
    const { getByTestId } = render(<Pressable variant={variant} data-testid="p" onPress={() => {}}>x</Pressable>);
    const outer = getByTestId('p');
    fireEvent.pointerDown(outer, { pointerId: 1, clientX: 0, clientY: 0, isPrimary: true });
    const all = [outer, ...Array.from(outer.querySelectorAll<HTMLElement>('*'))];
    for (const el of all) expect(el.style.transform).toBe('');
    // The press was handled: card/icon fade. (jsdom drops toggle's
    // hsl(var(--muted) / 0.60) tint as an unparseable value, so it is not read.)
    if (variant !== 'toggle') expect(all.some((el) => el.style.opacity === '0.7')).toBe(true);
  });
});
