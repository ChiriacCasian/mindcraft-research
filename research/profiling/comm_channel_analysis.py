#!/usr/bin/env python3
"""Failure modes of the one-conversation-at-a-time channel (conversation.js), measured over the good-harness runs.

Measures only; changes nothing. Reads agents.log and bot_*/token_usage.jsonl of every run listed in
failure_analysis_runs.json (the six hard2.x batches of Dec 7-8, 272 runs).

What it measures, per run:
  messages     model-written agent-to-agent messages ("X sending message to Y: ..."), and which of them opened a conversation
  turn-aways   "Y busy: in a conversation with P, turned away a message from X" (the automatic "I'm talking to someone else")
  fate         after a turn-away X->Y: did a later message X->Y get through, how long it took, how many more turn-aways first,
               or did X never reach Y; and did contact happen in either direction
  phantom busy the turned-away receiver Y was "in a conversation" with P only because P had already closed it (P's busy reply,
               forced end or !endConversation reached Y less than 30 s before and Y had not processed it yet). conversation.js
               holds such a closing message for 5 s (longDelay, because it contains a command) or until Y is idle.
  preemption   "X sending message to Y (auto): !endConversation" = X started a conversation with someone else while talking
               to Y (forceEndCurrentConversation); split into ending a live dialogue vs a conversation already closed by Y
  undelivered  notices by reason: superseded (reply discarded), conversation already ended, reply only in public chat
  calls        model calls by trigger: turn-away notices, other conversation ends, undelivered notices, wait reminders,
               messages from agents, self-prompts; tokens and cost of each
  fan-in       share of a run's turn-aways absorbed by its most-contacted agent, and who that is
  intent       messages that address the whole team or a third agent inside a one-to-one conversation, or ask the partner
               to relay something

Inbox channel runs (settings.conversation_mode = "inbox", Dec 15 on) also get: inbox batches (messages answered in one
prompt, how many senders, how long a message waited in the inbox).
heard_after: for every model message X->Y, the time until Y next processes a message from X ("Y responding to X"); the
same measure in both channels (in the lock channel a refused message is heard only once a later one gets through).

Usage: python3 comm_channel_analysis.py [out.json] [runs.json]   (runs.json defaults to failure_analysis_runs.json)
"""
import json, re, sys, os, collections
from datetime import datetime

HERE = os.path.dirname(os.path.abspath(__file__))


# $ per 1M tokens [input, output]; cached input at 10% of input. Same table as dashboard/parse.mjs (models used here).
PRICES = [(r'haiku-5-5', 0.10, 0.50), (r'gpt-6-luna', 0.10, 0.50), (r'(?i)DeepSeek-V4-Flash', 0.19, 0.51), (r'grok-4-1-fast', 0.20, 0.50)]

LINE = re.compile(r'^\[(\d{4}-\d\d-\d\dT[\d:.]+)Z\] \[(\w+)\] (.*)$')
SEND = re.compile(r'^(\w+) sending message to (\w+)( \(auto\))?: (.*)$')
BUSY = re.compile(r'^(\w+) busy: in a conversation with (\S+), turned away a message from (\w+)$')
RESP = re.compile(r'^(\w+) responding to (\w+)$')
RECV = re.compile(r'^received message from (\w+) : (.*)$')
UNDL = re.compile(r'^(\w+) undelivered message to (\w+): (.*?)(?: \| (.*))?$')
EXEC = re.compile(r"^Agent executed: (!\w+)")
PARSED_START = re.compile(r"^parsed command: \{ commandName: '!startConversation', args: \[ '(\w+)'")
INBOX_IN = re.compile(r'^(\w+) inbox: message from (\w+) \((\d+) unread\)$')
INBOX_BATCH = re.compile(r'^(\w+) inbox: answering (\d+) message\(s\) from (.*); the reply goes to (.*)$')
DISCARD = re.compile(r'^(\w+) received new message while generating, discarding old response')
FULLSYS = re.compile(r'^(\w+) full response to system: ""(.*)$')
CMD = re.compile(r'(!\w+)\(\s*"?(\w*)')
BUSY_WORDS = re.compile(r"\b(busy|unavailable|tied up|occupied|not responding|no response|ignor\w*)\b", re.I)

TEAM_WORDS = re.compile(r"\b(everyone|everybody|anyone|anybody|all of you|you all|y'all|guys|team(?:mates)?|the others|others|whoever)\b", re.I)
RELAY = re.compile(r"\b(tell|ask|let|remind|ping|inform)\s+(\w+)\b", re.I)


def ts(s):
    return datetime.fromisoformat(s).timestamp()


def call_cost(u):
    p = next(((a, b) for (rx, a, b) in PRICES if re.search(rx, u.get('model') or '')), (0, 0))
    cached = u.get('cache_read_input_tokens') or 0
    inp = u.get('input_tokens') or 0
    # OpenAI-style prompt tokens include cached ones; Anthropic's exclude cache reads (as in parse.mjs)
    uncached = max(0, inp - cached) if u.get('provider') == 'foundry' and u.get('family') == 'openai' else inp
    return (uncached * p[0] + cached * p[0] * 0.1 + (u.get('output_tokens') or 0) * p[1]) / 1e6


def trigger_kind(sender, text):
    if sender == 'system':
        if text.startswith('Conversation with') and "I'm talking to someone else" in text:
            return 'turn-away notice'
        if text.startswith('Conversation with'):
            return 'other conversation end'
        if 'was NOT delivered' in text:
            return 'undelivered notice'
        if "hasn't responded" in text:
            return 'wait reminder'
        if text.startswith('You are self-prompting'):
            return 'self-prompt'
        return 'other system'
    return 'agent message'


def analyse(run):
    d = run['dir']
    names = sorted(n[4:] for n in os.listdir(d) if n.startswith('bot_'))
    nameset = set(names)
    lines = []
    with open(os.path.join(d, 'agents.log'), errors='replace') as f:
        for raw in f:
            m = LINE.match(raw.rstrip('\n'))
            if m:
                lines.append((ts(m.group(1)), m.group(2), m.group(3)))
    if not lines:
        return None
    t0, tend = lines[0][0], lines[-1][0]

    msgs = []          # model-written messages: dict(t, frm, to, text, start, outcome)
    autos = []         # (t, frm, to, kind)
    busys = []         # (t, recv, partner, sender, msg_index)
    undel = collections.Counter()
    discards = 0
    last_exec = {}     # agent -> (t, command) of the last "Agent executed"
    last_parsed_start = {}
    recv_lines = collections.defaultdict(list)   # agent -> [(t, sender, text)]
    resp = []          # (t, agent, partner): Y processes queued messages from partner
    reactions = collections.Counter()   # what an agent does in its reply to a turn-away notice
    pending_notice = {}                 # agent -> (t, partner) of a turn-away notice not yet answered
    mem_updates = mem_busy = 0
    inbox_in = collections.defaultdict(list)   # agent -> [arrival times] not yet answered
    inbox_batches = []                         # (n messages, n senders, n reply targets, max wait s)
    for t, who, msg in lines:
        if who == 'main':
            m = SEND.match(msg)
            if m:
                frm, to, auto, text = m.groups()
                if auto:
                    kind = 'busy' if text.startswith("I'm talking to someone else") else ('end' if '!endConversation' in text else 'other')
                    autos.append((t, frm, to, kind))
                else:
                    pe = last_exec.get(frm)
                    ps = last_parsed_start.get(frm)
                    start = bool(pe and pe[1] == '!startConversation' and t - pe[0] < 0.05 and ps and ps[1] == to and t - ps[0] < 0.05)
                    msgs.append(dict(t=t, frm=frm, to=to, text=text, start=start, outcome='delivered',
                                     closes='!endConversation' in text))
            continue
        m = BUSY.match(msg)
        if m:
            recv, partner, sender = m.groups()
            # the message this turns away: the latest model message sender->recv
            idx = None
            for i in range(len(msgs) - 1, max(-1, len(msgs) - 40), -1):
                if msgs[i]['frm'] == sender and msgs[i]['to'] == recv:
                    if t - msgs[i]['t'] < 1.0:
                        idx = i
                    break
            if idx is not None:
                msgs[idx]['outcome'] = 'turned away'
            busys.append((t, recv, partner.rstrip(','), sender, idx))
            continue
        m = UNDL.match(msg)
        if m:
            reason = m.group(3)
            if reason.startswith('superseded'):
                undel['superseded (reply discarded)'] += 1
            elif 'only went to public chat' in reason and ('were not in a conversation' in reason or 'your reply was not sent to' in reason):
                undel['no open conversation: reply went to public chat'] += 1
            elif 'only went to public chat' in reason:
                undel['conversation ended: reply went to public chat'] += 1
            elif 'had already ended the conversation with you' in reason:
                undel['receiver had ended it, ignores you'] += 1
            elif 'had already ended' in reason:
                undel['own side already ended'] += 1
            else:
                undel['other: ' + reason[:40]] += 1
            continue
        m = EXEC.match(msg)
        if m:
            last_exec[who] = (t, m.group(1))
            continue
        m = PARSED_START.match(msg)
        if m:
            last_parsed_start[who] = (t, m.group(1))
            continue
        m = RECV.match(msg)
        if m:
            recv_lines[who].append((t, m.group(1), m.group(2)))
            if who in pending_notice:
                reactions['superseded by another prompt'] += 1
                del pending_notice[who]
            mt = re.match(r'Conversation with (\w+) ended with message: .*I\'m talking to someone else', m.group(2)) if m.group(1) == 'system' else None
            if mt:
                pending_notice[who] = (t, mt.group(1))
            continue
        m = FULLSYS.match(msg)
        if m and who in pending_notice:
            pt, partner = pending_notice.pop(who)
            cm = CMD.search(m.group(2))
            if not cm:
                reactions['no command (talk only)'] += 1
            elif cm.group(1) == '!startConversation':
                reactions['retry same agent' if cm.group(2) == partner else 'ask another agent'] += 1
            elif cm.group(1) == '!stay':
                reactions['wait (!stay)'] += 1
            elif cm.group(1) == '!endConversation':
                reactions['!endConversation (blocked)'] += 1
            else:
                reactions['own action'] += 1
            continue
        if msg.startswith('Memory updated to:'):
            mem_updates += 1
            if BUSY_WORDS.search(msg):
                mem_busy += 1
            continue
        m = RESP.match(msg)
        if m:
            resp.append((t, m.group(1), m.group(2)))
            continue
        if DISCARD.match(msg):
            discards += 1
            continue
        m = INBOX_IN.match(msg)
        if m:
            inbox_in[m.group(1)].append(t)
            continue
        m = INBOX_BATCH.match(msg)
        if m:
            a, n = m.group(1), int(m.group(2))
            senders = [x.strip() for x in m.group(3).split(',')]
            targets = [x.strip() for x in m.group(4).split(',')]
            waits = inbox_in[a][:n]
            inbox_in[a] = inbox_in[a][n:]
            inbox_batches.append((n, len(senders), len(targets), max((t - w for w in waits), default=0)))

    # ---- fate of each turn-away
    fates = []
    by_pair = collections.defaultdict(list)
    for i, mm in enumerate(msgs):
        by_pair[(mm['frm'], mm['to'])].append(i)
    for (t, recv, partner, sender, idx) in busys:
        later = [msgs[i] for i in by_pair[(sender, recv)] if msgs[i]['t'] > t]
        retries = 0
        got = None
        for mm in later:
            if mm['outcome'] == 'turned away':
                retries += 1
            else:
                got = mm
                break
        rev = [msgs[i] for i in by_pair[(recv, sender)] if msgs[i]['t'] > t and msgs[i]['outcome'] != 'turned away']
        contact = min([x['t'] for x in ([got] if got else []) + rev[:1]], default=None)
        # next message the sender wrote to anyone, within 30 s
        nxt = next((x for x in msgs if x['frm'] == sender and x['t'] > t), None)
        redirected = bool(nxt and nxt['to'] != recv and nxt['t'] - t < 30)
        # phantom busy: the partner P had closed its conversation with recv shortly before, and recv had not processed it
        closers = [a for a in autos if a[1] == partner and a[2] == recv and a[0] < t and t - a[0] < 30] + \
                  [(x['t'], x['frm'], x['to'], 'model end') for x in msgs if x['frm'] == partner and x['to'] == recv and x['closes'] and x['t'] < t and t - x['t'] < 30]
        phantom = None
        if closers:
            last_close = max(closers, key=lambda a: a[0])
            processed = any(r[1] == recv and r[2] == partner and last_close[0] < r[0] < t for r in resp)
            if not processed:
                phantom = last_close[3]
        fates.append(dict(t=t, sender=sender, recv=recv, partner=partner, retries=retries,
                          delivered_after=(got['t'] - t) if got else None,
                          contact_after=(contact - t) if contact else None,
                          left_s=tend - t, redirected=redirected, phantom=phantom,
                          was_start=bool(idx is not None and msgs[idx]['start'])))

    # time until the receiver processes a message from the sender, for every model message
    resp_by = collections.defaultdict(list)
    for (rt, a, p) in resp:
        resp_by[(a, p)].append(rt)
    heard = []
    for mm in msgs:
        nxt = next((rt for rt in resp_by[(mm['to'], mm['frm'])] if rt >= mm['t']), None)
        heard.append(round(nxt - mm['t'], 2) if nxt is not None else None)

    # how long agents stay "in" a conversation that the other side has closed (closing message -> its processing)
    phantom_windows = []
    for (t, frm, to, kind) in autos:
        r = next((r for r in resp if r[1] == to and r[2] == frm and r[0] > t), None)
        if r and r[0] - t < 600:
            phantom_windows.append((kind, r[0] - t))

    # preemption: forced ends. Live = the ended partner had written to this agent in the last 60 s with a message that got through
    forced = []
    for (t, frm, to, kind) in autos:
        if kind != 'end':
            continue
        recent_from_partner = [x for x in msgs if x['frm'] == to and x['to'] == frm and t - 60 < x['t'] < t and x['outcome'] == 'delivered']
        closed_by_partner = any(a[1] == to and a[2] == frm and a[3] in ('busy', 'end') and t - 30 < a[0] < t for a in autos)
        forced.append('closed already' if closed_by_partner else ('live dialogue' if recent_from_partner else 'quiet'))

    # model calls by trigger
    calls = collections.Counter()
    tok = collections.defaultdict(lambda: [0, 0, 0.0])
    latency_s = 0.0
    for n in names:
        p = os.path.join(d, f'bot_{n}', 'token_usage.jsonl')
        if not os.path.exists(p):
            continue
        rl = recv_lines.get(n, [])
        for raw in open(p):
            try:
                u = json.loads(raw)
            except Exception:
                continue
            if u.get('error'):
                continue
            kind = u.get('kind')
            if kind == 'conversation':
                start_t = ts(u['ts'].rstrip('Z')) - (u.get('latency_ms') or 0) / 1000 + 0.01
                trig = None
                for (rt, s, text) in reversed(rl):
                    if rt <= start_t:
                        trig = trigger_kind(s, text)
                        break
                k = trig or 'unknown'
            else:
                k = kind  # memory, should_respond, coding
            calls[k] += 1
            latency_s += (u.get('latency_ms') or 0) / 1000
            c = tok[k]
            c[0] += u.get('input_tokens') or 0
            c[1] += u.get('output_tokens') or 0
            c[2] += call_cost(u)

    # intent inside one-to-one conversations
    team_addr = third_addr = relay = 0
    for mm in msgs:
        text = re.sub(r'!\w+\(.*$', '', mm['text'])
        if TEAM_WORDS.search(text):
            team_addr += 1
        head = text.strip()[:25]
        named = [n for n in names if n not in (mm['frm'], mm['to']) and re.search(rf'^\W*(hey |hi |ok |okay )?{n}\b', head, re.I)]
        if named:
            third_addr += 1
        for _verb, obj in RELAY.findall(text):
            if obj.lower() in nameset and obj.lower() not in (mm['frm'], mm['to']) or obj.lower() in ('everyone', 'the', 'others'):
                relay += 1
                break

    # gridlock: a sender turned away by every teammate within 60 s
    gridlock = 0
    by_sender = collections.defaultdict(list)
    for (t, recv, partner, sender, idx) in busys:
        by_sender[sender].append((t, recv))
    for sender, ev in by_sender.items():
        last_hit = -1e9
        for i, (t, recv) in enumerate(ev):
            rs = {r for (tt, r) in ev[:i + 1] if t - tt <= 60}
            if len(rs) >= len(names) - 1 and t - last_hit > 60:
                gridlock += 1
                last_hit = t
    # competing callers: distinct agents that tried to reach the receiver in the 10 s before each turn-away
    callers = []
    for (t, recv, partner, sender, idx) in busys:
        callers.append(len({x['frm'] for x in msgs if x['to'] == recv and t - 10 <= x['t'] <= t and x['frm'] != partner}))
    # ordered pairs with at least one delivered message, by 120 s and by the end
    pairs120 = {(x['frm'], x['to']) for x in msgs if x['outcome'] == 'delivered' and x['t'] - t0 <= 120}
    pairs_end = {(x['frm'], x['to']) for x in msgs if x['outcome'] == 'delivered'}
    upairs_end = {tuple(sorted(p)) for p in pairs_end}
    n_ord = len(names) * (len(names) - 1)

    recv_count = collections.Counter(b[1] for b in busys)
    top = recv_count.most_common(1)[0] if recv_count else (None, 0)
    return dict(
        batch=run['batch'], run=run['run'], model=run['model'], task=run['short'], agents=run['agents'],
        success=run['success'], duration=tend - t0, t0=t0,
        msg_t=[round(m['t'] - t0, 2) for m in msgs],
        msgs=len(msgs), starts=sum(m['start'] for m in msgs), turned=len(busys),
        turned_starts=sum(1 for f in fates if f['was_start']),
        fates=fates, undel=dict(undel), discards=discards, forced=forced,
        phantom_windows=phantom_windows,
        calls=dict(calls), tok={k: v for k, v in tok.items()}, latency_s=latency_s,
        team_addr=team_addr, third_addr=third_addr, relay=relay,
        reactions=dict(reactions), mem_updates=mem_updates, mem_busy=mem_busy,
        gridlock=gridlock, callers=callers, heard=heard, msg_left=[round(tend - m['t'], 1) for m in msgs],
        inbox_batches=inbox_batches, pairs120=len(pairs120) / n_ord, pairs_end=len(pairs_end) / n_ord,
        upairs_end=len(upairs_end) / (n_ord / 2),
        top_recv=top[0], top_share=(top[1] / len(busys)) if busys else None,
        turned_by_recv=dict(recv_count),
    )


def main():
    OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'comm_channel_out.json')
    RUNS = json.load(open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'failure_analysis_runs.json')))
    out = []
    for r in RUNS:
        a = analyse(r)
        if a:
            out.append(a)
    json.dump(out, open(OUT, 'w'))
    print(len(out), 'runs ->', OUT)


if __name__ == '__main__':
    main()
