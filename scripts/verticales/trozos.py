# trozos.py anuncio a-b a-b … (segundos) : lista de fotogramas para ad.cjs
import sys,json
d=json.load(open(sys.argv[1]+'.json'))['dur']; N=round(d*24); L=set()
for r in sys.argv[2:]:
    a,b=map(float,r.split('-')); L|=set(range(max(0,int(a*24)),min(N,int(b*24)+1)))
print(','.join(map(str,sorted(L))))
