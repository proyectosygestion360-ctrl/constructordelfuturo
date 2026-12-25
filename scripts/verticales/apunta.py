# apunta.py id=nombre … : guarda en palabras.json el segundo de cada palabra de una voz de ElevenLabs (lo lee del registro)
import sys,json
D='/root/.claude/projects/-home-user-constructordelfuturo/253f4b4b-3276-5c9f-9c4f-8511ce955627.jsonl'
W=json.load(open('palabras.json')); q=dict(a.split('=') for a in sys.argv[1:]); L=[l for l in open(D,errors='ignore') if '"words' in l or '\\"words' in l]
import glob
R=[open(f,errors='ignore').read() for f in glob.glob(D[:-6]+'/tool-results/*.txt')]
def anda(o):
    if isinstance(o,dict):
        if o.get('generation_id') in q and o.get('words'): yield q[o['generation_id']],[[w['text'],w['start'],w['end']] for w in o['words'] if w.get('type','word')=='word']
        for v in o.values(): yield from anda(v)
    elif isinstance(o,list):
        for v in o: yield from anda(v)
    elif isinstance(o,str) and '"words"' in o:
        try: yield from anda(json.loads(o))
        except Exception: pass
for l in L[-60:]:
    for n,w in anda(json.loads(l)): W[n]=w
for t in R:
    if any(g in t for g in q) and '"words"' in t:
        try: o=json.loads(t[t.index('{'):t.rindex('}')+1])
        except Exception: continue
        for n,w in anda(o): W[n]=w
json.dump(W,open('palabras.json','w'),ensure_ascii=False)
for n in q.values(): print(n,len(W.get(n,[])),' '.join(f'{w}@{a}' for w,a,b in W.get(n,[]) if w[0]!='[' and w[-1]!=']'))
