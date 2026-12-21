"""Brief 237 screenshots: the command centre's Right now tiles and the Top 100
lists block, as built, on fixture reads. Keep beside the Vitest tests; run a
copy in its own /tmp/browser folder."""
import asyncio
import json
import re
from datetime import datetime, timedelta, timezone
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
    hrow('courses_played', 'Courses played', 58, 'silver'), hrow('top100', 'Top 100 · GB&I', 100, 'gold', 'gb-i'),
    hrow('top100', 'Top 100 · Worldwide', 62, 'silver', 'global'), hrow('top100', 'Top 100 · USA', 27, 'bronze', 'usa')]}
STEP = {'bronze': 25, 'silver': 50, 'gold': 100}
TITLES = {'visible': True, 'own': True, 'year': 2026, 'first_year': 2027, 'racing': False, 'awarded_on': None, 'minimum_county': 3, 'minimum_top100': 5,
          'held': [], 'races': [], 'top100_progress': [
              {'scope_key': 'gb-i', 'label': 'GB&I', 'value': 100, 'tier': 'gold', **STEP, 'next_tier': None, 'next_at': None},
              {'scope_key': 'global', 'label': 'Worldwide', 'value': 62, 'tier': 'silver', **STEP, 'next_tier': 'gold', 'next_at': 100},
              {'scope_key': 'usa', 'label': 'USA', 'value': 27, 'tier': 'bronze', **STEP, 'next_tier': 'silver', 'next_at': 50},
              {'scope_key': 'europe', 'label': 'Continental Europe', 'value': 4, 'tier': None, **STEP, 'next_tier': 'bronze', 'next_at': 25}]}

NOW = datetime.now(timezone.utc)
DAILY = [{'date': (NOW - timedelta(days=13 - i)).strftime('%Y-%m-%d'), 'dau': 4 + (i * 3) % 7, 'wau': 30 + i, 'mau': 48 + i} for i in range(14)]
ACTIVE = {'dau': {'current': 6, 'previous': 13}, 'wau': {'current': 38, 'previous': 28}, 'mau': {'current': 58, 'previous': 52}, 'stickiness': 65.5, 'daily': DAILY, 'computed_at': NOW.isoformat()}
CC = {'window_days': 7,
      'target': {'members': 126, 'members_goal': 1000, 'clubs': 4, 'clubs_goal': 200, 'deadline': (NOW + timedelta(weeks=51)).isoformat(), 'signups': 9, 'signups_prev': 4, 'clubs_added': 0},
      'do_now': {'stuck_rounds': {'courses': 0, 'rounds': 0, 'members': 0, 'oldest_days': 0, 'items': []}, 'gone_quiet': {'members': 0, 'items': []}, 'clubs_to_pitch': {'clubs': 0, 'items': []},
                 'first_rounds': {'members': 0, 'items': []}, 'unreacted': {'posts': 0, 'items': []}, 'played_not_connected': 0, 'inbox': 0},
      'loop': {'joined': 126, 'connected': 31, 'round_in': 30, 'opened': 22, 'posted': 14, 'invited': 5, 'could_connect': 54, 'waiting_on_body': 41, 'not_placed': 0},
      'coverage': [{'body': 'England Golf', 'members': 85, 'connected': 31, 'waitlisted': 0, 'live': True}],
      'clubs': {'profiles': 4, 'clubs_with_members': 38, 'members_at_club': 89, 'members': 126, 'top': []},
      'moat': {'rounds_total': 4439, 'holes_total': 79353, 'reviews_total': 220, 'courses_played': 315, 'courses_measured': 38, 'rounds_window': 14, 'holes_window': 243, 'reviews_window': 5,
               'rounds_buckets': [], 'holes_series': [], 'reviews_series': [], 'measured_series': []},
      'clubhouse': {'posts': 28, 'posts_prev': 30, 'reactions': 51, 'video_posts': 6, 'reviews': 5, 'reviews_prev': 4, 'top': [], 'creators': []},
      'retention': {'d30_connected_n': 19, 'd30_connected_returned': 14, 'd30_not_n': 35, 'd30_not_returned': 11, 'cohorts': []},
      'hours': {'current_hour': 16, 'hours': [{'hour': h, 'today': (h % 5) if h <= 16 else 0, 'last': (h + 2) % 4} for h in range(24)], 'peak': 4, 'peak_hour': 9},
      'computed_at': NOW.isoformat()}

async def main():
    index = urlopen(BASE).read().decode()
    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
    assert any('/src/main.tsx' in s for s in scripts)
    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief237Shots.tsx') for s in scripts]
    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0"><div id="root"></div></body></html>'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        for part, width in (('cc', 390), ('cc', 360), ('lists', 390)):
            context = await browser.new_context(viewport={'width': width, 'height': 900}, device_scale_factor=2)
            page = await context.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))

            async def data_route(route, request=None):
                url = route.request.url
                data = [] if '/rest/v1/' in url and '/rpc/' not in url else None
                if '/rpc/get_member_honours' in url: data = HONOURS
                elif '/rpc/get_member_titles' in url: data = TITLES
                elif '/rpc/get_admin_command_centre_v2' in url: data = CC
                elif '/rpc/get_admin_active_windows' in url: data = ACTIVE
                await route.fulfill(status=200, content_type='application/json', body=json.dumps(data), headers={'Access-Control-Allow-Origin': '*'})

            await page.route('**/*.supabase.co/**', data_route)
            await page.route('**/__brief237*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
            try:
                await page.goto(f'{BASE}/__brief237?part={part}', wait_until='domcontentloaded')
                if part == 'cc':
                    tile = page.locator('[data-cc-tile="monthly"]')
                    await expect(tile.get_by_text('46%', exact=True)).to_be_visible()
                    await expect(tile.get_by_text('of members', exact=True)).to_be_visible()
                    # Brief 239: one line under the value, so all four spark lines sit level.
                    geo = await page.evaluate('''() => [...document.querySelectorAll('[data-cc-tile]')].map(t => { const r = e => e.getBoundingClientRect(); const d = t.querySelector('.d'), s = t.querySelector('svg:last-of-type'), l = t.querySelector('.lh'); return { k: t.dataset.ccTile, w: Math.round(r(t).width), lh: Math.round(r(l).height), d: Math.round(r(d).height), dOver: d.scrollWidth - d.clientWidth, over: t.scrollWidth - t.clientWidth, spark: Math.round(r(s).top - r(t).top), h: Math.round(r(t).height) }; })''')
                    print(width, geo)
                    assert all(max(g[f] for g in geo) - min(g[f] for g in geo) <= 1 for f in ('d', 'spark', 'lh')), geo  # the arrows in a delta round to 1px
                    # Reported, not asserted: how far the line under the value runs past the tile's own edge (px; negative = inside).
                    print(width, 'past tile edge', await page.evaluate('''() => [...document.querySelectorAll('[data-cc-tile]')].map(t => { const m = t.querySelector('.d > *') || t.querySelector('.d'); const g = document.createRange(); g.selectNodeContents(m); return [t.dataset.ccTile, Math.round((g.getBoundingClientRect().right - t.getBoundingClientRect().right) * 10) / 10, Math.round(g.getBoundingClientRect().width * 10) / 10]; })'''))
                    await expect(page.get_by_text('WAU/MAU')).to_have_count(0)
                    target = page.locator('section', has=page.locator('[data-cc-tile="monthly"]'))
                else:
                    await expect(page.get_by_text('62 of 100 · 38 to gold', exact=True)).to_be_visible()
                    await expect(page.get_by_text('100 · gold', exact=True)).to_be_visible()
                    await expect(page.get_by_text('4 of 25 · 21 to bronze', exact=True)).to_be_visible()
                    target = page.locator('[data-honours-top100-lists]')
                overflow = await page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                assert overflow <= 0, (part, overflow)
                assert not errors, errors
                await target.screenshot(path=str(OUT / f'{part}-{width}.png'))
                await page.screenshot(path=str(OUT / f'{part}-{width}-page.png'), full_page=(part == 'lists'))
                print('PASS', part, width)
            except Exception:
                print('FAILED', part, errors)
                print(await page.locator('body').aria_snapshot())
                await page.screenshot(path=str(OUT / f'failure-{part}.png'))
                raise
            finally:
                await context.close()
        await browser.close()

asyncio.run(main())
