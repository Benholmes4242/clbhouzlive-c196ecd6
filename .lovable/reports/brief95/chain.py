import json,re,sys,collections
out=sys.argv[1];stats=sys.argv[2];targets=sys.argv[3:]
idx=open(out+'/index.html').read()
L=[re.search(r'src="/assets/([^"]+\.js)"',idx).group(1)]+re.findall(r'rel="modulepreload"[^>]*href="/assets/([^"]+\.js)"',idx)
d=json.loads(re.search(r'const data = (\{.*?\});\n',open(stats).read(),re.S).group(1));M=d['nodeMetas']
bn={'assets/'+f for f in L};inl={u for u,m in M.items() if any(b in bn for b in m['moduleParts'])}
def rel(u): i=M[u]['id']; return i.split('node_modules/')[-1] if 'node_modules' in i else i.split('/src/',1)[-1]
main=[u for u in inl if M[u]['id'].endswith('/src/main.tsx')][0]
prev={main:None};q=collections.deque([main])
while q:
  u=q.popleft()
  for imp in M[u].get('imported',[]):
    if imp.get('dynamic'): continue
    v=imp['uid']
    if v not in prev and (v in inl or not M[v]['moduleParts']): prev[v]=u;q.append(v)
for t in targets:
  hits=[u for u in prev if t in M[u]['id']]
  if not hits: print(t,': not at launch');continue
  v=hits[0];c=[]
  while v: c.append(rel(v));v=prev[v]
  print(t,':',' <- '.join(c[:14]))
