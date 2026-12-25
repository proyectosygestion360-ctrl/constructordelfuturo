# junta los planos 3D en orden, los sube a 1080p y da un poco de aire al casco de Alex en F
import cv2,os,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor
cv2.setNumThreads(1); S=os.path.dirname(os.path.abspath(__file__)); OUT=S+'/b3'; os.makedirs(OUT,exist_ok=True)
def fuente(f):
    if f<187: return f'{S}/f3d/{f:05d}.jpg'                       # A: del muro a la casa
    if f<347: return f'{S}/f3d/{905+f-187:05d}.jpg'               # D: COMPETENCIA
    return f'{S}/f3d2/{f:05d}.jpg'                                # E, F, G, H
def haz(f):
    p=fuente(f)
    if not os.path.exists(p): return f
    im=cv2.imread(p); t=f/25
    if 547<=f<600: # F: baja el cuadro para que el casco no toque el borde
        k=min(1,(f-547)/9); k=k*k*(3-2*k); dy=int(round(26*k)); 
        if dy:
            fila=im[0].astype(np.float32); m=cv2.dilate((fila[:,2]>95).astype(np.uint8)[None],np.ones((1,25)))[0]>0; x=np.arange(len(fila))
            for c in range(3): fila[:,c]=np.interp(x,x[~m],fila[~m,c])
            fila=cv2.GaussianBlur(fila[None],(41,1),12); im=np.vstack([np.repeat(fila,dy,0).astype(np.uint8),im[:-dy]])
    im=cv2.resize(im,(1920,1080),interpolation=cv2.INTER_LANCZOS4); bl=cv2.GaussianBlur(im,(0,0),1.3); im=cv2.addWeighted(im,1.55,bl,-.55,0); cv2.imwrite(f'{OUT}/{f:05d}.jpg',im,[1,95]); return None
if __name__=='__main__':
    a,b=(int(x) for x in sys.argv[1:3])
    with ProcessPoolExecutor(3) as ex: fal=[x for x in ex.map(haz,range(a,b),chunksize=8) if x is not None]
    print('faltan',len(fal),fal[:3])
