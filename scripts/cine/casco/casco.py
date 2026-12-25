# casco.py f0 f1 | hoja.jpg s1,s2,… : «Cómo empezó todo». Un casco que no se mueve del sitio y un mundo que cambia a su alrededor, contado por Alex con su voz.
import sys,os,cv2,numpy as np
from scipy.interpolate import PchipInterpolator as Pch
cv2.setNumThreads(1); B=os.path.dirname(os.path.abspath(__file__))+'/'; FPS,W,H,OW,OH=24,1280,720,1920,1080; FIN=37.65
so=lambda x:(lambda x:x*x*(3-2*x))(float(min(1.,max(0.,x)))); sua=lambda x:(lambda x:x*x*x*(x*(6*x-15)+10))(float(min(1.,max(0.,x)))); sm=lambda x:(lambda x:x*x*(3-2*x))(np.clip(x,0,1))
# segundo de la película → cuadro del plano. Los tramos a velocidad real van a cuadros enteros
TM=.25 # segundos de más con el muro vacío: así se lee «Una.»
en=lambda f0,s0:(lambda t:float(s0+round(t*24)-f0)) # velocidad real, cuadro a cuadro
R1=en(0,4); R2=en(91,2); R3=en(158,10)
_i=lambda P:(lambda f:lambda t:float(f(min(max(t-TM,P[0][0]),P[-1][0]))))(Pch(*zip(*P)))
_4=_i([(12.35,18.5),(13.6,40),(14.75,84),(15.25,96),(16.4,119)]); R4=lambda t: en(287,4)(t) if t<12.60 else _4(t)
R6=en(388,0); _7=_i([(20.8,0),(22.20,0),(22.45,5),(23.15,21.5),(23.4,27.6),(24.6,63),(26.0,109),(26.6,129)]); R7=lambda t: float(round(_7(t))); _8=_i([(30.2,96),(31.4,112),(37.5,143)]); R8=lambda t: en(635,0)(t) if t<30.45 else _8(t)
CLIP={}; _f={}
def clip(k):
    if k not in CLIP:
        c=cv2.VideoCapture(f'{B}clip/{k}.mp4'); T=[]
        while True:
            ok,i=c.read()
            if not ok: break
            T.append(i)
        CLIP[k]=T
    return CLIP[k]
def cuadro(k,s):
    T=clip(k); s=float(min(max(s,0),len(T)-1)); j=int(s+1e-4); u=s-j
    if u<.08 or j+1>=len(T): return T[j].astype(np.float32)
    if u>.92: return T[j+1].astype(np.float32)
    if (k,j) not in _f:
        a,b=[cv2.cvtColor(T[i],cv2.COLOR_BGR2GRAY) for i in(j,j+1)]; d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); _f.clear(); _f[k,j]=(d.calc(a,b,None),d.calc(b,a,None))
    f,q=_f[k,j]; X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    return cv2.addWeighted(cv2.remap(T[j],X-f[...,0]*u,Y-f[...,1]*u,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),1-u,cv2.remap(T[j+1],X-q[...,0]*(1-u),Y-q[...,1]*(1-u),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),u,0).astype(np.float32)
CX,CY=655.,352. # el casco: aquí se queda toda la película
DY=dict(C2=-6.5)
def cam(t): # una sola cámara que se acerca despacio; respira en la caída y se abre al final
    z=np.interp(t,[0,11.0,11.95,16.15,16.45,22.45,26.45,29.25,37.65],[1.055,1.115,1.115,1.075,1.10,1.14,1.055,1.012,1.030]); y=np.interp(t,[0,11,12.25,16.25,22.25,26.25,28.85,30.45,37.65],[374,374,366,366,372,366,360,360,359]); return float(z),W/2+(CX-W/2)*.35,float(y)
XX,YY=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); RAD=np.hypot((XX-CX)/1.12,(YY-CY)/.92)
# las luces de los otros: sitio, segundo en que se apaga y segundo en que vuelve
LUZ=[(x,a+TM,b+TM) for x,a,b in((100,17.05,21.50),(1206,17.45,21.36),(274,17.95,21.24),(1052,18.35,21.30),(442,18.72,21.05),(900,18.98,21.12))]
_g={}
def cascoamarillo():
    if 'm' not in _g: i=clip('C6')[0]; h=cv2.cvtColor(i,cv2.COLOR_BGR2HSV); m=((h[...,0]>10)&(h[...,0]<36)&(h[...,1]>110)&(h[...,2]>45)&(XX>380)&(XX<920)&(YY>190)).astype(np.uint8); n,l,_,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9)))); m=(l==l[350,655]).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((25,25))); m=cv2.dilate(m,np.ones((5,5))); _g['m']=cv2.GaussianBlur(m.astype(np.float32),(0,0),2)
    return _g['m']
def luces(I,t,quieta=False):
    """cada luz lejana se apaga con su clac (y vuelve cuando llega la idea)"""
    m=cascoamarillo(); g=np.ones((H,W),np.float32)
    if quieta: q=clip('C6')[0].astype(np.float32); a=np.zeros((H,W),np.float32); 
    for x,ap,en in LUZ:
        on=1-so((t-ap)/.09) if t<ap+.6 else so((t-en)/.10)*(1-.35*np.exp(-(t-en)*9)*np.cos((t-en)*60) if t>en else 1); r=sm((74-np.abs(XX-x))/16)*sm((YY-150)/20)*sm((392-YY)/14); g*=1-r*(1-m)*(1-on)*.965
        if quieta: a=np.maximum(a,r*(1-m))
    if quieta: I=I*(1-a[...,None])+q*a[...,None]
    return I*g[...,None]
def mundo(k,t):
    if k=='C1': return cuadro('C1',R1(t))
    if k=='C2': return cv2.warpAffine(cuadro('C2',R2(t)),np.float32([[1,0,0],[0,1,DY['C2']]]),(W,H),borderMode=cv2.BORDER_REFLECT_101)
    if k=='C3': return cuadro('C3',R3(t))
    if k=='C4': return cuadro('C4',R4(t))
    if k=='C6': I=luces(cuadro('C6',R6(t)),t,True); e=so((t-16.43)/.07)*(1-.45*np.exp(-max(0,t-16.50)*7)*(np.cos(max(0,t-16.50)*52)>.1)); return I*e   # se enciende su foco
    if k=='C7': I=cuadro('C7',R7(t)); return luces(I,t) if t<22.45 else I
    return cuadro('C8',R8(t))
def onda(A,Z,t,t0,d=.62):
    """el mundo nuevo nace del casco y se abre hacia fuera"""
    u=(t-t0)/d; r=np.interp(sua(u),[0,1],[250,1080]); an=np.interp(u,[0,1],[70,190]); m=sm((r-RAD)/an+.5); dentro=sm((300-RAD)/60+.5); m=np.maximum(m*(1-dentro)+dentro*so(u/.30),0)*1.; ar=np.exp(-((RAD-r)/(an*.45))**2)*np.sin(np.pi*min(1,max(0,u)))*.16; m=m[...,None]; return (A*(1-m)+Z*m)*(1+ar[...,None]*np.float32((.55,.85,1.0)))
T12,T23=3.90,6.55
def escena(t):
    if t<T12: return mundo('C1',t)
    if t<T12+.62: return onda(mundo('C1',t),mundo('C2',t),t,T12)
    if t<T23: return mundo('C2',t)
    if t<T23+.62: return onda(mundo('C2',t),mundo('C3',t),t,T23)
    if t<11.78: return mundo('C3',t)
    if t<11.96: u=so((t-11.78)/.18); return mundo('C3',t)*(1-u)+mundo('C4',t)*u
    if t<16.37: return mundo('C4',t)*(1-so((t-15.97)/.36))
    if t<21.11: return mundo('C6',t)
    if t<21.27: u=(t-21.11)/.16; return mundo('C6',t)*(1-u)+mundo('C7',t)*u
    if t<26.45: return mundo('C7',t)
    if t<26.75: u=so((t-26.45)/.3); return mundo('C7',t)*(1-u)+mundo('C8',t)*u
    return mundo('C8',t)
def temblor(t):
    x=y=0.
    for g,a in((11.18,5),(12.35,9),(16.45,1.5)): q=t-g; x+=a*np.exp(-q*8)*np.sin(q*71) if q>0 else 0; y+=a*np.exp(-q*8)*np.cos(q*63) if q>0 else 0
    return x,y
def sombras(t):
    """oscurece con suavidad el sitio de la letra, solo cuando hay letra"""
    y=np.arange(OH,dtype=np.float32)[:,None]; b=max(so((t-.3)/.4)*(1-so((t-9.2)/.5)),so((t-16.65)/.4)*(1-so((t-24.45)/.5))*.5,so((t-26.65)/.4)*.92); a=so((t-29.3)/.6); return 1-.60*b*sm((y-740)/230),1-.70*a*sm((440-y)/330)
def imagen(t):
    I=escena(t); z,cx,cy=cam(t); dx,dy=temblor(t); e=1.5*z; o=cv2.warpAffine(I,np.float32([[e,0,OW/2-cx*e+dx],[0,e,OH/2-cy*e+dy]]),(OW,OH),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT_101); o=cv2.addWeighted(o,1.36,cv2.GaussianBlur(o,(0,0),1.6),-.36,0); a,b=sombras(t); return o*(a*b)[...,None]
def grano(o,f): r=np.random.default_rng(f).normal(0,2.0,(OH,OW)).astype(np.float32); return o+cv2.GaussianBlur(r,(0,0),.6)[...,None]*1.4
def final(f):
    t=f/FPS; o=grano(imagen(t),f); p=f'{B}l_casco/{f:05d}.png'; L=cv2.imread(p,cv2.IMREAD_UNCHANGED) if os.path.exists(p) else None
    if L is not None and L[...,3].any():
        a=L[...,3:].astype(np.float32)/255; V=f'{B}l_casco/v{f:05d}.png'
        o=o*(1-a)+L[...,:3].astype(np.float32)*a
    return np.clip(o,0,255).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1].endswith('.jpg'):
        L=[float(x) for x in sys.argv[2].split(',')]; R=[cv2.resize(final(round(t*FPS)),(960,540),interpolation=cv2.INTER_AREA) for t in L]
        for t,r in zip(L,R): cv2.putText(r,f'{t:.2f}',(860,30),0,.7,(255,255,255),2)
        while len(R)%3: R.append(np.zeros_like(R[0]))
        cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[i:i+3]) for i in range(0,len(R),3)]),[1,86])
    else:
        C=B+'b_casco'; os.makedirs(C,exist_ok=True)
        for f in range(int(sys.argv[1]),int(sys.argv[2])): cv2.imwrite(f'{C}/{f:05d}.jpg',final(f),[1,95])
        print('listo',sys.argv[1:3])
