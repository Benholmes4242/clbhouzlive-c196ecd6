import asyncio,json,re
from pathlib import Path
from urllib.request import urlopen
from playwright.async_api import async_playwright,expect
BASE='http://localhost:8080'
HERE=Path('/tmp/browser/brief278-rank')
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
window.client=client;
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
L={'global':{'slug':'global','short_label':'Global','name':'Global Top 100','is_active':True,'sort_order':1},'gb-i':{'slug':'gb-i','short_label':'GB&I','name':'Britain & Ireland Top 100','is_active':True,'sort_order':2},'usa':{'slug':'usa','short_label':'USA','name':'USA Top 100','is_active':True,'sort_order':3},'europe':{'slug':'europe','short_label':'Europe','name':'Continental Europe Top 100','is_active':True,'sort_order':4}}
MEMBERS={'rows':[]}
CASES=[('global-gbi',[('gb-i',30),('global',67)],'Global #67 · GB&I #30'),('list-only',[('gb-i',30)],'GB&I #30'),('global-only',[('global',67)],'Global #67'),('none',[],None),('mock-longest',[('europe',12),('global',88)],'Global #88 · Europe #12'),('max-longest',[('europe',100),('global',100)],'Global #100 · Europe #100')]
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
    if 'course_top100_memberships' in url: data=[{'course_id':'c1','rank':r,'top100_lists':L[k]} for k,r in MEMBERS['rows']]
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
   for width in [390,320]:
    await page.set_viewport_size({'width':width,'height':844})
    for key,rows,text in CASES:
     MEMBERS['rows']=rows
     await page.evaluate('()=>{window.client.removeQueries({queryKey:["course-list-ranks-all"]});window.setCase("hero",1,false)}')
     spec=page.get_by_role('button',name='Par 72 · 6,873 yds · 74.3 / 142',exact=True)
     await expect(spec).to_be_visible()
     rank=page.locator('[data-course-rank]')
     if text is None:
      await page.wait_for_function('!window.client.isFetching()')
      await expect(rank).to_have_count(0)
      print(width,key,'line absent')
     else:
      await expect(rank).to_have_text(text)
      v=await rank.evaluate('(el)=>{let s=getComputedStyle(el),b=getComputedStyle(el.querySelector("b")),r=el.getBoundingClientRect(),p=el.previousElementSibling.getBoundingClientRect();return [s.fontSize,s.fontWeight,s.letterSpacing,s.textTransform,s.color,s.lineHeight,b.color,b.fontWeight,r.height,r.top-p.bottom,el.scrollWidth,el.clientWidth]}')
      assert v[:8]==['12px','700','1.68px','uppercase','rgba(248, 250, 252, 0.62)','16.2px','rgba(248, 250, 252, 0.92)','700'],v
      assert abs(v[9]-5)<0.1,v
      print(width,key,text,'| lines:',round(v[8]/16.2),'| gap under spec:',v[9],'| width',v[10],'/',v[11])
     await page.screenshot(path=str(HERE/f'rank-{width}-{key}.png'),clip={'x':0,'y':0,'width':width,'height':420})
   assert not errors,errors
  except Exception:
   print(await page.locator('body').aria_snapshot())
   print('errors',errors)
   await page.screenshot(path=str(HERE/'failure.png'))
   raise
  await browser.close()
asyncio.run(maincheck())
