# mezcla.py : sonido de «Cómo empezó todo». Alex con su voz clonada (v4), entera, el ruido real de cada plano y un piano que se cae con él y vuelve cuando llegan los demás.
import sys; sys.path.insert(0,'../cine')
from son import *
from casco import R7,LUZ,FIN
from plan import TOMA,CT
T=FIN; N=int(T*SR); g=lambda d:10**(d/20); Z=lambda:np.zeros((N,2)); _c={}
def ab(f,ch=2):
    if (f,ch) not in _c: _c[f,ch]=lee(f,ch)
    return _c[f,ch]
rec=lambda x,a,b,fa=.008,fb=.04: fund(x[int(max(0,a)*SR):int(b*SR)].copy(),fa,fb)
es=lambda x: np.stack([x,x],1); pic=lambda x,d: x*(g(d)/(np.abs(x).max()+1e-9)); nor=lambda x,d: x*(g(d)/(np.sqrt((x**2).mean())+1e-9))
def pan(x,p0,p1=None): p=np.interp(np.linspace(0,1,len(x)),[0,1],[p0,p0 if p1 is None else p1]); m=x.mean(1); return np.stack([m*np.cos((p+1)*np.pi/4),m*np.sin((p+1)*np.pi/4)],1)*1.3
R,E,M,V=Z(),Z(),Z(),Z(); C=lambda k: eq(ab(f'voz/s_{k}.wav'),'highpass',55)
# ─── el sonido de verdad de cada sitio
pon(R,rec(C('C1'),4/24,4/24+5.05,.10,.5)*g(-5),0)
pon(R,rec(C('C2'),2/24,2/24+3.2,.25,.45)*g(6),107/24)
pon(R,rec(C('C3'),22/24,22/24+4.95,.4,.25)*g(1),169/24)
lluvia=rec(C('C4'),2.35,3.95,.02,.02); w=int(.35*SR); B_=np.zeros((int(4.30*SR),2)); p=0; r_=np.random.default_rng(4)
while p<len(B_): a=int(r_.uniform(0,.5)*SR); q=fund(lluvia[a:a+int(1.0*SR)].copy(),.35,.35); pon(B_,q,p/SR); p+=int(.65*SR)
pon(R,fund(B_,.12,.6)*g(9),11.74); pon(R,rec(C('C4'),.30,2.25,.03,.7)*g(-1),286/24+.30-4/24+.01); pon(R,rec(C('C4'),4.02,4.95,.05,.3)*g(5),14.95)
am=rec(C('C6'),.05,1.6,.3,.3); [pon(R,am*g(11),15.95+i*1.2) for i in range(6)]
def sigue(x,mapa,g0,g1): # el ruido del giro va pegado al giro
    m=x.mean(1); w=2400; h=1200; L=int((g1-g0)*SR); o=np.zeros((L+w,2)); v=np.hanning(w+1)[:w][:,None]; prev=None
    for i in range(0,L,h):
        p=int(mapa(g0+i/SR)*SR)
        if prev is not None and abs(prev+h-p)<240: p=prev+h
        elif prev is not None:
            q=prev+h; rr=m[q:q+w:4]; cc=[(float(np.dot(rr,m[s:s+w:4][:len(rr)])) if s>=0 and s+w<len(m) else -1e9,s) for s in range(p-420,p+421,12)]; p=max(cc)[1]
        p=min(max(0,p),len(m)-w-1); o[i:i+w]+=x[p:p+w]*v; prev=p
    return o[:L]
from scipy.interpolate import interp1d
gx=np.arange(22.86,27.30,1/24); suave=interp1d(gx,np.convolve(np.pad([R7(t)/24 for t in gx],4,'edge'),np.ones(9)/9,'valid'),fill_value='extrapolate')
pon(R,fund(sigue(C('C7'),lambda t: float(suave(t)),22.91,27.11),.06,.35)*g(2.5),22.91)
pon(R,rec(C('C8'),0,5.9,.1,1.4)*g(1),645/24)
# ─── efectos
def golpe(f,d,s,ruido=.10,k=17,b=26): t=np.arange(int(d*SR))/SR; x=np.sin(2*np.pi*(f*t+f*.55*(1-np.exp(-t*b))/b))*np.exp(-t*k)+ruido*eq(np.random.default_rng(s).normal(size=(len(t),1)),'lowpass',1100)[:,0]*np.exp(-t*50); return es(x*np.minimum(1,t/.0015))
def aire(d,f0,f1,f2,p0,p1,s,q=1.1):
    n=int(d*SR); r=np.random.default_rng(s).normal(size=n); b=1024; o=np.zeros(n+b); w=np.hanning(b); fr=np.fft.rfftfreq(b,1/SR)
    for i in range(0,n-b,b//4): fc=np.exp(np.interp(i/n,[0,.5,1],np.log([f0,f1,f2]))); o[i:i+b]+=np.fft.irfft(np.fft.rfft(r[i:i+b]*w)*np.exp(-(np.log((fr+1)/fc)/(q*.42))**2))*w
    o=o[:n]; o=o/np.abs(o).max()*np.sin(np.linspace(0,np.pi,n))**2; return pan(es(o),p0,p1)
def trueno(d,s):
    n=int(d*SR); r=np.random.default_rng(s); x=np.cumsum(r.normal(size=(n,2)),0); x=eq(eq(x,'highpass',26),'lowpass',170); e=np.interp(np.arange(n)/SR,[0,.05,.35,1.0,1.7,d],[0,1,.5,.75,.3,0])*(1+.5*np.interp(np.arange(n),np.arange(0,n,2400),r.normal(size=len(np.arange(0,n,2400))))); x=x*np.clip(e,0,None)[:,None]; return x/np.abs(x).max()
pon(E,aire(1.0,180,760,1500,0,0,61,1.4)*g(-17),4.10); pon(E,aire(1.0,220,980,1900,0,0,62,1.4)*g(-18),6.70)   # el mundo cambia
pon(E,golpe(47,1.0,1,.12,6.5)*g(-7),11.07); pon(E,golpe(39,1.5,2,.14,4.2)*g(-3.5),12.28); pon(E,trueno(3.6,11)*g(-8),12.30); pon(E,trueno(3.0,5)*g(-21),13.9)
c6=C('C6'); clac=[rec(c6,a,a+.26,.002,.12) for a in(1.73,2.36,2.98,3.86)]
def cl(t,i,p,d): pon(E,sala(pan(pic(tono(clac[i%4],(-2,1,3,-4,2,0)[i%6]),d),p),1.3,.30,3600,70+i),t-.012); pon(E,sala(pan(golpe(92-6*i,.22,80+i,.3,34)*g(d-4),p),1.1,.2,2400,90+i),t)
cl(15.96,3,0,-11); pon(E,golpe(56,.5,7,.1,14)*g(-14),15.96)
for i,(x,a,b) in enumerate(sorted(LUZ,key=lambda q:q[1])): cl(a,i,(x-640)/700,-16)
for i,(x,a,b) in enumerate(sorted(LUZ,key=lambda q:q[2])): cl(b,i+1,(x-640)/700,-20)
# ─── música: cada acorde del piano cae donde cae la historia
m=eq(ab('mus/alex.mp3'),'highpass',32); f_=ab('mus/llega.mp3')
AC=((.80,3.93,.02,0),(3.95,7.08,4.48,0),(7.10,10.24,7.08,1),(10.25,13.42,11.05,2.5),(13.44,21.9,12.27,3),(22.42,26.14,22.14,0),(26.16,29.33,26.86-3.158,1))
for a,b,t,d in AC: pon(M,rec(m,a,b,.004,.16)*g(d+1.5),t)
def piano(f,d,s):
    t=np.arange(int(d*SR))/SR; r=np.random.default_rng(s); x=sum(np.sin(2*np.pi*f*k*np.sqrt(1+.0004*k*k)*t+r.uniform(0,.5))*np.exp(-t*(1.1+.85*k))/k**1.65 for k in range(1,9)); th=eq(r.normal(size=(len(t),1)),'lowpass',420)[:,0]*np.exp(-t/.018); return eq(es((x+.35*th/np.abs(th).max())*np.minimum(1,t/.006)),'lowpass',2600)
be=3.158/4; NOT=(293.66,369.99,440,587.33,440,369.99)
for i in range(16): # el casco da vueltas y el piano también
    t=23.70+i*be/4; pon(M,sala(pan(pic(piano(NOT[i%6]*(1 if i<8 else 2 if i%2 else 1),1.6,100+i),-27+i*.55),(-.35,.35)[i%2]),1.5,.28,3400,5),t)
re=rec(f_,.36,1.7,.002,.3)[::-1]; re=eq(re,'highpass',150)*(np.linspace(0,1,len(re))**2.2)[:,None]; pon(M,pic(re,-19),26.86-len(re)/SR)
# la pieza del final dura 11,6 s y hacen falta 13: se repite medio compás (1,578 s) en el único punto en que no se nota
c0=26.855; k=int(.045*SR); a_=f_[int(.365*SR):int(6.15*SR)+k].copy(); b_=f_[int((6.15-1.578)*SR):int(12.*SR)].copy(); w=np.linspace(0,1,k)[:,None]; a_[-k:]*=np.cos(w*np.pi/2); b_[:k]*=np.sin(w*np.pi/2)
pon(M,fund(a_,.003,.0005)*g(-6.2),c0); pon(M,fund(b_,.0005,.6)*g(-6.2),c0+6.15-.365)
for f,d in((293.66,-24),(440.,-28)): pon(M,sala(es(piano(f,1.9,int(f)).mean(1))*0+pic(piano(f,1.9,int(f)),d),1.6,.3,3000,6),2.44)      # «Soy Alex»: dos notas suaves, para que no se quede solo
def grave(f,d,at,rel): t=np.arange(int(d*SR))/SR; x=np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t+.5)+.18*np.sin(2*np.pi*f*3*t); return es(x*np.minimum(1,t/at)*np.minimum(1,(d-t)/rel))
pon(M,grave(36.71,3.6,.4,1.2)*g(-23),12.33); pon(M,grave(41.2,5.6,1.0,.6)*g(-27),16.1)
# el cierre: la cámara se aparta y el botón entra con un toque de madera
pon(E,aire(1.1,160,620,300,.1,-.5,77,1.4)*g(-21),32.68); pon(E,sala(np.r_[pic(es(tono(golpe(210,.16,31,.25,42),0)[:,0]),-15),np.zeros((int(.5*SR),2))],.8,.16,3800,33),CT['u']+.02); pon(E,sala(np.r_[pic(piano(880.,.9,41),-27),np.zeros((int(.6*SR),2))],1.4,.3,5200,34),CT['u']+.03)
# ─── la voz de Alex: la toma entera, cortada solo en los silencios
y0=voz(ab('voz/alex.wav',1)); e=env(y0,.005,.05); y0=y0*(g(-17.)/np.sqrt((y0[e>e.max()*.12]**2).mean()))
GA=dict(una=5.8,dos=5.8,idea=1.6,nacio=1.,oficio=1.,invito=1.,web=.8)
for k,a,b,t in TOMA: z=np.repeat(rec(y0,a,b,.03,.12)*g(GA.get(k,0)),2,1); z=np.r_[z,np.zeros((int(.8*SR),2))]; pon(V,sala(z,.6,.055,4600,8)[:len(z)],t)
V=compr(V,-16,2.6,.005,.10,1.5); ev=env(V,.02,.35); d_=np.clip(ev/.10,0,1); M*=(1-.52*d_)[:,None]; R*=(1-.45*d_)[:,None]; E*=(1-.35*d_)[:,None]
# mientras habla, lo demás se aparta solo en la zona de las palabras (así no se nota que baja)
from scipy.signal import butter,sosfiltfilt
_s=butter(2,[330,3900],'bandpass',fs=SR,output='sos'); hueco=lambda x,k:x-sosfiltfilt(_s,x,axis=0)*(k*d_)[:,None]
M*=(10**(np.interp(np.arange(N)/SR,[0,10.6,11.0,15.2,16.0,21.9,22.4],[3.5,3.5,0,0,3.5,3.5,0])/20))[:,None]   # el piano solo, un poco más presente
M,E,R=hueco(M,.45),hueco(E,.66),hueco(R,.62)
fin=np.ones(N); n=int(.7*SR); fin[-n:]=np.cos(np.linspace(0,np.pi/2,n))**2
if __name__=='__main__':
    R=compr(R,-17,2.2,.004,.12); E=compr(E,-11,2.0,.004,.14); mix=(V*1.32+R+E+M)*fin[:,None]; mix=eq(mix,'highpass',26); mix=compr(mix,-9,1.8,.006,.18,.6); guarda('mix_casco.wav',np.tanh(mix*.95)/.95)
    for nn,xx in(('voz',V),('rea',R),('efe',E),('mús',M),('TOT',mix)): print('%-4s'%nn,' '.join('%3d'%max(-99,round(db(xx[int(t*SR):int((t+1)*SR)]))) for t in range(37)))
