# foto.py : da vida a una imagen fija (cámara lenta, vapor, agua que cae, luz que respira, grano). Uso: foto.py <anuncio>.json  → rellena los planos que tienen "img"
import sys,json,os,numpy as np,cv2
W,H=1080,1920
def nube(rng,gw,gh,w,h):
    return cv2.resize(rng.random((gh,gw),dtype=np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
def vapor(rng,n):
    A=nube(rng,7,40,W,H*3); B=nube(rng,13,80,W,H*3); C=np.clip((A*.65+B*.35-.42)*2.4,0,1)
    return C
class Agua:
    """chorros finos de ducha, algo desenfocados: cada gota es un trazo que cae"""
    def __init__(s,rng,x0,x1,inc,n=120,color=(196,218,240)):
        s.r=rng; s.n=n; s.jx=rng.uniform(x0,x1,14); s.inc=inc; s.j=rng.integers(0,14,n); s.f=rng.uniform(0,1,n); s.v=rng.uniform(1900,2600,n); s.l=rng.uniform(18,80,n); s.b=rng.uniform(.18,1,n)**1.9; s.w=rng.choice([1,1,2,2,3],n); s.dx=rng.normal(0,9,n); s.c=np.array(color,np.float32)
    def capa(s,t):
        L=np.zeros((H,W),np.float32)
        for i in range(s.n):
            y=((s.f[i]*(H+200)+s.v[i]*t)%(H+200))-100; x=s.jx[s.j[i]]+s.dx[i]*(y/H)-s.inc*(y/H)
            x2=x+s.inc*(s.l[i]/H); y1=y-s.l[i]
            cv2.line(L,(int(x2*16),int(y1*16)),(int(x*16),int(y*16)),float(s.b[i]),int(s.w[i]),cv2.LINE_AA,4)
        L=cv2.GaussianBlur(L,(0,0),sigmaX=1.3,sigmaY=11)*1.25+.5*cv2.GaussianBlur(L,(0,0),7); return L[...,None]*s.c
def fr_(f): return f if np.isscalar(f) else f[...,None]
def ease(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def plano(A,p):
    rng=np.random.default_rng(p.get('sem',3)); im=cv2.imread(p['img']).astype(np.float32); h0,w0=im.shape[:2]; f0,f1=round(p['t0']*24),round(p['t1']*24); n=f1-f0
    if 'sat' in p:
        x0,x1,y0,y1,k=p['sat']; g=im.mean(2,keepdims=True); m=np.zeros((h0,w0,1),np.float32); m[int(y0*h0):int(y1*h0),int(x0*w0):int(x1*w0)]=1; m=cv2.GaussianBlur(m,(0,0),60)[...,None]; im=im*(1-m)+(g+(im-g)*k)*m
    if 'limpia' in p:  # quita los chorros congelados de la foto para que solo se vean los que caen
        x0=p['limpia']; q=im[:, int(x0*w0):]; op=cv2.morphologyEx(q,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31))); op=cv2.GaussianBlur(op,(0,0),14); m=np.clip(np.linspace(0,1.6,q.shape[1]),0,1)[None,:,None].astype(np.float32); d=np.clip((q-op).max(2,keepdims=True)/38,0,1); d=cv2.GaussianBlur(d,(0,0),2.2)[...,None]; im[:, int(x0*w0):]=q*(1-m*d)+op*(m*d)
    V=vapor(rng,n) if p.get('vapor') else None; G=Agua(rng,*p['agua'][:3],n=p['agua'][3]) if 'agua' in p else None; z0,z1,cx,cy=p.get('zoom',[1,1.04,.5,.5]); os.makedirs(A['b'],exist_ok=True)
    GR=[rng.normal(0,1,(H//2,W//2)).astype(np.float32) for _ in range(6)]
    if p.get('chorros'): # los chorros congelados de la foto se separan del azulejo y vuelven a caer
        s_=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA); fo=cv2.morphologyEx(s_,cv2.MORPH_OPEN,np.ones((1,27),np.uint8)); fo=cv2.GaussianBlur(fo,(0,0),5); J=np.maximum(s_-fo,0); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); m_=np.clip((yy-735)/18,0,1)*np.clip((xx-232)/16,0,1)*np.clip((866-xx)/16,0,1); m_=m_*(1-np.clip(1-np.abs(yy-1522)/46,0,1)); J=J*m_[...,None]; im=s_-J*.86; h0,w0=H,W
        ve=rng.random((H*2//24,W//3)).astype(np.float32); ve=cv2.resize(ve,(W,H*2),interpolation=cv2.INTER_CUBIC); ve=cv2.GaussianBlur(ve,(0,0),sigmaX=.8,sigmaY=7); ve=(ve-ve.min())/(ve.max()-ve.min()); v2=rng.random((H*2//9,W//3)).astype(np.float32); v2=cv2.resize(v2,(W,H*2),interpolation=cv2.INTER_CUBIC); v2=np.clip((v2-.62)*3,0,1)
    im0=im
    for k in range(n):
        t=k/24; u=k/max(1,n-1)
        if p.get('chorros'):
            d1=int(2300*t)%(H); d2=int(2650*t)%(H); A1=np.roll(ve,d1,0)[:H]; A2=np.roll(v2,d2,0)[:H]; on=np.clip((t-p.get('abre',0))/.5,0,1); fr=np.clip((H*1.0*((t-p.get('abre',0))/.42)+700-yy)/90,0,1) if t-p.get('abre',0)<.6 else 1.; im=im0+J*((.35+1.5*A1**1.3)[...,None]*fr_(fr))+(m_*A2*np.clip(J.max(2)/14,0,1)*70*(fr if np.isscalar(fr) else fr))[...,None]*np.float32([.97,.99,1.])
        k=k; z=z0+(z1-z0)*(u if p.get('lineal',1) else ease(u)); y_=0
        if 'agarra' in p: a=p['agarra']; e=np.exp(-9*t); z+=a*e; y_=-14*a/.02*e*np.sin(26*t)*.35
        cw=w0/z; ch=cw*16/9
        if ch>h0/z: ch=h0/z; cw=ch*9/16
        x=np.clip(cx*w0-cw/2,0,w0-cw); y=np.clip(cy*h0-ch/2+y_,0,h0-ch); M=np.float32([[W/cw,0,-x*W/cw],[0,H/ch,-y*H/ch]]); o=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_AREA if cw>W else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        if p.get('luz'):  # la luz de la ventana respira
            X=np.linspace(0,1,W)[None,:]; Y=np.linspace(0,1,H)[:,None]; c=.15+.75*u; g=np.exp(-((X-c+.35*(Y-.6))**2)/.06)*np.clip(1.2-abs(Y-.62)*1.6,0,1); o=o*(1+p['luz']*g[...,None].astype(np.float32))
        if V is not None:
            s=int((H*2-1)-70*t)%(H*2); v=V[s:s+H] if s+H<=V.shape[0] else V[:H]; o=o+(np.float32([205,220,232])-o)*(v[...,None]*p['vapor'])
        if G is not None: L=G.capa(t); o=o+L*(1-o/300)*1.0
        if p.get('baja'): b_=p['baja']; o=np.vstack([o[:b_][::-1],o[:H-b_]])
        g=cv2.resize(GR[k%6],(W,H),interpolation=cv2.INTER_LINEAR); o=o+g[...,None]*p.get('grano',2.2); cv2.imwrite(f"{A['b']}{f0+k:05d}.jpg",np.clip(o,0,255).astype(np.uint8),[1,95])
    return f0,f1
if __name__=='__main__':
    A=json.load(open(sys.argv[1])); cv2.setNumThreads(2)
    from concurrent.futures import ProcessPoolExecutor
    P=[p for p in A['planos'] if 'img' in p]
    with ProcessPoolExecutor(3) as ex: print(list(ex.map(plano,[A]*len(P),P)))
