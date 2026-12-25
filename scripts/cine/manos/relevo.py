# relevo.py : los cinco oficios, uno detrás de otro. Cada herramienta entra por la izquierda y trabaja encima de lo que dejó la anterior.
import cv2,numpy as np,os,sys
from scipy.interpolate import PchipInterpolator as Pch
from oficios import O,clip,lamina,borde,baja,bl,B,W,H
cv2.setNumThreads(1); FPS=24; OW,OH=1920,1080
# filo delantero de la herramienta (x arriba, x abajo a 1280×720) y filo de atrás, cuadro a cuadro del plano
F=dict(
 H1=dict(n=[0,10,20,28,36,44,50],ar=[352,390,540,690,878,1090,1262],ab=[350,385,535,688,872,1084,1243],y=(120,680),tr=[262,300,432,570,725,905,1052]),
 H2=dict(n=[0,10,20,28,36,44,47],ar=[532,574,714,880,1078,1275,1345],ab=[532,572,712,878,1070,1270,1340],y=(150,570),tr=[320,352,470,600,765,945,1015]),
 H3=dict(n=[0,10,20,28,36,44,50],ar=[518,594,744,893,1056,1204,1292],ab=[432,511,668,807,968,1112,1165],y=(125,585),tr=[330,400,545,700,860,1010,1090]),
 H4=dict(n=[0,10,20,28,36,44,50],ar=[438,500,673,833,1021,1219,1300],ab=[380,452,624,799,984,1159,1250],y=(80,620),tr=[262,325,482,640,810,980,1080]),
 H5=dict(n=[0,10,20,28,36,41],ar=[535,680,865,1020,1190,1300],ab=[535,680,865,1020,1190,1300],y=(0,720),tr=[205,300,470,630,790,890]))
# cómo se reconoce la banda sin nadie delante: desenfoque, tope de luz y tope de color
SIM=dict(H1=(.8,84,99,0,1),H2=(1.8,70,8.5,3,3),H3=(1.8,62,6.2,3,3),H4=(6.0,40,11.0,0,1),H5=(2.4,120,9.5,3,3)) # …, ensanche y recorte
# por dónde va la herramienta cuando se retira: (izq, der) arriba y (izq, der) abajo. Ahí nunca se pinta letra
EX=dict(H1=((100,700),{50:(1055,1262,1045,1245),53:(1135,1320,1085,1250),56:(1082,1195,1022,1122),58:(955,1015,885,935),60:(770,805,675,712),62:(555,605,430,490),64:(350,440,205,300),68:(90,170,-60,60)}),
 H2=((150,580),{46:(1165,1390,1165,1390),48:(1140,1345,1140,1345),50:(1060,1265,1060,1265),52:(945,1135,945,1135),54:(785,985,785,985),56:(600,800,600,800),58:(435,605,435,605),60:(280,412,280,412),62:(150,285,150,285),64:(10,150,10,150)}),
 H4=((100,650),{50:(1110,1300,1070,1260),52:(1085,1245,1025,1200),54:(985,1145,925,1085),56:(870,1010,775,915),58:(730,860,600,700),60:(610,715,415,520),62:(480,575,225,320),66:(200,300,-40,60)}))
# reloj: segundo en que el filo entra por la izquierda (x=0), cuadro del plano por el que se entra y encuadre (zoom, centro x, centro y)
BAR=2.5; TE=dict(H1=-.93,H2=2.5,H3=5.0,H4=7.5,H5=10.0); N0=dict(H1=4,H2=9,H3=5,H4=8,H5=4)
CAM=dict(H1=(1.07,682,360),H2=(1.07,682,366),H3=(1.16,645,348),H4=(1.10,696,392),H5=(1.16,648,372))
X0,X1=-110,1400; TP=dict(H1=62,H2=38,H3=36,H4=36,H5=36) # recorrido del filo y cuadros que tarda
def lab(k,I): # en el cemento peinado se promedian los surcos (son horizontales) sin perder el borde del brazo
    b=cv2.GaussianBlur(I,(0,0),sigmaX=1.6,sigmaY=6.0) if k=='H4' else bl(I,SIM[k][0]); return cv2.cvtColor(np.clip(b,0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)
def sueltas(A,mi=5200):
    """quita las motas: trozos de «pared» que en realidad son piel o tela"""
    n,l,e,_=cv2.connectedComponentsWithStats((A>.35).astype(np.uint8),connectivity=4); ok=np.r_[False,e[1:,4]>=mi]; return A*cv2.dilate(ok[l].astype(np.uint8),np.ones((5,5))).astype(np.float32)
_p={}
def pre(k):
    if k in _p: return _p[k]
    P=cv2.imread(f'{B}plato_{k}.png'); R,m=lamina(k,P); P=P.astype(np.float32); f=F[k]; g={c:Pch(f['n'],f[c],extrapolate=True) for c in('ar','ab','tr')}; s=SIM[k][0]
    d=np.abs(R-P).max(2); w=np.clip(bl(cv2.dilate((d>1.2).astype(np.float32),np.ones((3,3))),1.2),0,1); me=lambda n: (g['ar'](n)+g['ab'](n))/2; n=np.arange(0,f['n'][-1]+.01,.25); inv=Pch(np.maximum.accumulate(me(n)+np.arange(len(n))*1e-4),n,extrapolate=True)
    _p[k]=dict(P=P,R=R,m=m,w=w,g=g,me=me,inv=inv,L=lab(k,P),Y=(P*LU).sum(2),Pb=bl((P*LU).sum(2),12),low=np.maximum(baja(k,P),3)); return _p[k]
_f={}
def cuadro(k,s):
    """el plano en un cuadro con decimales: si cae entre dos, se calcula el movimiento"""
    T=clip(k); s=float(min(max(s,0),len(T)-1)); j=int(s+1e-4); u=s-j
    if u<.12 or j+1>=len(T): return T[j].astype(np.float32)
    if u>.88: return T[j+1].astype(np.float32)
    if (k,j) not in _f:
        a,b=[cv2.cvtColor(T[i],cv2.COLOR_BGR2GRAY) for i in(j,j+1)]; d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); _f.clear(); _f[k,j]=(d.calc(a,b,None),d.calc(b,a,None))
    f,q=_f[k,j]; X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    return cv2.addWeighted(cv2.remap(T[j],X-f[...,0]*u,Y-f[...,1]*u,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),1-u,cv2.remap(T[j+1],X-q[...,0]*(1-u),Y-q[...,1]*(1-u),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),u,0).astype(np.float32)
sm=lambda x: (lambda x:x*x*(3-2*x))(np.clip(x,0,1))
def filo(k,s,y,m=0): # x del filo delantero en la fila y, prolongado hasta arriba y hasta abajo
    p=pre(k); y0,y1=F[k]['y']; a,b=float(p['g']['ar'](s)),float(p['g']['ab'](s)); return a+(b-a)*(y-y0)/(y1-y0)+m
# mano enguantada del cemento: su madera y su puño se parecen a la letra. n: (centro x, y, radio x, y)
GU={8:(350,305,135,105),20:(500,308,135,108),28:(662,305,135,108),36:(828,290,140,115),44:(1008,285,155,118),50:(1078,280,165,120),52:(1020,285,165,118),54:(915,290,155,120),56:(785,300,165,125),58:(620,318,165,128),60:(455,342,165,128),62:(285,362,165,130),66:(60,360,150,130)}
LU=np.float32((.114,.587,.299))
def fuera(k,s):
    """1 donde no está la herramienta que se retira"""
    if k not in EX: return 1.
    g=1.
    if k=='H4': n=sorted(GU); cx,cy,rx,ry=[np.interp(s,n,[GU[i][j] for i in n]) for j in range(4)]; g=sm((np.hypot((np.arange(W,dtype=np.float32)[None]-cx)/rx,(np.arange(H,dtype=np.float32)[:,None]-cy)/ry)-1)/.10+.5)
    (y0,y1),K=EX[k]; n=sorted(K)
    if s<n[0]-.5 or s>n[-1]+3: return g
    V=np.float64([K[i] for i in n]); v=[np.interp(s,n,V[:,j]) for j in range(4)]; y=(np.arange(H,dtype=np.float32)[:,None]-y0)/(y1-y0); X=np.arange(W,dtype=np.float32)[None]; l=v[0]+(v[2]-v[0])*y; r=v[1]+(v[3]-v[1])*y; return (1-sm((X-l)/9+.7)*sm((r-X)/9+.7))*g
def escribe(k,I,s):
    """mete la palabra en la banda, por detrás de la mano y con la luz de ese momento"""
    p=pre(k); sg,tl,tc,en,er=SIM[k]; L=lab(k,I); d=L-p['L']; c=np.maximum(np.abs(d[...,0])/tl,np.hypot(d[...,1],d[...,2])/tc).astype(np.float32)
    if en: c=np.maximum(c,bl(c,en)*.92)
    A=(1-sm((c-.75)/.45)).astype(np.float32); A=cv2.medianBlur((A*255).astype(np.uint8),5).astype(np.float32)/255
    if er>1: A=cv2.erode(A,np.ones((er,er)))
    t_,b_=borde(O[k],np.arange(W,dtype=np.float32)[None]); y_=np.arange(H,dtype=np.float32)[:,None]; A=A*((y_>t_-4)&(y_<b_+4)); A=sueltas(A)
    if s<F[k]['n'][-1]-.5: X=np.arange(W,dtype=np.float32)[None]; A=A*sm((float(p['g']['tr'](s))-X)/10+.5)
    A=np.float32(A*fuera(k,s)); A=bl(A,.9); y=(I*LU).sum(2); r=(bl(y*A,12)+p['Pb']*.03)/(bl(p['Y']*A,12)+p['Pb']*.03); r=np.clip(r,.25,1.4)[...,None]; w=(A*p['w'])[...,None]; return I*(1-w)+np.clip(p['R']*r,0,255)*w,A
def mundo(k,t):
    """la imagen de un oficio en el segundo t de la película: (imagen a 1280×720, x del filo en cada fila, corrimiento de entrada)"""
    f=(t-TE[k])*FPS; tp=TP[k]; e=lambda q:.62*q+.38*sm(q); q0=(0-X0)/(X1-X0); a=np.linspace(0,1,400); z=np.interp(q0,e(a),a); v=f/tp+z; X=X0+(X1-X0)*(float(e(v)) if 0<=v<=1 else (.62*v if v<0 else 1+.62*(v-1))); p=pre(k); n0=N0[k]; xs=float(p['me'](n0)); nf=F[k]['n'][-1]
    if X<=xs: s=n0; dx=X-xs
    else:
        dx=0.; xm=float(p['me'](nf)); s=float(p['inv'](min(X,xm)))
        if X>xm: # el filo ya salió: el brazo se va a su aire, algo más deprisa que en el plano
            aa=np.interp((xm-X0)/(X1-X0),e(a),a); s=float(round(nf+max(0.,(v-aa)*tp)*VR[k]))
    return s,dx,X
VR=dict(H1=2,H2=2,H3=2,H4=2,H5=2) # se retira a doble velocidad y a cuadros enteros
def pinta(k,t):
    s,dx,X=mundo(k,t); p=pre(k)
    if s>=80: I=p['R'].copy()
    else: I,_=escribe(k,cuadro(k,s),s)
    if dx: I=cv2.warpAffine(I,np.float32([[1,0,dx],[0,1,0]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    return I,s,dx,X
ANCHO=22; ORD=['H1','H2','H3','H4','H5']
def camara(k,t): # cada pared tiene su cámara, que se acerca muy despacio mientras dura
    z,cx,cy=CAM[k]; e=1.5*z*(1+.045*min(1.6,max(0.,(t-max(0.,TE[k]))/2.5))); return np.float32([[e,0,OW/2-cx*e],[0,e,OH/2-cy*e]])
def saca(I,M,f=cv2.INTER_LANCZOS4): return cv2.warpAffine(I,M,(OW,OH),flags=f,borderMode=cv2.BORDER_REFLECT_101)
def nitido(o): return cv2.addWeighted(o,1.38,cv2.GaussianBlur(o,(0,0),1.6),-.38,0)
def une(viejo,k,t):
    """el mundo nuevo tapa al viejo hasta el filo de la herramienta, y su sombra, su polvo y sus chispas caen sobre el viejo"""
    I,s,dx,X=pinta(k,t); M=camara(k,t); N=nitido(saca(I,M)); y=np.arange(H,dtype=np.float32); nf=F[k]['n'][-1]; xs=filo(k,min(s,nf),y,14)+dx+max(0.,X-float(pre(k)['me'](nf)))*1.6
    if xs.min()>W+60: return N
    p=pre(k); Xg=np.arange(W,dtype=np.float32)[None]; d=Xg-xs[:,None]; q=cuadro(k,s); lo=p['low']
    if dx: q=cv2.warpAffine(q,np.float32([[1,0,dx],[0,1,0]]),(W,H),borderMode=cv2.BORDER_REPLICATE); lo=cv2.warpAffine(lo,np.float32([[1,0,dx],[0,1,0]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
    b=bl(q,7).mean(2)/lo.mean(2); som=np.clip(b,.3,1.); som=1-(1-som)*np.clip(1.25-d/700,0,1); som=np.minimum(som,1-.42*np.exp(-np.clip(d,0,None)/26)); L=cv2.INTER_LINEAR; v=viejo*saca(som.astype(np.float32),M,L)[...,None]; a=saca((1-sm(d/ANCHO+.5)).astype(np.float32),M,L)[...,None]
    if k=='H3': po=np.clip(bl(q,8).mean(2)-lo.mean(2)*1.06,0,None)*np.exp(-np.clip(d,0,None)/150); v=v+saca(po.astype(np.float32),M,L)[...,None]*.9*np.float32((.86,.97,1.05))
    if k=='H5': ch=np.clip((q.max(2)-168)/70,0,1)*np.clip((q[...,1]-105)/60,0,1); ch=saca(np.maximum(ch,bl(ch.astype(np.float32),5)*.8).astype(np.float32),M,L)[...,None]; v=v*(1-ch)+np.maximum(N,v)*ch
    return N*a+v*(1-a)
def relevo(t):
    i=max([j for j,k in enumerate(ORD) if t>=TE[k]-.12] or [0]); k=ORD[i]; o=lambda j: nitido(saca(pinta(ORD[j],t)[0],camara(ORD[j],t)))
    return une(o(i-1),k,t) if i else o(0)
if __name__=='__main__' and len(sys.argv)==4: # f0 f1 carpeta
    os.makedirs(sys.argv[3],exist_ok=True)
    for f in range(int(sys.argv[1]),int(sys.argv[2])): cv2.imwrite(f'{sys.argv[3]}/{f:05d}.jpg',np.clip(relevo(f/FPS),0,255).astype(np.uint8),[1,93])
elif __name__=='__main__':
    L=[float(x) for x in sys.argv[2].split(',')]; R=[cv2.resize(np.clip(relevo(t),0,255).astype(np.uint8),(960,540),interpolation=cv2.INTER_AREA) for t in L]
    for t,r in zip(L,R): cv2.putText(r,f'{t:.2f}',(870,30),0,.7,(0,255,255),2)
    while len(R)%2: R.append(np.zeros_like(R[0]))
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[i:i+2]) for i in range(0,len(R),2)]),[1,88])
