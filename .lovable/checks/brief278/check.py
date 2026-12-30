import asyncio,json,re
from pathlib import Path
from urllib.request import urlopen
from playwright.async_api import async_playwright,expect
BASE='http://localhost:8080'
HERE=Path('/tmp/browser/brief278')
HERE.mkdir(parents=True, exist_ok=True)
main=urlopen(BASE+'/src/main.tsx').read().decode()
golf=urlopen(BASE+'/src/components/golf-club/GolfClubView.tsx').read().decode()
def imp(text,name):
 return re.search(r'import '+re.escape(name)+r' from "([^"]+)"',text).group(1)
react=imp(main,'React'); root=imp(main,'{ createRoot }'); query=imp(golf,'{ useQuery, useQueryClient }'); router=imp(golf,'{ useLocation, useSearchParams, useNavigate }')
JS='''
import React from 'REACT';
import {createRoot} from 'ROOT';
import {QueryClient,QueryClientProvider} from 'QUERY';
import {BrowserRouter} from 'ROUTER';
import '/src/index.css?import'; import '/src/styles/theme.css?import'; import '/src/i18n/index.ts';
import {CourseTitleOverlay} from '/src/components/golf-club/GolfClubView.tsx';
import {ReviewPostCard} from '/src/components/feed/ReviewPostCard.tsx';
import {FeedPhotoGrid} from '/src/components/feed/FeedPhotoGrid.tsx';
import {feedPhotoGridLayout} from '/src/components/feed/feedPhotoGrid.ts';
import {MediaCarousel} from '/src/components/feed/MediaCarousel.tsx';
import {FeedReviewTop100Provider} from '/src/hooks/feed/useTop100CourseIds.tsx';
import {FeedPostStampsProvider} from '/src/hooks/feed/useFeedPostStamps.tsx';
import {heroBandSpacing} from '/src/lib/heroHeights.ts';
const h=React.createElement,client=new QueryClient({defaultOptions:{queries:{retry:false,staleTime:Infinity}}});
client.setQueryData(['course-tee-sets','c1'],[{tee_label:'White',label_kind:'colour',gender_scope:'unisex',par_total:72,total_yards:6873,course_rating:74.3,slope_rating:142,holes:[],rounds_sampled:1,last_played_at:null}]);
const root=createRoot(document.getElementById('root'));
window.pushedPaths=[]; const pushState=window.history.pushState.bind(window.history); window.history.pushState=(state,title,url)=>{window.pushedPaths.push(String(url ?? ''));pushState(state,title,url);};
window.setCase=(mode,n=1,long=false,wide=false)=>{
 const name=long?'Dundonald Links Championship':'Royal Cinque Ports';
 const items=Array.from({length:n},(_,i)=>({id:'m'+i,type:'image',url:'/__photo'+i+'.svg',imageUrl:'/__photo'+i+'.svg',thumbnailUrl:'/__photo'+i+'.svg',width:wide?1500:800,height:1000}));
 const post={id:'p1',userId:'u9',actorType:'personal',actorId:'u9',displayName:'Max Ranson',avatarUrl:'',createdAt:'2026-12-11T00:00:00Z',caption:'Lovely links',isReview:true,mediaItems:items,review:{reviewId:'r1',courseId:'c1',courseName:name,rating:9.2,reviewText:'Lovely links',breakdown:{design:9,conditions:9,clubhouse:9,facilities:9}}};
 const layout=feedPhotoGridLayout(items);
 const media=n===1?h('img',{src:items[0].imageUrl,alt:'Lead photograph',style:{display:'block',width:'100%',aspectRatio:'4/5',objectFit:'cover'}}):layout?h(FeedPhotoGrid,{items,layout,postId:'p1',alt:'Course photographs',onOpen:()=>{},onDouble:()=>{}}):h(MediaCarousel,{items,isCardActive:true,initialIndex:0,frameRatio:0.8,postId:'p1',onOpenMedia:()=>{},maxHeight:'600px'});
 const body=mode==='hero'?h('section',{'data-testid':'hero-case',style:{position:'relative',background:'#0d0d0d',...heroBandSpacing()}},h(CourseTitleOverlay,{course:{id:'c1',name,country:'Britain & Ireland',region:long?'Ayrshire':'Kent',sub_country:long?'Scotland':'England'},courseStats:null,reviewCount:0,onOpenStats:()=>{},recordHolders:[]})):h('section',{'data-testid':'card-case',style:{maxWidth:505,margin:'0 auto'}},h(FeedReviewTop100Provider,{posts:[post]},h(FeedPostStampsProvider,{posts:[post],viewerId:'viewer'},h(ReviewPostCard,{post,articleRef:null,feedIndex:0,onProfile:()=>{},onReadReview:()=>{},onPrefetch:()=>{},media,footer:null,layout:'mediaFirst'}))));
 root.render(h(QueryClientProvider,{client},h(BrowserRouter,null,mode==='hero'?body:h(React.Fragment,null,h('div',{style:{height:700}}),body,h('div',{style:{height:1800}})))));
};
window.setCase('hero');
'''.replace('REACT',react).replace('ROOT',root).replace('QUERY',query).replace('ROUTER',router)
HTML='<html class="dark"><head><script type="module" src="/@oj/refresh-preamble.js"></script><script type="module" src="/@oj/client.js"></script></head><body><div id="root"></div><script type="module">'+JS+'</script></body></html>'
async def maincheck():
 errors=[]
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  ctx=await browser.new_context(viewport={'width':1280,'height':1800},reduced_motion='reduce')
  async def stub(route):
   url=route.request.url
   if '/__brief278' in url: await route.fulfill(content_type='text/html',body=HTML)
   elif '/__photo' in url: await route.fulfill(content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"><rect width="800" height="1000" fill="#B8D9ED"/><rect y="600" width="800" height="400" fill="#48693F"/></svg>')
   elif '.supabase.co' in url:
    data=[]
    if 'course_top100_memberships' in url: data=[{'course_id':'c1','top100_lists':{'slug':'gb-i','is_active':True}}]
    elif 'get_top100_post_stamps' in url: data=[{'post_id':'p1','course_id':'c1','list_slug':'gb-i','logo_url':None,'ordinal':23,'date':'2026-12-04','rare':True}]
    elif 'get_top100_collection' in url: data={'visible':True,'own':False,'list':{'slug':'gb-i','name':'GB&I Top 100'},'holder':{'name':'Max Ranson','avatar_url':None},'total':100,'collected':1,'courses':[],'nations':[],'intro_seen':True,'new_course_ids':[]}
    elif 'get_course_status' in url: data=None
    await route.fulfill(content_type='application/json',body=json.dumps(data),headers={'Access-Control-Allow-Origin':'*'})
   else: await route.continue_()
  await ctx.route('**/*',stub)
  page=await ctx.new_page()
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('response',lambda r:errors.append(f'HTTP {r.status} {r.url}') if r.status>=400 and r.url.startswith(BASE) else None)
  try:
   await page.goto(BASE+'/__brief278',wait_until='domcontentloaded')
   for width in [1280,390,320]:
    await page.set_viewport_size({'width':width,'height':1800 if width==1280 else 844})
    for long in [False,True]:
     await page.evaluate('(long)=>window.setCase("hero",1,long)',long)
     title=page.get_by_role('heading',name='Dundonald Links Championship' if long else 'Royal Cinque Ports',exact=True)
     await expect(title).to_be_visible()
     spec=page.get_by_role('button',name='Par 72 · 6,873 yds · 74.3 / 142',exact=True)
     await expect(spec).to_be_visible()
     got=await title.evaluate('(el)=>{let s=getComputedStyle(el);return [s.fontSize,s.fontWeight,s.letterSpacing,s.lineHeight,s.color]}')
     assert got==['26px' if width==320 else '30px','700','-1.04px' if width==320 else '-1.2px','26.52px' if width==320 else '30.6px','rgb(248, 250, 252)'],got
     v=await spec.evaluate('(el)=>{let s=getComputedStyle(el);return [s.fontSize,s.fontWeight,s.letterSpacing,s.textTransform,s.color,s.marginTop,s.marginBottom,el.scrollWidth,el.clientWidth]}')
     assert v[:7]==['12px','700','1.68px','uppercase','rgba(248, 250, 252, 0.62)','0px','5px'],v
     assert v[7]<=v[8]+1,v
     await page.screenshot(path=str(HERE/f'hero-{width}-{long}.png'))
     print('hero typography and spec fit',width,long)
    for n,wide in [(1,False),(2,False),(3,False),(4,False),(7,False),(7,True)]:
     await page.evaluate('([n,wide])=>window.setCase("card",n,false,wide)',[n,wide])
     card=page.get_by_test_id('card-case')
     stamp=card.get_by_role('button',name='Open the GB&I passport',exact=True)
     await expect(stamp).to_be_visible()
     await expect(card.get_by_text('DEC 2026',exact=True)).to_be_visible()
     await page.evaluate('document.getElementById("root").scrollTop=500')
     values=await stamp.evaluate('(el)=>{let w=el.parentElement,s=getComputedStyle(w),t=getComputedStyle(el),tile=getComputedStyle(el.querySelector(".fs277-tile"));return [s.top,s.left,s.right,s.width,s.height,t.transform,tile.borderRadius,tile.boxShadow]}')
     assert values[:2]==['16px','16px'],values
     assert abs(float(values[3][:-2])-76.8)<0.1 and abs(float(values[4][:-2])-94.4)<0.1,values
     assert values[6]=='10px' and '6px 18px' in values[7],values
     if n>=4:
      lead=card.get_by_role('button').filter(has=page.get_by_role('img',name='Course photographs',exact=True))
      # The actual grid marks its lead tile; measure its rendered box, not a recreated layout.
      boxes=await card.evaluate('(el)=>{let a=el.querySelector("[data-feed-photo-tile=\\"0\\"]").getBoundingClientRect(), b=el.querySelector("[data-feed-stamp-tile]").getBoundingClientRect();return [a.left,a.top,a.right,a.bottom,b.left,b.top,b.right,b.bottom]}')
      assert boxes[4]>=boxes[0] and boxes[5]>=boxes[1] and boxes[6]<=boxes[2] and boxes[7]<=boxes[3],boxes
     await page.screenshot(path=str(HERE/f'card-{width}-{n}-{wide}.png'))
     print('stamp top left 80%, radius and shadow',width,n,wide)
    # Both entrypoints reuse the real collection dialog over the originating route.
    for entry in [card.get_by_role('button',name=re.compile(r'^Max earned a stamp\.')),stamp]:
     await page.evaluate('document.getElementById("root").scrollTop=500')
     await entry.click()
     dialog=page.get_by_role('dialog',name='GB&I Top 100',exact=True)
     await expect(dialog).to_be_visible()
     assert page.url==BASE+'/__brief278',page.url
     assert not any('/profile' in path for path in await page.evaluate('window.pushedPaths'))
     await dialog.get_by_role('button',name='Back',exact=True).click()
     await expect(dialog).not_to_be_visible()
     await page.wait_for_function('document.getElementById("root").scrollTop===500 && !window.history.state?.__sheet')
     assert page.url==BASE+'/__brief278',page.url
     assert await page.evaluate('document.getElementById("root").scrollTop')==500
     print('passport over originating surface, no profile push, scroll 500 restored',width)
   assert not errors,errors
  except Exception:
   print(await page.locator('body').aria_snapshot())
   print('errors',errors)
   await page.screenshot(path=str(HERE/'failure.png'))
   raise
  await browser.close()
asyncio.run(maincheck())
