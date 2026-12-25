# dtw.py plano voz desde hasta clip0 clip1 : casa mi voz limpia con lo que dice el personaje en el clip (segundo a segundo, estirando donde haga falta)
import sys,numpy as np
from alinea import a,mel
def casa_(v,i,j,c,p,q):
    A=mel(a(f'voz/{v}.mp3'))[int(i*100):int(j*100)]; B=mel(a(f'clip/{c}.mp4'))[int(p*100):int(q*100)]
    n=lambda X:(X-X.mean(1,keepdims=True))/(X.std(1,keepdims=True)+.6); ea,eb=A.mean(1),B.mean(1); A2=np.c_[n(A),(ea-ea.mean())/ea.std()*1.6]; B2=np.c_[n(B),(eb-eb.mean())/eb.std()*1.6]
    C=np.sqrt(((A2[:,None]-B2[None])**2).mean(2)); N,M=C.shape; D=np.full((N+1,M+1),1e9); D[0,:]=np.arange(M+1)*0; T=np.zeros((N+1,M+1),int)
    for x in range(1,N+1):
        for y in range(1,M+1):
            o=(D[x-1,y-1],D[x-1,y]+.25,D[x,y-1]+.25); k=int(np.argmin(o)); D[x,y]=o[k]+C[x-1,y-1]; T[x,y]=k
    y=int(np.argmin(D[N,1:]))+1; x=N; R=[]
    while x>0 and y>0:
        R.append((i+(x-1)/100,p+(y-1)/100)); k=T[x,y]
        if k==0: x-=1;y-=1
        elif k==1: x-=1
        else: y-=1
    return R[::-1]
if __name__=='__main__':
    c,v,i,j,p,q=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:7]); R=casa_(v,i,j,c,p,q); from plan import P
    for w,x,y in P[v]:
        if i-.02<=x<j: f=lambda s:np.median([b for a_,b in R if abs(a_-s)<.025] or [np.nan]); print(f'{w:10s} voz {x:.2f}-{y:.2f} clip {f(x):.2f}-{f(y-.01):.2f}')
