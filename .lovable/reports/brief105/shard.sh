#!/bin/bash
cd /dev-server; D=.lovable/reports/brief105; i=$1
npx vitest run --shard=$i/8 --maxWorkers=2 --reporter=json --outputFile=$D/final8-$i.json > /tmp/s8-$i.log 2>&1; echo $? > $D/final8-$i.exit
python3 - $D/final8-$i.json <<'P'
import json,sys,os
d=json.load(open(sys.argv[1]));print('shard',d['numTotalTests'],d['numPassedTests'],d['numFailedTests'],len(d['testResults']))
a=[(x.get('duration') or 0,os.path.relpath(t['name'],'/dev-server'),x['fullName']) for t in d['testResults'] for x in t['assertionResults']]
print('slowest test',max(a))
f=max(d['testResults'],key=lambda t:t['endTime']-t['startTime']);print('slowest file',os.path.relpath(f['name'],'/dev-server'),f['endTime']-f['startTime'])
for t in d['testResults']:
  for x in t['assertionResults']:
    if x['status']=='failed': print('FAIL',t['name'],'|',x['fullName'],'|',x['failureMessages'][0][:300])
P
git add $D && git commit -qm "Brief 105 shard $i/8 evidence" && git rev-parse --short HEAD
