import asyncio, re
from pathlib import Path
from urllib.request import urlopen
from playwright.async_api import async_playwright, expect
OUT=Path(__file__).parent
BASE='http://localhost:8080'
expect.set_options(timeout=15000)
async def main():
    index=urlopen(BASE).read().decode()
    scripts=re.findall(r'<script[^>]*src="[^"]+"[^>]*></script>',index)
    assert any('/src/main.tsx' in s for s in scripts)
    scripts=[s.replace('/src/main.tsx','/src/test/fixtures/brief246Shots.tsx') for s in scripts]
    html='<!doctype html><html><head>'+''.join(scripts)+'</head><body style="margin:0;background:#0d0d0d"><div id="root"></div></body></html>'
    async with async_playwright() as p:
        browser=await p.chromium.launch(headless=True)
        for kind, title, labels, selected in [
            ('teaching','Teaching pro creator',['Overview','Videos','Posts','Courses'],'overview'),
            ('tour','Tour pro creator',['Overview','Videos','Posts','Tour','Courses'],'overview'),
            ('creator','Non-pro creator',['Videos','Overview','Posts','Courses','Rounds','Handicap'],'videos')]:
            context=await browser.new_context(viewport={'width':1280,'height':1800},device_scale_factor=1)
            page=await context.new_page()
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('console',lambda m:m.type=='error' and print('CONSOLE ERROR:',m.text))
            await page.route('**/*.supabase.co/**',lambda route:route.fulfill(status=200,content_type='application/json',body='[]'))
            await page.route('**/__brief246*',lambda route:route.fulfill(status=200,content_type='text/html',body=html))
            try:
                await page.goto(f'{BASE}/__brief246?kind={kind}',wait_until='domcontentloaded')
                await expect(page.get_by_role('heading',name=title,exact=True)).to_be_visible()
                nav=page.get_by_role('navigation',name='Profile sections',exact=True)
                await expect(nav.get_by_role('button')).to_have_text(labels)
                await expect(page.get_by_test_id('selected')).to_have_text('Selected: '+selected)
                await expect(nav.get_by_role('button',name='Overview' if selected=='overview' else 'Videos',exact=True)).to_have_attribute('aria-pressed','true')
                await page.get_by_role('main').screenshot(path=str(OUT/f'{kind}.png'))
                await nav.get_by_role('button',name='Videos',exact=True).click()
                await expect(page.get_by_test_id('selected')).to_have_text('Selected: videos')
                await nav.get_by_role('button',name='Overview',exact=True).click()
                await expect(page.get_by_test_id('selected')).to_have_text('Selected: overview')
                assert not errors,errors
                print('PASS',kind,labels,'default',selected,'Videos and Overview taps')
            except Exception:
                print(await page.locator('body').aria_snapshot())
                await page.screenshot(path=str(OUT/'failure.png'))
                raise
            await context.close()
        await browser.close()
asyncio.run(main())
