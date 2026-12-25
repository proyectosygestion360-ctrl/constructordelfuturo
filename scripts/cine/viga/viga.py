# viga.py [f0 f1 | lista] : «Nos faltas tú» en una sola toma. Seis planos reales; cada unión la tapa algo que cruza por delante: un olivo, un muro, el cielo.
import sys,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
from scipy.interpolate import PchipInterpolator
cv2.setNumThreads(1); W,H,FPS=1920,1080,24; B=os.path.dirname(os.path.abspath(__file__))+'/'; OUT=B+'b_viga/'; FIN=40.0
sm=lambda x:(lambda x:x*x*x*(x*(6*x-15)+10))(min(1.,max(0.,x))); so=lambda x:(lambda x:x*x*(3-2*x))(min(1.,max(0.,x))); mx=lambda a,b,t:a+(b-a)*t
# [segundo de la película, segundo del plano]: cada golpe del plano cae en un golpe de la música (n + 0,3)
K=dict( # los tramos a velocidad real van a cuadros enteros: ahí no se inventa ni una imagen
 V1=[(0,.375),(6.7,7.075)],                                                                  # 4,3: la viga cae al barro
 V2=[(5.5,.625),(6.3,1.425),(6.6,1.725),(9.11,4.70),(10.3,5.675),(10.5,5.875),(12.7,8.075)], # 8,3: llega ella · 10,3: la viga cae en los hombros y entra el coro
 V3=[(11.7,1.58),(12.17,2.06),(14.3,4.34),(14.5,4+13/24),(16.8,6+20.2/24)],                # se entra con el tercero agarrando la viga (antes se ve una carretilla que desaparece) · 14,3: salta el muro y pisa el charco
 V4=[(15.8,.05),(17.7,1.95),(17.95,2.20),(19.65,4+13.6/24),(19.9,4+19.6/24),(21.6,6+12.4/24),(21.85,6+18.4/24),(22.42,7.70),(23.0,7.95)], # las botas, algo más rápidas
 V5=[(22.5,0.),(25.3,2.80),(25.5,3.0),(27.3,5.0),(28.5,6.75),(29.0,7.36),(29.8,7.88)],       # 25,3: la viga encaja
 V6=[(28.4,.691667),(31.2,3.491667),(31.6,3.891667),(34.6,5.40),(40.2,6.35)])                 # 30,3: «Nos faltas tú»
MAPA={n:PchipInterpolator(*map(list,zip(*k))) for n,k in K.items()}
TRON=[(6.05,'V1','V2',(46,40,34),11),(12.10,'V2','V3',(44,42,38),12),(16.25,'V3','V4',(26,38,50),13)]; DT=.56
MURO=22.42; INCL=(28.96,30.42); V={}
def tclip(n,g): k=K[n]; return float(MAPA[n](min(max(g,k[0][0]),k[-1][0])))
def clip(n):
    if n not in V:
        c=cv2.VideoCapture(f'{B}clip/{n}.mp4'); L=[]
        while True:
            ok,im=c.read()
            if not ok: break
            L.append(im)
        V[n]=L
    return V[n]
_f={}
def crudo(n,g):
    L=clip(n); s=min(tclip(n,g)*24,len(L)-1); j=int(s+1e-4); u=s-j
    if u<.07 or j+1>=len(L) or (n=='V4' and g>21.9): return L[j]
    if u>.93: return L[j+1]
    if (n,j) not in _f:
        a,b=[cv2.cvtColor(L[i],cv2.COLOR_BGR2GRAY) for i in(j,j+1)]; d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); _f.clear(); _f[n,j]=(d.calc(a,b,None),d.calc(b,a,None))
    f,q=_f[n,j]; h,w=f.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    return cv2.addWeighted(cv2.remap(L[j],X-f[...,0]*u,Y-f[...,1]*u,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),1-u,cv2.remap(L[j+1],X-q[...,0]*(1-u),Y-q[...,1]*(1-u),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),u,0)
def plano(n,g,dx=0.,v=0.):
    im=cv2.warpAffine(crudo(n,g),np.float32([[1.5,0,.25+dx],[0,1.5,.25]]),(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT_101); im=cv2.addWeighted(im,1.38,cv2.GaussianBlur(im,(0,0),1.4),-.38,0).astype(np.float32)
    return cv2.blur(im,(int(v),1)) if v>=3 else im
# la cámara se lanza hacia la derecha al pasar cada tronco
DX,TA,TB=190,.50,.55
def sale(g,tc): q=max(0,(g-(tc-TA))/TA); return -DX*q**2.2, DX*2.2*q**1.2/TA/FPS*.5
def entra(g,tc): q=min(1,(g-tc)/TB); return DX*(1-q)**2.2, DX*2.2*(1-q)**1.2/TB/FPS*.5
_t={}
def capa(tono,sem):
    """un tronco de olivo desenfocado, más ancho que el cuadro, con sus ramas"""
    if sem not in _t:
        r=np.random.default_rng(sem); tw=int(W*1.24); w=tw+2*1100; al=np.zeros((H,w),np.float32); y=np.arange(H); ruido=lambda s,a: cv2.resize(r.normal(size=(1,s)).astype(np.float32),(H,1),interpolation=cv2.INTER_CUBIC)[0]*a
        l=1100+ruido(5,46)+ruido(14,14); d=1100+tw+ruido(5,60)+ruido(14,16); X=np.arange(w)[None]; al=np.clip((X-l[:,None])/60+.5,0,1)*np.clip((d[:,None]-X)/60+.5,0,1); al=al.astype(np.float32)
        for _ in range(420):
            lado=r.choice((-1,1)); cx=(1100 if lado<0 else 1100+tw)+lado*abs(r.normal(0,430)); cy=abs(r.normal(0,230))-30; cv2.ellipse(al,(int(cx),int(cy)),(int(r.uniform(16,46)),int(r.uniform(7,17))),r.uniform(0,180),0,360,float(r.uniform(.7,1)),-1,cv2.LINE_AA)
        al=cv2.GaussianBlur(al,(0,0),20); t=cv2.resize(r.normal(size=(9,w//16)).astype(np.float32),(w,H),interpolation=cv2.INTER_CUBIC)*.34+cv2.resize(r.normal(size=(40,w//7)).astype(np.float32),(w,H),interpolation=cv2.INTER_CUBIC)*.16; borde=np.exp(-((X-1100)/260.)**2)+np.exp(-((X-1100-tw)/260.)**2)
        c=np.float32(tono)[None,None]*(np.clip(.62+t*1.3,.15,1.5)+1.25*borde)[...,None]; _t[sem]=(al,cv2.GaussianBlur(c.astype(np.float32),(0,0),9),tw)
    return _t[sem]
def tronco(o,g,tc,tono,sem):
    u=(g-(tc-DT/2))/DT
    if not 0<u<1: return o
    al,c,tw=capa(tono,sem); rec=W+tw+2*260; x=W+260-u*rec-1100; vel=rec/DT/FPS*.5; M=np.float32([[1,0,x],[0,1,0]]); k=int(vel)|1; pad=k
    M2=np.float32([[1,0,x+pad],[0,1,0]]); A=cv2.warpAffine(al,M2,(W+2*pad,H)); C=cv2.warpAffine(c*al[...,None],M2,(W+2*pad,H)); A=cv2.blur(A,(k,1))[:,pad:-pad,None]; C=cv2.blur(C,(k,1))[:,pad:-pad]; return o*(1-A)+C
def pared(o,g):
    """el muro del plano 4 sigue pasando y descubre el tejado"""
    q=(g-MURO)
    if 'muro' not in _t:
        w=cv2.resize(clip('V4')[186],(W,H),interpolation=cv2.INTER_CUBIC)[:,::-1].astype(np.float32); r=np.random.default_rng(4); y=np.arange(H); e=np.zeros(H); a=-20
        while a<H: n=int(r.uniform(58,120)); z=np.clip((np.arange(a,a+n)-a)/n,0,1); s=r.uniform(-30,30)+16*np.sqrt(np.clip(1-(2*z-1)**2,0,1)); i=np.arange(a,a+n); ok=(i>=0)&(i<H); e[i[ok]]=s[ok]; a+=n
        _t['muro']=(w,cv2.GaussianBlur(e[:,None].astype(np.float32),(0,0),4)[:,0])
    w,e=_t['muro']; vel=W*2.3; xr=W+70-q*vel; k=int(vel/FPS*.5)|1; X=np.arange(-k,W+k,dtype=np.float32)[None]; d=(xr+e)[:,None]-X; A=np.clip(d/7+.5,0,1); luz=np.exp(-np.clip(d,0,None)/46)*.9; T=cv2.warpAffine(w,np.float32([[1,0,xr-W+k],[0,1,0]]),(W+2*k,H),borderMode=cv2.BORDER_REFLECT_101)
    C=(T*1.25+luz[...,None]*np.float32((38,78,122)))*A[...,None]; A=cv2.blur(A.astype(np.float32),(k,1))[:,k:-k,None]; C=cv2.blur(C.astype(np.float32),(k,1))[:,k:-k]; return o*(1-A)+C
def alto(g):
    """la cámara, que ha subido hasta las nubes en V5, baja por el mismo cielo hasta la gente de V6"""
    u=lambda x:sm((x-INCL[0])/(INCL[1]-INCL[0])); Y=H*(1-u(g)); v=H*abs(u(g+.17/FPS)-u(g-.17/FPS))*1.5; o=plano('V6',g)
    if Y<.5: return o
    pl=plano('V5',g); n=230; m=130; T=np.vstack([pl,o]) # costura: n px por encima y m por debajo, con las nubes de los dos planos fundidas
    if 'tono' not in _t: a,b=plano('V5',29.4)[H-420:],plano('V6',29.6)[:260]; _t['tono']=(b.mean((0,1))-a.mean((0,1)))
    d=np.arange(-n,m,dtype=np.float32); w=np.clip((d+n)/(n+m),0,1); w=(w*w*(3-2*w))[:,None,None]; abajo=np.vstack([o[:n][::-1],o[:m]]); arriba=np.vstack([pl[H-n:],pl[H-m:][::-1]]); T[H-n:H+m]=arriba*(1-w)+abajo*w
    k=np.clip((np.arange(H,dtype=np.float32)-(H-620))/420,0,1)[:,None,None]*(1-np.clip((np.arange(H,dtype=np.float32)-(H-n))/n,0,1))[:,None,None]; T[:H]+=k*_t['tono']*.8
    T=T if v<3 else cv2.blur(T,(1,int(v))); return cv2.warpAffine(T,np.float32([[1,0,0],[0,1,-(H-Y)]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
def grano(o,f):
    r=np.random.default_rng(f).normal(0,2.0,(H,W)).astype(np.float32); return o+cv2.GaussianBlur(r,(0,0),.6)[...,None]*1.5
def letra(o,f):
    o=grano(o,f)   # el grano de película va en la imagen, no en la letra
    p=f'{B}l_viga/{f:05d}.png'; L=cv2.imread(p,cv2.IMREAD_UNCHANGED) if os.path.exists(p) else None
    if L is None or not L[...,3].any(): return o
    a=L[...,3:].astype(np.float32)/255; return o*(1-a)+L[...,:3].astype(np.float32)*a
def ocaso(o,g):
    """cae la tarde: el cielo baja de luz para que se lea, y el sitio vacío se queda iluminado"""
    w=so((g-29.85)/1.35)
    if w<=0: return o
    if 'oc' not in _t:
        y=np.linspace(0,1,H,dtype=np.float32); v=np.interp(y,[0,.22,.42,.60,.78,1],[.47,.52,.66,.84,.90,.70]).astype(np.float32)[:,None]; X=np.arange(W,dtype=np.float32)[None]; Y=np.arange(H,dtype=np.float32)[:,None]; lu=np.exp(-((X-757)/300)**2-((Y-800)/190)**2)*.10; vi=1-.14*np.clip(((X/W-.45)/.62)**2,0,1); G=v*vi+lu; _t['oc']=G[...,None]*np.float32((1.04,.93,.97))
    q=o*_t['oc']; q=(q-60)*1.10+58; return o*(1-w)+q*w
def cuadro(f):
    g=f/FPS
    for i,(tc,a,b,tono,s) in enumerate(TRON):
        if tc-TA<=g<tc+TB: return tronco(letra(plano(a,g,*sale(g,tc)) if g<tc else plano(b,g,*entra(g,tc)),f),g,tc,tono,s)
    if g<TRON[0][0]: return letra(plano('V1',g),f)
    if g<TRON[1][0]: return letra(plano('V2',g),f)
    if g<TRON[2][0]: return grano(plano('V3',g),f)
    if g<MURO: return grano(plano('V4',g),f)
    if g<INCL[0]:
        q=(g-MURO)/.6; o=letra(plano('V5',g,*((DX*.7*(1-q)**2.2,DX*.7*2.2*(1-q)**1.2/.6/FPS*.5) if q<1 else (0,0))),f); return pared(o,g) if g<MURO+.52 else o
    return letra(ocaso(alto(g),g),f)
def haz(f): cv2.imwrite(f'{OUT}{f:05d}.jpg',np.clip(cuadro(f),0,255).astype(np.uint8),[1,95]); return f
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); L=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)==2 else list(range(*(map(int,sys.argv[1:3]) if len(sys.argv)>2 else (0,int(FIN*FPS)))))
    for n,k in K.items():
        if any(k[0][0]-.1<=f/FPS<=k[-1][0]+.1 for f in L): clip(n)
    if any(28.4<f/FPS<31 for f in L): clip('V5'); clip('V6')
    with ProcessPoolExecutor(4) as ex: n=len(list(ex.map(haz,L,chunksize=max(1,min(10,len(L)//8)))))
    print('cuadros',n)
