# mezcla.py : sonido de «Es para ti». El tono del móvil es el tema de la música: suena en el teléfono y de ahí nace la banda.
import sys,subprocess,os; sys.path.insert(0,'../cine')
from son import *
from plan import VOZ
from casa import K
T=43.6; N=int(T*SR); g=lambda d:10**(d/20); Z=lambda:np.zeros((N,2)); _c={}; BAR=60/112*4; DE=14/24; H0=29.75
def ab(f,ch=2):
    if (f,ch) not in _c: _c[f,ch]=lee(f,ch)
    return _c[f,ch]
def rec(x,a,b,fa=.008,fb=.04): return fund(x[int(max(0,a)*SR):int(b*SR)].copy(),fa,fb)
def nivel(x,d): e=env(x,.005,.05); m=e>e.max()*.12; return x*(g(d)/np.sqrt((x[m]**2).mean()))
def goma(x,tempo=1.,semis=0): # estira o cambia de tono sin romper el golpe
    f=f'_g{os.getpid()}.wav'; guarda(f,x*.7); r=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-af',f'rubberband=tempo={tempo}:pitch={2**(semis/12)}:transients=crisp:detector=percussive','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; os.remove(f); return np.frombuffer(r,np.float32).reshape(-1,2).astype(np.float64)/.7
# ─── voces: cada cuarto suena a su tamaño
V=Z(); CU=[(0,6.45,.55,.10,4200),(6.45,12.4,.75,.13,5200),(12.4,18.95,.70,.12,4600),(18.95,23.6,.45,.07,3800),(23.6,29.4,1.6,.24,3600),(29.4,99,.30,.035,5200)]
for v,a,b,t in VOZ:
    y=nivel(voz(ab(f'voz/{v}.mp3',1)),-18.); y=rec(y,a,b,.012,.05); y=np.repeat(y,2,1); y=np.r_[y,np.zeros((int(1.2*SR),2))]
    if v=='clienta': z=eq(eq(y,'highpass',380),'lowpass',3500); y=np.tanh(z*3.2)/1.75
    s,m_,c=[q[2:] for q in CU if q[0]<=t<q[1]][0]
    if v=='toni' and t>24: s,m_,c=1.9,.36,3000; y=eq(y,'lowpass',5200)*.92   # Toni llama desde el piso de arriba
    pon(V,sala(y,s,m_,c,int(t*7))[:len(y)],t)
V=compr(V,-14,2.,.005,.10)
# ─── el tono de llamada: el tema, por el altavoz de un móvil
m=ab('mus/casa.mp3'); TL=eq(eq(goma(rec(m,0,2.3,.002,.2),1.,12),'highpass',430),'lowpass',6200); TL/=np.abs(TL).max(); TL=np.tanh(TL*2.2)/1.6; tel=lambda a,b,fb: rec(TL,a,b,.002,fb)   # una octava arriba: así suena un móvil
def zumba(pul,s): # el móvil vibrando sobre el ladrillo
    n=int((pul[-1][1]+.1)*SR); t=np.arange(n)/SR; r=np.random.default_rng(s).normal(size=(n,1)); x=np.tanh(2.2*np.sin(2*np.pi*158*t)+.9*np.sin(2*np.pi*316*t+.6)+.5*np.sin(2*np.pi*790*t))*(.72+.28*np.sin(2*np.pi*27*t))+.35*eq(eq(r,'highpass',900),'lowpass',3600)[:,0]*(np.sin(2*np.pi*79*t)>.55); e=np.zeros(n)
    for a,b in pul: i,j=int(a*SR),int(b*SR); k=int(.018*SR); w=np.ones(j-i); w[:k]=np.linspace(0,1,k); w[-k:]=np.linspace(1,0,k); e[i:j]=w
    x=eq(eq((x*e)[:,None],'highpass',120),'lowpass',4200); return np.repeat(x/np.abs(x).max(),2,1)
R=Z(); pon(R,tel(0,.90,.05)*g(-7),0); pon(R,zumba([(0,.36),(.46,.80)],21)*g(-13),0)
RI=H0+BAR; tt=np.r_[tel(0,1.42,.10),np.zeros((SR,2))]; n=len(tt); zu=zumba([(0,.40),(.54,.94),(1.07,1.36)],22)*g(-6); tt[:len(zu)]+=zu[:n]; lej=sala(tt,.8,.26,3000,3)[:n]; cer=sala(tt,.3,.06,5200,4)[:n]; k=np.clip((np.arange(n)/SR-.55)/.55,0,1)[:,None]; pon(R,lej*(1-k)*g(-8)+cer*k*g(-8),RI)   # nos acercamos al ático y el móvil se oye más claro
# ─── sonido real de los planos, solo donde nadie habla
def gl(n,c): # segundo de la película de un segundo del clip
    k=K[n]
    for (a,x),(b,y) in zip(k,k[1:]):
        if x<=c<=y and y>x: return a+(b-a)*(c-x)/(y-x)
NA=[('A',7.24,7.48,7),('B',.0,.80,4),('B',1.66,2.02,2),('B',5.42,5.75,3),('C',.0,.42,5),('C',1.30,2.02,6),('C',6.15,6.55,4),('D',.0,.52,3),('D',3.76,4.10,4),('E',.2,1.1,2),('E',1.1,4.0,9),('F',.35,1.4,4)]
for n,a,b,d in NA: pon(R,rec(eq(ab(f'clip/{n}.mp4'),'highpass',80),a,b,.03,.09 if n!='F' else .7)*g(d),gl(n,a))
# ─── la cámara: aire que pasa de un lado a otro, distinto en cada pase, y el muro que se atraviesa
def aire(d,f0,f1,f2,p0,p1,s,q=1.1):
    n=int(d*SR); r=np.random.default_rng(s).normal(size=n); X=np.fft.rfft; b=1024; o=np.zeros(n+b); w=np.hanning(b)
    for i in range(0,n-b,b//4):
        u=i/n; fc=np.exp(np.interp(u,[0,.5,1],np.log([f0,f1,f2]))); fr=np.fft.rfftfreq(b,1/SR); H=np.exp(-(np.log((fr+1)/fc)/(q*.42))**2); o[i:i+b]+=np.fft.irfft(X(r[i:i+b]*w)*H)*w
    o=o[:n]; e=np.sin(np.linspace(0,np.pi,n))**2.2; o=o/np.abs(o).max()*e; p=np.interp(np.linspace(0,1,n),[0,1],[p0,p1]); return np.stack([o*np.cos((p+1)*np.pi/4),o*np.sin((p+1)*np.pi/4)],1)
def golpe(f,d,s): t=np.arange(int(d*SR))/SR; x=np.sin(2*np.pi*(f*t+f*.35*(1-np.exp(-t*30))/30))*np.exp(-t*17)+.10*eq(np.random.default_rng(s).normal(size=(len(t),1)),'lowpass',900)[:,0]*np.exp(-t*60); return np.stack([x,x],1)
E=Z()
for t,d,f,p,s in((6.10,.74,(260,1500,420),(-.7,.8),1),(12.02,.74,(300,900,2300),(-.1,.2),2),(18.58,.76,(420,1800,300),(.8,-.8),3),(23.20,.84,(1300,420,160),(.1,-.1),4)): pon(E,aire(d,*f,*p,s)*g(-13),t)
for t,f,s in((6.42,74,5),(12.36,88,6),(18.92,68,7),(23.60,52,8)): pon(E,golpe(f,.32,s)*g(-12),t)
pon(E,aire(1.75,150,520,2600,-.2,.2,9,1.6)*g(-12),29.16); pon(E,golpe(44,.7,10)*g(-9),H0); pon(E,aire(1.05,300,1500,500,.0,.3,11)*g(-17),31.60+DE)
F='../fan/sfx/'
for f,a,b,t,d,s in(('burbuja',0,.4,1.12,-3,0),('burbuja',0,.4,9.64,-3,3),('burbuja',0,.4,15.86,-3,-2),('chispa',.3,.62,14.30,3,0),('tick',0,.5,34.14+DE,-6,-3),('tick',0,.5,40.04+DE,0,0),('tick',0,.5,40.92+DE,-5,5)):
    x=ab(F+f+'.mp3'); x=tono(x,s) if s else x; pon(E,rec(x,a,b,.004,.12)*g(d),t)
# la casa trabajando: sierra en cada pulso, martillo en los contratiempos y la paleta de remate
PU=BAR/4; pan=lambda x,p: x*np.array([np.cos((p+1)*np.pi/4),np.sin((p+1)*np.pi/4)])*1.35; pic=lambda x,d: x*(g(d)/np.abs(x).max()); si,ma=ab('sfx/sierra.mp3'),ab('sfx/martillo.mp3')
for i,(a,b) in enumerate(((2.02,2.46),(1.10,1.55),(2.90,3.32),(3.30,3.74))): pon(E,pan(pic(rec(si,a,b,.02,.06),-11),-.4),H0+i*PU-.08)
for i,(a,b) in enumerate(((2.62,2.86),(2.37,2.62),(1.57,1.82))): pon(E,pan(pic(rec(ma,a,b,.004,.05),-12),.45),H0+(i+.5)*PU-.03)
pon(E,pan(pic(rec(ma,3.42,3.80,.004,.08),-13),-.2),H0+3.5*PU-.03)
t_=np.arange(int(2.6*SR))/SR; ca=sum(a*np.sin(2*np.pi*f*t_)*np.exp(-t_*k) for f,a,k in((1318.5,.5,2.2),(2637,.28,3.4),(3955,.12,5.),(5274,.06,7.))); pon(E,sala(np.stack([ca,ca],1)*g(-21),1.6,.35,7000,4)[:len(ca)],14.43)   # la bombilla
# ─── música, montada por compases (pares: reposo; impares: tensión)
def tr(a,n,fa=.012,fb=.05): return rec(m,a*BAR,(a+n)*BAR+fb,fa,fb)
def niv(x,d): return x*(g(d)/np.sqrt((x**2).mean()))
M=Z()
pon(M,niv(tr(2,2,.02,.20),-19.5),2.143)                      # Alex: el tema, solo
pon(M,niv(tr(8,2.75,.01,.25),-18.5),6.43)                    # Nico: entran las cuerdas
pon(M,niv(eq(tr(6,1,.02,.12),'lowpass',620),-21),12.29)      # Marga a oscuras: la misma música, tapada
pon(M,niv(tr(16,2,.004,.12),-16),14.43)                      # y se hizo la luz
gra=goma(tr(14,2.25,.01,.1),1.,-12); al=tr(18,2,.01,.1); pon(M,niv(eq(gra,'lowpass',2600),-17.5),18.715); pon(M,niv(al,-25),18.715)   # Toni: el tema, una octava abajo
so_=eq(goma(rec(m,0,4.0,.002,.2),.56,12),'highpass',300); so_=sala(np.r_[so_,np.zeros((2*SR,2))],2.8,.60,3600,8); pon(M,niv(rec(so_,0,5.2,.02,1.4),-27),24.30)   # el silencio: una caja de música
cr=niv(tr(21,1,.02,.01),-16); w=np.linspace(0,1,len(cr))[:,None]**2; j=int(1.0*SR); pon(M,(cr*w)[j:],H0-BAR+1.0)
pon(M,niv(tr(22,1,.004,.07),-13),H0)                         # la casa entera: toda la banda… y calla de golpe
pon(M,niv(tr(10,2.5,.05,.10),-19),H0+2*BAR); pon(M,niv(tr(25,1,.05,.03),-18),H0+4.5*BAR); pon(M,rec(m,26*BAR-.012,58.8,.004,1.0)*g(-1.5),H0+5.5*BAR-.012)   # cierre: sitio para la voz, y el acorde final cae en «Es gratis»
M=campana(M,2800,-2.5,.6)
ev=env(V,.02,.35); M*=(1-.44*np.clip(ev/.12,0,1))[:,None]; R*=(1-.25*np.clip(ev/.12,0,1))[:,None]
fin=np.ones(N); n=int(.5*SR); fin[-n:]=np.cos(np.linspace(0,np.pi/2,n))**2
if __name__=='__main__':
    mix=(V*1.04+R+E+M)*fin[:,None]; mix=compr(mix,-9,1.6,.01,.2,.4); guarda('mix_casa.wav',np.tanh(mix*.95)/.95)
    for nn,xx in(('voz',V),('rod',R),('efe',E),('mús',M),('TOT',mix)): print('%-4s'%nn,' '.join('%3.0f'%max(-99,db(xx[int(t*SR):int((t+1)*SR)])) for t in range(43)))
