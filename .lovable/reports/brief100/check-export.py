import asyncio,base64,json
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright
OUT=Path('/tmp/browser/brief100-export')
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  results=[]
  for dpr in [1,3]:
   context=await browser.new_context(viewport={'width':390,'height':844},device_scale_factor=dpr)
   page=await context.new_page()
   await page.goto('http://localhost:8080/auth',wait_until='domcontentloaded')
   await page.evaluate('''async () => {
    const React=await import('/node_modules/.vite/deps/react.js');
    const {createRoot}=await import('/node_modules/.vite/deps/react-dom_client.js');
    const {CourseLegacyCard}=await import('/src/components/profile/courses/CourseLegacyCard.tsx');
    const {QueryClient,QueryClientProvider}=await import('/node_modules/.vite/deps/@tanstack_react-query.js');
    document.body.innerHTML='<div id="capture" class="pc100"></div>';
    document.body.style.background='var(--ov48-canvas)';
    createRoot(document.getElementById('capture')).render(React.createElement(QueryClientProvider,{client:new QueryClient()},React.createElement(CourseLegacyCard,{variant:'pf100',isOwnProfile:true,coursesPlayed:55,countriesPlayed:9,top100Played:28,points:[],names:{a:'Royal County Down'},ratings:[{course_id:'a',rating:9.7}],displayName:'Benjamin Holmes',year:2026})));
   }''')
   card=page.get_by_test_id('legacy-card')
   await card.wait_for()
   await card.screenshot(path=str(OUT/f'actual-visible-dpr{dpr}.png'))
   data=await page.evaluate('''async()=>{const {exportShareCard}=await import('/src/components/profile/hero/topTenShare/exportShareCard.ts');const b=await exportShareCard(document.querySelector('[data-testid="legacy-card"]'));return await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(b)});}''')
   path=OUT/f'actual-exported-dpr{dpr}.png';path.write_bytes(base64.b64decode(data.split(',')[1]))
   im=Image.open(path).convert('RGBA');a=im.getchannel('A');results.append({'devicePixelRatio':dpr,'width':im.width,'height':im.height,'alphaRange':a.getextrema(),'transparentPixels':sum(v==0 for v in a.getdata()),'centreAlpha':im.getpixel((im.width//2,im.height//2))[3]})
   await context.close()
  print(json.dumps(results,indent=2));(OUT/'actual-results.json').write_text(json.dumps(results,indent=2));await browser.close()
asyncio.run(main())
