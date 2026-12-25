# mezcla.py : sonido de «Nos faltas tú». El de verdad de cada plano, estirado con la imagen; un canto de trabajo sin letra que empieza una voz sola y acaba siendo un coro; y la voz de Mateu.
import sys; sys.path.insert(0,'../cine')
from son import *
from viga import tclip,K,TRON,MURO,INCL
from letra import VOZ
T=40.0; N=int(T*SR); g=lambda d:10**(d/20); Z=lambda:np.zeros((N,2)); _c={}
def ab(f,ch=2):
    if (f,ch) not in _c: _c[f,ch]=lee(f,ch)
    return _c[f,ch]
rec=lambda x,a,b,fa=.008,fb=.04: fund(x[int(max(0,a)*SR):int(b*SR)].copy(),fa,fb)
def sigue(n,g0,g1): # el sonido del plano sigue la misma cámara lenta o rápida que la imagen (trozos de 50 ms que se buscan entre sí)
    x=ab(f'clip/{n}.mp4'); m=x.mean(1); w=2400; h=1200; L=int((g1-g0)*SR); o=np.zeros((L+w,2)); v=np.hanning(w+1)[:w][:,None]; prev=None
    for i in range(0,L,h):
        p=int(tclip(n,g0+i/SR)*SR)
        if prev is not None:
            q=prev+h
            if abs(q-p)<900 and q+w<len(m): 
                if abs(q-p)<240: p=q
                else:
                    r=m[q:q+w:4]; c=[(float(np.dot(r,m[s:s+w:4][:len(r)])) if s>=0 and s+w<len(m) else -1e9,s) for s in range(p-420,p+421,12)]; p=max(c)[1]
        p=min(max(0,p),len(m)-w-1); o[i:i+w]+=x[p:p+w]*v; prev=p
    return o[:L]
# ─── sonido real
R=Z()
def esc(n,a,b,d,fa=.18,fb=.22): pon(R,fund(eq(sigue(n,a,b),'highpass',55),fa,fb)*g(d),a)
esc('V1',0.,6.25,3.5,.05,.25); esc('V2',5.85,12.25,5,.25,.25); esc('V3',11.95,16.4,10,.25,.25); esc('V4',16.1,22.5,13,.25,.25); esc('V5',22.35,30.0,5.5,.12,1.0)
x6=ab('clip/V6.mp4'); amb=rec(x6,3.9,9.9,.6,.6); pon(R,amb*g(8),29.4); pon(R,amb*g(8),34.6)   # el campo al atardecer, sin la frase
# ─── golpes con cuerpo: barro, hombro, charco, y la viga que encaja
def golpe(f,d,s,ruido=.10,k=17): t=np.arange(int(d*SR))/SR; x=np.sin(2*np.pi*(f*t+f*.5*(1-np.exp(-t*26))/26))*np.exp(-t*k)+ruido*eq(np.random.default_rng(s).normal(size=(len(t),1)),'lowpass',1100)[:,0]*np.exp(-t*42); return np.stack([x,x],1)
E=Z()
for t,f,dur,d,s,k in((4.30,46,.9,-7,1,7),(10.30,58,.6,-12,2,11),(14.32,64,.5,-13,3,13),(25.30,40,1.4,-4,4,4.6)): pon(E,golpe(f,dur,s,.12,k)*g(d),t)
t_=np.arange(int(1.6*SR))/SR; ma=sum(a*np.sin(2*np.pi*f*t_+p)*np.exp(-t_*k) for f,a,k,p in((118,.7,9,0),(187,.5,12,1),(263,.35,16,2),(421,.18,24,.5))); pon(E,sala(np.stack([ma,ma],1)*g(-15),1.4,.22,3200,6)[:len(ma)],25.295)   # la madera al asentar
r=np.random.default_rng(9); n=int(1.7*SR); po=np.stack([eq(eq(r.normal(size=(n,1)),'highpass',900),'lowpass',5200)[:,0]*np.interp(np.arange(n)/SR,[0,.05,.35,1.7],[0,1,.45,0])**1.5 for _ in(0,1)],1); pon(E,po/np.abs(po).max()*g(-25),25.33)   # polvo que cae
# ─── tormenta lejana al principio
def trueno(d,s):
    n=int(d*SR); r=np.random.default_rng(s); x=np.cumsum(r.normal(size=(n,2)),0); x=eq(eq(x,'highpass',28),'lowpass',150); e=np.interp(np.arange(n)/SR,[0,.12,.5,1.1,1.8,d],[0,.8,.45,1,.35,0])*(1+.5*np.interp(np.arange(n),np.arange(0,n,2400),r.normal(size=len(np.arange(0,n,2400))))); x=x*np.clip(e,0,None)[:,None]; return x/np.abs(x).max()
pon(E,trueno(4.2,3)*g(-13),.05); pon(E,trueno(3.4,8)*g(-19),7.0)
# ─── lo que cruza por delante: aire de derecha a izquierda, cada vez distinto
def aire(d,f0,f1,f2,p0,p1,s,q=1.1):
    n=int(d*SR); r=np.random.default_rng(s).normal(size=n); b=1024; o=np.zeros(n+b); w=np.hanning(b)
    for i in range(0,n-b,b//4):
        u=i/n; fc=np.exp(np.interp(u,[0,.5,1],np.log([f0,f1,f2]))); fr=np.fft.rfftfreq(b,1/SR); H=np.exp(-(np.log((fr+1)/fc)/(q*.42))**2); o[i:i+b]+=np.fft.irfft(np.fft.rfft(r[i:i+b]*w)*H)*w
    o=o[:n]; e=np.sin(np.linspace(0,np.pi,n))**2.0; o=o/np.abs(o).max()*e; p=np.interp(np.linspace(0,1,n),[0,1],[p0,p1]); return np.stack([o*np.cos((p+1)*np.pi/4),o*np.sin((p+1)*np.pi/4)],1)
for (tc,*_),(f,d,s) in zip(TRON,(((240,620,200),-14,1),((320,900,260),-15,2),((280,1200,340),-15,3))): pon(E,aire(.95,*f,.8,-.8,s)*g(d),tc-.475)
pon(E,aire(1.0,180,430,900,.7,-.7,4)*g(-13),MURO-.55); pon(E,aire(2.4,260,1100,300,-.2,.2,5,1.7)*g(-17),INCL[0]-.7)
# ─── música: se cortan 2 golpes de la voz sola y 2 del dúo para llegar a 40 segundos; todo cae en n + 0,3
m=ab('mus/canto.mp3'); M=Z(); pon(M,rec(m,0,6.27,.004,.05),0); pon(M,rec(m,8.235,12.26,.012,.03),6.235); ca=rec(m,14.235,30.27,.012,.05); ca=campana(campana(eq(ca,'lowpass',6500),2900,-4.,.8),1200,-1.5,.7); ca=sala(ca,1.6,.16,3400,12)[:len(ca)]; pon(M,ca,10.235); pon(M,rec(m,30.235,45,.012,.4),26.235)   # el coro, menos brillante y con aire alrededor
au=np.interp(np.arange(N)/SR,[0,6.2,6.3,10.2,10.3,14.3,18.3,22.3,25.2,25.6,30,40],[-2.5,-2.5,-2.5,-2.5,-6.0,-5.4,-4.6,-3.6,-2.2,-.8,1.2,1.2]); M*=(10**(au/20))[:,None]
# el coro vuelve al final, lejos y muy suave: un acorde sostenido hecho con sus mismas voces (re y la)
def colchon(d,s):
    r=np.random.default_rng(s); w=int(.38*SR); h=int(.095*SR); n=int(d*SR); o=np.zeros((n+w,2)); v=np.hanning(w)[:,None]
    for i in range(0,n,h): a,b=((28.58,29.24),(29.62,30.16))[int(r.integers(2))]; q=int(r.uniform(a,b-.38 if b-a>.4 else a+.01)*SR); o[i:i+w]+=m[q:q+w]*v
    return o[:n]
co=eq(eq(colchon(4.6,2),'lowpass',2300),'highpass',110); co=sala(np.r_[co,np.zeros((SR,2))],2.4,.5,3000,8); co=co/np.sqrt((co**2).mean())*g(-24.5); n=int(4.4*SR); co=co[:n]*np.interp(np.arange(n)/SR,[0,1.5,3.4,4.4],[0,1,1,.55])[:,None]; pon(M,co,35.75)
# ─── la voz de Mateu: al aire libre, cerca
V=Z(); y=voz(ab('voz/mateu.mp3',1)); e=env(y,.005,.05); y=y*(g(-17.5)/np.sqrt((y[e>e.max()*.12]**2).mean()))
for a,b,t in VOZ: z=np.repeat(rec(y,a,b,.012,.06),2,1); z=np.r_[z,np.zeros((int(.8*SR),2))]; pon(V,sala(z,.45,.045,4200,int(t))[:len(z)],t)
V=compr(V,-17,2.6,.005,.10,1.5)
ev=env(V,.02,.40); d_=np.clip(ev/.10,0,1); M*=(1-.50*d_)[:,None]; R*=(1-.30*d_)[:,None]
fin=np.ones(N); n=int(.7*SR); fin[-n:]=np.cos(np.linspace(0,np.pi/2,n))**2
if __name__=='__main__':
    R=compr(R,-16,2.2,.004,.12); mix=(V*1.06+R+E+M*g(-1.0))*fin[:,None]; mix=compr(mix,-10,1.8,.006,.18,.6); guarda('mix_viga.wav',np.tanh(mix*.95)/.95)
    for nn,xx in(('voz',V),('rea',R),('efe',E),('mús',M),('TOT',mix)): print('%-4s'%nn,' '.join('%3d'%max(-99,round(db(xx[int(t*SR):int((t+1)*SR)]))) for t in range(40)))
