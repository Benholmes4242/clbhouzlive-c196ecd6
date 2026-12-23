"""Brief 248 screenshots on fixture data: the Top coach line, the Top coach card
(own and visitor), the checklist with both met, the golfer status card's note,
and the club welcome sheet (claimed, and moved as before). Keep beside the
Vitest tests; run a copy in its own /tmp/browser folder."""
import asyncio
import json
import re
from pathlib import Path
from urllib.request import urlopen
from playwright.async_api import async_playwright, expect

OUT = Path(__file__).parent
expect.set_options(timeout=15000)
BASE = 'http://localhost:8080'
QUARTER = re.compile(r'January to March|April to June|2027|Next check|quarter', re.I)
# part -> (selector to wait for and capture, is a sheet, {selector: exact text})
PARTS = {
    'line': ('[data-top-coach-line]', False, {'.tc-line-text': 'Top coach'}),
    'card-own': ('[data-top-coach-card]', True, {
        '[data-top-coach-body]': 'Over the last 12 months, 12 of the 13 golfers you coached improved, by 5.4 on average.',
        '[data-top-coach-note]': 'Checked live against the last 12 months. Keep both to stay Top coach.'}),
    'card-visitor': ('[data-top-coach-card]', True, {
        '[data-top-coach-body]': 'Tom is a Top coach. Over the last 12 months, 12 of the 13 golfers they coached improved, by 5.4 on average.',
        '[data-top-coach-note]': "Every coach on clbhouz is checked live against the last 12 months. A golfer's change comes from their official handicap record while they were coached."}),
    'checklist': ('[data-top-coach-checklist]', False, {
        '[data-top-coach-checklist] .ov48-kicker': 'Top coach · Checked live', '[data-top-coach-track]': "Both met: you're a Top coach."}),
    'status': ('[data-status-sheet]', True, {
        '.st-src': "Lines move live as members join and handicaps change. Men and women are ranked separately. Pros aren't ranked."}),
    'welcome-claimed': ('[data-course-status-moment]', True, {
        '[data-course-status-body]': "Royal St George's is 14th of the 285 courses golfers rated on clbhouz in the last 12 months.",
        '[data-course-status-moment] h3': "Royal St George's is Top 5%"}),
    'welcome-moved': ('[data-course-status-moment]', True, {
        '[data-course-status-body]': 'A new rating moved your course to 14th of the 285 courses rated on clbhouz in the last 12 months.'}),
}


async def main():
    index = urlopen(BASE).read().decode()
    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
    assert any('/src/main.tsx' in s for s in scripts)
    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief248Shots.tsx') for s in scripts]
    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0;background:#0A0A0C"><div id="root"></div></body></html>'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        for part, (target, sheet, texts) in PARTS.items():
            context = await browser.new_context(viewport={'width': 390, 'height': 900}, device_scale_factor=2)
            page = await context.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            await page.route('**/*.supabase.co/**', lambda route: route.fulfill(status=200, content_type='application/json', body=json.dumps(None), headers={'Access-Control-Allow-Origin': '*'}))
            await page.route('**/__brief248*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
            await page.goto(f'{BASE}/__brief248?part={part}', wait_until='domcontentloaded')
            await expect(page.locator(target).first).to_be_visible()
            for selector, words in texts.items():
                await expect(page.locator(selector).first).to_have_text(words)
            if sheet:
                # The sheet slides up: wait until it has come to rest inside the screen.
                await page.wait_for_function('''(sel) => { const el = document.querySelector(sel); if (!el) return false; const r = el.getBoundingClientRect();
                    const now = Math.round(r.top); const was = window.__top; window.__top = now; return was === now && r.bottom <= window.innerHeight + 1; }''', arg=target, polling=250)
            if part != 'status':
                assert not QUARTER.search(await page.locator(target).first.inner_text()), part
            await page.locator(target if sheet else '[data-shot]').first.screenshot(path=str(OUT / f'brief248-{part}.png'))
            assert not errors, errors
            overflow = await page.evaluate('document.documentElement.scrollWidth - window.innerWidth')
            assert overflow <= 0, (part, overflow)
            print('PASS', part)
            await context.close()
        await browser.close()

asyncio.run(main())
