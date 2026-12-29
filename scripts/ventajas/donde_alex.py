# donde_alex.py v : los dos ratos más largos en los que la tarjeta de Alex está quieta → "x y w h ini fin"
import sys,importlib
v=sys.argv[1]; sys.argv=['x']; m=importlib.import_module('e_'+v); V=next(x for x in vars(m).values() if type(x).__name__=='Video'); from vid import MO
T,F=V.tit,V.fin; L=[]; M=V.modos+[(F['a']-.2,'P')]
for k in range(len(M)-1):
    a,b=M[k][0]+(1. if k else .3),M[k+1][0]-.1; mo=M[k][1]
    for c in [T]+V.cap:
        if a<c['a']<b: L.append((a,c['a']-.4,mo)); a=c['b']+.5
    L.append((a,b,mo))
L=[(a,b,mo) for a,b,mo in L if b-a>4]; L.sort(key=lambda q:-min(14,q[1]-q[0])-(2 if q[2] in('D','I') else 0)); O=L[:1]
for q in L[1:]:
    if abs(q[0]-O[0][0])>V.dur*.3: O.append(q); break
else: O+=L[1:2]
for a,b,mo in O:
    x,y,w,h=MO[mo][:4]; x,y,w,h=(360,0,1200,1080) if mo=='P' else (x,y,w,h); n=min(14,b-a); a=a+(b-a-n)/2; print(x,y,w,h,round(a,2),round(a+n,2))
