# lee_todo.py : resume la medición completa de boca y voz (s/todo_*.log) y señala los tramos que se salen
import re,glob,sys
import collections
T=[]; 
for f in sorted(glob.glob('s/todo_*.log')):
    for l in open(f):
        m=re.match(r'(\w+) ([\d.]+)-([\d.]+): la boca llega ([+-]\d+) ms · confianza ([\d.]+) · (\d+)',l)
        if m: T.append((m[1],float(m[2]),float(m[3]),int(m[4]),float(m[5]),int(m[6])))
G=collections.defaultdict(list)
for t in T: G[t[0]].append(t)
for v,L in G.items():
    ok=[x for x in L if x[4]>=2.5]; d=sum(x[2]-x[1] for x in ok); me=sum(x[3]*(x[2]-x[1]) for x in ok)/max(d,1e-9)
    print(f"{v:3s} {len(L):3d} tramos · media {me:+.0f} ms · de {min(x[3] for x in ok):+d} a {max(x[3] for x in ok):+d} · dudosos {len(L)-len(ok)}")
print('--- se salen (más de 25 tarde o más de 55 pronto) o dudosos')
for x in T:
    if x[3]>25 or x[3]<-55 or x[4]<2.5: print(f"{x[0]} {x[1]:.1f}-{x[2]:.1f}  {x[3]:+d} ms  confianza {x[4]}  ventanas {x[5]}")
