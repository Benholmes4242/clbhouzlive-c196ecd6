"""Applies the Brief 194 §12 corrections. Each `old` must occur exactly once.
Usage: python3 apply-test-edits.py [root]   (default: current directory)"""
import json,os,sys
here=os.path.dirname(os.path.abspath(__file__)); root=sys.argv[1] if len(sys.argv)>1 else '.'
edits=json.load(open(os.path.join(here,'edits.json')))
for e in edits:
    p=os.path.join(root,e['file']); s=open(p).read()
    assert s.count(e['old'])==1,(e['file'],e['test'])
    open(p,'w').write(s.replace(e['old'],e['new']))
for f in json.load(open(os.path.join(here,'removals.json'))):
    os.remove(os.path.join(root,f))
print(len(edits),'edits applied')
