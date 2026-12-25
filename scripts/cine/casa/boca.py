# boca.py plano : compara, palabra a palabra, cuándo suena mi voz limpia y cuándo habla el personaje en su clip (en segundos de la película)
import sys,numpy as np
from alinea import a,mel
from plan import VOZ,P
from casa import K
CU=dict(A=(0,6.45),B=(6.45,12.4),C=(12.4,18.95),D=(18.95,23.6),E=(23.6,29.4),G=(32.5,99))
def aclip(n,g):
    k=K[n]
    for (p,x),(q,y) in zip(k,k[1:]):
        if p<=g<=q: return x+(y-x)*(g-p)/(q-p)
    return k[-1][1]
for n in sys.argv[1:]:
    c=mel(a(f'clip/{n}.mp4'))
    for v,i,j,t in VOZ:
        if not CU[n][0]<=t<CU[n][1] or v=='clienta': continue
        y=mel(a(f'voz/{v}.mp3')); W=[(w,p,q) for w,p,q in P[v] if i-.02<=p<j]; out=[]
        for m,(w,p,q) in enumerate(W): # ventana: la palabra y sus vecinas
            u0=W[max(0,m-1)][1] if len(W)>2 else W[0][1]; u1=W[min(len(W)-1,m+1)][2] if len(W)>2 else W[-1][2]
            u0-=.04; u1+=.05; A=y[int(max(0,u0)*100):int(u1*100)]; A=(A-A.mean())/A.std(); g0=t+u0-i; s0=aclip(n,g0); R=[]
            for d in range(-30,31):
                b0=int(s0*100)+d
                if b0<0 or b0+len(A)>len(c): continue
                B=c[b0:b0+len(A)]; B=(B-B.mean())/(B.std()+1e-6); R.append(((A*B).mean(),d/100))
            R.sort(reverse=True); out.append(f'{w}:{R[0][1]:+.2f}({R[0][0]:.2f})')
        print(n,v,round(t,2),' '.join(out))
