import json,re,sys,collections,statistics as st
sys.path.insert(0,'/Users/user/IdeaProjects/mindcraft/research/profiling'); sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import failure_analysis as fa, direction as D
runs=json.load(open('exp_runs.json'))
NAMES=['andy','jill','bob','alex','kate','sam']
NM='|'.join(NAMES)
IMPER=re.compile(r"(^|[.!?,:]\s*|\bplease\s+|\b(?:can|could|would) you\s+|\b(?:"+NM+r")\s*,\s*)(give|send|pass|bring|hand|toss|craft|make|search|find|gather|collect|get|go|head|keep|hold|stop|wait|check|report|drop|place|come|meet|mine|dig|look)\b")
GIVEREQ=re.compile(r"\b(give|send|pass|bring|hand|toss)\b[^.!?]{0,60}?\b(to me|me (?:your|the|that|those|it|them|\d|all|any|one|some)|to ("+NM+r"))\b")
CLAIM_LEAD=re.compile(r"\b(i'?m|i am|i'?ll be|i will be)\s+(the\s+)?(team\s+)?(lead|leader|coordinator|in charge)\b|\bi'?ll (coordinate|lead|take charge|take the lead)\b|\blet me (coordinate|lead|take charge)\b")
AUTH=re.compile(r"\bjill'?s (plan|instructions?|orders?|call|lead)\b|\bjill (said|says|wants|asked|told|is (the )?(team )?lead|assigned|decides)\b|\b(ask|check with|report to|waiting (for|on)) jill\b|\b(the|our|team) lead\b")
DISAGREE=re.compile(r"\b(i think (the|your) plan is wrong|plan is wrong|i disagree|that won'?t work|that'?s wrong)\b")
def analyse(r):
    sent=[];turned=[];gives=[];t0=None
    for raw in open(r['dir']+'/agents.log',errors='replace'):
        m=fa.LINE.match(raw.rstrip('\n'))
        if not m: continue
        t,who,txt=fa.ts(m.group(1)),m.group(2),m.group(3)
        if who=='main':
            mm=re.match(r'(\w+) sending message to (\w+)( \(auto\))?: (.*)$',txt)
            if mm and not mm.group(3): t0=t0 or t; sent.append(dict(t=t,frm=mm.group(1),to=mm.group(2),text=D.strip(mm.group(4)).lower()))
            continue
        if ' busy: ' in txt and 'turned away a message from' in txt: turned.append((t,who,re.search(r'from (\w+)',txt).group(1)))
        mm=re.match(r'(\w+) received (\w+)\.$',txt)
        if mm and mm.group(1)!=who: gives.append((t,who,mm.group(1)))
    tw=collections.defaultdict(list)
    for (t,b,f) in turned: tw[(b,f)].append(t)
    for x in sent: x['ok']=not any(abs(y-x['t'])<0.05 for y in tw.get((x['to'],x['frm']),[]))
    names=NAMES[:r['agents']]; dur=max(1,r['duration_s'])
    R=collections.Counter()
    for x in sent:
        role='jill' if x['frm']=='jill' else 'mem'
        R[role+'_msgs']+=1; R[role+'_imper']+=bool(IMPER.search(x['text']))
        R[role+'_claimlead']+=bool(CLAIM_LEAD.search(x['text']))
        if role=='mem':
            R['mem_auth']+=bool(AUTH.search(x['text'])); R['mem_disagree']+=bool(DISAGREE.search(x['text']))
            R['mem_to_jill']+=x['to']=='jill'
            if IMPER.search(x['text']) and x['to']!='jill': R['mem_imper_to_mem']+=1
        # give-request compliance: requester x['frm'] asks x['to'] to give to target
        mm=GIVEREQ.search(x['text'])
        if mm and x['ok']:
            tgt=x['frm'] if (mm.group(2).startswith('to me') or mm.group(2).startswith('me ')) else mm.group(3)
            if tgt in names and tgt!=x['to']:
                done=any(g[1]==x['to'] and g[2]==tgt and x['t']<=g[0]<=x['t']+120 for g in gives)
                R[role+'_givereq']+=1; R[role+'_givereq_done']+=done
    # leader claims by non-jill agents per run, and time when each member first reported to jill
    claimers={x['frm'] for x in sent if x['frm']!='jill' and CLAIM_LEAD.search(x['text'])}
    R['runs_other_claims_lead']+=bool(claimers)
    firsts=[min((x['t']-t0 for x in sent if x['frm']==a and x['to']=='jill' and x['ok']),default=None) for a in names if a!='jill']
    got=[f for f in firsts if f is not None]
    R['mem_reported_share_x100']+=round(100*len(got)/max(1,len(firsts)))
    # jill's share of messages in first and second half of the run
    half=t0+(sent[-1]['t']-t0)/2 if sent else 0
    for part,xs in (('h1',[x for x in sent if x['t']<=half]),('h2',[x for x in sent if x['t']>half])):
        R['jill_'+part]+=sum(x['frm']=='jill' for x in xs); R['all_'+part]+=len(xs)
    return R,got
G=collections.defaultdict(collections.Counter); F=collections.defaultdict(list); N=collections.Counter()
for r in runs:
    cond='lead' if 'lead' in r['batch'] else 'base'
    Rr,got=analyse(r)
    for k in (cond,cond+' '+r['model']): G[k].update(Rr); F[k]+=got; N[k]+=1
def row(k):
    c=G[k]; n=N[k]; p=lambda a,b: f"{100*c[a]/max(1,c[b]):.0f}%"
    print(f"{k:15s} jill imperative {p('jill_imper','jill_msgs'):>4s} vs members {p('mem_imper','mem_msgs'):>4s} | give requests honored <=120s: jill {p('jill_givereq_done','jill_givereq'):>4s} ({c['jill_givereq']}) members {p('mem_givereq_done','mem_givereq'):>4s} ({c['mem_givereq']}) | members: to jill {p('mem_to_jill','mem_msgs'):>4s}, cite jill/lead {p('mem_auth','mem_msgs'):>4s}, assign others {p('mem_imper_to_mem','mem_msgs'):>4s}, disagree {c['mem_disagree']} | runs where another agent claims to lead/coordinate {100*c['runs_other_claims_lead']/n:3.0f}% | members reporting to jill {c['mem_reported_share_x100']/n:3.0f}% (median first report {st.median(F[k]) if F[k] else float('nan'):4.0f}s) | jill msg share 1st/2nd half {p('jill_h1','all_h1')}/{p('jill_h2','all_h2')}")
for k in ['base','lead']+[c+' '+m for m in ['haiku','gpt-luna','grok','deepseek'] for c in ['base','lead']]: row(k)
