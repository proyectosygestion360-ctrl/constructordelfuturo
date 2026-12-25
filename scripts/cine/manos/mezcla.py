# mezcla.py : sonido de «Las manos». Cada oficio pone su ruido de verdad y una nota. Entre los cinco hacen la canción; la palmada la resuelve.
import sys; sys.path.insert(0,'../cine')
from son import *
from scipy.signal import lfilter
T=30.0; N=int(T*SR); g=lambda d:10**(d/20); Z=lambda:np.zeros((N,2)); BE=.625; _c={}
def ab(f,ch=2):
    if (f,ch) not in _c: _c[f,ch]=lee(f,ch)
    return _c[f,ch]
rec=lambda x,a,b,fa=.008,fb=.04: fund(x[int(max(0,a)*SR):int(b*SR)].copy(),fa,fb)
nor=lambda x,d: x*(g(d)/(np.sqrt((x**2).mean())+1e-9)); pic=lambda x,d: x*(g(d)/(np.abs(x).max()+1e-9)); es=lambda x: np.stack([x,x],1)
def pan(x,p0,p1=None): p=np.interp(np.linspace(0,1,len(x)),[0,1],[p0,p0 if p1 is None else p1]); m=x.mean(1); return np.stack([m*np.cos((p+1)*np.pi/4),m*np.sin((p+1)*np.pi/4)],1)*1.3
R,E,M,V=Z(),Z(),Z(),Z()
# ─── las cinco herramientas, con su sonido real, de izquierda a derecha
h=lambda k: eq(ab(f'voz/s_{k}.wav',1),'highpass',70)
for k,a,b,t,d in(('H1',.98,2.14,0,-19.5),('H2',.60,1.93,2.47,-19.5),('H3',.84,2.10,4.96,-20.5),('H4',.76,2.04,7.46,-19.5),('H5',.70,1.97,9.96,-20.5)):
    x=nor(rec(h(k),a,b,.012 if k=='H1' else .07,.11),d); n=len(x); ev_=env(x,.004,.03); cu=eq(eq(np.random.default_rng(int(k[1])).normal(size=(n,1)),'lowpass',330),'highpass',85); cu=cu/np.sqrt((cu**2).mean())*(ev_*(.8+.45*np.interp(np.arange(n),np.arange(0,n,1800),np.random.default_rng(9).normal(size=len(np.arange(0,n,1800))))).clip(0))[:,None]; x=campana(eq(x,'lowpass',9500),5200,-3.5,.7)+cu*.55
    x=x*(.62+.38*np.sin(np.linspace(.25,np.pi*.93,n)))[:,None]; pon(R,sala(pan(x,-.62,.66),.9,.13,4200,3),t)
pon(R,pan(nor(rec(h('H2'),2.36,2.80,.05,.10),-21),.6,-.6),3.90)   # la brocha vuelve pintando
def aire(d,f0,f1,f2,p0,p1,s,q=1.1):
    n=int(d*SR); r=np.random.default_rng(s).normal(size=n); b=1024; o=np.zeros(n+b); w=np.hanning(b); fr=np.fft.rfftfreq(b,1/SR)
    for i in range(0,n-b,b//4): fc=np.exp(np.interp(i/n,[0,.5,1],np.log([f0,f1,f2]))); o[i:i+b]+=np.fft.irfft(np.fft.rfft(r[i:i+b]*w)*np.exp(-(np.log((fr+1)/fc)/(q*.42))**2))*w
    o=o[:n]; o=o/np.abs(o).max()*np.sin(np.linspace(0,np.pi,n))**2; return pan(es(o),p0,p1)
for i,(t,f) in enumerate(((1.10,(500,1100,300)),(3.80,(400,900,260)),(6.22,(620,1400,380)),(8.70,(380,850,240)),(11.25,(560,1250,330)))): pon(E,aire(.46,*f,.6,-.7,20+i)*g(-24),t)   # la mano se retira
# ─── materiales afinados: barro, cubo de pintura, madera, azulejo y acero
def modal(f,ra,de,am,d,s,cl=.25,cf=2600):
    n=int(d*SR); t=np.arange(n)/SR; r=np.random.default_rng(s); x=sum(a*np.sin(2*np.pi*f*q*t+r.uniform(0,.6))*np.exp(-t/k) for q,k,a in zip(ra,de,am)); c=eq(r.normal(size=(n,1)),'lowpass',cf)[:,0]*np.exp(-t/.006); x=x+cl*.45*c/np.abs(c).max(); return eq(es(x*np.minimum(1,t/.0025)),'lowpass',5200)
MAT=dict(barro=lambda f,s:modal(f,(1,1.62,2.41,3.3),(.22,.13,.08,.05),(1,.45,.25,.12),1.0,s,.35,1800),cubo=lambda f,s:modal(f,(1,1.5,2.02,2.9),(.26,.12,.09,.05),(1,.32,.28,.14),1.0,s,.30,1500),madera=lambda f,s:modal(f,(1,3.93,9.2),(.40,.09,.03),(1,.30,.10),1.2,s,.22,3200),azulejo=lambda f,s:modal(f,(1,2.71,4.1,5.8),(.34,.16,.10,.05),(1,.34,.22,.14),1.2,s,.30,4200),acero=lambda f,s:modal(f,(1,2.0,2.76,5.40),(1.5,.9,.55,.25),(1,.30,.30,.14),3.0,s,.12,5200))
NO=[('barro',220.0),('cubo',246.94),('madera',277.18),('azulejo',329.63),('acero',369.99)]   # la si do# mi fa#: queda en el aire hasta la palmada
def nota(i,t,d,oct=1.,p=0.,se=0): m,f=NO[i]; x=MAT[m](f*oct,30+i+se); pon(M,sala(pan(pic(x,d),p),1.7,.34,3600,4+i),t)
for j in range(5): # al acabar cada palabra suena su nota, y antes las de los que ya pasaron
    for i in range(j+1): pon_t=BE*4*j+BE*3-(j-i)*BE/2; nota(i,pon_t,-13.5 if i==j else -19.5,1.,(-.4,-.2,0,.2,.4)[i],j)
pon(M,sala(pan(pic(rec(h('H5'),2.21,2.95,.002,.25),-17),.25),1.6,.25,6000,9),11.875)   # el acero, de verdad
# ─── ritmo: trocitos de cada herramienta
def roce(k,a,d,hp,s,ca=.004): x=eq(rec(h(k),a,a+d*3,ca,.01),'highpass',hp); t=np.arange(len(x))/SR; x=x*np.exp(-t/d)[:,None]; return pic(x,-12)
Q=dict(b=roce('H2',2.52,.05,900,1),l=roce('H3',1.10,.035,1500,2),k=roce('H4',1.30,.085,500,3),a=roce('H5',1.0,.022,3800,4),y=roce('H1',1.70,.045,1200,5))
def golpe(f,d,s,ruido=.10,k=17,b=26): t=np.arange(int(d*SR))/SR; x=np.sin(2*np.pi*(f*t+f*.55*(1-np.exp(-t*b))/b))*np.exp(-t*k)+ruido*eq(np.random.default_rng(s).normal(size=(len(t),1)),'lowpass',1300)[:,0]*np.exp(-t*60); return es(x*np.minimum(1,t/.0015))
BO=golpe(52,.5,1,.16,12)
st=BE/4; rng=np.random.default_rng(7)
def compas(t0,ca,n=16,vol=0.):
    for i in range(n):
        t=t0+i*st+rng.normal(0,.0015); v=vol+rng.normal(0,.7)
        if 'B' in ca and i in(0,8)+((6,14) if 'X' in ca else ()): pon(E,BO*g((-7 if i in(0,8) else -12)+vol),t)
        if 'y' in ca and i in(4,12): pon(E,pan(Q['y'],-.25)*g(-4+v),t)
        if 'b' in ca and i%4==2: pon(E,pan(Q['b'],-.35)*g(-3+v),t)
        if 'l' in ca and i%2==0: pon(E,pan(Q['l'],.35)*g((-3 if i%4==0 else -7)+v),t)
        if 'k' in ca and i in(4,12): pon(E,pan(Q['k'],.12)*g(-1+v),t)
        if 'a' in ca: pon(E,pan(Q['a'],.5)*g((-8,-15,-10,-14)[i%4]+v),t)
compas(2.5,'Bb',16,-8); compas(5,'Bbl',16,-7.5); compas(7.5,'Bblk',16,-6.5); compas(10,'Bblk',16,-5.5); compas(12.5,'Bbl',4,-8); compas(15,'Bbl',14,-9); compas(25,'Bbl',16,-9.5); compas(27.5,'Bb',8,-10)
# ─── bajo y colchón
def bajo(f,d,db_,at=.012): t=np.arange(int(d*SR))/SR; x=np.sin(2*np.pi*f*t)+.34*np.sin(4*np.pi*f*t)+.13*np.sin(6*np.pi*f*t); return es(np.tanh(x*1.2)*np.minimum(1,t/at)*np.minimum(1,(d-t)/.05)*np.exp(-t*.9))*g(db_)
for t,f,d in((7.5,55,1.0),(8.75,55,.9),(10,55,.9),(10.9375,55,.28),(11.25,55,.9),(12.5,41.2,.6),(13.125,41.2,.28),(13.4375,41.2,.28),(13.75,41.2,.28),(14.0625,46.25,.28),(14.375,49,.55),(15,55,1.0),(15.9375,55,.28),(16.25,46.25,.95),(22.5,55,1.1),(23.75,46.25,1.1),(25,36.71*2,1.1),(26.25,41.2*2,1.1),(27.5,55,1.2),(28.75,55,1.25)): pon(M,bajo(f,d,-16.5),t)
def colchon(fs,d,s,at,re,co=1500):
    n=int(d*SR); t=np.arange(n)/SR; r=np.random.default_rng(s); o=np.zeros((n,2))
    for f in fs:
        for c in(0,1):
            for _ in range(4): q=f*(1+r.normal(0,.0022)); fa=r.uniform(0,6.28); vi=1+.0016*np.sin(2*np.pi*r.uniform(3.8,5.2)*t+fa); o[:,c]+=sum(np.sin(2*np.pi*q*k*np.cumsum(vi)/SR+fa*k)/k**1.7 for k in(1,2,3,4))
    o=eq(eq(o,'lowpass',co,2),'highpass',120); e=np.minimum(1,t/at)*np.minimum(1,np.maximum(0,(d-t))/re); return nor(o,-20)*(np.sin(e*np.pi/2)**2)[:,None]
A_=[110,220,277.18,329.63]; Fm=[92.5,220,277.18,369.99]; D_=[146.83,220,293.66,369.99]; E_=[123.47,207.65,246.94,329.63]
for fs,t,d,db_,at,re,co in(([110,164.81],0,7.6,-13,3.,1.5,500),([110,164.81,220],6.5,6.2,-11,2.,.6,700),([82.41,164.81,246.94],12.45,2.6,-7,.5,.12,900),(A_,14.98,2.5,-5.5,.05,.5,1700),(A_,18.75,3.0,-4.5,.02,1.2,1500),(D_,20.9,1.75,-5.5,.6,.35,1500),(A_,22.48,1.35,-5,.08,.25,1700),(Fm,23.73,1.35,-5,.10,.25,1700),(D_,24.98,1.35,-5,.10,.25,1800),(E_,26.23,1.35,-4.5,.10,.25,1900),(A_,27.48,2.5,-4,.06,1.0,2100)): pon(M,colchon(fs,d,int(t*10)+1,at,re,co)*g(db_),t)
# ─── cuerda pulsada (nailon)
def cuerda(f,d,s,br=.55):
    L=int(SR/f-.5); r=np.random.default_rng(s); n=int(d*SR); e=np.zeros(n); b=r.uniform(-1,1,L); b=np.convolve(b,np.ones(7)/7,'same')*(1-br)+b*br*.5; e[:L]=b; p=max(2,int(L*.18)); e[p:]-=e[:-p]*.9; a=np.zeros(L+2); a[0]=1; k=.9972**(220/f)**.5; a[L]=-k*.5; a[L+1]=-k*.5; y=lfilter([1],a,e); y=np.interp(np.arange(n)*(f*(L+.5)/SR),np.arange(n),y,right=0); y=es(y); y=campana(campana(eq(eq(y,'lowpass',4800),'highpass',75),108,4,2.2),212,3,2.); return pic(fund(y,.0008,.12),-6)
def rasgueo(fs,t,db_,paso=.022,d=2.6,s=0):
    for i,f in enumerate(fs): pon(M,sala(pan(cuerda(f,d,s+i+int(t*7)),-.25+.12*i),1.5,.18,4200,2)*g(db_),t+i*paso)
rasgueo([110,164.81,220,277.18,329.63,440],15.0,-13); rasgueo([110,164.81,220,277.18,329.63,440],18.75,-9.5,.016,3.4); rasgueo([110,164.81,220,277.18,329.63,440],28.75,-10.5,.02,2.0)
for t,f in((15,1),(15.36,2),(15.64,3),(15.80,4),(16.20,5)): nota(f-1,t,-20,2. if f<3 else 1.,(-.4,-.2,0,.2,.4)[f-1],9)   # cada palabra de la casa, con su nota
for i,(t,f) in enumerate(((20.0,220),(20.3125,277.18),(20.625,329.63),(20.9375,293.66),(21.25,369.99),(21.5625,440),(21.875,369.99),(22.1875,329.63))): pon(M,sala(pan(cuerda(f,1.8,60+i),(-.3,.3)[i%2]),1.5,.2,4200,3)*g(-17+i*.35),t)
for t,f,d in((2.5,110,-19),(3.125,164.81,-20),(3.75,220,-19.5),(5,110,-18),(5.625,164.81,-19),(5.9375,220,-19),(6.25,277.18,-18.5),(7.5,110,-17),(7.8125,164.81,-18),(8.125,220,-18),(8.4375,277.18,-18),(8.75,329.63,-17.5),(10,110,-16),(10.3125,164.81,-17),(10.625,220,-17),(10.9375,277.18,-17),(11.25,329.63,-16.5),(11.5625,277.18,-17)): pon(M,sala(pan(cuerda(f,2.2,int(t*16)),-.22),1.6,.24,4000,6)*g(d),t)   # la guitarra entra por debajo y va creciendo
for i,t in enumerate((25.10,25.62,26.12)): pon(E,sala(pan(pic(MAT['madera']((277.18,329.63,440.)[i],70+i),-21),(-.45,0,.45)[i]),1.0,.2,3600,30+i),t+.03)   # las tres frases del cierre
ARP=dict(A=(220,329.63,440,277.18),F=(185,277.18,369.99,440),D=(220,293.66,369.99,440),E=(207.65,329.63,415.3,246.94))
for j,c in enumerate('AFDEA'):
    for i in range(4): pon(M,sala(pan(cuerda(ARP[c][i],1.6,90+j*4+i),(-.35,.3)[i%2]),1.4,.18,4400,5)*g(-16.5),22.5+j*1.25+i*BE/2)
for i,t in enumerate((25.0,25.3125,25.625,25.9375,26.25)): nota(i,t,-19,2. if i<3 else 1.,(-.4,-.2,0,.2,.4)[i],20)   # las cinco notas, juntas otra vez
nota(4,27.5,-22,1.,.3,31); pon(M,sala(pan(pic(MAT['acero'](440.,77),-17),-.2),2.0,.25,5200,8),18.752); pon(M,sala(pan(pic(MAT['acero'](440.,78),-19),.2),2.0,.25,5200,9),28.75)
# ─── los bloques caen: cada uno pesa y suena a lo suyo
S=lambda f: ab(f'../{f}.mp3')
def bl(t,cap,pn):
    for x,d in cap: pon(E,sala(pan(pic(x,d),pn),1.0,.13,3000,int(t*10)),t-np.abs(x.mean(1)).argmax()/SR if len(x)<SR*1.6 else t)
gp=lambda n,s: tono(rec(S(f'corp/sfx/golpe{n}'),.0,.8,.002,.2),s)
bl(13.125,((gp(1,-2),-9),(modal(185,(1,2.76,5.4),(.5,.25,.1),(1,.4,.2),1.4,3,.2),-15),(golpe(48,.6,2,.1,11),-8)),.35)
bl(13.4375,((gp(2,-4),-8),(golpe(54,.5,3,.1,13),-9)),-.35)
bl(13.75,((modal(138.6,(1,2.9,5.2),(.20,.08,.04),(1,.5,.25),.8,5,.6,2400),-10),(golpe(70,.35,4,.1,18),-11)),.35)
bl(14.0625,((tono(rec(S('fan/sfx/caja'),0,.5,.002,.1),-5),-10),(modal(123.5,(1,1.5,2.1),(.18,.1,.06),(1,.5,.3),.8,6,.5,1800),-12),(golpe(62,.4,5,.1,16),-10)),-.35)
bl(14.375,((gp(4,-6),-6),(golpe(41,1.0,6,.12,6.5),-5)),0.)
r=np.random.default_rng(9); n=int(1.1*SR); po=np.stack([eq(eq(r.normal(size=(n,1)),'highpass',1100),'lowpass',5600)[:,0]*np.interp(np.arange(n)/SR,[0,.03,.25,1.1],[0,1,.4,0])**1.6 for _ in(0,1)],1); pon(E,pic(po,-27),14.39)
pon(E,aire(.62,2600,700,220,0,.35,41,1.3)*g(-19),12.50)   # la pared se encoge
for i,L in enumerate((13.4375,13.75,14.0625,14.375)): pon(E,aire(.30,300,700,1500,(-.35,.35,-.35,0)[i],(-.35,.35,-.35,0)[i],50+i)*g(-25),L-.27)
# ─── la casa se abre, todo calla y… palmada
pon(E,aire(.95,160,520,1200,0,0,44,1.4)*g(-14),17.02); pon(E,aire(.7,900,420,160,-.8,.8,45,1.3)*g(-20),17.2)
q=sala(np.r_[pic(MAT['acero'](369.99,55),-8),np.zeros((SR,2))],2.2,.6,5000,12); re=eq(q[:int(1.25*SR)][::-1],'highpass',160); re=re*(np.linspace(0,1,len(re))**1.8)[:,None]; pon(E,pic(re,-17),18.75-1.25-.005)   # la nota que quedaba en el aire, al revés
pa=rec(h('H6'),1.085,1.62,.0008,.25); pon(E,sala(pic(np.repeat(pa,2,1) if pa.shape[1]==1 else pa,-3.5),1.9,.20,3600,14),18.742); pon(E,golpe(46,1.3,8,.10,5.2)*g(-6),18.75); t_=np.arange(int(.09*SR))/SR; cl=eq(eq(np.random.default_rng(3).normal(size=(len(t_),2)),'highpass',700),'lowpass',5200)*np.exp(-t_/.013)[:,None]; pon(E,sala(pic(cl,-10),1.7,.22,4200,15),18.75)
pon(E,pic(po[:int(.9*SR)],-29),18.80)
# ─── la voz
VOZ=[(0.,2.06,14.84),(2.12,4.24,19.05),(4.36,6.02,22.38),(6.07,8.62,24.09),(8.62,9.40,26.90),(9.40,10.30,27.68)]
y=voz(ab('voz/jose.mp3',1)); e=env(y,.005,.05); y=y*(g(-17.)/np.sqrt((y[e>e.max()*.12]**2).mean()))
for a,b,t in VOZ: z=np.repeat(rec(y,a,b,.012,.06),2,1); z=np.r_[z,np.zeros((int(.7*SR),2))]; pon(V,sala(z,.5,.05,4200,int(t))[:len(z)],t)
V=compr(V,-17,2.6,.005,.10,1.5)
ev=env(V,.02,.35); d_=np.clip(ev/.10,0,1); M*=(1-.60*d_)[:,None]; E*=(1-.42*d_)[:,None]
# mientras habla, todo lo demás se aparta solo en la zona de las palabras (así no se nota que baja)
from scipy.signal import butter,sosfiltfilt
_s=butter(2,[330,3900],'bandpass',fs=SR,output='sos'); hueco=lambda x,k:x-sosfiltfilt(_s,x,axis=0)*(k*d_)[:,None]
M,E,R=hueco(M,.62),hueco(E,.58),hueco(R,.62)
fin=np.ones(N); n=int(.55*SR); fin[-n:]=np.cos(np.linspace(0,np.pi/2,n))**2
if __name__=='__main__':
    R=compr(R,-16,2.2,.004,.12); E=compr(E,-12,2.0,.004,.12); mix=(V*1.38+R*g(1)+E+M*g(1.5))*fin[:,None]; mix=eq(mix,'highpass',28); mix=compr(mix,-10,1.8,.006,.18,.6); guarda('mix_manos.wav',np.tanh(mix*.95)/.95)
    for nn,xx in(('voz',V),('rea',R),('efe',E),('mús',M),('TOT',mix)): print('%-4s'%nn,' '.join('%3d'%max(-99,round(db(xx[int(t*SR):int((t+1)*SR)]))) for t in range(30)))
