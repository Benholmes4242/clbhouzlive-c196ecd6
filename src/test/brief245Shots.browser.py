"""Brief 245 screenshots: mock states 1, 3, 4, 6, 7, 8, 9, 11 and 12 as built,
on fixture reads, each beside the signed-off mock's own phone. Keep beside the
Vitest tests; run a copy in its own /tmp/browser folder with the mock's path
as the first argument."""
import asyncio
import json
import re
import sys
from pathlib import Path
from urllib.request import urlopen
from PIL import Image
from playwright.async_api import async_playwright, expect

OUT = Path(__file__).parent
MOCK = Path(sys.argv[1]) if len(sys.argv) > 1 else None
expect.set_options(timeout=15000)
BASE = 'http://localhost:8080'

LEVELS = {'wins': (1, 3, 5), 'top10s': (3, 10, 25), 'world_rank': (2000, 1000, 300), 'golfers_coached': (5, 15, 30), 'golfers_improved': (5, 10, 25), 'courses_rated': (25, 50, 100), 'top100': (25, 50, 100)}
LABELS = {'wins': 'Wins', 'top10s': 'Top 10s', 'world_rank': 'Best world ranking', 'golfers_coached': 'Golfers coached', 'golfers_improved': 'Golfers improved', 'courses_rated': 'Courses rated', 'top100': 'Top 100 · GB&I'}
ORDER = ['bronze', 'silver', 'gold']

def row(kind, value, tier, **extra):
    levels = LEVELS[kind]
    nxt = None if tier == 'gold' else ORDER[ORDER.index(tier) + 1] if tier else 'bronze'
    out = {'kind': kind, 'scope_key': 'gb-i' if kind == 'top100' else '', 'label': LABELS[kind], 'value': value, 'tier': tier, 'bronze': levels[0], 'silver': levels[1], 'gold': levels[2],
           'next_tier': nxt, 'next_at': levels[ORDER.index(nxt)] if nxt else None, 'holders': None, 'rarity_pct': None, 'lower_is_better': kind == 'world_rank'}
    out.update(extra)
    return out

def honours(rows): return {'visible': True, 'own': True, 'connected': False, 'honours': rows}

HONOURS = {
    's1': honours([row('world_rank', 667, 'silver'), row('top10s', 3, 'bronze'), row('top100', 27, 'bronze'), row('wins', 0, None, placeholder=True)]),
    's3': honours([row('top10s', 1, None), row('world_rank', 4284, None), row('wins', 0, None, placeholder=True)]),
    's4': honours([row('golfers_improved', 12, 'silver'), row('golfers_coached', 13, 'bronze'), row('courses_rated', 26, 'bronze')]),
    's6': honours([row('golfers_coached', 1, None), row('golfers_improved', 1, None), row('courses_rated', 4, None)]),
}
DETAIL = {
    's9': dict(row('world_rank', 667, 'silver'), visible=True, own=True, tier_dates={'bronze': '2025-06-09', 'silver': '2026-09-14', 'gold': None}, total_items=0, items=[], current_rank=675, best_rank_date='2026-09-14', source='owgr'),
    's11': dict(row('golfers_improved', 12, 'silver'), visible=True, own=True, tier_dates={'bronze': '2026-03-02', 'silver': '2026-10-05', 'gold': None}, total_items=12, average_change=-5.4, items=[
        {'name': 'Rob Pryce', 'avatar_url': None, 'start_index': 18.2, 'now_index': 12.4, 'change': -5.8, 'ended_at': None, 'date': '2026-03-10'},
        {'name': None, 'avatar_url': None, 'start_index': 24.0, 'now_index': 21.1, 'change': -2.9, 'ended_at': None, 'date': '2026-05-01'},
        {'name': 'Lucy Hart', 'avatar_url': None, 'start_index': 11.6, 'now_index': 9.8, 'change': -1.8, 'ended_at': None, 'date': '2026-01-12'},
    ]),
}
PARTS = {'s1': 1, 's3': 3, 's4': 4, 's6': 6, 's7': 7, 's8': 8, 's9': 9, 's11': 11, 's12': 12}
WAIT = {'s1': '[data-honours="earned"]', 's3': '[data-honours="none"]', 's4': '[data-honours="earned"]', 's6': '[data-honours="none"]', 's7': '[data-top-coach-card]', 's8': '[data-top-coach-card]',
        's9': '[data-honour-rarity]', 's11': '[data-honour-items]', 's12': '[data-shot-activity]'}


async def main():
    index = urlopen(BASE).read().decode()
    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
    assert any('/src/main.tsx' in s for s in scripts)
    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief245Shots.tsx') for s in scripts]
    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0;background:#0A0A0C"><div id="root"></div></body></html>'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        mock_page = None
        if MOCK:
            mock_context = await browser.new_context(viewport={'width': 430, 'height': 1000}, device_scale_factor=2)
            mock_page = await mock_context.new_page()
            await mock_page.set_content(MOCK.read_text(encoding='utf-8'))
        for part, number in PARTS.items():
            context = await browser.new_context(viewport={'width': 390, 'height': 900}, device_scale_factor=2)
            page = await context.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))

            async def data_route(route, request=None, *, part=part):
                url = route.request.url
                data = [] if '/rest/v1/' in url and '/rpc/' not in url else None
                if '/rpc/get_member_honours' in url: data = HONOURS.get(part)
                elif '/rpc/get_honour_detail' in url: data = DETAIL.get(part)
                await route.fulfill(status=200, content_type='application/json', body=json.dumps(data), headers={'Access-Control-Allow-Origin': '*'})

            await page.route('**/*.supabase.co/**', data_route)
            await page.route('**/__brief245*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
            await page.goto(f'{BASE}/__brief245?part={part}', wait_until='domcontentloaded')
            await expect(page.locator(WAIT[part]).first).to_be_visible()
            if part in ('s1', 's3', 's4', 's6', 's12'):
                await page.locator('[data-shot]').screenshot(path=str(OUT / f'{part}-build.png'))
            else:
                # The sheet slides up: wait until it has come to rest inside the screen.
                target = '[data-top-coach-card]' if part in ('s7', 's8') else '[data-honour-sheet]'
                await page.wait_for_function('''(sel) => { const el = document.querySelector(sel); if (!el) return false; const r = el.getBoundingClientRect();
                    const now = Math.round(r.top); const was = window.__top; window.__top = now; return was === now && r.bottom <= window.innerHeight + 1; }''', arg=target, polling=250)
                await page.locator(target).screenshot(path=str(OUT / f'{part}-build.png'))
            assert not errors, errors
            # Checks the picture should back up.
            if part == 's1':
                await expect(page.locator('[data-honour-tile="world_rank"] .hon-lab')).to_have_text('Best world rank')
                await expect(page.locator('[data-honour-closest="world_rank"] .hon-nline')).to_have_text('Best 667 · gold is inside 300')
            if part == 's4':
                await expect(page.locator('[data-top-coach-track]')).to_have_text('On track to stay Top coach for April to June.')
                box = await page.locator('[data-top-coach-line] [data-top-coach-plate]').bounding_box()
                assert round(box['height']) == 16, box
            if part == 's6':
                await expect(page.locator('[data-top-coach-add]')).to_have_text('Add a golfer')
            if part == 's12':
                box = await page.locator('[data-top-coach-square]').bounding_box()
                assert (round(box['width']), round(box['height'])) == (40, 40), box
                assert await page.locator('[data-honour-medal]').count() == 4
            if mock_page:
                section = mock_page.locator('.part').nth(number)  # part 0 is the decisions list
                await expect(section.locator('h2')).to_contain_text(f'{number} ·')
                phone = section.locator('.phone')
                await phone.screenshot(path=str(OUT / f'{part}-mock.png'))
                left, right = Image.open(OUT / f'{part}-mock.png').convert('RGB'), Image.open(OUT / f'{part}-build.png').convert('RGB')
                gap = 48
                sheet = Image.new('RGB', (left.width + gap + right.width, max(left.height, right.height)), (5, 5, 6))
                sheet.paste(left, (0, 0)); sheet.paste(right, (left.width + gap, 0))
                sheet.save(OUT / f'brief245-state-{number}-mock-left-build-right.png')
            print('PASS', part)
            await context.close()
        await browser.close()

asyncio.run(main())
