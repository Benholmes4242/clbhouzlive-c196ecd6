import asyncio, sys, json, time
from playwright.async_api import async_playwright
BASE = sys.argv[1]; LABEL = sys.argv[2]
JS = r'''() => {
  const el = document.getElementById('root'); if (!el) return null;
  const key = Object.keys(el).find(k => k.startsWith('__reactContainer$')); if (!key) return null;
  let stack = [el[key].stateNode.current]; let susp=0; const out = [];
  while (stack.length) { const f = stack.pop(); if (!f) continue;
    if (f.tag === 13 && f.memoizedState) susp++;
    if (f.type && f.type.name === 'PageLoadGate') {
      const h0 = f.memoizedState, h1 = h0 && h0.next;
      out.push({expect: f.memoizedProps.expect, ready: h0 && h0.memoizedState, revealed: h1 && h1.memoizedState, susp});
    }
    if (f.sibling) stack.push(f.sibling); if (f.child) stack.push(f.child); }
  return out; }'''
async def run(pw, path, n):
    b = await pw.chromium.launch(headless=True)
    p = await (await b.new_context(viewport={"width":390,"height":844})).new_page()
    t0 = time.time(); await p.goto(BASE+path, wait_until="domcontentloaded")
    prev=None; revealAt=None; last=None
    while time.time()-t0 < 25:
        g = await p.evaluate(JS)
        if g:
            if last is None: mount=round((time.time()-t0)*1000)
            last=g[0]
        if last and last['revealed'] and revealAt is None:
            revealAt=round((time.time()-t0)*1000); atReveal=prev or last; nowAll=all((last['ready'] or {}).get(i) for i in last['expect'])
        if last: prev=last
        await asyncio.sleep(0.1)
    if revealAt is None: print(LABEL,path,n,"never revealed",json.dumps(last)); await b.close(); return
    unsettled=[i for i in atReveal['expect'] if not (atReveal['ready'] or {}).get(i)]
    finalUnsettled=[i for i in last['expect'] if not (last['ready'] or {}).get(i)]
    print(f"{LABEL} {path} run{n} mount~{mount} reveal~{revealAt}ms sinceMount~{revealAt-mount} allReadyAtReveal={nowAll} unsettled_at_reveal={unsettled} unsettled_at_10s={finalUnsettled} ready={json.dumps(atReveal['ready'])}")
    await b.close()
async def main():
    async with async_playwright() as pw:
        for path in ["/courses","/courses?tab=top100"]:
            for n in (1,2): await run(pw,path,n)
asyncio.run(main())
