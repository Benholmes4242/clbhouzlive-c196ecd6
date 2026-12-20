"""Keep this browser regression beside Vitest tests; run a copy in its own /tmp/browser folder.
It serves a local entry document using the dev server's exact script tags, blocks remote
reads, and measures the real ProfileCoverBand after the production ready gate paints.
"""
import asyncio
import json
import re
from pathlib import Path
from urllib.request import urlopen
from playwright.async_api import async_playwright, expect

OUT = Path(__file__).parent
expect.set_options(timeout=15000)
BASE = 'http://localhost:8080'
HELD = {'visible': True, 'ranked': True, 'own': False, 'tier': 'top5', 'pct': '5%', 'pool_label': 'men'}

async def main():
    index = urlopen(BASE).read().decode()
    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
    assert any('/src/main.tsx' in s for s in scripts)
    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/statusHeroPaint.tsx') for s in scripts]
    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body><div id="root"></div></body></html>'
    reports = []
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        for width in (390, 320):
            for mode in ('with', 'empty', 'error', 'slow'):
                context = await browser.new_context(viewport={'width': width, 'height': 900})
                page = await context.new_page()
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.on('console', lambda m: m.type == 'error' and 'WebSocket connection' not in m.text and errors.append(re.sub(r'([?&]token=)[^\s\"\']+', r'\1[redacted]', m.text)))
                started, release = asyncio.Event(), asyncio.Event()
                if mode != 'slow': release.set()
                calls = []

                async def data_route(route):
                    url = route.request.url
                    if '/rpc/get_member_status' in url:
                        calls.append('status')
                        n = len(calls)
                        started.set()
                        if n == 1: await release.wait()
                        data = HELD if n == 1 else {**HELD, 'tier': 'top1', 'pct': '1%', 'pool_label': 'members'}
                        if n == 1 and mode == 'empty': data = None
                        if n == 1 and mode == 'error':
                            await route.fulfill(status=500, content_type='application/json', body=json.dumps({'message': 'Fixture refusal'}), headers={'Access-Control-Allow-Origin': '*'})
                        else:
                            await route.fulfill(status=200, content_type='application/json', body=json.dumps(data), headers={'Access-Control-Allow-Origin': '*'})
                    else:
                        await route.fulfill(status=200, content_type='application/json', body='null', headers={'Access-Control-Allow-Origin': '*'})

                async def profile_route(route):
                    # Profile cannot complete until status has started: proves parallel reads.
                    await started.wait()
                    await route.fulfill(status=200, content_type='application/json', body='{"id":"member"}')

                await page.route('**/*.supabase.co/**', data_route)
                await page.route('**/__status-proof-profile', profile_route)
                await page.route('**/__status-proof', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
                try:
                    await page.goto(BASE + '/__status-proof', wait_until='domcontentloaded')
                    await expect(page.get_by_test_id('profile-state')).to_have_text('ready')
                    await expect(page.get_by_test_id('painted-hero')).to_be_visible()
                    hero = page.get_by_test_id('painted-hero')
                    before = await hero.locator('section').evaluate('(e) => e.getBoundingClientRect().height')
                    if mode == 'with':
                        await expect(page.get_by_role('button', name='Top 5% of men on clbhouz. What this means', exact=True)).to_be_visible()
                    else:
                        await expect(hero.locator('[data-status-line]')).to_have_count(0)
                    await hero.locator('section').evaluate('''e => {
                        window.__heroSizes = [e.getBoundingClientRect().height];
                        window.__heroObserver = new ResizeObserver(() => window.__heroSizes.push(e.getBoundingClientRect().height));
                        window.__heroObserver.observe(e);
                    }''')
                    if mode == 'slow':
                        release.set()
                        await expect(page.get_by_test_id('read-state')).to_have_text('top5')
                        await expect(hero.locator('[data-status-line]')).to_have_count(0)
                    await page.get_by_role('button', name='Refetch status', exact=True).click()
                    await expect(page.get_by_test_id('read-state')).to_have_text('top1')
                    after = await hero.locator('section').evaluate('(e) => e.getBoundingClientRect().height')
                    sizes = await page.evaluate('window.__heroSizes')
                    assert after == before and all(h == before for h in sizes), (width, mode, before, after, sizes)
                    if mode == 'with':
                        await expect(page.get_by_role('button', name='Top 5% of men on clbhouz. What this means', exact=True)).to_be_visible()
                    else:
                        await expect(hero.locator('[data-status-line]')).to_have_count(0)
                    await page.screenshot(path=str(OUT / f'{width}-{mode}.png'))
                    reports.append({'width': width, 'mode': mode, 'first_height': before, 'after_height': after, 'resize_heights': sizes, 'parallel': started.is_set()})
                    print('PASS first-paint height never changes:', reports[-1])
                    if mode == 'slow':
                        await page.get_by_role('button', name='Next visit', exact=True).click()
                        await expect(page.get_by_role('button', name='Top 1% of members on clbhouz. What this means', exact=True)).to_be_visible()
                        print('PASS omitted status appears on the next visit:', width)
                    # The deliberately refused fixture logs a network 500, not an app exception.
                    unexpected = [e for e in errors if not (mode == 'error' and '500' in e)]
                    assert not unexpected, unexpected
                except Exception:
                    print('FAILED at', page.url)
                    print(await page.locator('body').aria_snapshot())
                    await page.screenshot(path=str(OUT / 'failure.png'))
                    raise
                finally:
                    release.set()
                    await context.close()
        await browser.close()
    (OUT / 'heights.json').write_text(json.dumps(reports, indent=2))

asyncio.run(main())
