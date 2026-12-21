"""Brief 241 screenshots: a feed post header, a leaderboard row and a comment
with a status plate, plus a sent video bubble and its failed state, as built,
on fixture reads. Keep beside the Vitest tests; run a copy in its own
/tmp/browser folder."""
import asyncio
import base64
import json
import re
from pathlib import Path
from urllib.request import urlopen
from playwright.async_api import async_playwright, expect

OUT = Path(__file__).parent
expect.set_options(timeout=15000)
BASE = 'http://localhost:8080'
U = lambda n: f'00000000-0000-4000-8000-00000000000{n}'
TIERS = {U(1): 'top5', U(2): 'top10', U(3): 'top1'}
VERIFIED = {U(2)}
# A plain green-to-dark poster so the bubble shows a picture without any real media.
POSTER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="960"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FB7D9"/><stop offset=".45" stop-color="#4F8A4B"/><stop offset="1" stop-color="#1E3D22"/></linearGradient></defs><rect width="720" height="960" fill="url(#g)"/></svg>'

async def main():
    index = urlopen(BASE).read().decode()
    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
    assert any('/src/main.tsx' in s for s in scripts)
    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief241Shots.tsx') for s in scripts]
    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0;background:#0A0A0C"><div id="root"></div></body></html>'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        for part in ('feed', 'board', 'comment', 'video'):
            context = await browser.new_context(viewport={'width': 390, 'height': 900}, device_scale_factor=2)
            page = await context.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))

            async def data_route(route, request=None):
                url = route.request.url
                if '/storage/v1/object/sign/' in url and route.request.method == 'POST':
                    await route.fulfill(status=200, content_type='application/json', body=json.dumps({'signedURL': '/object/sign/message-media/poster.svg?token=x'}), headers={'Access-Control-Allow-Origin': '*'})
                    return
                if '/storage/v1/object/' in url:
                    await route.fulfill(status=200, content_type='image/svg+xml', body=POSTER_SVG, headers={'Access-Control-Allow-Origin': '*'})
                    return
                data = [] if '/rest/v1/' in url and '/rpc/' not in url else None
                ids = []
                try: ids = (route.request.post_data_json or {}).get('p_user_ids') or []
                except Exception: pass
                if '/rpc/get_status_marks' in url: data = [{'user_id': i, 'tier': TIERS[i]} for i in ids if i in TIERS]
                elif '/rpc/get_verified_members' in url: data = [{'user_id': i} for i in ids if i in VERIFIED]
                elif '/rpc/get_pro_members' in url or '/rpc/get_verified_amateurs' in url: data = []
                await route.fulfill(status=200, content_type='application/json', body=json.dumps(data), headers={'Access-Control-Allow-Origin': '*'})

            await page.route('**/*.supabase.co/**', data_route)
            await page.route('**/__brief241*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
            try:
                await page.goto(f'{BASE}/__brief241?part={part}', wait_until='domcontentloaded')
                shot = page.locator('[data-shot]')
                if part == 'video':
                    sent = page.locator('[data-shot-video="sent"]').get_by_test_id('message-video')
                    await expect(sent).to_have_attribute('data-video-state', 'ready')
                    await expect(sent.get_by_test_id('message-video-duration')).to_have_text('1:23')
                    await expect(sent.get_by_test_id('message-video-poster')).to_be_visible()
                    await page.wait_for_function('''() => { const i = document.querySelector('[data-testid="message-video-poster"]'); return i && i.complete && i.naturalWidth > 0; }''')
                    failed = page.locator('[data-shot-video="failed"]').get_by_test_id('message-video')
                    await expect(failed).to_have_attribute('data-video-state', 'failed')
                    await expect(failed.get_by_text('Videos can be up to 50 MB', exact=True)).to_be_visible()
                    print('video', await page.evaluate('''() => [...document.querySelectorAll('[data-testid="message-video"]')].map(e => { const r = e.getBoundingClientRect(); const p = e.querySelector('[data-testid="message-video-play"]'); return [Math.round(r.width), Math.round(r.height), getComputedStyle(e).borderRadius, p ? Math.round(p.getBoundingClientRect().width) : null]; })'''))
                else:
                    name = {'feed': 'Sam Carter', 'board': 'Sam Carter', 'comment': 'Priya Nair'}[part]
                    pct = {'feed': '5%', 'board': '5%', 'comment': '10%'}[part]
                    mark = page.get_by_role('button', name=f'Top {pct} on clbhouz, what this means', exact=True)
                    await expect(mark).to_be_visible()
                    await expect(page.get_by_text(name, exact=True).first).to_be_visible()
                    print(part, await page.evaluate('''() => [...document.querySelectorAll('[data-status-mark]')].map(m => { const p = m.querySelector('.st-plate').getBoundingClientRect(); const row = m.parentElement.getBoundingClientRect(); return [m.dataset.statusMark, Math.round(p.width * 10) / 10, Math.round(p.height * 10) / 10, Math.round((p.top + p.height / 2 - row.top - row.height / 2) * 10) / 10]; })'''))
                    if part == 'feed':
                        # The caption's leading name carries no plate.
                        await expect(page.locator('[data-feed-section="caption"] [data-status-mark]')).to_have_count(0)
                    if part == 'board':
                        await expect(page.locator('[data-status-mark]')).to_have_count(3)
                overflow = await page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                assert overflow <= 0, (part, overflow)
                assert not errors, errors
                await shot.screenshot(path=str(OUT / f'{part}.png'))
                print('PASS', part)
            except Exception:
                print('FAILED', part, errors)
                print(await page.locator('body').aria_snapshot())
                await page.screenshot(path=str(OUT / f'failure-{part}.png'))
                raise
            finally:
                await context.close()
        await browser.close()

asyncio.run(main())
