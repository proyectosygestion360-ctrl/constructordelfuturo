# alex.py : «¿Qué es el club?» · Alex sale a recibirte por una puerta en arco abierta en una pared de cal
import cv2,numpy as np
K=2; W,H=1080*K,1350*K; G=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s*K); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)/K; sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def arco(cx,r,sp): return np.where(yy<sp,np.sqrt((xx-cx)**2+(yy-sp)**2)-r,np.abs(xx-cx)-r)
aa=lambda d:np.clip(.5-d*K/1.4,0,1)
rn=np.random.default_rng(7); def_=lambda s,a:G(rn.normal(size=(H,W)),s)*s*K*3.5*a
tx=def_(1.1,.0045)+def_(5,.0035)+def_(26,.004)
cx,r,sp=540,356,866; bx,br,bs=498,318,876; d=arco(cx,r,sp); b=arco(bx,br,bs); fr=aa(d); ba=aa(b)
# pared: cal al sol, luz de arriba a la izquierda
luz=1-.055*sm((xx-200)/1000)-.05*sm((yy-500)/900)+.012*np.cos((xx+yy)/420); pared=np.float32([.925,.945,.957])*(luz+tx)[...,None]
# canto del arco: el lado derecho recibe el sol, la parte de arriba queda en sombra
nx=np.where(yy<sp,-(xx-cx)/r,-np.sign(xx-cx)); ny=np.where(yy<sp,-(yy-sp)/r,0); s=np.clip(nx*-.72+ny*-.55,0,1); canto=np.float32([.80,.86,.90])*(.70+.40*s+tx*1.3)[...,None]; reb=np.clip(1-(d-b*0+0)/1,0,1); canto=canto*(1-.10*sm((yy-700)/600))[...,None]*np.float32([.93,.965,1.0])
# dentro: pared color barro con la sombra del arco
barro=np.float32([.225,.335,.770])*(.96+.16*sm((xx-250)/600)-.10*sm((yy-900)/500)+tx*1.5)[...,None]; som=G(aa(arco(cx+92,r,sp+104)),9); barro*=(.60+.40*som)[...,None]
o=pared*(1-fr[...,None])+(canto*(1-ba[...,None])+barro*ba[...,None])*fr[...,None]
# arista: un filo de luz fino en el borde de la pared
fi=np.exp(-(d/1.6)**2)*np.clip((xx-430)/500,0,1); o=o+fi[...,None]*.05
# Alex
P=cv2.imread('../alex/alex-avatar.webp',-1).astype(np.float32)/255; esc=.90*K; w=round(P.shape[1]*esc); h=round(P.shape[0]*esc); p=cv2.resize(P,(w,h),interpolation=cv2.INTER_CUBIC); c=np.clip(p[...,:3]+(p[...,:3]-cv2.GaussianBlur(p[...,:3],(0,0),1.6))*.55,0,1); t=np.clip(p[...,3]*1.08-.05,0,1); X=round(538*K-w*.485); Y=round(566*K)
def pon(o,x,m): x0,y0=max(0,X),max(0,Y); x1,y1=min(W,X+w),min(H,Y+h); s=x[y0-Y:y1-Y,x0-X:x1-X]; q=m[y0-Y:y1-Y,x0-X:x1-X,None]; o[y0:y1,x0:x1]=o[y0:y1,x0:x1]*(1-q)+s*q
def sil(dx,dy): return cv2.warpAffine(t,np.float32([[1,0,X+dx*K],[0,1,Y+dy*K]]),(W,H))
o*=(1-.34*G(sil(46,40),26))[...,None]; o*=(1-.20*G(sil(12,12),8))[...,None]; pon(o,c,t)
o=cv2.resize(np.clip(o,0,1),(1080,1350),interpolation=cv2.INTER_AREA); cv2.imwrite('fon2/01.png',np.clip(o*255+np.random.default_rng(3).normal(0,.6,o.shape),0,255).astype(np.uint8))
