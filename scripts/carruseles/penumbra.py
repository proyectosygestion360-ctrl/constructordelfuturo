# penumbra.py : da a las reglas en 3D la misma luz que la foto de la portada (sombra en diagonal, polvo y grano)
import cv2,numpy as np,sys,os
H,W=1350,1080; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)); G=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
for k in map(int,sys.argv[1:]):
    f=f'r/b{k}.png'
    if not os.path.exists(f): print('falta',k); continue
    o=cv2.imread(f,cv2.IMREAD_UNCHANGED).astype(np.float32); o=o[...,:3]/(65535. if o.max()>255 else 255.); r=np.random.default_rng(k)
    n=G(r.normal(size=(H,W)),46); n/=n.std(); d=(xx*.40+yy*.92-150+n*4)/600; s=.085+.915*sm(d); s*=1-.22*sm((np.hypot((xx-600)/760,(yy-760)/900)-.55)/.8)
    h=cv2.cvtColor(o,cv2.COLOR_BGR2HSV); reg=((h[...,0]<60)|(h[...,1]<.22)).astype(np.float32); reg=G(reg,1.2)                       # la regla recibe más luz que la pared
    v=o*s[...,None]*(.80*(1-reg)+1.03*reg)[...,None]; g=v@np.float32([.114,.587,.299]); v=np.clip(v*1.06-.012,0,None)
    p=np.zeros((H,W),np.float32)                                                                                                      # polvo en el aire
    for _ in range(70):
        x,y=int(r.normal(560,250)),int(r.normal(640,150)); q=r.uniform(.5,1.8); a=r.uniform(.12,.5)
        if 4<x<W-4 and 4<y<H-4: cv2.circle(p,(x,y),0 if q<1.1 else 1,float(a),-1,cv2.LINE_AA)
    p=G(p,.7)*(1-reg); v=v+p[...,None]*np.float32([.62,.74,.70])*.55
    v+=r.normal(0,.0052,(H,W))[...,None]; cv2.imwrite(f'r/p{k}.png',np.clip(v*255,0,255).astype(np.uint8)); print('listo',k)
