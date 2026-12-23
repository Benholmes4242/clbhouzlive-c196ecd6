"""Brief 250 screenshots: every badge drawn by the app's own components, on the
canvas and over a photo, plus the signed-off mock for comparison. Also checks
each badge's drawn height, corners and glass against the brief. Keep beside the
Vitest tests; run a copy in its own /tmp/browser folder with the mock path as
the first argument."""
import asyncio
import json
import re
import sys
from pathlib import Path
from urllib.request import urlopen
from playwright.async_api import async_playwright, expect

OUT = Path(__file__).parent
MOCK = Path(sys.argv[1]) if len(sys.argv) > 1 else None
expect.set_options(timeout=15000)
BASE = 'http://localhost:8080'
GLASS = 'blur(1.5px) saturate(1.3) brightness(1.06)'
# (selector inside the canvas scene, expected height, expected text)
CHECKS = [
    ('[data-row="12"] .pro-label', 12, 'PRO'), ('[data-row="12"] .st-plate[data-kind="gold"]', 12, '1%'),
    ('[data-row="16"] .pro-label', 16, 'PRO'), ('[data-row="16"] .st-plate[data-kind="silver"]', 16, '5%'), ('[data-row="16"] .tc-plate', 16, 'TOP COACH'),
    ('[data-row="18"] .pro-label', 18, 'PRO'), ('[data-row="18"] .glass-tag >> nth=0', 18, 'REVIEW'), ('[data-row="18"] .glass-tag >> nth=1', 18, 'TOP 100'),
    ('[data-row="20"] .st-plate[data-kind="bronze"]', 20, '10%'), ('[data-row="20"] .tc-plate', 20, 'TOP COACH'),
    ('[data-row="34"] .st-plate[data-kind="gold"]', 34, '1%'), ('[data-row="sq"] .tc-sq', 40, 'TOPCOACH'),
]


async def main():
    index = urlopen(BASE).read().decode()
    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
    assert any('/src/main.tsx' in s for s in scripts)
    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief250Shots.tsx') for s in scripts]
    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0;background:#000"><div id="root"></div></body></html>'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 1000, 'height': 1800}, device_scale_factor=2)
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.route('**/*.supabase.co/**', lambda route: route.fulfill(status=200, content_type='application/json', body=json.dumps(None), headers={'Access-Control-Allow-Origin': '*'}))
        await page.route('**/__brief250*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
        await page.goto(f'{BASE}/__brief250', wait_until='domcontentloaded')
        await expect(page.locator('[data-scene="zoom"] .glass-tag')).to_be_visible()
        canvas = page.locator('[data-scene="canvas"]')
        for selector, height, words in CHECKS:
            el = canvas.locator(selector)
            await expect(el).to_be_visible()
            await expect(el).to_have_text(words)
            got = await el.evaluate('''(n) => { const s = getComputedStyle(n); const r = n.getBoundingClientRect();
                return { h: r.height, radius: s.borderTopLeftRadius, glass: s.backdropFilter || s.webkitBackdropFilter, border: s.borderTopWidth, rim: getComputedStyle(n, '::before').content }; }''')
            assert abs(got['h'] - height) < 0.01, (selector, got)
            assert got['radius'] == ('13px' if 'tc-sq' in selector else '999px'), (selector, got)
            assert got['glass'] == GLASS, (selector, got)
            assert got['border'] == '0px' and got['rim'] == '""', (selector, got)
            print('PASS', selector, got['h'])
        dim = await canvas.locator('[data-row="dim"] .st-plate').first.evaluate('(n) => getComputedStyle(n).opacity')
        assert dim == '0.55', dim
        for scene in ('canvas', 'photo', 'zoom'):
            await page.locator(f'[data-scene="{scene}"]').screenshot(path=str(OUT / f'brief250-app-{scene}.png'))
        assert not errors, errors
        if MOCK:
            mock = await context.new_page()
            await mock.set_content(MOCK.read_text())
            scenes = mock.locator('.scene')
            await expect(scenes.first).to_be_visible()
            for i, name in enumerate(['zoom', 'canvas', 'photo', 'coach-and-tags', 'post-canvas', 'post-photo', 'states']):
                await scenes.nth(i).screenshot(path=str(OUT / f'brief250-mock-{name}.png'))
            print('PASS mock scenes', await scenes.count())
        await browser.close()

asyncio.run(main())
