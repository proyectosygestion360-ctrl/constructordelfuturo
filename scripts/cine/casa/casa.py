# casa.py [f0 f1] : «Es para ti» en una sola toma. Una cámara recorre la casa de cuarto en cuarto siguiendo el móvil.
import sys,os,json,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
cv2.setNumThreads(1); W,H=1920,1080; FPS=24; B=os.path.dirname(os.path.abspath(__file__))+'/'; OUT=B+'b_casa/'
sm=lambda x:(lambda x:x*x*x*(x*(6*x-15)+10))(min(1.,max(0.,x))); so=lambda x:(lambda x:x*x*(3-2*x))(min(1.,max(0.,x))); mx=lambda a,b,t:a+(b-a)*t
# tiempos: [segundo de la película, segundo del clip]
DE=14/24; RI=29.75+60/112*4   # la casa entera se ve algo más; el móvil del ático suena justo cuando calla la banda
K=dict(
 A=[(0,.50),(.91,1.385),(2.32,2.845),(3.18,3.65),(3.48,3.88),(3.86,4.20),(4.10,4.40),(4.38,4.66),(4.56,4.85),(4.87,5.36),(5.05,5.53),(5.16,5.66),(5.51,6.10),(5.69,6.34),(5.91,6.56),(6.05,6.70),(6.40,7.32),(6.415,7.46),(7.2,7.95)],
 B=[(6.0,0),(6.62,0),(8.12,1.50),(8.52,2.0),(9.77,3.25),(10.48,3.66),(12.17,5.35),(13.0,5.95)],
 C=[(12.0,0),(12.55,0),(16.0,3.45),(16.95,4.28),(18.87,6.20),(19.5,6.83)],
 D=[(18.5,0),(19.16,0),(22.70,3.54),(23.40,4.40),(24.2,4.95)],
 E=[(23.2,0),(23.66,0),(26.56,2.90),(27.52,4.10),(29.28,5.86),(29.8,5.95)],
 F=[(29.0,0),(29.3,0),(33.9,4.6)],
 G=[(a+DE,b) for a,b in((32.0,.12),(32.45,.12),(33.52,1.19),(33.86,1.55),(34.76,2.45),(35.20,3.18),(39.76,7.74),(40.02,8.12),(40.64,8.74),(40.88,9.10),(41.9,9.95))])
FIN=41.9+DE
#      desde, hasta, de, a, dirección
PAN=[(6.18,6.70,'A','B','der'),(12.10,12.64,'B','C','arr'),(18.66,19.20,'C','D','izq'),(23.30,23.86,'D','E','aba')]
ZOOM=(29.28,30.92); ATICO=(31.62+DE,32.62+DE); GR,GH=250,190   # grosor de muro y de forjado
V={}
def clip(n):
    if n not in V:
        c=cv2.VideoCapture(f'{B}clip/{n}.mp4'); L=[]
        while True:
            ok,im=c.read()
            if not ok: break
            L.append(im)
        V[n]=L
    return V[n]
def tclip(n,g):
    k=K[n]; g=min(max(g,k[0][0]),k[-1][0])
    for (a,x),(b,y) in zip(k,k[1:]):
        if g<=b: return x+(y-x)*(g-a)/(b-a),(y-x)/(b-a)
    return k[-1][1],0.
_fl={}
def crudo(n,g):
    t,v=tclip(n,g); L=clip(n); s=t*24; j=min(int(s+1e-4),len(L)-1); u=s-j
    if .02<v<.97 and u>.06 and j+1<len(L):
        k=(n,j)
        if k not in _fl:
            a,b=[cv2.cvtColor(L[i],cv2.COLOR_BGR2GRAY) for i in(j,j+1)]; d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); _fl.clear(); _fl[k]=(d.calc(a,b,None),d.calc(b,a,None))
        f,q=_fl[k]; h,w=f.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
        return cv2.addWeighted(cv2.remap(L[j],X-f[...,0]*u,Y-f[...,1]*u,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE),1-u,cv2.remap(L[j+1],X-q[...,0]*(1-u),Y-q[...,1]*(1-u),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE),u,0)
    return L[min(int(round(s)),len(L)-1)]
def cuarto(n,g,z=None):
    """el plano a 1080p, con un acercamiento muy lento para que nunca esté quieto"""
    im=crudo(n,g); Z=dict(A=(0,6.4,1.0,1.035,.5,.36),B=(6.7,12.3,1.0,1.03,.45,.45),C=(12.6,18.9,1.0,1.03,.42,.40),D=(19.2,23.5,1.0,1.03,.5,.4),E=(23.9,29.28,1.0,1.153,.5,.5),G=(32.5,41.9,1.0,1.035,.62,.45),F=(0,1,1,1,.5,.5))[n]
    if z is None: u=(g-Z[0])/(Z[1]-Z[0]); z=mx(Z[2],Z[3],so(u) if n in 'EG' else min(1,max(0,u)))
    k=W/im.shape[1]*z; cx,cy=Z[4]*im.shape[1],Z[5]*im.shape[0]; M=np.float32([[k,0,Z[4]*W-cx*k],[0,k,Z[5]*H-cy*k]])
    im=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE); bl=cv2.GaussianBlur(im,(0,0),1.5); return cv2.addWeighted(im,1.55,bl,-.55,0)
# ─── el corte del muro y del forjado: marés de Mallorca, con el hueco por donde pasa el móvil
def mares(h,w,sem):
    g=np.random.default_rng(sem); n=cv2.resize(g.normal(0,1,(h//5+2,w//5+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*5+cv2.resize(g.normal(0,1,(h//40+2,w//40+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*7+g.normal(0,2.2,(h,w)); return np.float32([134,166,188])[None,None]*(1+n[...,None]/170)
def muro(cA,cB,ya,yb):
    """vertical. cA/cB: color de cada cuarto; ya/yb: alto y bajo del hueco en cada lado"""
    m=mares(H,GR,3)
    for y in(180,520,860): m[y-3:y+3]*=.72; m[y+3:y+9]*=1.06
    X=np.linspace(0,1,GR,dtype=np.float32)[None]; Y=np.arange(H,dtype=np.float32)[:,None]; t=ya[0]+(yb[0]-ya[0])*X; b=ya[1]+(yb[1]-ya[1])*X; d=np.minimum(Y-t,b-Y); q=np.clip(d/5+.5,0,1)[...,None]
    fo=(np.float32(cA)[None,None]*(1-X[...,None])+np.float32(cB)[None,None]*X[...,None])*(.42+.5*np.clip(d/((b-t)*.5),0,1))[...,None]; m=m*(1-q)+fo*q; m*= (1-.35*np.exp(-np.abs(d)/16)*(d<0))[...,None]
    bo=np.minimum(np.arange(GR),np.arange(GR)[::-1]); m*=(.80+.20*np.clip(bo/18,0,1))[None,:,None]; return np.clip(m,0,255).astype(np.uint8),(t[0],b[0])
def forjado(cA,cB,xa,xb): # horizontal: A abajo, B arriba
    m=mares(GH,W,5)
    for x in(150,560,990,1420,1810): m[:,x-3:x+3]*=.72; m[:,x+3:x+9]*=1.06
    Y=np.linspace(1,0,GH,dtype=np.float32)[:,None]; X=np.arange(W,dtype=np.float32)[None]; l=xa[0]+(xb[0]-xa[0])*Y; r=xa[1]+(xb[1]-xa[1])*Y; d=np.minimum(X-l,r-X); q=np.clip(d/5+.5,0,1)[...,None]
    fo=(np.float32(cA)[None,None]*(1-Y[...,None])+np.float32(cB)[None,None]*Y[...,None])*(.42+.5*np.clip(d/((r-l)*.5),0,1))[...,None]; m=m*(1-q)+fo*q; bo=np.minimum(np.arange(GH),np.arange(GH)[::-1]); m*=(.80+.20*np.clip(bo/18,0,1))[:,None,None]; return np.clip(m,0,255).astype(np.uint8),(l[:,0],r[:,0])
ROJO,AZUL,VERDE,ROSA=(38,44,150),(196,150,84),(70,120,24),(138,132,214)
MUROS=dict(AB=lambda:muro(ROJO,AZUL,(372,728),(388,722)),CD=lambda:muro(ROSA,VERDE,(150,520),(402,712)),BC=lambda:forjado(AZUL,VERDE,(930,1344),(1126,1478)),DE=lambda:forjado(ROJO,ROSA,(758,1187),(90,430)))
def movil(im,x,y,a,ap,k=1.): # el móvil dentro del hueco: funda ámbar y pantalla encendida, girando
    L=np.zeros((H,W,3),np.float32); al=np.zeros((H,W),np.float32)
    for s in range(5):
        aa=a+s*9; w,h=62*k*max(.25,abs(np.cos(np.radians(ap+s*8)))),128*k; R=np.array([[np.cos(np.radians(aa)),-np.sin(np.radians(aa))],[np.sin(np.radians(aa)),np.cos(np.radians(aa))]])
        for e,c in((1,(38,172,246)),(.84,(255,255,255))):
            p=np.array([[-w*e,-h*e],[w*e,-h*e],[w*e,h*e],[-w*e,h*e]])/2@R.T+[x,y]; q=np.zeros((H,W),np.uint8); cv2.fillConvexPoly(q,np.int32(p*16),255,cv2.LINE_AA,4); m=q.astype(np.float32)/255/5; L+=m[...,None]*np.float32(c); al+=m if e==1 else 0
            if e<1: L-=m[...,None]*np.float32((38,172,246))
    gl=cv2.GaussianBlur(al,(0,0),34)*.85; o=im.astype(np.float32); o=o*(1-al[...,None])+L; o+=gl[...,None]*np.float32((150,205,255))*.8; return np.clip(o,0,255).astype(np.uint8)
def pan(g,P):
    a,b,n0,n1,d=P; T=b-a; u=(g-a)/T; h=.34/FPS/T; p=sm(u); v=abs(sm(u+h)-sm(u-h)); I0,I1=cuarto(n0,g),cuarto(n1,g)
    if d in('der','izq'):
        M,(t,bo)=MUROS['AB' if d=='der' else 'CD'](); T_=np.hstack([I0,M,I1] if d=='der' else [I1,M,I0]); L=W+GR; x=p*L if d=='der' else (1-p)*L; T_=cv2.blur(T_,(max(1,int(v*L)),1)); o=cv2.warpAffine(T_,np.float32([[1,0,-x],[0,1,0]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        q=(g-(6.40 if d=='der' else 18.88))/.26
        if 0<q<1:
            X=mx(1800,W+GR+110,q) if d=='der' else mx(W+GR+200,1800,q); xs=X-x; k=int(np.clip(X-W,0,GR-1)); y=(t[k]+bo[k])/2+20*np.sin(q*3)+(40*(1-q)**2 if d=='der' else 0); y0,y1=int(t[k]),int(bo[k]); w=movil(o,xs,y,60+q*420,q*700,1.0); o=w
    else:
        M,(l,r)=MUROS['BC' if d=='arr' else 'DE'](); T_=np.vstack([I1,M,I0] if d=='arr' else [I0,M,I1]); L=H+GH; y=(1-p)*L if d=='arr' else p*L; T_=cv2.blur(T_,(1,max(1,int(v*L)))); o=cv2.warpAffine(T_,np.float32([[1,0,0],[0,1,-y]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        if d=='arr':
            q=(g-12.20)/.34
            if 0<q<1: Yp=mx(H+GH+150,H-170,q); k=int(np.clip(Yp-H,0,GH-1)); o=movil(o,(l[k]+r[k])/2,Yp-y,20+q*300,q*600,1.05)
    return o
# ─── la casa entera
PL=cv2.imread(B+'img/H3.png'); HU=(846,934,1358,1266); CR=(712.,565.,1317.,741.); s0=W/(HU[2]-HU[0]); s1=W/PL.shape[1]; c0=((HU[0]+HU[2])/2,(HU[1]+HU[3])/2); c1=(PL.shape[1]/2,PL.shape[0]/2); AT=(1367.,505.)
def placa(im,s,c,sw,sh): return np.float32([[s*sw,0,W/2-c[0]*s],[0,s*sh,H/2-c[1]*s]])
def casa(g,s,c):
    o=cv2.warpAffine(PL,placa(PL,s,c,1,1),(W,H),flags=cv2.INTER_AREA if s<.9 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    f=crudo('F',g); h,w=f.shape[:2]; k=CR[2]/w; M=np.float32([[s*k,0,W/2+(CR[0]-c[0])*s],[0,s*k,H/2+(CR[1]-c[1])*s]]); fm=np.zeros((h,w),np.float32); fm[10:-10,26:-26]=1; fm=cv2.GaussianBlur(fm,(0,0),7)
    if s<.75: f=cv2.GaussianBlur(f,(0,0),.55)
    F=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_CUBIC if s*k>1 else cv2.INTER_AREA).astype(np.float32); m=cv2.warpAffine(fm,M,(W,H))[...,None]; o=o*(1-m)+F*m
    # el móvil que suena en el ático
    r=max(0.,(g-RI)/.30)
    if r>0:
        x,y=W/2+(1412-c[0])*s,H/2+(528-c[1])*s; Y,X=np.ogrid[:H,:W]; d=np.sqrt((X-x)**2+(Y-y)**2)/s; am=min(1,r); o+=am*np.exp(-(d/78)**2)[...,None]*np.float32((60,150,235))*(.8+.2*np.sin(g*46))+am*np.exp(-(d/13)**2)[...,None]*np.float32((215,240,255))
        for j in(0,1):
            q=((g-RI)/.62+j*.5)%1; o+=am*(1-q)**1.5*np.exp(-((d-34-q*150)/5.5)**2)[...,None]*np.float32((50,170,250))*.55
    return o
def aleja(g):
    a,b=ZOOM; T=b-a
    def vista(u): e=sm(min(1,max(0,u))*.94+.03*0); e=sm(u); s=s0*(s1/s0)**e; k=(1/s-1/s0)/(1/s1-1/s0); return s,(mx(c0[0],c1[0],k),mx(c0[1],c1[1],k)),e
    s,c,e=vista((g-a)/T); o=casa(g,s,c); w=1-so((e-.26)/.22)
    if w>0: # el cuarto de Alex, tal como lo dejamos
        I=cuarto('E',min(g,29.8),1.153); q=s/s0; x0,y0=W/2+(HU[0]-c[0])*s,H/2+(HU[1]-c[1])*s; x1,y1=W/2+(HU[2]-c[0])*s,H/2+(HU[3]-c[1])*s; X=(x0+x1)/2; Y=(y0+y1)/2
        J=cv2.warpAffine(I,np.float32([[q,0,X-W/2*q],[0,q,Y-H/2*q]]),(W,H),flags=cv2.INTER_AREA if q<.8 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); m=np.zeros((H,W),np.float32); cv2.rectangle(m,(int(round(x0)),int(round(y0))),(int(round(x1)),int(round(y1))),1.,-1); r_=cv2.GaussianBlur(m,(0,0),1.2)[...,None]; m=r_*w; o=o*(1-m)+J*m
        # se enciende la casa: el fogonazo cálido tapa el cambio de «solo» a «trabajando»
        b_=np.exp(-((e-.385)/.085)**2)
        if b_>.02: Yy,Xx=np.ogrid[:H,:W]; dd=np.sqrt(((Xx-X)/(x1-x0)*1.15)**2+((Yy-(y0+.30*(y1-y0)))/(y1-y0))**2); lu=np.clip(1.25-dd*1.15,0,1)[...,None]*b_*r_; o=o+(255-o)*lu*np.float32((.26,.66,.98))
    s2,_,_=vista((g+.5/FPS)/1 and (g+.35/FPS-a)/T); s3,_,_=vista((g-.35/FPS-a)/T); r=abs(s2/s3-1)
    return radial(o,(.5+(c0[0]-c[0])*s/W,.5+(c0[1]-c[1])*s/H),r)
def radial(o,c,r):
    n=int(np.clip(r*1000/3.2,1,44))
    if n<2: return o
    a=0
    for i in range(n): z=1+r*((i+.5)/n-.5); a=a+cv2.warpAffine(o,np.float32([[z,0,c[0]*W*(1-z)],[0,z,c[1]*H*(1-z)]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return a/n
def atico(g):
    a,b=ATICO; u=(g-a)/(b-a); e=sm(u); f=lambda u:s1*1.02*(3.4/(s1*1.02))**(sm(u)); s=f(u); k=(1/s-1/(s1*1.02))/(1/3.4-1/(s1*1.02)); c=(mx(c1[0],AT[0]+30,k),mx(c1[1],AT[1]+14,k)); r=abs(f(u+.35/FPS/(b-a))/f(u-.35/FPS/(b-a))-1); m=so((u-.50)/.36)
    o=radial(casa(g,s,c),(.5,.5),r) if m<1 else 0
    if m>0: z=mx(1.28,1.0,1-(1-min(1,max(0,(u-.42)/.58)))**3); G=cuarto('G',g).astype(np.float32); G=cv2.warpAffine(G,np.float32([[z,0,.66*W*(1-z)],[0,z,.45*H*(1-z)]]),(W,H),flags=cv2.INTER_LINEAR); o=o*(1-m)+G*m
    return o
def cuadro(f):
    g=f/FPS
    for P in PAN:
        if P[0]<=g<P[1]: return pan(g,P)
    if g<PAN[0][0]: return cuarto('A',g)
    if g<PAN[1][0]: return cuarto('B',g)
    if g<PAN[2][0]: return cuarto('C',g)
    if g<PAN[3][0]: return cuarto('D',g)
    if g<ZOOM[0]: return cuarto('E',g)
    if g<ZOOM[1]: return aleja(g)
    if g<ATICO[0]: z=mx(1,1.02,so((g-ZOOM[1])/(ATICO[0]-ZOOM[1]))); return casa(g,s1*z,c1)
    if g<ATICO[1]: return atico(g)
    return cuarto('G',g)
def haz(f): cv2.imwrite(f'{OUT}{f:05d}.jpg',np.clip(cuadro(f),0,255).astype(np.uint8),[1,95]); return f
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); L=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)==2 else list(range(*(map(int,sys.argv[1:3]) if len(sys.argv)>2 else (0,int(FIN*FPS)))))
    need=[n for n,k in K.items() if any(k[0][0]-.1<=f/FPS<=k[-1][0]+.1 for f in L)]
    for n in need: clip(n)
    with ProcessPoolExecutor(4) as ex: n=len(list(ex.map(haz,L,chunksize=max(1,min(12,len(L)//8)))))
    print('cuadros',n)
