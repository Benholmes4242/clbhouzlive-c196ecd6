import asyncio, sys, json, time
from playwright.async_api import async_playwright
BASE=sys.argv[1]; LABEL=sys.argv[2]
JS=open('probe.py').read().split("JS = r'''")[1].split("'''")[0]
async def run(pw,path,n):
    b=await pw.chromium.launch(headless=True); p=await (await b.new_context(viewport={"width":390,"height":844})).new_page()
    t0=time.time(); await p.goto(BASE+path, wait_until="domcontentloaded"); last=None; mount=None
    while time.time()-t0<25:
        g=await p.evaluate(JS); ms=round((time.time()-t0)*1000)
        if g:
            if mount is None: mount=ms
            s=json.dumps([[x['ready'],x['revealed'],x.get('susp')] for x in g])
            if s!=last: print(f"{LABEL} {path} run{n} +{ms-mount}ms gates={len(g)} {s}"); last=s
            if all(x['revealed'] for x in g) and ms-mount>500: break
        await asyncio.sleep(0.02)
    await b.close()
async def main():
    async with async_playwright() as pw:
        for path in sys.argv[3:]:
            for n in (1,2): await run(pw,path,n)
asyncio.run(main())
