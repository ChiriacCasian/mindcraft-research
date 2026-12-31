import json,re,sys,collections,statistics as st
sys.path.insert(0,'/Users/user/IdeaProjects/mindcraft/research/profiling'); sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import failure_analysis as fa
runs=json.load(open('exp_runs.json')); FA={(r['batch'],r['run']):r for r in json.load(open('exp_fa.json'))}
WAIT=re.compile(r"\b(wait(ing)? (for|on) (jill|her|the lead|your|instructions|an assignment|assignment)|until jill|jill'?s (plan|instructions|assignment)|ask(ing)? jill (for|what))")
rows=collections.defaultdict(list)
for r in runs:
    td=r['task_def'];tgt=td['target'];targets=dict(tgt) if isinstance(tgt,dict) else {tgt:td.get('number_of_target',1)}
    cur={};t0=None;tfull=None;stays=0;waits=0;nmsg=0;cmds=collections.Counter()
    for raw in open(r['dir']+'/agents.log',errors='replace'):
        m=fa.LINE.match(raw.rstrip('\n'))
        if not m: continue
        t,who,txt=fa.ts(m.group(1)),m.group(2),m.group(3)
        if who=='main':
            mm=re.match(r'(\w+) sending message to (\w+): (.*)$',txt)
            if mm: t0=t0 or t; nmsg+=1; waits+=bool(WAIT.search(mm.group(3).lower()))
            continue
        if txt.startswith('Inventory: ') and t0:
            try: cur[who]={fa.norm(k):v for k,v in json.loads(txt[11:]).get('now',{}).items()}
            except: continue
            if tfull is None and any(sum(1.0 if s.get(tg,0)>=q else fa.coverage(tg,q,s) for tg,q in targets.items())/len(targets)>=0.999 for s in cur.values()):
                tfull=t-t0
        mm=re.search(r"commandName: '!(\w+)'",txt)
        if mm and txt.startswith('parsed command'): cmds[mm.group(1)]+=1
        if re.match(r'Successfully crafted (\w+)',txt) and fa.norm(re.match(r'Successfully crafted (\w+)',txt).group(1)) in targets and tfull is None and t0: tfull=t-t0
    f=FA[(r['batch'],r['run'])]
    x=dict(success=r['success'],tfull=tfull,phantom=f['phantom_cmds'],phantom_req=f['phantom_req_items']/max(1,f['req_items']),
           chatter=f['loop_chatter_s']/max(1,f['log_s']),waits=waits/max(1,nmsg),stay=cmds['stay'],search=cmds['searchForBlock']+cmds['searchForEntity'],
           gives=f['gives_ok'],crafts=sum(1 for _ in []))
    cond='lead' if 'lead' in r['batch'] else 'base'
    for k in (cond, cond+' '+r['model']): rows[k].append(x)
print('group            pass  set@1agent  median t(set)  phantom cmds/run  phantom asks  searches/run  !stay/run  "waiting for jill" msgs  chatter')
for k in ['base','lead']+[c+' '+m for m in ['haiku','gpt-luna','grok','deepseek'] for c in ['base','lead']]:
    xs=rows[k]; n=len(xs); full=[x['tfull'] for x in xs if x['tfull'] is not None]
    print(f"{k:16s} {sum(x['success'] for x in xs)/n:4.0%}  {len(full)/n:9.0%}  {st.median(full) if full else float('nan'):10.0f}s  {st.mean(x['phantom'] for x in xs):14.1f}  {st.mean(x['phantom_req'] for x in xs):10.0%}  {st.mean(x['search'] for x in xs):11.1f}  {st.mean(x['stay'] for x in xs):8.1f}  {st.mean(x['waits'] for x in xs):18.1%}  {st.mean(x['chatter'] for x in xs):6.0%}")
