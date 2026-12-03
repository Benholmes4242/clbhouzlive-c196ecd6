import json,re,sys,collections
out=sys.argv[1]
html=open(out+'/stats.html').read()
d=json.loads(re.search(r'const data = (\{.*?\});\n',html,re.S).group(1))
M=d['nodeMetas']
idx=open(out+'/index.html').read()
bn='assets/'+re.search(r'src="/assets/(index-[^"]+\.js)"',idx).group(1)
inentry={u for u,m in M.items() if bn in m['moduleParts']}
byid={m['id']:u for u,m in M.items()}
def rel(u): return M[u]['id'].split('/src/',1)[-1] if '/src/' in M[u]['id'] else M[u]['id'].split('node_modules/')[-1]
main=[u for u in inentry if M[u]['id'].endswith('/src/main.tsx')][0]
# BFS from main along static imports within entry
prev={main:None};q=collections.deque([main])
while q:
    u=q.popleft()
    for imp in M[u].get('imported',[]):
        if imp.get('dynamic'): continue
        v=imp['uid']
        if v in inentry and v not in prev: prev[v]=u;q.append(v)
def chain(v):
    c=[]
    while v: c.append(rel(v)); v=prev.get(v)
    return ' <- '.join(c)
# heaviest groups: pick largest module per group
sizes=collections.defaultdict(list)
for u in inentry:
    mid=M[u]['id']
    if '/src/' in mid and 'node_modules' not in mid:
        r=mid.split('/src/',1)[1].split('/'); g='/'.join(r[:2]) if len(r)>2 else r[0]
        sizes[g].append((d['nodeParts'][M[u]['moduleParts'][bn]]['gzipLength'],u))
tot=sorted(sizes.items(),key=lambda kv:-sum(s for s,_ in kv[1]))[:5]
for g,lst in tot:
    lst.sort(reverse=True)
    print('##',g,round(sum(s for s,_ in lst)/1024,1),'KB')
    for s,u in lst[:2]: print('  ',round(s/1024,1),'KB',chain(u) if u in prev else '(no static chain found)')
# node_modules heavy
nm=collections.Counter()
for u in inentry:
    mid=M[u]['id']
    if 'node_modules' in mid:
        pkg=mid.split('node_modules/')[-1].split('/'); pkg='/'.join(pkg[:2]) if pkg[0].startswith('@') else pkg[0]
        nm[pkg]+=d['nodeParts'][M[u]['moduleParts'][bn]]['gzipLength']
print('top packages in entry:',[(k,round(v/1024,1)) for k,v in nm.most_common(6)])
def up(u):
    # reverse BFS via importedBy (static only) to main
    prv={u:None};q=collections.deque([u])
    while q:
        x=q.popleft()
        if x==main:
            c=[];y=x
            while y: c.append(rel(y)); y=prv[y]
            return ' -> '.join(reversed(c)) if False else ' <- '.join(c[::-1][::-1])
        for ib in M[x].get('importedBy',[]):
            if ib.get('dynamic'): continue
            v=ib['uid']
            if v in inentry and v not in prv: prv[v]=x;q.append(v)
    return None
for pat in sys.argv[2:]:
    us=[u for u in inentry if pat in M[u]['id']]
    us.sort(key=lambda u:-d['nodeParts'][M[u]['moduleParts'][bn]]['gzipLength'])
    for u in us[:1]:
        print('>>',pat,':',up(u))
