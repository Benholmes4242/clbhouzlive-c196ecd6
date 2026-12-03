import json,re,sys,glob,gzip,os,collections
out=sys.argv[1]
html=open(os.path.join(out,'stats.html')).read()
m=re.search(r'const data = (\{.*?\});\n',html,re.S)
d=json.loads(m.group(1))
js=[f for f in glob.glob(out+'/assets/index-*.js')]
idx=open(out+'/index.html').read()
entry=re.search(r'src="/assets/(index-[^"]+\.js)"',idx).group(1)
css=re.findall(r'href="/assets/(index-[^"]+\.css)"',idx)
def sz(p):
    b=open(p,'rb').read();return len(b),len(gzip.compress(b,9))
print('entry',entry,sz(out+'/assets/'+entry))
for c in css: print('css',c,sz(out+'/assets/'+c))
bn='assets/'+entry
groups=collections.Counter();n=0
for uid,meta in d['nodeMetas'].items():
    p=meta['moduleParts'].get(bn)
    if not p: continue
    mid=meta['id']
    if '/src/' in mid and 'node_modules' not in mid:
        n+=1
        rel=mid.split('/src/',1)[1].split('/')
        g='/'.join(rel[:2]) if len(rel)>2 else rel[0]
        groups[g]+=d['nodeParts'][p]['gzipLength']
print('src modules in entry',n)
for g,v in groups.most_common(5): print(' ',g,round(v/1024,1),'KB gz')
small=[f for f in glob.glob(out+'/assets/*.js') if sz(f)[1]<2048]
print('js chunks',len(glob.glob(out+'/assets/*.js')),'under 2KB gz',len(small))
