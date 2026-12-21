"""Brief 235 screenshots of mock parts 1, 3, 6 and 10 as built, on fixture reads.
Keep beside the Vitest tests; run a copy in its own /tmp/browser folder."""
import asyncio
import json
import re
from pathlib import Path
from urllib.request import urlopen
from playwright.async_api import async_playwright, expect

OUT = Path(__file__).parent
expect.set_options(timeout=15000)
BASE = 'http://localhost:8080'

def hrow(kind, label, value, tier, scope=''):
    return {'kind': kind, 'scope_key': scope, 'label': label, 'value': value, 'tier': tier, 'bronze': 10, 'silver': 50, 'gold': 100,
            'next_tier': None, 'next_at': None, 'holders': 40, 'rarity_pct': 6}

HONOURS = {'visible': True, 'own': True, 'connected': True, 'honours': [
    hrow('courses_played', 'Courses played', 58, 'silver'), hrow('crowns', 'Crowns', 12, 'bronze'),
    hrow('top100', 'Top 100 · GB&I', 25, 'bronze', 'gb-i'), hrow('courses_rated', 'Courses rated', 31, 'bronze')]}

def race(kind, scope, label, position, courses, qualified, minimum, leader, gap, anyone=True):
    return {'kind': kind, 'scope_key': scope, 'label': label, 'position': position, 'courses': courses, 'qualified': qualified,
            'minimum': minimum, 'leader_courses': leader, 'gap': None if position == 1 else gap,
            'lead_by': gap if position == 1 else None, 'to_qualify': max(0, minimum - courses), 'anyone_qualified': anyone}

BASE_TITLES = {'visible': True, 'year': 2027, 'first_year': 2027, 'racing': True, 'awarded_on': '2027-12-31', 'minimum_county': 3, 'minimum_top100': 5}
OWN = {**BASE_TITLES, 'own': True, 'held': [], 'races': [
    race('county', 'kent', 'Kent', 1, 6, True, 3, 6, 1), race('top100', 'gb-i', 'GB&I Top 100', 2, 7, True, 5, 9, 2),
    race('county', 'surrey', 'Surrey', 4, 2, False, 3, 2, 0, False)],
    'top100_progress': [{'scope_key': 'global', 'label': 'Worldwide', 'value': 8, 'tier': None, 'bronze': 25},
                        {'scope_key': 'gb-i', 'label': 'GB&I', 'value': 25, 'tier': 'bronze', 'bronze': 25},
                        {'scope_key': 'europe', 'label': 'Continental Europe', 'value': 4, 'tier': None, 'bronze': 25},
                        {'scope_key': 'usa', 'label': 'USA', 'value': 0, 'tier': None, 'bronze': 25}]}
VISITOR = {**BASE_TITLES, 'own': False, 'year': 2028, 'held': [{'year': 2027, 'kind': 'county', 'scope_key': 'kent', 'label': 'Kent', 'courses': 14}],
           'races': [race('top100', 'gb-i', 'GB&I Top 100', 1, 4, True, 5, 4, 1)], 'top100_progress': []}

def stand(position, name, courses, you=False, level=False):
    return {'position': position, 'courses': courses, 'helpful': 0, 'is_you': you, 'user_id': f'u{position}', 'name': name, 'level_above': level}

DETAIL = {'found': True, 'kind': 'top100', 'scope_key': 'gb-i', 'label': 'GB&I Top 100', 'year': 2027, 'awarded': False, 'awarded_on': '2027-12-31',
          'minimum': 5, 'qualified_count': 5, 'leader_courses': 9,
          'standings': [stand(1, 'Harriet W', 9), stand(2, 'Ben H', 7, you=True), stand(3, 'Owen P', 7, level=True), stand(4, 'Ravi S', 5), stand(5, 'Callum D', 5)],
          'you': {'position': 2, 'courses': 7, 'qualified': True, 'gap': 2, 'to_qualify': 0}}

async def main():
    index = urlopen(BASE).read().decode()
    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
    assert any('/src/main.tsx' in s for s in scripts)
    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief235Shots.tsx') for s in scripts]
    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0;background:#0A0A0C"><div id="root"></div></body></html>'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        for part in ('1', '3', '6', '10'):
            context = await browser.new_context(viewport={'width': 390, 'height': 1300 if part == '6' else 900}, device_scale_factor=2)
            page = await context.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))

            async def data_route(route, request=None, *, part=part):
                url = route.request.url
                data = None
                if '/rpc/get_member_honours' in url: data = HONOURS if part == '1' else {**HONOURS, 'own': False, 'connected': None}
                elif '/rpc/get_member_titles' in url: data = OWN if part == '1' else VISITOR
                elif '/rpc/get_title_detail' in url: data = DETAIL
                await route.fulfill(status=200, content_type='application/json', body=json.dumps(data), headers={'Access-Control-Allow-Origin': '*'})

            await page.route('**/*.supabase.co/**', data_route)
            await page.route('**/__brief235*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
            try:
                await page.goto(f'{BASE}/__brief235?part={part}', wait_until='domcontentloaded')
                if part == '1':
                    await expect(page.get_by_text('Leading · 6 Kent courses · 1 ahead', exact=True)).to_be_visible()
                    await expect(page.get_by_text('8 of 25 · 17 to bronze', exact=True)).to_be_visible()
                elif part == '3':
                    await expect(page.get_by_text('Leading 2028 so far', exact=True)).to_be_visible()
                elif part == '6':
                    await expect(page.get_by_text('How it is won', exact=True)).to_be_visible()
                    await expect(page.get_by_text('Two more GB&I Top 100 courses and you draw level. On a tie, the most helpful votes wins.', exact=True)).to_be_visible()
                else:
                    await expect(page.get_by_text('You entered the race · Surrey', exact=True)).to_be_visible()
                overflow = await page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                assert overflow <= 0, (part, overflow)
                assert not errors, errors
                await page.screenshot(path=str(OUT / f'part{part}.png'))
                print('PASS part', part)
            except Exception:
                print('FAILED part', part, errors)
                print(await page.locator('body').aria_snapshot())
                await page.screenshot(path=str(OUT / f'failure{part}.png'))
                raise
            finally:
                await context.close()
        await browser.close()

asyncio.run(main())
