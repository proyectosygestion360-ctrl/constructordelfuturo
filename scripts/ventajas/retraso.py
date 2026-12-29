# retraso.py [aprende | n…] : aprende con las grabaciones que vienen bien (v27, v29) cómo mueve Alex los labios según lo que dice,
# y con eso mide segundo a segundo cuánto llega tarde la imagen en las demás → a/{n}_ret.json
import sys,json,numpy as np
V=json.load(open('mod/al/vocab.json')); GR=['aáà','eéè','oóò','iíy','uúü','m','p','bv','f','s','cz','lrn','tdñ','gjkqxh','wW']; H=.01
def datos(n):
    Z=np.load(f'a/{n}_lab.npz'); P,pts=Z['P'],Z['pts']; ok=~np.isnan(P[:,0,0]); D=lambda a,b:np.linalg.norm(P[:,a,:2]-P[:,b,:2],axis=1); alto=D(10,152); g=np.arange(0,pts[-1],H)
    s=np.stack([D(13,14)/alto,D(0,17)/alto,D(61,291)/alto],1); Y=np.stack([np.interp(g,pts[ok],s[ok,j]) for j in range(3)],1); K=np.ones(301)/301; Y=np.stack([Y[:,j]-np.convolve(np.pad(Y[:,j],150,mode='edge'),K,'valid') for j in range(3)],1); Y/=Y.std(0)+1e-9; Y=np.clip(Y,-3.5,3.5)
    C=np.exp(np.load(f'a/{n}_ctc.npy')); tc=np.arange(len(C))*.02+.0125; X=np.stack([np.interp(g,tc,C[:,[V[c] for c in q if c in V]].sum(1)) for q in GR]+[np.interp(g,tc,C[:,[V['<pad>'],V['|']]].sum(1))],1); G=np.exp(-.5*(np.arange(-6,7)/2.2)**2); G/=G.sum(); X=np.stack([np.convolve(X[:,j],G,'same') for j in range(X.shape[1])],1); return g,X,Y
F=np.arange(-24,25,3) # la boca de ahora depende de las letras de −0,24 a +0,24 s
def filas(X): return np.concatenate([np.roll(X,-f,0) for f in F],1)
def aprende():
    A=0;B=0
    for n in ('v27','v29'):
        g,X,Y=datos(n); Z=filas(X)[40:-40]; Z=np.c_[Z,np.ones(len(Z))]; Y=Y[40:-40]; A=A+Z.T@Z; B=B+Z.T@Y
    W=np.linalg.solve(A+np.eye(len(A))*40,B); np.save('a/boca_W.npy',W)
    for n in ('v27','v29'): g,X,Y=datos(n); Z=filas(X); y=np.c_[Z,np.ones(len(Z))]@W; print(n,'parecido boca prevista / boca real',[round(float(np.corrcoef(y[:,j],Y[:,j])[0,1]),2) for j in range(3)])
def mide(n,S=(-15,46),sg=5.,pr=True):
    g,X,Y=datos(n); W=np.load('a/boca_W.npy'); Z=filas(X); y=np.c_[Z,np.ones(len(Z))]@W; y=(y-y.mean(0))/y.std(0); L=np.arange(*S); pes=np.array([1.,1.,.5]); C=np.stack([(y*np.roll(Y,-s,0)*pes).sum(1)/pes.sum() for s in L],1) # C[t,lag]
    st=int(1/H); T=np.arange(0,len(g),st); k=np.arange(-int(3*sg/H),int(3*sg/H)+1); w=np.exp(-.5*(k*H/sg)**2); w/=w.sum(); Q=np.stack([np.convolve(C[:,j],w,'same')[T] for j in range(len(L))],1); glob=C.mean(0)
    # camino más probable: el retraso no baila de un segundo a otro
    E=Q/.03; N=len(T); D=E[0].copy(); bk=[]; pen=.55*np.minimum(np.abs(L[:,None]-L[None]),9)
    for t in range(1,N): M=D[None]-pen; j=M.argmax(1); bk.append(j); D=M[np.arange(len(L)),j]+E[t]
    r=[int(D.argmax())]
    for j in bk[::-1]: r.append(int(j[r[-1]]))
    r=L[np.array(r[::-1])]*10; json.dump(dict(t=[float(x*H) for x in T],ms=[int(x) for x in r]),open(f'a/{n}_ret.json','w'))
    if pr:
        k=int(glob.argmax()); a,b,c=glob[k-1:k+2] if 0<k<len(L)-1 else (0,1,0); fin=(L[k]+.5*(a-c)/(a-2*b+c))*10; cam=[(int(T[0]*H),int(r[0]))]+[(int(T[i]*H),int(r[i])) for i in range(1,N) if r[i]!=r[i-1]]; print(f'{n}: de media {fin:+.0f} ms (parecido {glob[k]:.2f}) · camino: '+' '.join(f'{a}s:{b:+d}' for a,b in cam),flush=True)
if __name__=='__main__':
    if sys.argv[1]=='aprende': aprende(); sys.argv=[0,'v27','v29']
    for n in sys.argv[1:]: mide(n)
