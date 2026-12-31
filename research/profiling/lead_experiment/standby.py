import json,re,sys,collections,statistics as st
sys.path.insert(0,'/Users/user/IdeaProjects/mindcraft/research/profiling')
import failure_analysis as fa
runs=json.load(open('exp_runs.json'))
G=collections.defaultdict(lambda: collections.Counter())
WAIT=re.compile(r"\b(wait(ing)? (for|on) (jill|her|the lead|your|instructions|an assignment|assignment|the plan)|until jill|jill'?s (plan|instructions|assignment)|what (should|would you like me to) (i )?(do|handle)|any (tasks?|assignment) for me)")
for r in runs:
    cond='lead' if 'lead' in r['batch'] else 'base'
    td=r['task_def'];tgt=td['target'];targets=dict(tgt) if isinstance(tgt,dict) else {tgt:1}
    tree=set(fa.ALWAYS)|set(targets)
    for t in targets: tree|=fa.TREE.get(t,set())
    pend={}
    for raw in open(r['dir']+'/agents.log',errors='replace'):
        m=fa.LINE.match(raw.rstrip('\n'))
        if not m: continue
        t,who,txt=fa.ts(m.group(1)),m.group(2),m.group(3)
        if who=='main':
            mm=re.match(r'(\w+) sending message to (\w+): (.*)$',txt)
            if mm:
                role='jill' if mm.group(1)=='jill' else 'mem'
                for k in (cond,cond+' '+r['model']):
                    G[k][role+'_msgs']+=1; G[k][role+'_waitmsgs']+=bool(WAIT.search(mm.group(3).lower()))
            continue
        role='jill' if who=='jill' else 'mem'
        keys=(cond,cond+' '+r['model'])
        mm=re.search(r"parsed command: \{ commandName: '!(\w+)', args: \[(.*)\]",txt)
        if mm:
            name=mm.group(1); pend[who]=name
            for k in keys:
                G[k][role+'_cmds']+=1
                if name=='stay':
                    a=re.findall(r'[-\d.]+',mm.group(2)); G[k][role+'_stay_s']+=min(float(a[0]) if a else 30,300); G[k][role+'_stays']+=1
                elif name in ('startConversation','endConversation'): G[k][role+'_talkcmds']+=1
                elif name in ('inventory','craftable','getCraftingPlan','nearbyBlocks','entities','stats','searchWiki'): G[k][role+'_querycmds']+=1
                elif name in ('searchForBlock','searchForEntity','collectBlocks','goToCoordinates','digDown','attack','moveAway','goToSurface','explore','newAction'): G[k][role+'_worldcmds']+=1
            continue
        if re.match(r'Could not find any',txt) or 'not found' in txt and pend.get(who) in ('searchForBlock','searchForEntity'):
            for k in keys: G[k][role+'_failsearch']+=1
        mm=re.match(r'Successfully crafted (\w+)',txt)
        if mm:
            for k in keys:
                G[k][role+'_crafts']+=1; G[k][role+'_crafts_tree']+=fa.norm(mm.group(1)) in tree
        mm=re.match(r'(\w+) received (\w+)\.$',txt)
        if mm and mm.group(1)!=who:
            for k in keys:
                G[k][role+'_gives']+=1; G[k][('jill' if mm.group(1)=='jill' else 'mem')+'_received']+=1
    for k in (cond,cond+' '+r['model']): G[k]['runs']+=1; G[k]['agent_s_mem']+=r['duration_s']*(r['agents']-1); G[k]['agent_s_jill']+=r['duration_s']
def row(k):
    c=G[k]; n=c['runs']
    sh=lambda a: f"{100*c['jill_'+a]/max(1,c['jill_'+a]+c['mem_'+a]):.0f}%"
    per=lambda role,x: c[role+'_'+x]/max(1,c[role+'_cmds'])
    print(f"{k:15s} jill share of: crafts {sh('crafts'):>4s} gives {sh('gives'):>4s} cmds {sh('cmds'):>4s} msgs {sh('msgs'):>4s} | "
          f"member/run: crafts {c['mem_crafts']/n:4.1f} gives {c['mem_gives']/n:4.1f} cmds {c['mem_cmds']/n:5.1f} | member cmd mix: stay {100*per('mem','stays'):3.0f}% talk {100*per('mem','talkcmds'):3.0f}% search/move {100*per('mem','worldcmds'):3.0f}% query {100*per('mem','querycmds'):3.0f}% | member time in !stay {100*c['mem_stay_s']/max(1,c['agent_s_mem']):3.0f}% | member 'waiting/what do I do' msgs {100*c['mem_waitmsgs']/max(1,c['mem_msgs']):4.1f}% | failed searches/run mem {c['mem_failsearch']/n:4.1f}")
for k in ['base','lead']+[c+' '+m for m in ['haiku','gpt-luna','grok','deepseek'] for c in ['base','lead']]: row(k)
