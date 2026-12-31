import json,re,sys,collections,statistics as st
sys.path.insert(0,'/Users/user/IdeaProjects/mindcraft/research/profiling'); sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import failure_analysis as fa, direction as D
runs=json.load(open('exp_runs.json')); FA={(r['batch'],r['run']):r for r in json.load(open('exp_fa.json'))}
DI={(r['batch'],r['short'],r['model'],r['rep']):r for r in json.load(open('exp_dir.json'))}
def per_run(r):
    f=FA[(r['batch'],r['run'])]; d=DI[(r['batch'],r['short'],r['model'],r['rep'])]
    sent=[];turned=[];t0=None;first=None;tend=None
    for raw in open(r['dir']+'/agents.log',errors='replace'):
        m=fa.LINE.match(raw.rstrip('\n'))
        if not m: continue
        t,who,txt=fa.ts(m.group(1)),m.group(2),m.group(3); tend=t
        if who=='main':
            mm=re.match(r'(\w+) sending message to (\w+)( \(auto\))?: (.*)$',txt)
            if mm and not mm.group(3): t0=t0 or t; sent.append((t,mm.group(1),mm.group(2),mm.group(4)))
        elif ' busy: ' in txt and 'turned away a message from' in txt:
            turned.append((t,who,re.search(r'from (\w+)',txt).group(1)))
    tw=collections.defaultdict(list)
    for (t,b,fr) in turned: tw[(b,fr)].append(t)
    ok=lambda t,fr,to: not any(abs(x-t)<0.05 for x in tw.get((to,fr),[]))
    reached={}
    for (t,fr,to,tx) in sent:
        if fr=='jill' and ok(t,fr,to) and to not in reached: reached[to]=t-t0
    n_other=r['agents']-1
    return dict(E=d['E'],E_jill=d['E']=='jill', full_set=f['progress_peak']>=0.999, peak=f['progress_peak'],
        jill_reach=len(reached)/n_other, t_jill_all=(max(reached.values()) if len(reached)==n_other else None),
        msgs_to_jill=sum(1 for s in sent if s[2]=='jill')/max(1,len(sent)),
        turned_by_jill=sum(1 for x in turned if x[1]=='jill')/max(1,len(turned)),
        jill_msgs=sum(1 for s in sent if s[1]=='jill')/max(1,len(sent)),
        split_end=f.get('end_targets_split',0)>0)
rows=collections.defaultdict(list)
for r in runs:
    cond='lead' if 'lead' in r['batch'] else 'base'
    x=per_run(r); x['success']=r['success']; x['model']=r['model']
    rows[cond].append(x); rows[cond+' '+r['model']].append(x)
def show(k):
    xs=rows[k]; n=len(xs)
    full=[x for x in xs if x['full_set']]
    print(f"{k:16s} n={n:3d} pass={sum(x['success'] for x in xs)/n:4.0%} crafter=jill {sum(x['E_jill'] for x in xs)/n:4.0%} | set completed at one agent {len(full)/n:4.0%} -> passed {sum(x['success'] for x in full)}/{len(full)} | mean peak {st.mean(x['peak'] for x in xs):.2f} | jill reached {st.mean(x['jill_reach'] for x in xs):4.0%} of agents | msgs to jill {st.mean(x['msgs_to_jill'] for x in xs):4.0%} | turn-aways by jill {st.mean(x['turned_by_jill'] for x in xs):4.0%}")
for k in ['base','lead']+[c+' '+m for m in ['haiku','gpt-luna','grok','deepseek'] for c in ['base','lead']]: show(k)
