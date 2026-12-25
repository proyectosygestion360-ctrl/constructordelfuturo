# Textura de marés que encaja por los bordes: color y altura. Mucho más rápida que calcular el ruido en cada rayo.
import numpy as np, cv2
rng=np.random.default_rng(7); N=1024
def ruido(f,oct=5,p=.55,s=0):
    r=np.random.default_rng(100+s); o=np.zeros((N,N),np.float32); a=1.; t=0
    for k in range(oct):
        n=int(f*2**k); 
        if n>N//2: break
        g=r.random((n,n)).astype(np.float32); g=np.pad(g,((2,3),(2,3)),'wrap'); c=(np.arange(N)/N*n+2).astype(np.float32); X,Y=np.meshgrid(c,c); o+=a*cv2.remap(g,X,Y,cv2.INTER_CUBIC); t+=a; a*=p
    o/=t; return (o-o.min())/(o.max()-o.min())
b=ruido(3,5,.55,1); m=ruido(9,4,.6,2); g=ruido(120,3,.7,3); ve=ruido(5,4,.6,4)
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
A,B,C=hx('#D9B87E'),hx('#EBD3A2'),hx('#F8E9C8')
t=np.clip((b*.65+m*.35-.28)/.46,0,1)[...,None]; c=np.where(t<.5,A+(B-A)*t*2,B+(C-B)*(t*2-1))
c*=(.93+.12*g)[...,None]; vet=np.exp(-((ve-.5)/.018)**2)[...,None]; c=c*(1-.10*vet)
h=.55+.22*(g-.5)+.18*(m-.5)
# poros y conchitas del marés
for i in range(1500):
    x,y=rng.integers(0,N,2); r=float(rng.choice([1.3,1.8,2.6,3.8,5.5],p=[.38,.3,.18,.1,.04])); e=rng.uniform(.55,1.); an=rng.uniform(0,180)
    for dx in(-N,0,N):
        for dy in(-N,0,N):
            if -12<x+dx<N+12 and -12<y+dy<N+12:
                k=np.zeros((25,25),np.float32); cv2.ellipse(k,(12,12),(max(1,int(r)),max(1,int(r*e))),an,0,360,1.,-1,cv2.LINE_AA); k=cv2.GaussianBlur(k,(0,0),.8)
                X,Y=x+dx-12,y+dy-12; x0,y0=max(0,X),max(0,Y); x1,y1=min(N,X+25),min(N,Y+25)
                if x1>x0 and y1>y0:
                    q=k[y0-Y:y1-Y,x0-X:x1-X]; c[y0:y1,x0:x1]*=1-.42*q[...,None]; h[y0:y1,x0:x1]-=.42*q
cv2.imwrite('mares_c.png',(np.clip(c[...,::-1],0,1)*255).astype(np.uint8)); cv2.imwrite('mares_h.png',(np.clip(h,0,1)*255).astype(np.uint8)); print(c.mean((0,1)),h.mean())
