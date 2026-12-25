# capas.py : encuadre nuevo de cada foto y lo que va por delante del título (dedos, cartera, puerta, cabeza, casco)
import cv2,numpy as np
W,H=1080,1350; G=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s); hsv=lambda x:cv2.cvtColor(x.astype(np.float32),cv2.COLOR_BGR2HSV); R=lambda f:cv2.imread(f).astype(np.float32)/255
def enc(x,z=1.,dx=0,dy=0): # tamaño y desplazamiento, rellenando con el propio fondo
    w=round(W*z); h=round(x.shape[0]*w/x.shape[1]); s=cv2.resize(x,(w,h),interpolation=cv2.INTER_AREA if w<x.shape[1] else cv2.INTER_LANCZOS4); X=round((W-w)/2+dx); Y=round(dy); t,l,b,r=max(0,Y),max(0,X),max(0,H-Y-h),max(0,W-X-w); o=cv2.copyMakeBorder(s,t,b,l,r,cv2.BORDER_REFLECT_101)[max(0,-Y):,max(0,-X):][:H,:W]
    if t+l+b+r: m=np.ones((H,W),np.float32); m[t:H-b,l:W-r]=0; m=G(m,14)[...,None]; o=o*(1-m)+G(o,20)*m
    return np.clip(o,0,1)
def sal(n,x,a=None):
    cv2.imwrite(f'fon2/{n:02d}.png',np.clip(x*255+np.random.default_rng(n).normal(0,.6,x.shape),0,255).astype(np.uint8))
    if a is not None: cv2.imwrite(f'fg/{n:02d}.png',np.dstack([np.clip(x*255,0,255),np.clip(a*255,0,255)]).astype(np.uint8))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); p=lambda n:cv2.imread(f'img/{n}.png').astype(np.float32)/255
import sys; Q=set(map(int,sys.argv[1:])) or set(range(2,13))
if 2 in Q: sal(2,enc(p('2'),1.0,4,79))
if 3 in Q: sal(3,enc(R('fon/03.png'),1.19,-20,-259))
if 4 in Q:
    x=enc(R('fon/04.png'),1.14,-12,-189); h=hsv(x); az=np.clip((h[...,0]-192)/8,0,1)*np.clip((h[...,1]-.36)/.12,0,1)*np.clip((h[...,2]-.30)/.1,0,1); a=G(1-az,.8); a[:330]=0; sal(4,x,np.clip(a*1.25-.12,0,1))
if 5 in Q:
    x=enc(p('5b'),1.08,0,-114); v=x.max(2); m=(v>.105).astype(np.uint8); m[:330]=0; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9,9))); n,lb,st,_=cv2.connectedComponentsWithStats(m); m=(lb==1+np.argmax(st[1:,4])).astype(np.uint8); m[620:]=1; ct,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); q=np.zeros_like(m); cv2.drawContours(q,ct,-1,1,-1); q[:462]=m[:462]; m=q; sal(5,x,np.clip(G(m,1.0)*1.3-.15,0,1))
if 6 in Q:
    x=R('v6.png'); D=133; y0,y1,x0,x1=718,1182,112,372; pt=x[y0:y1,x0:x1].copy(); tapa=x[y0:y1,x0+330:x1+330].copy(); w=np.zeros((H,W),np.float32); w[y0+8:y1-8,x0+8:x1-8]=1; w=G(w,5)[...,None]; b=x.copy(); b[y0:y1,x0:x1]=tapa; x2=x*(1-w)+b*w   # la puerta sube: el hueco se tapa con la misma pared
    b=x2.copy(); b[y0-D:y1-D,x0:x1]=pt; w=np.zeros((H,W),np.float32); w[y0-D+8:y1-D-8,x0+8:x1-8]=1; w=G(w,5)[...,None]; x=x2*(1-w)+b*w; m=np.zeros((H,W),np.float32); cv2.fillPoly(m,[np.int32([[138,733],[330,733],[330,1114],[342,1114],[342,1126],[130,1126],[130,1112],[138,1112]])-np.int32([0,D])],1); sal(6,x,G(m,.7))
if 7 in Q: sal(7,enc(R('fon/07.png'),1.0,0,-40))
if 8 in Q:
    from tinte import tinte
    sal(8,tinte(enc(p('8'),1.10,0,-70),-25,15,1.02))
if 9 in Q:
    x=enc(R('fon/09.png'),1.085,0,-114); s=G(x,30); d=np.sqrt(((x-np.stack([np.interp(np.arange(H),np.arange(0,H),np.median(x[:, :120,c],1)) for c in range(3)],-1)[:,None])**2).sum(2)); a=np.clip((d-.075)/.07,0,1); q=(a>.5).astype(np.uint8); q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(15,15))); n,lb,st,_=cv2.connectedComponentsWithStats(q); q=np.isin(lb,[j for j in range(1,n) if st[j,4]>9000]).astype(np.uint8); ct,_=cv2.findContours(q,0,2); f=np.zeros_like(q); cv2.drawContours(f,ct,-1,1,-1); a=np.maximum(a*cv2.dilate(f,np.ones((7,7))),cv2.erode(f,np.ones((5,5)))); a[:350]=0; a[700:]=0; sal(9,x,G(a,.7))
if 10 in Q: sal(10,enc(p('10'),1.0,0,44))
if 11 in Q: sal(11,enc(p('11'),1.05,8,-60))
if 12 in Q:
    x=enc(R('fon/12.png'),1.14,-44,-189); h=hsv(x); a=np.clip((h[...,1]-.16)/.14,0,1); a[:400]=0; a[690:]=0; a[:, :240]=0; a[:,612:]=0; q=(a>.5).astype(np.uint8); q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(25,25))); ct,_=cv2.findContours(q,0,2); f=np.zeros_like(q); cv2.drawContours(f,[max(ct,key=cv2.contourArea)],-1,1,-1); sal(12,x,G(np.maximum(a*cv2.dilate(f,np.ones((5,5))),cv2.erode(f,np.ones((3,3)))),.7))
