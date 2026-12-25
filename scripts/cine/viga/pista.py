# pista.py : sigue la viga en cada plano (giro, tamaño y sitio) para que las palabras viajen encima. Sale pista.json: por plano y cuadro, la matriz 2×3 respecto a su cuadro de referencia (a 1280×720)
import cv2,numpy as np,json
from concurrent.futures import ProcessPoolExecutor
R=dict(V1=(60,9,112,[(425,364),(620,368),(880,407),(1275,445),(1275,488),(880,486),(640,474),(425,462)]),
       V2=(150,132,191,[(250,198),(560,172),(1190,142),(1190,284),(560,280),(250,276)]),
       V5=(68,0,168,[(178,284),(1108,284),(1108,348),(178,348)]),
       V6=(62,14,239,[(25,580),(1275,580),(1275,672),(25,672)]))
def sigue(n):
    ref,a,z,pol=R[n]; c=cv2.VideoCapture(f'clip/{n}.mp4'); G=[]
    while True:
        ok,i=c.read()
        if not ok: break
        G.append(cv2.cvtColor(i,cv2.COLOR_BGR2GRAY))
    z=min(z,len(G)-1); P=np.float32(pol); M={ref:np.float64([[1,0,0],[0,1,0]])}; cal={}
    for paso in(1,-1):
        A=np.eye(3); f=ref
        while (f<z if paso>0 else f>a):
            q=cv2.transform(P[None],A[:2])[0]; m=np.zeros_like(G[0]); cv2.fillPoly(m,[np.int32(q)],255); p=cv2.goodFeaturesToTrack(G[f],500,.006,6,mask=m); h=f+paso
            if p is None or len(p)<12: M[h]=M[f].copy(); f=h; continue
            o=dict(winSize=(31,31),maxLevel=4,criteria=(3,40,.01)); s,st,_=cv2.calcOpticalFlowPyrLK(G[f],G[h],p,None,**o); b,sb,_=cv2.calcOpticalFlowPyrLK(G[h],G[f],s,None,**o); ok=(st[:,0]==1)&(sb[:,0]==1)&(np.linalg.norm((b-p)[:,0],axis=1)<1.2)
            T,inl=cv2.estimateAffinePartial2D(p[ok],s[ok],method=cv2.RANSAC,ransacReprojThreshold=1.6,maxIters=4000,confidence=.999)
            if T is None: T=np.float64([[1,0,0],[0,1,0]])
            A=np.vstack([T,[0,0,1]])@A; M[h]=A[:2].copy(); cal[h]=(int(ok.sum()),int(inl.sum()) if inl is not None else 0); f=h
    return n,ref,{k:v.tolist() for k,v in M.items()},cal
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex: S=list(ex.map(sigue,R))
    json.dump({n:dict(ref=r,M=M) for n,r,M,_ in S},open('pista.json','w'))
    for n,r,M,c in S:
        k=sorted(M); print(n,'de',k[0],'a',k[-1],'peor',sorted((v[1],f) for f,v in c.items())[:6],'escala',round(np.hypot(M[k[0]][0][0],M[k[0]][1][0]),3),round(np.hypot(M[k[-1]][0][0],M[k[-1]][1][0]),3))
    # comprobación: la línea de arriba de la viga pintada en varios cuadros
    L=dict(V1=((480,358),(1275,443)),V2=((250,196),(1190,140)),V5=((178,281),(1108,281)),V6=((25,577),(1275,577))); H=[]
    for n,r,M,_ in S:
        k=sorted(M); c=cv2.VideoCapture(f'clip/{n}.mp4'); F=[]
        while True:
            ok,i=c.read()
            if not ok: break
            F.append(i)
        fila=[]
        for f in np.linspace(k[0],k[-1],5).astype(int):
            im=F[f].copy(); q=cv2.transform(np.float32([L[n]]),np.float64(M[int(f)]))[0]; cv2.line(im,tuple(np.int32(q[0])),tuple(np.int32(q[1])),(0,255,255),3,16); cv2.putText(im,f'{n} {f}',(20,50),0,1.4,(255,255,255),3,16); fila.append(cv2.resize(im,(512,288),interpolation=cv2.INTER_AREA))
        H.append(np.hstack(fila))
    cv2.imwrite('t1.jpg',np.vstack(H),[1,88])
