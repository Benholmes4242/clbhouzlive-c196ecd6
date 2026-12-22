"""Brief 244 screenshot: a feed post header for a golfer with a verified WAGR
link and a Top 5% tier, as built, on fixture reads. It reuses the Brief 241
feed fixture. The amateur read would answer yes for this golfer, and the
script checks that the app never asks. Keep beside the Vitest tests; run a
copy in its own /tmp/browser folder."""
import asyncio
import json
import re
from pathlib import Path
from urllib.request import urlopen
from playwright.async_api import async_playwright, expect

OUT = Path(__file__).parent
expect.set_options(timeout=15000)
BASE = 'http://localhost:8080'
MEMBER = '00000000-0000-4000-8000-000000000001'


async def main():
    index = urlopen(BASE).read().decode()
    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
    assert any('/src/main.tsx' in s for s in scripts)
    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief241Shots.tsx') for s in scripts]
    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0;background:#0A0A0C"><div id="root"></div></body></html>'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 390, 'height': 900}, device_scale_factor=2)
        page = await context.new_page()
        errors, asked = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))

        async def data_route(route):
            url = route.request.url
            data = [] if '/rest/v1/' in url and '/rpc/' not in url else None
            ids = []
            try: ids = (route.request.post_data_json or {}).get('p_user_ids') or []
            except Exception: pass
            if '/rpc/get_status_marks' in url: data = [{'user_id': i, 'tier': 'top5'} for i in ids if i == MEMBER]
            elif '/rpc/get_verified_amateurs' in url:
                asked.append(url)
                data = [{'user_id': i} for i in ids if i == MEMBER]
            elif '/rpc/get_pro_members' in url or '/rpc/get_verified_members' in url: data = []
            await route.fulfill(status=200, content_type='application/json', body=json.dumps(data), headers={'Access-Control-Allow-Origin': '*'})

        await page.route('**/*.supabase.co/**', data_route)
        await page.route('**/__brief244*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
        try:
            await page.goto(f'{BASE}/__brief244?part=feed', wait_until='domcontentloaded')
            shot = page.locator('[data-shot]')
            mark = page.get_by_role('button', name='Top 5% on clbhouz, what this means', exact=True)
            await expect(mark).to_be_visible()
            await expect(page.get_by_text('Sam Carter', exact=True).first).to_be_visible()
            await expect(page.locator('.pro-label')).to_have_count(0)
            await expect(page.get_by_text('AM', exact=True)).to_have_count(0)
            assert not asked, asked
            assert not errors, errors
            await shot.screenshot(path=str(OUT / 'feed-wagr-top5.png'))
            print('PASS feed', await mark.evaluate('m => { const p = m.querySelector(".st-plate").getBoundingClientRect(); return [p.width, p.height]; }'))
        except Exception:
            print('FAILED', errors)
            print(await page.locator('body').aria_snapshot())
            raise
        finally:
            await browser.close()

asyncio.run(main())
