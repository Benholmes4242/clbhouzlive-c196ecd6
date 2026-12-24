import asyncio, json, re
from pathlib import Path
from urllib.request import urlopen
from playwright.async_api import async_playwright, expect
OUT = Path(__file__).parent
expect.set_options(timeout=20000)
BASE = 'http://localhost:8080'
async def answer(route):
    url = route.request.url; data = []
    if '/rpc/get_course_media_counts' in url: data = [{'photos': 5, 'videos': 2}]
    elif '/rpc/get_pro_members' in url: data = [{'user_id': 'pro', 'pro_kind': 'tour_pro'}]
    elif '/rpc/get_status_marks' in url: data = [{'user_id': 'long', 'tier': 'top5'}]
    await route.fulfill(status=200, content_type='application/json', body=json.dumps(data), headers={'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'})
MEASURE = '''(n) => { const card = n.closest('[data-rail-card]').getBoundingClientRect(); const box = n.getBoundingClientRect();
  const b = n.querySelector('b'); const br = b.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(b).lineHeight);
  const m = n.querySelector('.pro-label, .st-plate'); const mr = m.getBoundingClientRect();
  const range = document.createRange(); range.selectNodeContents(b); const rects = [...range.getClientRects()]; const last = rects[rects.length - 1];
  return { lines: Math.round(br.height / lh), nameCut: new Set(rects.map(r => Math.round(r.top))).size > 2, markW: +mr.width.toFixed(2), markH: +mr.height.toFixed(2),
    markWhole: mr.right <= card.right - 15.5 && mr.right <= box.right + 0.5 && mr.left >= br.right - 0.5 && mr.bottom <= box.bottom + 0.5 && mr.top >= box.top - 0.5,
    gap: +(mr.left - Math.min(br.right, Math.max(...rects.map(r => r.right)))).toFixed(2), markMidVsLastLineMid: +(((mr.top + mr.bottom) / 2) - (br.bottom - lh / 2)).toFixed(2) }; }'''
async def main():
    index = urlopen(BASE).read().decode()
    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief252Shots.tsx') for s in re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)]
    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0;background:#000"><div id="root"></div></body></html>'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 375, 'height': 812}, device_scale_factor=2)
        page = await context.new_page()
        errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
        await page.route('**/*.supabase.co/**', answer)
        await page.route('**/__brief252*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
        try:
            for label, name, lines in (('short', 'Sam Lee', 1), ('two-line', 'Alexander Fotheringham-Smythe', 2), ('over-long', 'Christopher Featherstonehaugh-Montgomery of Sandwich Bay and Deal', 2)):
                await page.goto(f'{BASE}/__brief252?name=' + name.replace(' ', '%20'), wait_until='domcontentloaded')
                await expect(page.locator('[data-scene="tiles"] [data-rail-card]')).to_have_count(3)
                for lead in ('rounds', 'review', 'posts'):
                    tile = page.locator(f'[data-scene="tiles"] [data-card-lead="{lead}"]')
                    await expect(tile.locator('[data-card-member] .pro-label, [data-card-member] .st-plate')).to_be_visible()
                    got = await tile.locator('[data-card-member]').evaluate(MEASURE)
                    print(label, lead, got)
                    assert got['lines'] == lines and got['markWhole'], (label, lead, got)
                    pass
                await page.locator('[data-scene="tiles"]').screenshot(path=str(OUT / f'followup-tiles-{label}.png'))
            # ruling 1: in a plain line of text, the status plate's box equals PRO's.
            sizes = await page.evaluate('''() => { const host = document.createElement('p'); host.style.cssText = 'font:600 13px/1.3 system-ui;color:#fff;width:300px;margin:20px'; document.body.appendChild(host);
              for (const n of document.querySelectorAll('[data-scene="tiles"] .pro-inline-name')) host.appendChild(n.cloneNode(true)); 
              const h = (s) => [...host.querySelectorAll(s)].map(e => +e.getClientRects()[0].height.toFixed(2)); return { pro: h('.pro-label'), plate: h('.st-plate') }; }''')
            print('text-flow box heights', sizes)
            assert sizes['pro'] and sizes['plate'] and set(sizes['plate']) == set(sizes['pro']), sizes
            print('PASS')
        finally:
            if errors: print('page errors', errors[:3])
            await browser.close()
asyncio.run(main())
