# base9.py anuncio.json : corta los clips verticales de Muse, los sube a 1080x1920 y numera los fotogramas (24 por segundo)
import sys,json,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
cv2.setNumThreads(1); A=json.load(open(sys.argv[1])); OUT=A['b']; os.makedirs(OUT,exist_ok=True)
_fl={}
def inter(a,b,u):
    """fotograma intermedio siguiendo el movimiento (para la cámara lenta)"""
    k=id(a)
    if k not in _fl:
        ga,gb=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in(a,b)]; d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); _fl.clear(); _fl[k]=(d.calc(ga,gb,None),d.calc(gb,ga,None))
    f,g=_fl[k]; h,w=a.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    A=cv2.remap(a,X-f[...,0]*u,Y-f[...,1]*u,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); B=cv2.remap(b,X-g[...,0]*(1-u),Y-g[...,1]*(1-u),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(A,1-u,B,u,0)
def corta(i):
    p=A['planos'][i]; f0,f1=round(p['t0']*24),round(p['t1']*24); n=f1-f0; c=cv2.VideoCapture(p['clip']); fps=c.get(5); T=[]
    while True:
        ok,im=c.read()
        if not ok: break
        T.append(im)
    v=p.get('vel',1.); z0,z1=p.get('zoom',[1,1])[:2]; cx,cy=(p.get('zoom',[1,1,.5,.5])+[.5,.5])[2:4]
    for k in range(n):
        s=(p['ini']+k/24*v)*fps; j=min(int(s+1e-6),len(T)-1); im=T[j]; fr=s-j
        if p.get('mezcla') and fr>.02 and j+1<len(T): im=inter(T[j],T[j+1],fr)
        h,w=im.shape[:2]; z=z0+(z1-z0)*k/max(1,n-1)
        cw=w/z; ch=cw*16/9
        if ch>h/z: ch=h/z; cw=ch*9/16
        x=np.clip(cx*w-cw/2,0,w-cw); y=np.clip(cy*h-ch/2,0,h-ch); M=np.float32([[1080/cw,0,-x*1080/cw],[0,1920/ch,-y*1920/ch]])
        im=cv2.warpAffine(im,M,(1080,1920),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE); bl=cv2.GaussianBlur(im,(0,0),1.35); im=cv2.addWeighted(im,1.6,bl,-.6,0)
        if 'baja' in p:
            e=min(1.,s/7.); e=e*e*(3-2*e); d=int(round(p['baja']*e)); y0=im[4:44] if s>=7 else cv2.warpAffine(T[7],M,(1080,1920),flags=cv2.INTER_LINEAR)[4:44]; q=y0.mean(0,keepdims=True).astype(np.float32); q=cv2.GaussianBlur(q,(0,0),sigmaX=40,sigmaY=1)
            if s<2: im=cv2.warpAffine(im,np.float32([[1.05,0,-27],[0,1.05,-96]]),(1080,1920),flags=cv2.INTER_LINEAR)
            if d>0:
                im=np.vstack([np.repeat(q,d,0).astype(np.uint8),im[:-d]])
                if s>=7: y=np.s_[max(0,d-60):d+60]; im[y]=cv2.GaussianBlur(im[y],(0,0),14)
        if 'sube' in p: # la cámara sube despacio (deja sitio al rótulo por encima de la cabeza): [desde, hasta, píxeles]
            sa,sb,sv=p['sube']; e=min(1.,max(0.,((f0+k)/24-sa)/(sb-sa))); d=int(round(sv*e*e*(3-2*e)))
            if d>0: q=cv2.GaussianBlur(im[2:26].mean(0,keepdims=True).astype(np.float32),(0,0),sigmaX=30,sigmaY=1); im=np.vstack([np.repeat(q,d,0).astype(np.uint8),im[:-d]]); y=np.s_[max(0,d-46):d+46]; im[y]=cv2.GaussianBlur(im[y],(0,0),12)
        cv2.imwrite(f'{OUT}/{f0+k:05d}.jpg',im,[1,95])
    return p['clip'],f0,f1,len(T),round(fps,2)
if __name__=='__main__':
    ix=[i for i in ([int(a) for a in sys.argv[2:]] or range(len(A['planos']))) if 'clip' in A['planos'][i]]
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(corta,ix): print(*r)
