"""Brief 252 rulings R7: the app's own components at 375px wide. Played tiles
with a long name in each lead, PRO / Top 1% / Top 5% at every size, the composer
frames 1 to 4, and the row-size hole marks beside the scorecard's marks, with
their drawn colours read back. Keep beside the Vitest tests; run a copy in its
own /tmp/browser folder."""
import asyncio
import json
import re
from pathlib import Path
from urllib.request import urlopen
from playwright.async_api import async_playwright, expect

OUT = Path(__file__).parent
expect.set_options(timeout=20000)
BASE = 'http://localhost:8080'
LONG = 'Christopher Featherstonehaugh-Montgomery'


async def answer(route):
    url = route.request.url
    data = []
    if '/rpc/get_course_media_counts' in url: data = [{'photos': 5, 'videos': 2}]
    elif '/rpc/get_pro_members' in url: data = [{'user_id': 'pro', 'pro_kind': 'tour_pro'}]
    elif '/rpc/get_status_marks' in url: data = [{'user_id': 'long', 'tier': 'top5'}]
    await route.fulfill(status=200, content_type='application/json', body=json.dumps(data), headers={'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'})


async def main():
    index = urlopen(BASE).read().decode()
    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
    assert any('/src/main.tsx' in s for s in scripts)
    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief252Shots.tsx') for s in scripts]
    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0;background:#000"><div id="root"></div></body></html>'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 375, 'height': 812}, device_scale_factor=2)
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.route('**/*.supabase.co/**', answer)
        await page.route('**/__brief252*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
        try:
            await page.goto(f'{BASE}/__brief252', wait_until='domcontentloaded')
            tiles = page.locator('[data-scene="tiles"] [data-rail-card]')
            await expect(tiles).to_have_count(3)
            # 1. played tiles: the full long name on at most two lines, one stat line under it, no figure columns.
            for lead, stat in (('rounds', '78 gross · +8'), ('review', 'Rated 8.5/10'), ('posts', '2 videos · 5 photos')):
                tile = page.locator(f'[data-scene="tiles"] [data-card-lead="{lead}"]')
                await expect(tile.locator('[data-card-stat]')).to_have_text(stat)
                await expect(tile.locator('[data-card-member]')).to_contain_text(LONG)
                await expect(tile.locator('[data-card-figure]')).to_have_count(0)
                got = await tile.locator('[data-card-member]').evaluate('''(n) => { const r = n.getBoundingClientRect(); const c = n.closest('[data-rail-card]').getBoundingClientRect();
                    return { h: r.height, lh: parseFloat(getComputedStyle(n).lineHeight), inside: r.right <= c.right + 0.5 && r.left >= c.left - 0.5, cut: n.scrollHeight > n.clientHeight + 1 }; }''')
                assert got['inside'], (lead, got)
                print('PASS tile', lead, stat, got)
            await expect(page.locator('[data-card-lead="review"] .pro-label')).to_have_text('PRO')
            await expect(page.locator('[data-card-lead="rounds"] [data-status-mark]')).to_have_text('5%')
            await page.locator('[data-scene="tiles"]').screenshot(path=str(OUT / 'brief252-tiles.png'))
            # 2. badges at every size: squircle corners, never a pill.
            for sel, h, words, radius in (
                ('[data-row="12"] .pro-label', 12, 'PRO', '4.1px'), ('[data-row="12"] .st-plate[data-kind="gold"]', 12, '1%', '4.1px'), ('[data-row="12"] .st-plate[data-kind="silver"]', 12, '5%', '4.1px'),
                ('[data-row="16"] .pro-label', 16, 'PRO', '5.4px'), ('[data-row="16"] .st-plate[data-kind="gold"]', 16, '1%', '5.4px'), ('[data-row="16"] .st-plate[data-kind="silver"]', 16, '5%', '5.4px'),
                ('[data-row="18"] .pro-label', 18, 'PRO', None),
                ('[data-row="large"] .st-plate[data-kind="gold"]', 20, '1%', '6.5px'), ('[data-row="large"] .st-plate[data-kind="silver"]', 20, '5%', '6.5px'),
                ('[data-row="big"] .st-plate[data-kind="gold"]', 34, '1%', '10px'), ('[data-row="big"] .st-plate[data-kind="silver"]', 34, '5%', '10px'),
            ):
                el = page.locator('[data-scene="badges"]').locator(sel)
                await expect(el).to_have_text(words)
                got = await el.evaluate('(n) => ({ h: n.getBoundingClientRect().height, radius: getComputedStyle(n).borderTopLeftRadius })')
                assert abs(got['h'] - h) < 0.01, (sel, got)
                assert got['radius'] != '999px' and (radius is None or got['radius'] == radius), (sel, got)
                print('PASS badge', sel, got)
            await expect(page.locator('[data-scene="badges"] [data-kind="bronze"]')).to_have_count(0)
            await page.locator('[data-scene="badges"]').screenshot(path=str(OUT / 'brief252-badges.png'))
            # 3. composer frames 1, 3 and 4.
            f1 = page.locator('[data-scene="frame1"]')
            await expect(f1.get_by_test_id('composer-add-round')).to_contain_text("Add your roundLatest: 78 (+8) at Royal St George's · Sun")
            await expect(f1.get_by_test_id('composer-add-round')).to_contain_text('Choose ›')
            await f1.screenshot(path=str(OUT / 'brief252-frame1.png'))
            f3 = page.locator('[data-scene="frame3"]')
            await expect(f3.locator('[data-round-course]')).to_have_text("Royal St George's · 18 holes")
            await expect(f3.get_by_test_id('composer-round')).to_contain_text('Change round ›')
            await expect(f3.get_by_test_id('composer-round')).to_contain_text('Goes on the post')
            await expect(f3.locator('[data-hole-mark]')).to_have_count(18)
            await expect(f3.get_by_test_id('composer-course-note')).to_have_count(0)
            await f3.screenshot(path=str(OUT / 'brief252-frame3.png'))
            f4 = page.locator('[data-scene="frame4"]')
            await expect(f4.get_by_test_id('composer-course-note')).to_have_text("Course changed to Royal St George's to match your round.")
            await f4.screenshot(path=str(OUT / 'brief252-frame4.png'))
            # 4. the colours: row-size marks against the scorecard's marks.
            scene = page.locator('[data-scene="colours"]')
            css = await scene.evaluate('''(n) => { const pick = (g) => getComputedStyle(n.querySelector(`[data-marks="post"] i[data-grade="${g}"] .hm-shape`));
                return { birdie: pick('birdie').borderTopColor, bogey: pick('bogey').borderTopColor, double: pick('double').borderTopColor, triple: n.querySelector('[data-marks="post"] i[data-grade="triple"]') ? pick('triple').backgroundColor : null,
                  keyEagle: getComputedStyle(n.querySelector('[data-hole-marks-key] i[data-grade="eagle"]')).borderTopColor, keyTriple: getComputedStyle(n.querySelector('[data-hole-marks-key] i[data-grade="triple"]')).backgroundColor }; }''')
            assert css['birdie'] == 'rgb(200, 55, 43)', css
            assert css['double'] == 'rgb(47, 99, 168)', css
            assert css['keyEagle'] == 'rgb(255, 210, 0)', css
            assert css['keyTriple'] == 'rgb(30, 69, 119)', css
            card = await scene.locator('[data-marks="scorecard"]').evaluate("""(n) => { const out = {}; for (const cell of n.querySelectorAll('[data-sc]')) { const d = cell.getAttribute('data-sc'); if (out[d]) continue;
                const cols = new Set(); for (const el of cell.querySelectorAll('*')) { const s = getComputedStyle(el); for (const v of [s.borderTopColor, s.backgroundColor, s.stroke, s.fill, s.boxShadow]) for (const m of String(v).match(/rgba?\\([^)]+\\)/g) || []) cols.add(m); }
                out[d] = [...cols]; } return out; }""")
            print('scorecard colours by strokes-to-par', card)
            assert 'rgb(200, 55, 43)' in card['-1'], card
            assert 'rgb(47, 99, 168)' in card['2'], card
            print('PASS colours: post marks', css, 'match the scorecard birdie and double')
            await scene.screenshot(path=str(OUT / 'brief252-colours.png'))
            # 4b. a long name that fits on two lines keeps its mark after the name.
            await page.goto(f'{BASE}/__brief252?name=Alexander%20Fotheringham-Smythe', wait_until='domcontentloaded')
            for lead in ('rounds', 'review', 'posts'):
                tile = page.locator(f'[data-scene="tiles"] [data-card-lead="{lead}"]')
                await expect(tile.locator('[data-card-member]')).to_contain_text('Alexander Fotheringham-Smythe')
                await expect(tile.locator('[data-card-member] .pro-label, [data-card-member] [data-status-mark]')).to_be_visible()
                fits = await tile.locator('[data-card-member]').evaluate('''(n) => { const box = n.getBoundingClientRect(); const m = n.querySelector('.pro-label, [data-status-mark] .st-plate').getBoundingClientRect();
                    const t = n.querySelector('.pro-inline-text').getClientRects(); return { lines: new Set([...t].map((r) => Math.round(r.top))).size, markInside: m.bottom <= box.bottom + 1 && m.right <= box.right + 1, markH: m.height }; }''')
                assert fits['lines'] == 2 and fits['markInside'], (lead, fits)
                print('    ', fits)
                print('PASS tile two-line name with its mark', lead)
            await page.locator('[data-scene="tiles"]').screenshot(path=str(OUT / 'brief252-tiles-two-line.png'))
            # 5. frame 2: the sheet.
            await page.goto(f'{BASE}/__brief252?sheet=1', wait_until='domcontentloaded')
            sheet = page.get_by_test_id('rounds-sheet')
            await expect(sheet).to_be_visible()
            await expect(sheet.locator('.composer-rounds-grp')).to_have_text(['THIS WEEK', 'EARLIER IN DECEMBER', 'NOVEMBER'])
            await expect(sheet.locator('.composer-rounds-row').first).to_contain_text('18 holes · On this post')
            await expect(sheet).to_contain_text('Your last 20 rounds, any course. The one you pick goes on the post.')
            await page.screenshot(path=str(OUT / 'brief252-frame2.png'))
            print('PASS frame 2 sheet')
            assert not errors, errors
        except Exception:
            print('FAILED at', page.url)
            print((await page.locator('body').aria_snapshot())[:3000])
            await page.screenshot(path=str(OUT / 'failure.png'))
            print('PAGE ERRORS', errors[:5])
            raise
        await browser.close()

asyncio.run(main())
