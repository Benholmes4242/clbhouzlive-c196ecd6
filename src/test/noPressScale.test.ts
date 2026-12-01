/**
 * Brief 56 guard: nothing changes size when touched. Press feedback is
 * opacity or tint only; the only allowed press scale is a slider thumb.
 */
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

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

const PRESS_SELECTOR = /:active|\[data-pressed|\.pressed\b|\.is-pressed\b|dragging|isDragging|lifted|active-drag|reorder/;
const SCALE_BODY = /transform\s*:[^;}]*scale|(^|[;{\s])scale\s*:/;
const DRAG_STATE = /dragging|isDragging|lifted|isLifted|active[-_]?drag|reorder/i;
const SCALE_VALUE = /\bscale(?:[XYZ])?\s*[:(]|scale-/;
// This exact keyed heart animation confirms a like AFTER the tap, not while
// the finger is down. Never exempt its file, pressed styles, or other scales.
const ALLOWED_CONFIRMATION_SCALES = [{
  file: 'src/components/feed/FeedActionRail.tsx',
  expression: 'animateKey ? { scale: 0.8 } : false',
}];

export function findPressScale(src: string, isCss: boolean, file = ''): string[] {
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
  if (!isCss) {
    // Parse conditions rather than single lines: templates, multiline style
    // objects, short-circuit expressions and imperative drag branches count.
    const tree = ts.createSourceFile('guard.tsx', src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const visit = (node: ts.Node) => {
      let condition: ts.Node | undefined;
      let body: ts.Node | undefined;
      if (ts.isConditionalExpression(node)) { condition = node.condition; body = node; }
      else if (ts.isIfStatement(node)) { condition = node.expression; body = node.thenStatement; }
      else if (ts.isBinaryExpression(node) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken].includes(node.operatorToken.kind)) {
        condition = node.left; body = node.right;
      }
      if (condition && body && SCALE_VALUE.test(body.getText(tree)) && (DRAG_STATE.test(condition.getText(tree)) || /\banimateKey\b/.test(condition.getText(tree)))) {
        const expression = node.getText(tree);
        const allowed = ALLOWED_CONFIRMATION_SCALES.some(a => a.file === file && a.expression === expression);
        const ctx = src.slice(Math.max(0, node.getStart(tree) - 180), node.end);
        if (!allowed && !SLIDER_THUMB.test(ctx)) {
          hits.push(`${tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1}: ${expression}`);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(tree);
  }
  if (isCss || PRESS_SELECTOR.test(src)) {
    const rule = /([^{}]+)\{([^{}]*)\}/g;
    let r: RegExpExecArray | null;
    while ((r = rule.exec(src))) {
      const sel = r[1].replace(/\/\*[\s\S]*?\*\//g, '');
      if (PRESS_SELECTOR.test(sel) && SCALE_BODY.test(r[2]) && !SLIDER_THUMB.test(sel)) {
        const start = r.index + r[1].search(/\S/);
        const line = src.slice(0, start).split('\n').length;
        hits.push(`${line}: rule: ${sel.trim()}`);
      }
    }
  }
  // AST, line and rule scans can report the same offence. Keep the first
  // diagnostic per file + source line without weakening any detection rule.
  const seen = new Set<string>();
  return hits.filter(hit => {
    const key = `${file}:${hit.slice(0, hit.indexOf(':'))}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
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
    for (const state of ['dragging', 'isDragging', 'lifted', 'isLifted', 'activeDrag', 'reorder']) {
      expect(findPressScale(`const transform = ${state} ? 'scale(1.06)' : 'none';`, false)).toHaveLength(1);
    }
    expect(findPressScale('const transform = `translateX(${x}px)${isLifted && !reduce ? " scale(1.06)" : ""}`;', false)).toHaveLength(1);
    expect(findPressScale('const style = isDragging && {\n transform: "scale(1.06)"\n};', false)).toHaveLength(1);
    expect(findPressScale('if (dragging) { el.style.transform = "scale(1.06)"; }', false)).toHaveLength(1);
    expect(findPressScale('.tile[data-active-drag=true] { transform: scale(1.06); }', true)).toHaveLength(1);
    expect(findPressScale('const transform = lifted ? "translateX(10px)" : "none";', false)).toHaveLength(0);
    const heart = '<motion.span initial={animateKey ? { scale: 0.8 } : false} />';
    expect(findPressScale(heart, false, 'src/components/feed/FeedActionRail.tsx')).toHaveLength(0);
    expect(findPressScale(heart, false, 'src/components/Other.tsx')).toHaveLength(1);
    expect(findPressScale(heart.replace('0.8', '0.7'), false, 'src/components/feed/FeedActionRail.tsx')).toHaveLength(1);
    expect(findPressScale('<motion.span whileTap={{ scale: 0.8 }} />', false, 'src/components/feed/FeedActionRail.tsx')).toHaveLength(1);
  });

  it('no source file contains a press scale', () => {
    const offenders: string[] = [];
    for (const f of walk(ROOT)) {
      const hits = findPressScale(readFileSync(f, 'utf8'), f.endsWith('.css'), f.replace(process.cwd() + '/', ''));
      for (const h of hits) offenders.push(`${f.replace(ROOT, 'src')} ${h}`);
    }
    expect(offenders).toEqual([]);
  }, 60_000);
});
