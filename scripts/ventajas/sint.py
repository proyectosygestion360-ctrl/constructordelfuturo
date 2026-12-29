# sint.py : efectos hechos aquí, sin gastar créditos (aire, chispas, metal, madera, papel, golpe, ventilador, foco, letrero). Cada llamada con otra semilla suena distinta
from pal import *
def _n(x): # mismo nivel de referencia que la paleta
    x=x if x.ndim==2 else np.repeat(x[:,None],2,1); n=480; e=np.sqrt(np.convolve((x**2).mean(1),np.ones(n)/n,'same').max()); return x*(10**(-12/20)/max(e,1e-6))
def soplo(d=.5,f0=500,f1=2600,pk=.62,an=.75,s=1,lado=1): # aire que pasa de un lado a otro
    from scipy.signal import stft,istft
    n=int(d*SR); r=np.random.default_rng(s); w=r.normal(size=n+4096); F,T,Z=stft(w,SR,nperseg=1024,noverlap=896); u=np.clip(T/d,0,1); fc=f0*(f1/f0)**(np.where(u<pk,(u/pk)**1.3,1-.55*(u-pk)/(1-pk))); a=np.where(u<pk,(u/pk)**2.2,(1-(u-pk)/(1-pk))**1.7); G=np.exp(-.5*(np.log2(np.maximum(F,20)[:,None]/fc[None])/an)**2)*a[None]; _,x=istft(Z*G,SR,nperseg=1024,noverlap=896); x=x[:n]; t=np.linspace(-1,1,n)*lado; p=(t*.8+1)*np.pi/4; return _n(fund(np.stack([x*np.cos(p),x*np.sin(p)],1),.004,.03)),d*pk
def crepita(d=1.,dens=260,s=1): # chispas de soldadura
    n=int(d*SR); r=np.random.default_rng(s); m=np.interp(np.arange(n),np.linspace(0,n,int(d*26)+2),r.random(int(d*26)+2)**2.2+.12); h=sosfilt(butter(3,5200,'highpass',fs=SR,output='sos'),r.normal(size=n))*m*.35; c=np.zeros(n)
    for i in r.integers(0,max(1,n-900),int(d*dens)): k=int(SR*r.uniform(.0012,.006)); c[i:i+k]+=r.normal(size=k)*np.exp(-np.arange(k)/k*5)*r.lognormal(0,.8)
    c=sosfilt(butter(2,[1800,11000],'bandpass',fs=SR,output='sos'),c); x=h+c*.55; y=np.stack([x,np.roll(x,int(.0007*SR))*.92],1); return _n(fund(y,.03,.12)),0.
def metal(f0=310,d=.5,s=1,bri=1.): # tapa, enchufe, golpe en chapa
    n=int((d+.1)*SR); t=np.arange(n)/SR; r=np.random.default_rng(s); x=np.zeros(n)
    for k,q in enumerate((1,1.71,2.76,3.9,5.4,7.1,8.93,11.3)): x+=np.sin(2*np.pi*f0*q*(1+r.uniform(-.012,.012))*t+r.uniform(0,6))*np.exp(-t/(d*.42/(1+.55*k)))*r.uniform(.5,1)/(1+k*.55/bri)
    c=sosfilt(butter(2,[900,9000],'bandpass',fs=SR,output='sos'),r.normal(size=n))*np.exp(-t/.006)*2.2; y=x*.6+c; return _n(fund(np.stack([y,np.roll(y,17)*.95],1),.0004,.06)),.003
def golpe(f=52,d=.34,s=1,cl_=.5): # algo pesado que se posa
    n=int(d*SR*1.6); t=np.arange(n)/SR; fr=f*(1+1.7*np.exp(-t/.028)); x=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t/(d*.36)); r=np.random.default_rng(s); c=sosfilt(butter(2,900,'lowpass',fs=SR,output='sos'),r.normal(size=n))*np.exp(-t/.018)*cl_; y=np.tanh((x+c)*1.4); return _n(fund(np.repeat(y[:,None],2,1),.001,.05)),.012
def madera(f=620,d=.07,s=1): # pieza que encaja
    n=int(.22*SR); t=np.arange(n)/SR; r=np.random.default_rng(s); x=sum(np.sin(2*np.pi*f*q*(1+r.uniform(-.02,.02))*t)*np.exp(-t/(d*w))*g for q,w,g in ((1,.5,1),(2.42,.28,.6),(4.1,.16,.4),(6.3,.09,.25))); c=sosfilt(butter(2,[700,7000],'bandpass',fs=SR,output='sos'),r.normal(size=n))*np.exp(-t/.0028)*1.5; y=x*.7+c; return _n(fund(np.stack([y,np.roll(y,11)],1),.0004,.05)),.002
def hoja(d=.26,s=1,br=1.): # papel o tarjeta que pasa
    n=int(d*SR); r=np.random.default_rng(s); t=np.linspace(0,1,n); m=sum(np.exp(-.5*((t-c)/w)**2)*g for c,w,g in ((.22+.06*r.random(),.07,.8),(.42+.1*r.random(),.05,1.),(.66+.08*r.random(),.09,.45))); x=sosfilt(butter(2,[1500*br,9000],'bandpass',fs=SR,output='sos'),r.normal(size=n))*m; x=x*(1+.6*np.interp(np.arange(n),np.linspace(0,n,40),r.normal(size=40))); p=np.linspace(-.5,.5,n)*r.choice([-1,1]); p=(p+1)*np.pi/4; return _n(fund(np.stack([x*np.cos(p),x*np.sin(p)],1),.004,.04)),d*.42
def ventil(d=1.6,s=1):
    n=int(d*SR); t=np.arange(n)/SR; r=np.random.default_rng(s); u=np.minimum(1,t/.5); x=sosfilt(butter(2,[140,1100],'bandpass',fs=SR,output='sos'),r.normal(size=n)); f=16*u; x=x*(1+.45*np.sin(2*np.pi*np.cumsum(f)/SR))*u; return _n(fund(np.stack([x,np.roll(x,300)],1),.05,.45)),0.
def foco(s=1): # clac de foco de teatro con su zumbido
    a,_=golpe(78,.16,s,1.4); b_,_=metal(520+40*s,.10,s,.7); n=int(.9*SR); t=np.arange(n)/SR; z=(np.sin(2*np.pi*100*t)+.4*np.sin(2*np.pi*200*t+1)+.2*np.sin(2*np.pi*300*t))*np.exp(-t/.35)*.05; y=np.zeros((n,2)); y[:len(a)]+=a*.9; y[:len(b_)]+=b_*.35; y+=z[:,None]*.6; return _n(fund(y,.0005,.2)),.01
def letras(d=.6,s=1): # letrero de estación
    n=int((d+.12)*SR); y=np.zeros((n,2)); r=np.random.default_rng(s); t=0.
    while t<d: x,_=madera(r.uniform(900,1900),.03,int(r.integers(1e6))); i=int(t*SR); k=min(len(x),n-i); y[i:i+k]+=x[:k]*r.uniform(.4,1); t+=r.uniform(.016,.034)
    return _n(fund(y,.001,.08)),0.
def pasos(d=1.,n_=7,s=1): # gente que llega corriendo
    n=int((d+.2)*SR); y=np.zeros((n,2)); r=np.random.default_rng(s)
    for j in range(n_*3): x,_=golpe(r.uniform(85,130),.09,int(r.integers(1e6)),1.6); i=int(r.uniform(0,d)*SR); k=min(len(x),n-i); p=(r.uniform(-.8,.8)+1)*np.pi/4; y[i:i+k]+=x[:k]*np.array([np.cos(p),np.sin(p)])*r.uniform(.4,1)
    return _n(fund(eq(y,'highpass',90),.01,.1)),0.
def subida(d=1.4,f0=300,f1=5200,s=1): # tensión que crece y se corta
    x,_=soplo(d,f0,f1,.96,.6,s); return x,d*.96
