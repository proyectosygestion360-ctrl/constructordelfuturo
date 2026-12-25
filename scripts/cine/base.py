# base.py plan.json : corta cada plano, lo limpia si hace falta, lo sube a 1080p y numera los fotogramas a 24 por segundo
import sys,json,subprocess,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
cv2.setNumThreads(1)
P=json.load(open(sys.argv[1])); D=P['dir']; OUT=P['b']; os.makedirs(OUT,exist_ok=True); solo=sys.argv[2:] 
_ref={}
def limpia_vestido(im,t):
    """la gota salpicaba en rosa: se trae ese trozo de tela de un cuadro limpio, movido igual que la cámara"""
    if not 1.2<t<2.95: return im
    A=_ref['v']; g=lambda q:cv2.cvtColor(q,cv2.COLOR_BGR2GRAY)[380:700,360:800]; M=np.float32([[1,0,0],[0,1,0]]); ms=np.full((320,440),255,np.uint8); ms[150:300,270:400]=0
    _,M=cv2.findTransformECC(g(im),g(A),M,cv2.MOTION_AFFINE,(3,60,1e-5),ms,5); M[0,2]+=360-M[0,0]*360-M[0,1]*380; M[1,2]+=380-M[1,0]*360-M[1,1]*380
    B=cv2.warpAffine(A,M,(1280,720),flags=cv2.INTER_LANCZOS4|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE); a=np.zeros((720,1280),np.float32); cv2.ellipse(a,(688,606),(44,52),0,0,360,1,-1); a=cv2.GaussianBlur(a,(0,0),7)[...,None]
    return (B*a+im*(1-a)).astype(np.uint8)
def limpia_mota(im,t):
    i=(t-3.5)*24
    if i<10.6: return im
    x0,x1,y0,y1=636,710,198,int(np.interp(i,[11,12,13,14,15],[229,245,262,277,284])); F=im.astype(np.float32); izq=cv2.GaussianBlur(F[y0:y1,x0-12:x0].mean(1,keepdims=True),(1,9),3).reshape(-1,1,3); der=cv2.GaussianBlur(F[y0:y1,x1:x1+8].mean(1,keepdims=True),(1,9),3).reshape(-1,1,3)
    u=np.linspace(0,1,x1-x0)[None,:,None]; q=izq*(1-u)+der*u+np.random.default_rng(int(t*24)).normal(0,1.1,(y1-y0,x1-x0,1)); a=np.zeros((y1-y0,x1-x0),np.float32); a[6:-3,8:-8]=1; a=cv2.GaussianBlur(a,(0,0),2.2 if y1<284 else 4)[...,None]
    im=im.copy(); im[y0:y1,x0:x1]=np.clip(q*a+F[y0:y1,x0:x1]*(1-a),0,255).astype(np.uint8); return im
def mancha_techo():
    c=cv2.VideoCapture(os.path.join(D,'v1.mp4')); fs=[c.read()[1] for _ in range(8)]; A=np.median(np.stack(fs),0).astype(np.float32)[2:74,515:785]; A=cv2.medianBlur(A.astype(np.uint8),9).astype(np.float32); h,w=A.shape[:2]
    fondo=np.stack([np.linspace(A[:,:10,k].mean(),A[:,-10:,k].mean(),w) for k in range(3)],1)[None]; R=A/fondo; yy,xx=np.mgrid[0:h,0:w]; d=((xx-w/2+0)/116)**2+((yy-36)/27)**2; r=np.random.default_rng(3); bor=cv2.GaussianBlur(r.normal(size=(h,w)).astype(np.float32),(0,0),3); bor/=bor.std(); a=np.clip((1.04+.05*bor-d)*7,0,1); a=cv2.GaussianBlur(a.astype(np.float32),(0,0),.9); return np.minimum(R,1.02),a
def limpia_techo(im,t):
    """el techo aún tiene la mancha de la gotera y la llana se la lleva"""
    if t>1.5: return im
    if 'm' not in _ref: _ref['m']=mancha_techo()
    R,a=_ref['m']; h,w=a.shape; x0,y0=505,8; F=im.astype(np.float32); z=F[y0:y0+h,x0:x0+w]; b,g,r=z[...,0],z[...,1],z[...,2]; techo=cv2.GaussianBlur((((r-b)>48)&(r>188)&(g>140)).astype(np.float32),(0,0),1.0); xb=np.interp(t,[.40,.62,.90,1.12,1.3],[x0-20,x0+52,x0+118,x0+215,x0+310]); xx=np.arange(x0,x0+w)[None]; av=np.clip((xx-xb+6*np.sin(np.arange(h)[:,None]*.5))/16,0,1); m=(a*techo*av)[...,None]
    im=im.copy(); im[y0:y0+h,x0:x0+w]=np.clip(z*(1-m)+z*(R*.93+.0)*m,0,255).astype(np.uint8); return im
def limpia_amanece(im,t):
    """el plano arranca todavía con la luz de la tormenta y se va abriendo"""
    k=1-np.clip((t-.3)/2.1,0,1); k=k*k*(3-2*k)
    if k<=0: return im
    F=im.astype(np.float32)/255; Y=F.mean(2,keepdims=True); G=(F*.45+Y*.55)*np.float32([1.02,.86,.74]); G=np.where(G>.55,.55+(G-.55)*.45,G); return np.clip((F*(1-.80*k)+G*.80*k)*255,0,255).astype(np.uint8)
L=dict(vestido=limpia_vestido,mota=limpia_mota,techo=limpia_techo,amanece=limpia_amanece)
def corta(i):
    p=P['planos'][i]; f0=round(p['t0']*24); f1=round(p['t1']*24); n=f1-f0; v=p.get('vel',1.); c=cv2.VideoCapture(os.path.join(D,p['clip'])); fps=c.get(5); todos=[]
    while True:
        ok,im=c.read()
        if not ok: break
        todos.append(im)
    if p.get('limpia')=='vestido': _ref['v']=todos[27]
    cr=p.get('zoom') # [escala_ini, escala_fin, cx, cy] encuadre propio
    for k in range(n):
        s=(p['ini']+k/24*v)*fps
        if p.get('vaiven') and s>len(todos)-2: s=2*(len(todos)-2)-s
        j=min(int(s+1e-6),len(todos)-1); im=todos[j]; fr=s-j
        if v!=1. and fr>.02 and j+1<len(todos) and p.get('mezcla'): im=cv2.addWeighted(im,1-fr,todos[j+1],fr,0)
        if p.get('limpia'): im=L[p['limpia']](im,s/fps)
        if cr:
            z=cr[0]+(cr[1]-cr[0])*k/max(1,n-1); h,w=im.shape[:2]; cw,ch=w/z,h/z; x=np.clip(cr[2]*w-cw/2,0,w-cw); y=np.clip(cr[3]*h-ch/2,0,h-ch); M=np.float32([[1920/cw,0,-x*1920/cw],[0,1080/ch,-y*1080/ch]]); im=cv2.warpAffine(im,M,(1920,1080),flags=cv2.INTER_LANCZOS4)
        else: im=cv2.resize(im,(1920,1080),interpolation=cv2.INTER_LANCZOS4)
        bl=cv2.GaussianBlur(im,(0,0),1.3); im=cv2.addWeighted(im,1.62,bl,-.62,0)
        cv2.imwrite(f'{OUT}/{f0+k:05d}.jpg',im,[1,95])
    return p['clip'],f0,f1,len(todos),round(fps,2),'último cuadro usado %.2f s'%((p['ini']+(n-1)/24*v))
if __name__=='__main__':
    ix=[i for i,p in enumerate(P['planos']) if not solo or p['id'] in solo]
    with ProcessPoolExecutor(3) as ex:
        for r in ex.map(corta,ix): print(*r)
    if not solo:
        f=sum(round(p['t1']*24)-round(p['t0']*24) for p in P['planos']); print('cuadros',f,len(os.listdir(OUT)))
