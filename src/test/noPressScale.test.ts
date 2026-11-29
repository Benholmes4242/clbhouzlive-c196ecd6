/**
 * Brief 56 guard: nothing changes size when touched. Press feedback is
 * opacity or tint only; the only allowed press scale is a slider thumb.
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(process.cwd(), 'src');
const SLIDER_THUMB = /\[data-radix-slider-thumb\]|SliderPrimitive\.Thumb/;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (name !== 'test' && name !== '__snapshots__') walk(p, out); continue; }
    if (/\.(test|spec)\.[tj]sx?$/.test(name)) continue;
    if (/\.(tsx?|jsx?|css)$/.test(name)) out.push(p);
  }
  return out;
}

const PRESS_SELECTOR = /:active|\[data-pressed|\.pressed\b|\.is-pressed\b/;
const SCALE_BODY = /transform\s*:[^;}]*scale|(^|[;{\s])scale\s*:/;

export function findPressScale(src: string, isCss: boolean): string[] {
  const hits: string[] = [];
  const lines = src.split('\n');
  lines.forEach((line, i) => {
    if (/(^|[\s"'`])(group-|peer-)?[\w\-[\]&:]*active:!?-?scale-/.test(line)) {
      // Slider thumbs may enlarge while dragged: allow only when the thumb
      // owns the class block (within the six lines above).
      const ctx = lines.slice(Math.max(0, i - 6), i + 1).join('\n');
      if (!SLIDER_THUMB.test(ctx)) hits.push(`${i + 1}: ${line.trim()}`);
    }
    if (/whileTap\s*=\s*\{[^}]*scale/.test(line) || /tapProps\s*=.*scale/.test(line)) hits.push(`${i + 1}: ${line.trim()}`);
    const m = line.match(/pressedScale\s*:\s*([^,}\n]+)/);
    if (m && !/^\s*null\b/.test(m[1])) hits.push(`${i + 1}: ${line.trim()}`);
  });
  if (isCss || /:active|is-pressed|data-pressed/.test(src)) {
    const rule = /([^{}]+)\{([^{}]*)\}/g;
    let r: RegExpExecArray | null;
    while ((r = rule.exec(src))) {
      const sel = r[1].replace(/\/\*[\s\S]*?\*\//g, '');
      if (PRESS_SELECTOR.test(sel) && SCALE_BODY.test(r[2]) && !SLIDER_THUMB.test(sel)) hits.push(`rule: ${sel.trim()}`);
    }
  }
  return hits;
}

describe('Brief 56 — no press scale anywhere in src', () => {
  it('the matcher catches each banned pattern and allows the slider thumb', () => {
    expect(findPressScale('<a className="p-2 active:scale-[0.97]" />', false)).toHaveLength(1);
    expect(findPressScale('<a className="group-active:scale-[1.02]" />', false)).toHaveLength(1);
    expect(findPressScale('<motion.div whileTap={{ scale: 0.98 }} />', false)).toHaveLength(1);
    expect(findPressScale('card: { pressedScale: 0.97, }', false)).toHaveLength(1);
    expect(findPressScale('card: { pressedScale: null, }', false)).toHaveLength(0);
    expect(findPressScale('.x:active { transform: scale(0.97); }', true)).toHaveLength(1);
    expect(findPressScale('.x.is-pressed { scale: 0.9; }', true)).toHaveLength(1);
    expect(findPressScale('.x:active { opacity: 0.7; }', true)).toHaveLength(0);
    expect(findPressScale('.r [data-radix-slider-thumb]:active { transform: scale(1.08); }', true)).toHaveLength(0);
    expect(findPressScale('<SliderPrimitive.Thumb\n className={cn(\n "active:scale-110")} />', false)).toHaveLength(0);
  });

  it('no source file contains a press scale', () => {
    const offenders: string[] = [];
    for (const f of walk(ROOT)) {
      const hits = findPressScale(readFileSync(f, 'utf8'), f.endsWith('.css'));
      for (const h of hits) offenders.push(`${f.replace(ROOT, 'src')} ${h}`);
    }
    expect(offenders).toEqual([]);
  });
});
