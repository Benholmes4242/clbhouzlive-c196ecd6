#!/bin/bash
# usage: run.sh N  — runs shard N, writes shard-N.json and reconciliation
D=.lovable/reports/brief125/full-suite; N=$1
npx vitest run --maxWorkers=2 --reporter=json --outputFile=$D/shard-$N.json $(cat $D/shard-$N-files.txt) >/tmp/shard$N.log 2>&1
python3 - $N <<'PY'
import json,sys,os
D='.lovable/reports/brief125/full-suite'; n=sys.argv[1]
r=json.load(open(f'{D}/shard-{n}.json')); e=json.load(open(f'{D}/expected-file-counts.json'))
files=[l.strip() for l in open(f'{D}/shard-{n}-files.txt') if l.strip()]
got={os.path.relpath(t['name']):len(t['assertionResults']) for t in r['testResults']}
fails=[(os.path.relpath(t['name']),a['fullName']) for t in r['testResults'] for a in t['assertionResults'] if a['status']!='passed']
delta={f:(e.get(f),got.get(f)) for f in set(files)|set(got) if e.get(f)!=got.get(f)}
out=dict(shard=n,total=r['numTotalTests'],passed=r['numPassedTests'],failed=r['numFailedTests'],suites=r['numTotalTestSuites'],failedSuites=r['numFailedTestSuites'],files=len(got),expectedFiles=len(files),expectedTests=sum(e[f] for f in files),fails=fails,deltas=delta,runtimeErrors=r.get('numRuntimeErrorTestSuites'))
json.dump(out,open(f'{D}/shard-{n}-reconciliation.json','w'),indent=1); print({k:v for k,v in out.items()})
PY
