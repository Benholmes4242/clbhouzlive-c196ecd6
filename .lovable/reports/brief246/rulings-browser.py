import asyncio
from pathlib import Path
from playwright.async_api import async_playwright, expect
BASE=Path(__file__).parent
HTML=(BASE/'index.html').read_text().replace('/src/main.tsx','/src/test/fixtures/brief246Shots.tsx')
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  context=await browser.new_context(viewport={'width':1280,'height':1800})
  page=await context.new_page()
  page.on('pageerror',lambda e: print('PAGEERROR:',e))
  page.on('console',lambda m: print('CONSOLE ERROR:',m.text) if m.type=='error' else None)
  async def serve(route): await route.fulfill(status=200,content_type='text/html',body=HTML)
  await page.route('**/brief246-fixture?*',serve)
  try:
   for kind,name,order,selected,out in [
    ('teaching','Teaching pro creator',['Overview','Videos','Posts','Courses'],'overview','teaching-pro-creator.png'),
    ('tour','Tour pro creator',['Overview','Videos','Posts','Tour','Courses'],'overview','tour-pro-creator.png'),
    ('creator','Non-pro creator',['Videos','Overview','Posts','Courses','Rounds','Handicap'],'videos','non-pro-creator.png')]:
    await page.goto('http://localhost:8080/brief246-fixture?kind='+kind,wait_until='domcontentloaded')
    await expect(page.get_by_role('heading',name=name,exact=True)).to_be_visible()
    nav=page.get_by_role('navigation',name='Profile sections',exact=True)
    await expect(nav.get_by_role('button')).to_have_text(order)
    await expect(page.get_by_test_id('selected')).to_have_text('Selected: '+selected)
    await nav.get_by_role('button',name='Videos',exact=True).click()
    await expect(page.get_by_test_id('selected')).to_have_text('Selected: videos')
    await nav.get_by_role('button',name='Overview',exact=True).click()
    await expect(page.get_by_test_id('selected')).to_have_text('Selected: overview')
    await nav.get_by_role('button',name=selected.capitalize(),exact=True).click()
    await expect(page.get_by_test_id('selected')).to_have_text('Selected: '+selected)
    await page.get_by_role('main').screenshot(path=str(BASE/out))
    print('PASS',kind,order,'default',selected,'both taps')
  except Exception:
   print(await page.locator('body').aria_snapshot())
   await page.screenshot(path=str(BASE/'failure.png'))
   raise
  await browser.close()
asyncio.run(main())
