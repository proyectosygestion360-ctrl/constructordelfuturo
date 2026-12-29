# fuertes.py v… : momentos en que lo que no es voz suena más alto (dB respecto al nivel medio de la voz), y qué efecto es
import sys,json; sys.path.insert(0,'../cine')
from son import *
for v in sys.argv[1:]:
    m=lee(f's/{v}_mix.wav')/.8; z=lee(f's/{v}_v.wav'); n=min(len(m),len(z)); r=m.copy(); r[:n]-=z[:n]; h=4800; f=lambda x:10*np.log10((x[:len(x)//h*h].reshape(-1,h,2)**2).mean((1,2))+1e-12); a,b=f(z),f(r); ref=a[a>a.max()-18].mean(); EV=json.load(open(f's/{v}_ev.json')); o=np.argsort(b)[::-1]; S=[]
    for k in o:
        if all(abs(k-q)>6 for q in S): S.append(int(k))
        if len(S)==9: break
    print(v,'voz media %.1f dBFS ·'%ref,' | '.join(f"{k*.1:.1f}s {b[k]-ref:+.0f} dB "+'/'.join(e[1] for e in sorted([e for e in EV if -.25<k*.1-e[0]<.35],key=lambda e:-e[2])[:2]) for k in S))
