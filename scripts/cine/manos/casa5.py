# casa5.py : las cinco paredes, convertidas en bloques, hacen una casa que se lee. Después se abre y detrás están las dos manos.
import cv2,numpy as np
from relevo import *
from oficios import B
sua=lambda x:(lambda x:x*x*x*(x*(6*x-15)+10))(float(min(1.,max(0.,x)))); FIN=30.0
G=14; XM=960; AN=479; AL=210; Y2=690; Y1=Y2-AL-G; YR=Y1-G        # hueco, eje, ancho y alto de bloque, filas y alero
AB,CL=17.20,18.75                                                    # se abre la casa · palmada
# bloque: rectángulo en la casa, trozo de pared que enseña (centro y ancho a 1280×720), segundo en que cae y segundo en que se nombra
VO1=15.0-.16; D={'H5':(XM+G/2,Y2,(648,379,770),13.125,VO1+1.36),'H4':(XM-G/2-AN,Y2,(708,398,880),13.4375,VO1+.96),'H3':(XM+G/2,Y1,(645,346,730),13.75,VO1+.80),'H2':(XM-G/2-AN,Y1,(776,371,1010),14.0625,VO1+.52),'H1':(None,None,(746,204,1120/.505),14.375,VO1+.16)}
TW,TH=1120,338 # tejado
_q={}
def redondo(w,h,r,ss=3):
    m=np.zeros((h*ss,w*ss),np.uint8); r*=ss; cv2.rectangle(m,(r,0),(w*ss-r-1,h*ss-1),255,-1); cv2.rectangle(m,(0,r),(w*ss-1,h*ss-r-1),255,-1)
    for x,y in((r,r),(w*ss-r-1,r),(r,h*ss-r-1),(w*ss-r-1,h*ss-r-1)): cv2.circle(m,(x,y),r,255,-1)
    return cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def triang(w,h,r,ss=3):
    P=np.float32([(w/2,0),(w,h),(0,h)])*ss; m=np.zeros((h*ss,w*ss),np.uint8); c=P.mean(0); a,b,cc=[np.linalg.norm(P[i]-P[j]) for i,j in((1,2),(0,2),(0,1))]; s=(a+b+cc)/2; ri=np.sqrt((s-a)*(s-b)*(s-cc)/s); I=(a*P[0]+b*P[1]+cc*P[2])/(a+b+cc); k=1-r*ss/ri; Q=I+(P-I)*k; cv2.fillConvexPoly(m,np.int32(np.round(Q)),255); q=2*r*ss+1; m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(q,q))); return cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def tex(k,w,h,R):
    """trozo de la pared a tamaño w×h; si se sale de la pared, sigue la misma pared sin letras"""
    cx,cy,an=R; e=w/an; P=cv2.imread(f'{B}lamina_{k}.png'); Z=cv2.imread(f'{B}plato_{k}.png'); f=max(1,int(np.ceil(1/e/1.2))); s=max(0,.42*(1/e-1)); bb=(lambda x: cv2.GaussianBlur(x,(0,0),s)) if s>.25 else (lambda x:x); M=np.float32([[e,0,w/2-cx*e],[0,e,h/2-cy*e]]); T=cv2.warpAffine(bb(Z),M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101).astype(np.float32); U=cv2.warpAffine(bb(P),M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    x=(np.arange(w)-w/2)/e+cx; y=(np.arange(h)-h/2)/e+cy; d=(np.clip(x/10,0,1)*np.clip((1279-x)/10,0,1)).astype(np.float32)[None]*(np.clip(y/10,0,1)*np.clip((719-y)/10,0,1)).astype(np.float32)[:,None]; return T*(1-d[...,None])+U*d[...,None]
ES=1.4; PRO=11 # detalle de sobra para la cámara · grosor del bloque
def bloque(k):
    """un bloque macizo: cara con su pared, canto iluminado y grosor"""
    if k in _q: return _q[k]
    w,h=(TW,TH) if k=='H1' else (AN,AL); w,h=int(w*ES),int(h*ES); r=int(20*ES); m=triang(w,h,int(16*ES)) if k=='H1' else redondo(w,h,r); T=tex(k,w,h,D[k][2]); p=int(PRO*ES)+3
    A=np.zeros((h+2*p,w+2*p),np.float32); C=np.zeros((h+2*p,w+2*p,3),np.float32); A[p:p+h,p:p+w]=m; C[p:p+h,p:p+w]=T; C=np.where(cv2.dilate((A>0).astype(np.uint8),np.ones((3,3)))[...,None]>0,C,0); sh=lambda i,x,y: cv2.warpAffine(i,np.float32([[1,0,x],[0,1,y]]),(A.shape[1],A.shape[0]))
    med=T[m>.9].mean(0); S=np.zeros_like(A); q=int(PRO*ES)
    for i in range(1,q+1): S=np.maximum(S,sh(A,i*.55,i*.85))
    lado=np.float32(med*.42)[None,None]; bor=np.clip(A-sh(A,1.7*ES,1.7*ES),0,1); osc=np.clip(A-sh(A,-1.6*ES,-1.6*ES),0,1); F_=C*(1-.42*osc[...,None])+(255-C)*(.55*bor[...,None]); gr=np.linspace(1.07,.93,A.shape[0],dtype=np.float32)[:,None,None]; F_=np.clip(F_*gr,0,255)
    al=np.maximum(A,S); col=F_*A[...,None]+lado*(1-A[...,None]); _q[k]=(np.dstack([col*al[...,None],al]).astype(np.float32),p/ES,w/ES,h/ES); return _q[k]
def sitio(k): x,y=D[k][:2]; return (XM-TW/2,YR-TH) if k=='H1' else (x,y)
def fondo():
    if 'f' in _q: return _q['f']
    X,Y=np.meshgrid(np.linspace(0,1,OW,dtype=np.float32),np.linspace(0,1,OH,dtype=np.float32)); L=np.exp(-((X-.24)/.62)**2-((Y-.18)/.75)**2); wall=np.float32((214,224,232))*.93+L[...,None]*np.float32((24,26,24)); su=np.clip((Y-.845)/.10,0,1); su=su*su*(3-2*su); flo=np.float32((196,210,221))*.96+L[...,None]*np.float32((22,24,22)); f=wall*(1-su[...,None])+flo*su[...,None]
    d=(X*1.78-Y*.9); hz=lambda c,a: 1/(1+np.exp(-(a-np.abs(d-c))/.028)); luz=(hz(.42,.15)+.8*hz(.86,.11)+.5*hz(1.20,.07))*np.clip(1.15-Y*.55,0,1); f=f+luz[...,None]*np.float32((10,15,19)); _q['f']=np.clip(f,0,252); return _q['f']
def polvo(t,pts):
    """polvo que salta en cada junta cuando asienta un bloque"""
    a=np.zeros((OH,OW),np.float32)
    for i,(L,x0,x1,y) in enumerate(pts):
        u=t-L
        if not 0<=u<.8: continue
        r=np.random.default_rng(i+5); n=120; e=r.random(n); sx=np.where(e<.5,x0,x1)+r.normal(0,26,n); vx=np.where(e<.5,-1,1)*r.uniform(60,420,n); vy=-r.uniform(10,190,n); k=(1-np.exp(-4.2*u))/4.2; px=sx+vx*k; py=y+vy*k+90*u*u; ra=r.uniform(3,11,n)*(1+3.2*u); al=r.uniform(.05,.16,n)*(1-u/.8)**1.6
        for j in range(n): cv2.circle(a,(int(px[j]*4),int(py[j]*4)),int(ra[j]*4),float(min(.55,al[j]+a[min(OH-1,max(0,int(py[j]))),min(OW-1,max(0,int(px[j])))])),-1,cv2.LINE_AA,2)
    return cv2.GaussianBlur(a,(0,0),8)[...,None]
def apreton(t):
    from manos_fin import mano; return mano(t)
def casa(t):
    f=fondo().copy(); z0=1.34-.34*sua((t-12.95)/1.75); z=z0*(1+.035*min(1,max(0,(t-14.4)/3))); yc=530+(690-530)*(z0-1)/.34; CM=lambda x,y:(OW/2+(x-XM)*z,OH/2+(y-yc)*z+6); ab=sua((t-AB)/.66); jt=0.
    for k in D: u=t-D[k][3]; jt+=(4.5 if k!='H1' else 7.)*np.exp(-u*13)*np.cos(u*46) if u>0 else 0
    capas=[]; sombra=np.zeros((OH//2,OW//2),np.float32); K5=None
    for k in('H5','H4','H3','H2','H1'):
        L=D[k][3]; x,y=sitio(k); im,p,w,h=bloque(k); u=(t-(L-.30))/.30; 
        if u<=0: continue
        if k=='H5':
            if t<L: K5=(t-12.5)/(L-12.5); 
            if t<L: continue
        off=-(640 if k!='H1' else 520)*(1-min(1,u)**2); vel=(1280 if k!='H1' else 1040)*min(1,u)/.30/FPS*.5*z if u<1 else 0; y=y+off+(jt if u>=1 else 0)
        q=t-D[k][4]; pu=(1-np.exp(-q/.05))*np.exp(-q/.30) if q>0 else 0.; s=z/ES*(1+.030*pu); cx,cy=x+w/2,y+h/2
        if ab>0: cx+=(-1 if k in('H4','H2') else 1 if k in('H5','H3') else 0)*ab*1300; cy+=-ab*900 if k=='H1' else 0
        X,Y=CM(cx,cy); M=np.float32([[s,0,X-(w/2+p)*ES*s],[0,s,Y-(h/2+p)*ES*s]]); R=cv2.warpAffine(im,M,(OW,OH),flags=cv2.INTER_LINEAR if s<1.05 else cv2.INTER_CUBIC)
        if vel>3: R=cv2.blur(R,(1,int(vel)|1))
        capas.append((R,1+.16*pu)); sombra=np.maximum(sombra,cv2.resize(R[...,3],(OW//2,OH//2),interpolation=cv2.INTER_AREA))
    g=1-.55*ab; s1=cv2.GaussianBlur(cv2.warpAffine(sombra,np.float32([[1,0,20*z],[0,1,17*z]]),(OW//2,OH//2)),(0,0),19); s2=cv2.GaussianBlur(cv2.warpAffine(sombra,np.float32([[1,0,5],[0,1,6]]),(OW//2,OH//2)),(0,0),5); f*=1-(cv2.resize(s1,(OW,OH))*.36+cv2.resize(s2,(OW,OH))*.26)[...,None]*g*np.float32((1,.93,.88))
    yg=CM(0,Y2+AL)[1]; pies=[(D[k][3],CM(sitio(k)[0],0)[0],CM(sitio(k)[0]+AN,0)[0]) for k in('H5','H4')]; X=np.arange(OW,dtype=np.float32)[None]; e=np.zeros((1,OW),np.float32)
    for L,x0,x1 in pies: e=np.maximum(e,np.clip((X-x0+34)/60,0,1)*np.clip((x1+60-X)/60,0,1)*sua((t-L+.10)/.12))
    f*=1-(cv2.GaussianBlur(e,(0,0),16)*np.exp(-((np.arange(OH,dtype=np.float32)[:,None]-yg-9)/(13*z))**2)*.40*(1-ab))[...,None]
    for R,br in capas: f=f*(1-R[...,3:])+np.clip(R[...,:3]*br,0,255)
    P=[(D[k][3],)+tuple(np.float64([CM(sitio(k)[0],0)[0],CM(sitio(k)[0]+bloque(k)[2],0)[0],CM(0,sitio(k)[1]+bloque(k)[3])[1]])) for k in D]; a=polvo(t,P)*(1-ab); f=f*(1-a)+a*np.float32((214,224,232))
    if t<D['H5'][3]: # la última pared se encoge hasta ser un bloque
        u=sua((t-12.5)/(D['H5'][3]-12.5)); x,y=sitio('H5'); a0,b0=CM(x,y); a1,b1=CM(x+AN,y+AL); r=lambda p,q:p+(q-p)*u; X0_,Y0_,X1_,Y1_=r(0,a0),r(0,b0),r(OW,a1),r(OH,b1); M0=camara('H5',t); e0,cx0,cy0=M0[0,0],(OW/2-M0[0,2])/M0[0,0],(OH/2-M0[1,2])/M0[1,1]; cx1,cy1,an=D['H5'][2]; e1=AN*z/an; e_=np.exp(r(np.log(e0),np.log(e1))); cx,cy=r(cx0,cx1),r(cy0,cy1); MX,MY=(X0_+X1_)/2,(Y0_+Y1_)/2
        im=cv2.imread(f'{B}lamina_H5.png'); s=max(0,.42*(1/e_-1)); im=cv2.GaussianBlur(im,(0,0),s) if s>.25 else im; T=nitido(cv2.warpAffine(im.astype(np.float32),np.float32([[e_,0,MX-cx*e_],[0,e_,MY-cy*e_]]),(OW,OH),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101)); w,h=int(X1_-X0_),int(Y1_-Y0_); m=np.zeros((OH,OW),np.float32); rr=redondo(w,h,max(1,int(26*u*z)),2) if u>.02 else np.ones((h,w),np.float32); xi,yi=int(X0_),int(Y0_); m[yi:yi+h,xi:xi+w]=rr[:OH-yi,:OW-xi]; so=cv2.resize(cv2.GaussianBlur(cv2.resize(m,(OW//4,OH//4)),(0,0),9),(OW,OH)); so=cv2.warpAffine(so,np.float32([[1,0,16*u],[0,1,22*u]]),(OW,OH)); f*=1-.36*u*so[...,None]; f=f*(1-m[...,None])+T*m[...,None]
    if ab>0:
        w=(ab*1300-4)*z; x0,x1=OW/2-w-7*z,OW/2+w+7*z; y0=CM(0,Y1)[1]-ab*900*z; y1=CM(0,Y2+AL)[1]+ab*520; m=np.zeros((OH,OW),np.float32); r=30; X=np.arange(OW,dtype=np.float32)[None]; Y=np.arange(OH,dtype=np.float32)[:,None]; dx=np.maximum(np.maximum(x0+r-X,X-(x1-r)),0); dy=np.maximum(np.maximum(y0+r-Y,Y-(y1-r)),0); m=np.clip(r-np.hypot(dx,dy)+.5,0,1)[...,None]; f=f*(1-m)+apreton(t)*m
    return f
if __name__=='__main__':
    L=[float(x) for x in sys.argv[2].split(',')]; R=[cv2.resize(np.clip(casa(t),0,255).astype(np.uint8),(960,540),interpolation=cv2.INTER_AREA) for t in L]
    for t,r in zip(L,R): cv2.putText(r,f'{t:.2f}',(870,30),0,.7,(0,0,255),2)
    while len(R)%2: R.append(np.zeros_like(R[0]))
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[i:i+2]) for i in range(0,len(R),2)]),[1,90])
