"""Brief 247 screenshots: mock states 1 to 11 as built, plus the Top 1% and
no-ratings Insights cards and a 360px course row with a long name, on fixture
reads, each mock state beside the signed-off mock's own phone. Keep beside the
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

COUNTS = {'top1': 2, 'top5': 14, 'top10': 26}
COURSE = {
    'c-yas': {'tier': 'top1', 'pct': '1%', 'place': 1, 'pool': 285, 'avg_rating': 10.0, 'golfers': 3, 'counts': COUNTS, 'window_months': 12},
    'c-pennard': {'tier': None},
}
MARKS = [{'course_id': 'c-yas', 'tier': 'top1', 'pct': '1%'}, {'course_id': 'c-rcd', 'tier': 'top1', 'pct': '1%'},
         {'course_id': 'c-tralee', 'tier': 'top5', 'pct': '5%'}, {'course_id': 'c-morf', 'tier': 'top10', 'pct': '10%'}]
BASE_TEAM = {'course_id': 'c1', 'rated': True, 'pool': 285, 'window_months': 12}
TEAM = {
    's6': [dict(BASE_TEAM, course_name="Royal St George's Golf Club", tier='top10', pct='10%', score=8.68, place=15, at_risk=False, hold_line=8.63, above_line=0.05, scale_low=8.63, next_tier='top5', next_pct='5%', next_line=8.70, to_go=0.02, one_rating=8.8, tens_needed=None)],
    's7': [dict(BASE_TEAM, course_name='Worplesdon Golf Club', tier='top10', pct='10%', score=8.64, place=24, at_risk=True, hold_line=8.63, above_line=0.01, scale_low=8.63, next_tier='top5', next_pct='5%', next_line=8.70, to_go=0.06, one_rating=9.4)],
    's8': [dict(BASE_TEAM, course_name='Pennard Golf Club', tier=None, pct=None, score=8.62, place=30, at_risk=False, next_tier='top10', next_pct='10%', next_line=8.63, to_go=0.01, one_rating=8.7)],
    's13': [dict(BASE_TEAM, course_name='Royal County Down (Championship)', tier='top1', pct='1%', score=9.36, place=2, at_risk=False, hold_line=9.07, above_line=0.29, next_tier=None, next_pct=None, next_line=None, to_go=None)],
    's14': [dict(BASE_TEAM, course_name='Pennard Golf Club', rated=False, tier=None, score=None, place=None)],
}
CLUB = {'tier': 'top10', 'pct': '10%', 'course_id': 'c-red', 'course_name': "St George's Hill (Red & Blue)", 'named': True, 'place': 26, 'pool': 285}
# part -> (mock part number or None, viewport width, selector to wait for, selector to capture)
PARTS = {
    's1': (1, 390, '[data-course-status-line]', '[data-shot]'), 's2': (2, 390, '[data-course-title]', '[data-shot]'),
    's3': (3, 390, '[data-course-status-mark="top10"]', '[data-shot]'), 's4': (4, 390, '[data-course-status-card]', '[data-course-status-card]'),
    's5': (5, 390, '[data-course-status-line]', '[data-shot]'), 's6': (6, 390, '[data-course-team-card="chasing"]', '[data-shot]'),
    's7': (7, 390, '[data-course-team-card="risk"]', '[data-shot]'), 's8': (8, 390, '[data-course-team-card="not_in"]', '[data-shot]'),
    's9': (9, 390, '[data-course-team-card="loading"]', '[data-shot]'), 's10': (10, 390, '[data-course-status-moment]', '[data-course-status-moment]'),
    's11': (11, 390, '[data-shot-activity]', '[data-shot]'), 's13': (None, 390, '[data-course-team-card="top1"]', '[data-shot]'),
    's14': (None, 390, '[data-course-team-card="unrated"]', '[data-shot]'), 's15': (3, 390, '[data-rail-card] [data-course-status-mark]', '[data-shot]'), 's12': (None, 360, '[data-shot-long] [data-course-status-mark]', '[data-shot]'),
}
SHEETS = ('s4', 's10')


async def main():
    index = urlopen(BASE).read().decode()
    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
    assert any('/src/main.tsx' in s for s in scripts)
    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief247Shots.tsx') for s in scripts]
    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0;background:#0A0A0C"><div id="root"></div></body></html>'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        mock_page = None
        if MOCK:
            mock_context = await browser.new_context(viewport={'width': 430, 'height': 1000}, device_scale_factor=2)
            mock_page = await mock_context.new_page()
            await mock_page.set_content(MOCK.read_text(encoding='utf-8'))
        for part, (number, width, wait, target) in PARTS.items():
            context = await browser.new_context(viewport={'width': width, 'height': 900}, device_scale_factor=2)
            page = await context.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            calls = []

            async def data_route(route, request=None, *, part=part, calls=calls):
                url = route.request.url
                body = route.request.post_data_json if route.request.method == 'POST' else None
                data = [] if '/rest/v1/' in url and '/rpc/' not in url else None
                if '/rpc/get_course_statuses' in url: calls.append(url); data = MARKS
                elif '/rpc/get_course_status_team' in url:
                    if part == 's9':
                        return  # never answered: the loading shell stays
                    data = {'visible': True, 'courses': TEAM.get(part, [])}
                elif '/rpc/get_business_course_status' in url: data = CLUB
                elif '/rpc/get_course_status' in url: data = COURSE.get((body or {}).get('p_course_id'), {'tier': None})
                await route.fulfill(status=200, content_type='application/json', body=json.dumps(data), headers={'Access-Control-Allow-Origin': '*'})

            await page.route('**/*.supabase.co/**', data_route)
            await page.route('**/__brief247*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
            await page.goto(f'{BASE}/__brief247?part={part}', wait_until='domcontentloaded')
            await expect(page.locator(wait).first).to_be_visible()
            if part in SHEETS:
                # The sheet slides up: wait until it has come to rest inside the screen.
                await page.wait_for_function('''(sel) => { const el = document.querySelector(sel); if (!el) return false; const r = el.getBoundingClientRect();
                    const now = Math.round(r.top); const was = window.__top; window.__top = now; return was === now && r.bottom <= window.innerHeight + 1; }''', arg=target, polling=250)
            await page.locator(target).first.screenshot(path=str(OUT / f'{part}-build.png'))
            assert not errors, errors
            # Checks the picture should back up.
            overflow = await page.evaluate('document.documentElement.scrollWidth - window.innerWidth')
            assert overflow <= 0, (part, overflow)
            if part == 's1':
                await expect(page.locator('.st-line-text')).to_have_text('Top 1% of courses on clbhouz')
                venue = await page.locator('[data-course-title]').bounding_box()
                line = await page.locator('[data-course-status-line]').bounding_box()
                assert line['y'] > venue['y'], (venue, line)
            if part == 's2':
                assert await page.locator('[data-course-status-line]').count() == 0
            if part == 's3':
                assert len(calls) == 1, calls  # one read for the screenful
                assert await page.locator('[data-course-status-mark]').count() == 4
                for mark in await page.locator('[data-course-status-mark] [data-status-plate]').all():
                    box = await mark.bounding_box(); assert round(box['height']) == 16, box
            if part == 's5':
                await expect(page.locator('.st-line-text')).to_have_text('Red & Blue · Top 10% of courses on clbhouz')
            if part == 's5':
                name = await page.locator('.pf98-name').bounding_box()
                line = await page.locator('[data-course-status-line]').bounding_box()
                assert line['y'] > name['y'], (name, line)
            if part == 's15':
                assert await page.locator('[data-rail-card]').count() == 2
                assert await page.locator('[data-rail-card] [data-course-status-mark]').count() == 1
                box = await page.locator('[data-rail-card] [data-status-plate]').bounding_box(); assert round(box['height']) == 16, box
            if part == 's12':
                for row in await page.locator('[data-course-name-status]').all():
                    plate = await row.locator('[data-status-plate]').bounding_box(); wrap = await row.bounding_box()
                    assert round(plate['height']) == 16 and plate['width'] >= 22, plate
                    assert plate['x'] + plate['width'] <= wrap['x'] + wrap['width'] + 0.5, (plate, wrap)
                    assert wrap['x'] + wrap['width'] <= 360, wrap
            if mock_page and number:
                section = mock_page.locator('.part').nth(number)  # part 0 is the decisions list
                await expect(section.locator('h2')).to_contain_text(f'{number} ·')
                await section.locator('.phone').screenshot(path=str(OUT / f'{part}-mock.png'))
                left, right = Image.open(OUT / f'{part}-mock.png').convert('RGB'), Image.open(OUT / f'{part}-build.png').convert('RGB')
                gap = 48
                sheet = Image.new('RGB', (left.width + gap + right.width, max(left.height, right.height)), (5, 5, 6))
                sheet.paste(left, (0, 0)); sheet.paste(right, (left.width + gap, 0))
                sheet.save(OUT / (f'brief247-rail-card-mock-3-left-build-right.png' if part == 's15' else f'brief247-state-{number}-mock-left-build-right.png'))
            print('PASS', part)
            await context.close()
        await browser.close()

asyncio.run(main())
