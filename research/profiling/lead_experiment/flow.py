import json,re,sys,collections,bisect,statistics as st
sys.path.insert(0,'/Users/user/IdeaProjects/mindcraft/research/profiling'); sys.path.insert(0,'/Users/user/IdeaProjects/mindcraft/research/profiling/lead_experiment')
import failure_analysis as fa, direction as D
runs=json.load(open('/Users/user/IdeaProjects/mindcraft/research/profiling/failure_analysis_runs.json'))
dout={(r['batch'],r['short'],r['model'],r['rep']):r for r in json.load(open('direction_out.json'))}
REQ=re.compile(r"\b(give|send|pass|toss|hand|bring)\b[^.!?]{0,40}\b(me|my way)\b|\bcan (i|you) (have|get|give|send|pass)|\bneed (your|the|that|those|it|them)\b|\bgimme\b|\bpls (give|send|pass)|\bshare\b")
res=collections.defaultdict(lambda: collections.Counter())
waw=collections.Counter()
for run in runs:
    if 'cooking' in run['batch']: continue
    td=run['task_def'];tgt=td['target'];targets=dict(tgt) if isinstance(tgt,dict) else {tgt:td.get('number_of_target',1)}
    snaps=collections.defaultdict(list); gives=[]; msgs=[]
    for raw in open(run['dir']+'/agents.log',errors='replace'):
        m=fa.LINE.match(raw.rstrip('\n'))
        if not m: continue
        t,who,txt=fa.ts(m.group(1)),m.group(2),m.group(3)
        if who=='main':
            mm=re.match(r'(\w+) sending message to (\w+): (.*)$',txt)
            if mm: msgs.append((t,mm.group(1),mm.group(2),mm.group(3)))
            continue
        if txt.startswith('Inventory: '):
            try: snaps[who].append((t,{fa.norm(k):v for k,v in json.loads(txt[11:]).get('now',{}).items()}))
            except: pass
        mm=re.match(r'(\w+) received (\w+)\.$',txt)
        if mm and mm.group(1)!=who: gives.append((t,who,mm.group(1),fa.norm(mm.group(2))))
    def inv(a,t):
        L=snaps.get(a,[]); T=[x[0] for x in L]; i=bisect.bisect_left(T,t-4)-1
        return L[i][1] if i>=0 else {}
    def cov(s): return sum(1.0 if s.get(tg,0)>=q else fa.coverage(tg,q,s) for tg,q in targets.items())/len(targets)
    names=set(snaps)
    E=dout[(run['batch'],run['short'],run['model'],run['rep'])]['E']
    g6='6a' if run['agents']==6 else '3a'
    for (t,a,b,item) in gives:
        if item not in fa.TREE.get(list(targets)[0],set())|set(fa.ALWAYS)|set(targets):  # task items only
            pass
        ca,cb=cov(inv(a,t)),cov(inv(b,t))
        best=max((cov(inv(x,t)),x) for x in names)[1] if names else None
        asked=any(fr==b and to==a and t-90<=tm<=t and REQ.search(D.strip(tx).lower()) for (tm,fr,to,tx) in msgs)
        kind='uphill' if cb>ca+1e-9 else ('downhill' if ca>cb+1e-9 else 'level')
        for g in (g6,'all','succ' if run['success'] else 'fail'):
            res[g]['gives']+=1; res[g][kind]+=1; res[g]['asked']+=asked; res[g][kind+'_asked']+=asked
            res[g]['from_best']+=(a==best); res[g]['from_best_asked']+=(a==best and asked)
            res[g]['to_E']+=(b==E)
for g,c in res.items():
    n=c['gives']
    print(f"{g:5s} gives={n} uphill={100*c['uphill']/n:.0f}% downhill={100*c['downhill']/n:.0f}% level={100*c['level']/n:.0f}% | asked-by-receiver={100*c['asked']/n:.0f}% (uphill {100*c['uphill_asked']/max(1,c['uphill']):.0f}%, downhill {100*c['downhill_asked']/max(1,c['downhill']):.0f}%) | from current best holder={100*c['from_best']/n:.0f}% (asked {100*c['from_best_asked']/max(1,c['from_best']):.0f}%) | to eventual crafter={100*c['to_E']/n:.0f}%")
# WAW events context counts
d=json.load(open('direction_out.json'))
W=[w for r in d if r['task']=='crafting' for w in r['waw']]
print('crafting WAW events',len(W))
print(' give events',sum(w['kind']=='give' for w in W),' recipient asked within 90s:',sum(w['kind']=='give' and bool(w['asked_by_recipient']) for w in W))
print(' craft events',sum(w['kind']=='craftRecipe' for w in W),[w['item'] for w in W if w['kind']=='craftRecipe'])
print(' actor never stated nor heard a crafter before:',sum(w['actor_last_nom'] is None and w['actor_heard_nom'] is None for w in W))
print(' give to eventual crafter E:',sum(w['kind']=='give' and w['to']==w['E'] for w in W))
