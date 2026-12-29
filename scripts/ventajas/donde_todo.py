# donde_todo.py v : TODOS los ratos en los que Alex se ve quieto en su sitio (a pantalla o en tarjeta), en tramos de hasta 14 s → "x y w h ini fin"
import sys,importlib
v=sys.argv[1]; sys.argv=['x']; m=importlib.import_module('e_'+v); V=next(x for x in vars(m).values() if type(x).__name__=='Video'); from vid import MO
T,F=V.tit,V.fin; L=[]; M=V.modos+[(F['a']-.2,'P')]
for k in range(len(M)-1):
    a,b=M[k][0]+(.9 if k else .3),M[k+1][0]-.1; mo=M[k][1]
    for c in [T]+V.cap:
        if a<c['a']<b: L.append((a,c['a']-.4,mo)); a=c['b']+.5
    L.append((a,b,mo))
for a,b,mo in L:
    if b-a<3.2: continue
    x,y,w,h=MO[mo][:4]; x,y,w,h=(360,0,1200,1080) if mo=='P' else (x,y,w,h); n=max(1,round((b-a)/12)); d=(b-a)/n
    for i in range(n): print(x,y,w,h,round(a+i*d,2),round(a+(i+1)*d,2))
