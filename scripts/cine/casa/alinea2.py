# alinea2.py plano… : busca cada frase en el clip probando también que la diga más deprisa o más despacio
import sys,numpy as np
from alinea import a,mel
from guias import G
def busca(k):
    g=mel(a(f'voz/g_{k}.mp3')); c=mel(a(f'clip/{k}.mp4')); out=[]
    for v,x,y,t in G[k][1]:
        i0,i1=int((t-.03)*100),int((t+y-x+.03)*100); A0=g[i0:i1]; R=[]
        for s in np.arange(.70,1.45,.05):
            n=int(len(A0)*s); ix=np.linspace(0,len(A0)-1,n); A=np.stack([np.interp(ix,np.arange(len(A0)),A0[:,j]) for j in range(A0.shape[1])],1); A=(A-A.mean())/A.std()
            for j in range(max(0,i0-55),min(len(c)-n,i0+60)):
                B=c[j:j+n]; B=(B-B.mean())/(B.std()+1e-6); R.append(((A*B).mean(),j/100+.03,round(float(s),2)))
        R.sort(reverse=True); top=[R[0]]
        for r in R:
            if all(abs(r[1]-q[1])>.12 for q in top): top.append(r)
            if len(top)==3: break
        out.append((v,round(t,2),top))
    return out
if __name__=='__main__':
    for k in sys.argv[1:]:
        for v,t,top in busca(k): print(k,v,'guía',t,'→',' | '.join(f'{b:.2f}s x{s} ({r:.2f})' for r,b,s in top))
