# arcos.py : una pared de cal con arcos. Detrás de cada uno, una parte del club.
import cv2,numpy as np
K=2; W,H=1080*K,1350*K; G=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s*K); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)/K; sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1)); aa=lambda d:np.clip(.5-d*K/1.4,0,1)
def tex(s):
    rn=np.random.default_rng(s); f=lambda q,a:G(rn.normal(size=(H,W)),q)*q*K*3.5*a; return f(1.1,.0045)+f(5,.0035)+f(26,.004)
arco=lambda cx,r,sp,yb:np.maximum(np.where(yy<sp,np.hypot(xx-cx,yy-sp)-r,np.abs(xx-cx)-r),yy-yb)
def pared(t): return np.float32([.925,.945,.957])*(1-.055*sm((xx-200)/1000)-.05*sm((yy-500)/900)+.012*np.cos((xx+yy)/420)+t)[...,None]
def foto(f,cx,cy,an,x0,x1,mir=0): # foto f: la franja x0..x1 (0-1) ocupa «an» puntos de ancho, centrada en cx,cy
    I=cv2.imread(f).astype(np.float32)/255; I=I[:,::-1] if mir else I; h,w=I.shape[:2]; e=an*K/((x1-x0)*w); return I,e,cx*K-(x0+x1)/2*w*e,cy
def pon(f,cx,cyfoto,cypag,an,x0,x1): # punto (x medio, cyfoto) de la foto cae en (cx, cypag)
    I=cv2.imread(f).astype(np.float32)/255; h,w=I.shape[:2]; e=an*K/((x1-x0)*w); M=np.float32([[e,0,cx*K-(x0+x1)/2*w*e],[0,e,cypag*K-cyfoto*h*e]]); return cv2.warpAffine(I,M,(W,H),flags=cv2.INTER_AREA if e<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def puerta(o,t,cx,r,sp,yb,X,som=.38):
    q=r/398; d=arco(cx,r,sp,yb); b=arco(cx-46*q,r*.8945,sp+11*q,yb-30*q); fr=aa(d); ba=aa(b)
    nx=np.where(yy<sp,-(xx-cx)/r,-np.sign(xx-cx)); ny=np.where(yy<sp,-(yy-sp)/r,0); s=np.clip(nx*-.72+ny*-.55,0,1); canto=np.float32([.80,.86,.90])*(.70+.40*s+t*1.3)[...,None]*(1-.10*sm((yy-700)/600))[...,None]*np.float32([.93,.965,1.])
    rep=sm((yy-(yb-31*q))/2.)*(np.abs(xx-cx)<r); canto=canto*(1-rep[...,None])+np.float32([.86,.905,.935])*(1.02+t)[...,None]*rep[...,None]      # el alféizar, al sol
    luz=G(aa(arco(cx+84*q,r*1.0,sp+96*q,yb+900)),10); X=X*((1-som)+som*luz+.02)[...,None]
    o=o*(1-fr[...,None])+(canto*(1-ba[...,None])+X*ba[...,None])*fr[...,None]
    f=np.exp(-(d/1.6)**2)*np.clip((xx-cx+110)/500,0,1); o=o+f[...,None]*.05
    ab=np.exp(-((yy-yb-9*q)/(11*q))**2)*(yy>yb)*sm((r+6-np.abs(xx-cx))/12); return o*(1-.10*ab)[...,None]
def sal(n,o,s): o=cv2.resize(np.clip(o,0,1),(1080,1350),interpolation=cv2.INTER_AREA); cv2.imwrite(n,np.clip(o*255+np.random.default_rng(s).normal(0,.6,o.shape),0,255).astype(np.uint8))
P='../port/'; R,SP,YB=398,806,1130
if __name__=='__main__':
    import sys; Q=sys.argv[1:] or ['2','3','4','5','6']
    if '2' in Q: t=tex(11); sal('r/c2.png',puerta(pared(t),t,540,R,SP,YB,pon(P+'fon/04.png',500,.58,800,800,.02,.98)),1)
    if '3' in Q: t=tex(12); sal('r/c3.png',puerta(pared(t),t,540,R,SP,YB,pon(P+'fon2/08.png',500,.745,820,770,.05,.95)*1.12),2)
    if '4' in Q: t=tex(13); sal('r/c4.png',puerta(pared(t),t,540,R,SP,YB,pon(P+'img/2.png',500,.60,812,960,.06,.94)),3)
    if '5' in Q: t=tex(14); sal('r/c5.png',puerta(pared(t),t,540,R,SP,YB,pon(P+'img/11.png',500,.70,870,880,.12,.90)*1.12,.22),4)
    if '6' in Q: t=tex(15); o=puerta(pared(t),t,292,192,716,1016,pon(P+'fon/04.png',272,.55,760,414,.08,.92)); o=puerta(o,t,788,192,716,1016,pon(P+'img/11.png',768,.69,842,434,.18,.84)*1.12,.22); sal('r/c6.png',o,5)
