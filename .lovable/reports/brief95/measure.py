import json,re,sys,gzip,os,collections
out=sys.argv[1]; vend=sys.argv[2:] if len(sys.argv)>2 else []
idx=open(out+'/index.html').read()
entry=re.search(r'src="/assets/([^"]+\.js)"',idx).group(1)
pre=re.findall(r'rel="modulepreload"[^>]*href="/assets/([^"]+\.js)"',idx)
css=re.findall(r'href="/assets/([^"]+\.css)"',idx)
def sz(f):
  b=open(out+'/assets/'+f,'rb').read();return len(b),len(gzip.compress(b,9))
L=[entry]+pre
tr=tg=0;own_r=own_g=0
for f in L:
  r,g=sz(f);tr+=r;tg+=g
  isv=any(f.startswith(v+'-') for v in vend)
  if not isv: own_r+=r;own_g+=g
  print(f"  {f}: {r} / {g}{' (vendor)' if isv else ''}")
print('a launch JS raw/gz',tr,tg); print('b own-code raw/gz',own_r,own_g)
for c in css: print('c css',c,sz(c))
html=open(os.environ.get('STATS',out+'/stats.html')).read()
d=json.loads(re.search(r'const data = (\{.*?\});\n',html,re.S).group(1))
bn={'assets/'+f for f in L}; n=0; pk=collections.Counter()
for m in d['nodeMetas'].values():
  parts=[p for b,p in m['moduleParts'].items() if b in bn]
  if not parts: continue
  mid=m['id']
  if 'node_modules' in mid:
    seg=mid.split('node_modules/')[-1].split('/'); name='/'.join(seg[:2]) if seg[0].startswith('@') else seg[0]
    pk[name]+=sum(d['nodeParts'][p]['gzipLength'] for p in parts)
  elif '/src/' in mid: n+=1
print('d src modules at launch',n)
print('launch packages (gz est):',', '.join(f"{k}:{v//1024}K" for k,v in pk.most_common(40)))
