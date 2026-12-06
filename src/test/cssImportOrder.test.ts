import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

// Parse CSS rather than matching lines: comments and quoted braces cannot
// accidentally conceal a real rule before an import.
const sourceRoot = resolve('src');
function cssFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? cssFiles(path) : entry.name.endsWith('.css') ? [path] : [];
  });
}

describe('stylesheet import order', () => {
  for (const file of cssFiles(sourceRoot).sort()) {
    const source = readFileSync(file, 'utf8');
    if (!/@import\b/i.test(source)) continue;
    const name = relative(resolve('.'), file);
    it(`${name}: imports precede all rules`, () => {
      const root = postcss.parse(source, { from: file });
      const imports = root.nodes.filter((node) => node.type === 'atrule' && node.name.toLowerCase() === 'import');
      const lastImport = imports.at(-1);
      const violations: string[] = [];
      root.walkAtRules(/^import$/i, (node) => {
        if (node.parent !== root) violations.push(`${name}:${node.source?.start?.line}: nested @import`);
      });
      if (lastImport) {
        for (const node of root.nodes.slice(0, root.nodes.indexOf(lastImport))) {
          if (node.type === 'comment') continue;
          if (node.type === 'atrule' && ['charset', 'import', 'layer'].includes(node.name.toLowerCase())) continue;
          violations.push(`${name}:${node.source?.start?.line}: ${node.type === 'atrule' ? `@${node.name}` : 'rule'} before last @import at line ${lastImport.source?.start?.line}`);
        }
      }
      expect(violations, violations.join('\n')).toEqual([]);
    });
  }
});