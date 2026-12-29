# cambios.py v… : en qué cambios de fondo (claro ↔ oscuro) hay un subtítulo a la vista
import sys,importlib
sys.argv,VV=[sys.argv[0]],sys.argv[1:]
for v in VV:
    m=importlib.import_module('e_'+v); V=next(x for x in vars(m).values() if type(x).__name__=='Video'); L=V.grupos(); R=[]
    for k,e in enumerate(V.esc):
        if not k: continue
        an=V.esc[k-1]; o=lambda z:z['f'] not in('cla','ama')
        if o(an)==o(e) or not(e['a']<an['b']+.45 and e['a']-an['b']<.5): continue
        t0,t1=e['a'],e['a']+.275; vis=0
        r,mo,pm=V.modo(t0+.05)
        if mo=='P' and pm>.5: continue
        for j,g in enumerate(L):
            a=g[0]['a']-.08; b=min(g[-1]['b']+.55,L[j+1][0]['a']-.17 if j+1<len(L) else 1e9); b=max(b,g[-1]['b']-.06)+.1
            vis=max(vis,min(b,t1)-max(a,t0))
        if vis>.03 and not any(x<=t0+.05<y for x,y in V.nosub): R.append((round(t0,2),round(vis,2)))
    print(v,round(V.dur,1),len(R),R,flush=True)
