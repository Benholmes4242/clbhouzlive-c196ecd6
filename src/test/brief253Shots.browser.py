"""Brief 253: the app's own "What do you do?" step at 375px, showing Content
brand as the seventh Golf tile. Keep beside the Vitest tests; run a copy in its
own /tmp/browser folder."""
import asyncio, base64, json, re, time
from pathlib import Path
from urllib.request import urlopen
from playwright.async_api import async_playwright, expect

OUT = Path(__file__).parent
expect.set_options(timeout=20000)
BASE = 'http://localhost:8080'
REF = 'ybxkehyomcakqjvuhnna'

def b64(o): return base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
EXP = int(time.time()) + 36000
USER = {'id': '00000000-0000-4000-8000-000000000253', 'aud': 'authenticated', 'role': 'authenticated', 'email': 'shots@example.test', 'app_metadata': {}, 'user_metadata': {}, 'created_at': '2026-01-01T00:00:00Z'}
TOKEN = '.'.join([b64({'alg': 'HS256', 'typ': 'JWT'}), b64({'sub': USER['id'], 'exp': EXP, 'role': 'authenticated', 'aud': 'authenticated'}), 'stand-in'])
SESSION = {'access_token': TOKEN, 'refresh_token': 'stand-in', 'token_type': 'bearer', 'expires_in': 36000, 'expires_at': EXP, 'user': USER}

async def answer(route):
    body = json.dumps(USER) if '/auth/v1/user' in route.request.url else '[]'
    await route.fulfill(status=200, content_type='application/json', body=body, headers={'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'})

async def main():
    index = urlopen(BASE).read().decode()
    scripts = re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>', index)
    assert any('/src/main.tsx' in s for s in scripts)
    scripts = [s.replace('/src/main.tsx', '/src/test/fixtures/brief253Shots.tsx') for s in scripts]
    html = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' + ''.join(scripts) + '</head><body style="margin:0;background:#000"><div id="root"></div></body></html>'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 375, 'height': 812}, device_scale_factor=2)
        await context.add_init_script(f"localStorage.setItem('sb-{REF}-auth-token', {json.dumps(json.dumps(SESSION))});")
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.route('**/*.supabase.co/**', answer)
        await page.route('**/__brief253*', lambda route: route.fulfill(status=200, content_type='text/html', body=html))
        try:
            await page.goto(f'{BASE}/__brief253', wait_until='domcontentloaded')
            tiles = page.locator('.bizc-tile')
            await expect(tiles).to_have_count(15)
            brand = page.locator('[data-value="Creator"]')
            await expect(brand).to_have_text('Content brand')
            got = await page.evaluate('''() => { const all = [...document.querySelectorAll('.bizc-tile')]; const i = all.findIndex(n => n.dataset.value === 'Creator');
              const box = n => { const r = n.getBoundingClientRect(); const c = getComputedStyle(n); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), weight: c.fontWeight, size: c.fontSize, radius: c.borderRadius, bg: c.backgroundColor }; };
              return { index: i, before: all[i - 1].dataset.value, after: all[i + 1].dataset.value, brand: box(all[i]), uni: box(all[i - 1]), first: box(all[0]), icon: !!all[i].querySelector('svg') }; }''')
            assert got['index'] == 6 and got['before'] == 'University / College', got
            b, u, f = got['brand'], got['uni'], got['first']
            assert b['x'] == f['x'] and b['y'] > u['y'], got            # alone on the left of the fourth Golf row
            assert (b['w'], b['h'], b['weight'], b['size'], b['radius'], b['bg']) == (f['w'], f['h'], f['weight'], f['size'], f['radius'], f['bg']), got
            assert got['icon'], got
            print('PASS seventh Golf tile, left of row four, same box as its neighbours', got)
            await page.screenshot(path=str(OUT / 'brief253-what-do-you-do.png'))
            await brand.click()
            await expect(brand).to_have_attribute('aria-pressed', 'true')
            await expect(page.get_by_test_id('bizc-continue')).to_be_enabled()
            await page.screenshot(path=str(OUT / 'brief253-content-brand-selected.png'))
            print('PASS selecting Content brand enables Continue')
            assert not errors, errors
        except Exception:
            print(await page.locator('body').aria_snapshot())
            print('ERRORS', errors)
            raise
        finally:
            await browser.close()

asyncio.run(main())
