# color.py : portadas nuevas sin gastar más: recorta la hoja de personas, pinta paredes y pone a Alex bajo el arco
import cv2,numpy as np
W,H=1080,1350; G=lambda m,s:cv2.GaussianBlur(m,(0,0),s)
lab=lambda x:cv2.cvtColor(x.astype(np.float32),cv2.COLOR_BGR2LAB); bgr=lambda x:np.clip(cv2.cvtColor(x.astype(np.float32),cv2.COLOR_LAB2BGR),0,1)
def sal(n,x): cv2.imwrite(f'fon/{n:02d}.png',np.clip(x*255+np.random.default_rng(n).normal(0,.6,x.shape),0,255).astype(np.uint8))
def nit(x,a=.55,s=1.1): return np.clip(x+(x-G(x,s))*a,0,1)
# ── personas: cada cuarto de la hoja, sin la raya, a tamaño de portada
g=cv2.imread('img/gente.png').astype(np.float32)/255; h,w=g.shape[:2]; cx,cy=w//2,h//2; m=14
Q={'maestro':g[0:cy-m,0:cx-m],'pareja':g[0:cy-m,cx+m:],'valla':g[cy+m:,0:cx-m],'manos':g[cy+m:,cx+m:]}
def pon(q,dy=0,z=1.0,dx=0):
    k=max(W/q.shape[1],H/q.shape[0])*z; s=nit(cv2.resize(q,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4)); y0=int((s.shape[0]-H)*1.0)-dy; x0=int((s.shape[1]-W)/2)-dx; t=max(0,-y0); l=max(0,-x0); r=max(0,x0+W-s.shape[1]); b=max(0,y0+H-s.shape[0])
    if t+l+r+b: s=cv2.copyMakeBorder(s,t,b,l,r,cv2.BORDER_REFLECT_101)
    y0+=t; x0+=l; return np.clip(s[y0:y0+H,x0:x0+W],0,1)
if __name__=='__main__':
    sal(12,pon(Q['maestro'])); sal(7,pon(Q['pareja'])); sal(9,pon(Q['valla'])); sal(4,pon(Q['manos']))
    # ── 6: pared de cal y persiana verde
    x=cv2.imread('v6.png').astype(np.float32)/255; sal(6,x)
