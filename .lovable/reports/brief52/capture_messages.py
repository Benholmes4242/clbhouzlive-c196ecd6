import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path('/tmp/browser/brief52')
HTML='''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module">
import RefreshRuntime from '/@react-refresh';
RefreshRuntime.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true;
</script><script type="module">
import React from '/node_modules/.vite/deps/react.js?v=6ed917da';
import ReactDOMClient from '/node_modules/.vite/deps/react-dom_client.js?v=1bce7478';const {createRoot}=ReactDOMClient;
import {MemoryRouter,useLocation} from '/node_modules/.vite/deps/react-router-dom.js?v=ceaff570';
import {QueryClient,QueryClientProvider} from '/node_modules/.vite/deps/@tanstack_react-query.js?v=04ab7301';
import {createInstance} from '/node_modules/.vite/deps/i18next.js?v=08a788ff';
import {I18nextProvider} from '/node_modules/.vite/deps/react-i18next.js?v=2fb6691b';
import en from '/src/locales/en/messaging.json?import';
import '/src/index.css';import '/src/styles/theme.css';import '/src/features/messaging-dark/messages-dark.css';
import {MessageBubble} from '/src/pages/messaging-v2/MessageBubble.tsx';
import {SquircleAvatar} from '/src/components/ui/SquircleAvatar.tsx';
const h=React.createElement;const lang=createInstance();await lang.init({lng:'en',initAsync:false,resources:{en:{messaging:en}}});
const kind=new URLSearchParams(location.search).get('kind')||'two';
const base={id:'club-last',conversation_id:'fixture-thread',sender_actor_type:'business',sender_actor_id:'fixture-club',sender_user_id:'fixture-owner',sender_name:'Sundridge Park Golf Club',sender_avatar_url:null,sender_username:null,sender_verified:null,type:'action',body:null,attachments:null,metadata:null,reply_to_id:null,reply_preview:null,edited_at:null,deleted_at:null,created_at:'2026-11-29T08:50:00',reactions:[]};
const east={label:'Review the East Course',route:'/courses/east?tab=reviews'},west={label:'Review the West Course',route:'/courses/west?tab=reviews'};
const note='Morning Richard. Just a quick note from us as your home golf club. Reviews help us get feedback and develop the club, so when you have a chance, please review both of our courses, with or without photos.';
let messages=[{...base,body:note,metadata:{actions:[east,west],action:east}}];
if(kind==='one')messages=[{...base,body:'Morning Andrew. Just a quick note from us as your home golf club. Reviews help us get feedback and develop the club, so when you have a chance, please review our East Course, with or without photos.',metadata:{actions:[east],action:east}}];
if(kind==='nudge')messages=[{...base,sender_name:'clbhouz',sender_actor_type:'personal',body:'Connect your handicap to see your rounds in one place.',metadata:{action:{label:'Connect your handicap',route:'/settings'}}}];
if(kind==='run')messages=['Morning! Are you playing on Saturday?','I can make the early tee time.','Shall we meet at the clubhouse at eight?'].map((body,index)=>({...base,id:'person-'+index,type:'text',sender_actor_type:'personal',sender_name:'Thomas Holmes',body}));
function Destination(){const l=useLocation();return h('output',{'data-testid':'destination',style:{display:'none'}},l.pathname+l.search);}
const q=new QueryClient({defaultOptions:{queries:{retry:false}}});
const title=kind==='run'?'Thomas Holmes':kind==='nudge'?'clbhouz':'Sundridge Park Golf Club';
const frame=h('main',{id:'capture',style:{minHeight:'100dvh',background:'#0A0A0C',color:'#F5F7F8',fontFamily:'-apple-system,BlinkMacSystemFont,system-ui,sans-serif'}},
h('header',{style:{display:'flex',gap:12,alignItems:'center',padding:'54px 16px 14px'}},h('span',{style:{fontSize:24}},'‹'),h(SquircleAvatar,{size:44,alt:title,userId:'fixture',hairlineRing:true}),h('div',null,h('div',{style:{fontSize:19,fontWeight:700}},title),h('div',{style:{fontSize:13,color:'#7C8489'}},kind==='run'?'':kind==='nudge'?'':'Business'))),
h('section',{id:'thread',style:{padding:'8px 16px 100px'}},messages.map((message,index)=>h(MessageBubble,{key:message.id,message,isOutgoing:false,isFirstOfRun:index===0,isLastOfRun:index===messages.length-1,showTicks:false}))),
h('footer',{style:{position:'fixed',bottom:0,left:0,right:0,borderTop:'0.5px solid rgba(255,255,255,.1)',padding:'12px 16px 30px',display:'flex',gap:10,background:'#0A0A0C'}},h('div',{style:{height:40,flex:1,borderRadius:20,background:'rgba(255,255,255,.08)',padding:'8px 16px',color:'#7C8489'}},'Message'),h('div',{style:{width:40,height:40,borderRadius:20,background:'rgba(255,255,255,.14)'}})),h(Destination));
createRoot(document.getElementById('root')).render(h(QueryClientProvider,{client:q},h(I18nextProvider,{i18n:lang},h(MemoryRouter,null,frame))));
</script></body></html>'''
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  measures=[]
  for width,kind in [(390,'two'),(390,'one'),(390,'nudge'),(390,'run'),(320,'two')]:
   context=await browser.new_context(viewport={'width':width,'height':640})
   page=await context.new_page(); errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('console',lambda m:print('console',m.type,m.text,flush=True))
   page.on('requestfailed',lambda r:print('requestfailed',r.url,r.failure,flush=True))
   page.on('response',lambda r:print('response',r.status,r.url,flush=True) if r.status>=400 else None)
   await page.route('**/__brief52_view*',lambda route:route.fulfill(status=200,content_type='text/html',body=HTML))
   await page.goto(f'http://localhost:8080/__brief52_view?kind={kind}',wait_until='networkidle')
   print('diagnostics',errors,await page.locator('body').inner_text(),flush=True)
   await page.get_by_role('button',name='Report message').wait_for()
   assert await page.get_by_role('button',name='Report message').count()==1
   await page.screenshot(path=str(ROOT/f'{kind}-{width}.png'))
   measure=await page.locator('#thread').evaluate('''thread=>({bubbles:[...thread.querySelectorAll('div')].filter(e=>e.style.maxWidth==='78%').map(b=>({rect:b.getBoundingClientRect().toJSON(),radius:getComputedStyle(b).borderRadius,padding:getComputedStyle(b).padding,buttons:[...b.querySelectorAll('button')].map(e=>({label:e.textContent,rect:e.getBoundingClientRect().toJSON(),padding:getComputedStyle(e).padding,fontSize:getComputedStyle(e).fontSize,fontWeight:getComputedStyle(e).fontWeight,lineHeight:getComputedStyle(e).lineHeight,icon:getComputedStyle(e.querySelector('svg')).width})),bodyToRows:b.querySelector('button')?b.querySelector('button').getBoundingClientRect().top-b.querySelector('span').getBoundingClientRect().bottom:null})),reportButtons:thread.querySelectorAll('button[aria-label="Report message"]').length,flags:thread.querySelectorAll('.lucide-flag').length,overflow:document.documentElement.scrollWidth>innerWidth})''')
   measure.update(width=width,kind=kind,errors=errors)
   assert not measure['overflow'];assert not errors,errors
   for b in measure['bubbles']:
    for btn in b['buttons']:assert btn['rect']['height']>=40 and btn['icon']=='14px',btn
   if kind=='two' and width==390:
    await page.get_by_role('button',name='Review the East Course').click()
    assert await page.get_by_test_id('destination').text_content()=='/courses/east?tab=reviews'
    await page.get_by_role('button',name='Review the West Course').click()
    assert await page.get_by_test_id('destination').text_content()=='/courses/west?tab=reviews'
    await page.get_by_role('button',name='Report message').click()
    await page.get_by_role('heading',name='Report message').wait_for()
    await page.screenshot(path=str(ROOT/'report-open-390.png'))
    measure['navigation']='East and West routes verified';measure['reportSheet']='opened, no submission'
   measures.append(measure)
   await context.close()
  (ROOT/'measurements.json').write_text(json.dumps(measures,indent=2))
  print(json.dumps(measures,indent=2))
  await browser.close()
asyncio.run(main())
