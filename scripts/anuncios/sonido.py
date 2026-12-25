# Música y efectos hechos desde cero (sin muestras de nadie). Uso: sonido.py carpeta id…
import sys,json,wave,numpy as np
SR=48000;out=sys.argv[1]
def env(n,a,d):t=np.arange(n)/SR;return np.minimum(t/a,1)*np.exp(-t/d)
def ruido(n,g,k):
    x=g.standard_normal(n);f=np.fft.rfft(x);h=np.fft.rfftfreq(n,1/SR);f*=np.exp(-((np.log(h+1)-np.log(k))/.7)**2);y=np.fft.irfft(f,n);return y/np.abs(y).max()
def sen(f,n,d,arm=(1,),a=.004):
    t=np.arange(n)/SR;return sum(v*np.sin(2*np.pi*f*(i+1)*t) for i,v in enumerate(arm))*env(n,a,d)
def cuerda(f,n,d,brillo):
    # cuerda pulsada: los armónicos altos se apagan antes, como en una guitarra
    t=np.arange(n)/SR;y=np.zeros(n)
    for i in range(1,11):
        if f*i<15000:y+=np.sin(2*np.pi*f*i*(1+.0004*i*i)*t+i)*i**-brillo*np.exp(-t*(1+.42*i)/d)
    return y*np.minimum(t/.0025,1)
def sala(x,g,seg,h):
    # eco de sala muy corto
    n=int(SR*seg);ir=g.standard_normal(n)*np.exp(-np.arange(n)/(SR*seg/5));F=np.fft.rfft(ir);q=np.fft.rfftfreq(n,1/SR);F*=np.clip(q/300,0,1)/(1+(q/5200)**2);ir=np.fft.irfft(F,n);ir/=np.sqrt((ir**2).sum())
    L=len(x)+n;return x+h*np.fft.irfft(np.fft.rfft(x,L)*np.fft.rfft(ir,L),L)[:len(x)]
def fx(k,g,m):
    n=int(SR*.9);t=np.arange(n)/SR
    if k in('pase','pasex','barrido','puerta'):
        e=np.exp(-((t-.32)/.13)**2);return (ruido(n,g,900*m)*.6+ruido(n,g,260*m)*.6)*e*.75
    if k=='golpe':return sen(62*m,n,.16,(1,.4))*1.0+ruido(n,g,1800)*env(n,.001,.02)*.3
    if k=='vib':return np.sign(np.sin(2*np.pi*155*m*t))*.13*((t<.13)|((t>.2)&(t<.33)))+sen(155*m,n,.25)*.25
    if k in('pop','pop2'):
        f=(420 if k=='pop' else 560)*m;return np.sin(2*np.pi*np.cumsum(f*(1+1.2*np.exp(-t/.02)))/SR)*env(n,.002,.06)*.55
    if k=='tono':return sen(660*m,n,.3,(1,.3,.1))*.35+np.roll(sen(880*m,n,.3,(1,.3)),int(.16*SR))*(t>.16)*.35
    if k=='tecla':return ruido(n,g,2600*m)*env(n,.001,.012)*.6+sen(210*m,n,.02)*.3
    if k=='boli':return ruido(n,g,3800*m)*np.exp(-((t-.12)/.05)**2)*.4+ruido(n,g,3300*m)*np.exp(-((t-.29)/.08)**2)*.45
    if k=='azulejos':
        y=np.zeros(int(SR*2.2))
        for i in range(20):
            p=int(SR*(i*.07+g.random()*.05));m2=int(SR*.35);y[p:p+m2]+=(sen(1900*m*(.7+g.random()*.8),m2,.045,(1,.6,.4))+ruido(m2,g,3000)*env(m2,.001,.03))*.22
        return y
    if k=='sello':return sen(95*m,n,.09,(1,.5))*.9+ruido(n,g,700)*env(n,.001,.04)*.7
    if k=='papel':return ruido(n,g,3000*m)*(np.exp(-((t-.1)/.07)**2)+.6*np.exp(-((t-.26)/.05)**2))*.4
    if k=='enviar':return np.sin(2*np.pi*np.cumsum(500*m+1500*np.minimum(t,.12))/SR)*env(n,.004,.07)*.4
    if k=='timbre':return sen(784*m,n,.5,(1,.4,.2))*.35+np.roll(sen(622*m,n,.5,(1,.4,.2)),int(.32*SR))*(t>.32)*.35
    if k=='salto':return np.sin(2*np.pi*np.cumsum(260*m+500*np.sin(np.pi*np.minimum(t/.4,1)))/SR)*np.exp(-((t-.2)/.12)**2)*.3
    if k=='encoge':return np.sin(2*np.pi*np.cumsum(700*m*np.exp(-t/.35)+90)/SR)*np.exp(-((t-.3)/.2)**2)*.4+ruido(n,g,400)*np.exp(-((t-.6)/.05)**2)*.5
    if k=='paso':return ruido(n,g,330*m)*env(n,.003,.05)*.8+sen(80*m,n,.06)*.5
    if k=='puntos':
        y=np.zeros(int(SR*2.9))
        for i in range(34):
            p=int(SR*2.8*i/34);m2=int(SR*.08);y[p:p+m2]+=sen(500*m*2**(i/24),m2,.02)*.16
        return y
    if k=='clic':return ruido(n,g,2600*m)*env(n,.001,.01)*.6+sen(980*m,n,.03)*.35
    if k=='uno':
        y=np.zeros(n);m2=int(SR*.3);y[:int(SR*.05)]+=ruido(int(SR*.05),g,1500)*env(int(SR*.05),.001,.012)*.5;p=int(SR*.5)
        for q in range(4):a=p+int(SR*q*.028);y[a:a+m2]+=(sen((1500+g.random()*1500)*m,m2,.05,(1,.5,.4))+ruido(m2,g,3200)*env(m2,.001,.03))[:len(y)-a]*.3
        return y
    if k=='agua':
        n=int(SR*2.8);t=np.arange(n)/SR;return (ruido(n,g,2400*m)+.5*ruido(n,g,900))*np.minimum(t/.3,1)*np.minimum((2.8-t)/.6,1)*(.85+.15*np.sin(2*np.pi*3.1*t))*.16
    if k=='cadena':
        y=np.zeros(int(SR*1.1))
        for q in range(16):a=int(SR*(q*.055+g.random()*.02));m2=int(SR*.12);y[a:a+m2]+=sen((1700+g.random()*2200)*m,m2,.022,(1,.6,.5))*.16
        return y
    raise SystemExit(k)
PROG=[[0,9,5,7],[0,5,9,7],[9,5,0,7],[0,4,5,7],[5,7,9,0]]
for num,i in enumerate(sys.argv[2:]):
    j=json.load(open(f'{out}/{i}.json'));N=int(SR*j['dur']);g=np.random.default_rng(num+7);y=np.zeros(N+SR*4);b=.6
    suave=i in('ducha3',);base=196*2**([0,3,-2,5,1,-4,2,4,-1,6,-3,0,-5,2,3][num]/12);pr=PROG[num%5];est=num%4
    def pon(t,s,v):p=int(t*SR);y[p:p+len(s)]+=s[:len(y)-p]*v
    beats=int(j['dur']/b)
    for c in range(beats//4+1):
        r=pr[c%4];menor=r in(9,4);ac=[0,3 if menor else 4,7,12]
        for k in ac[:3]:
            n=int(SR*2.9);t=np.arange(n)/SR;f=base*2**((r+k)/12);pad=(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.004*t)+.2*np.sin(4*np.pi*f*t))*np.minimum(t/.5,1)*np.minimum((2.9-t)/.6,1);pon(c*2.4,pad,.032)
        for q in range(8):
            if suave and q%2:continue
            if est==1 and q in(1,6):continue
            if est==3 and q in(2,5):continue
            f=base*2*2**((r+ac[[0,2,1,3,2,1,3,2][(q+num)%8]])/12);v=.15*(1 if q%4==0 else .68+.12*(q%2))
            pon(c*2.4+q*.3+(.025 if q%2 else 0),cuerda(f,int(SR*1.4),[.9,.5,1.2,.7][est],[1.05,.8,1.25,.9][est]),v)
            if q in(0,3,6) and c%2 and not suave:pon(c*2.4+q*.3,cuerda(f*2,int(SR*.9),.45,.9),.05)
        pon(c*2.4,sen(base/2*2**((r-(12 if r>6 else 0))/12),int(SR*1.8),.6,(1,.5,.25,.1),.01),.12)
    if not suave:
        for q in range(beats):
            t=np.arange(int(SR*.3))/SR;bombo=np.sin(2*np.pi*np.cumsum(48+110*np.exp(-t/.025))/SR)*np.exp(-t/.11)
            if q>=2:pon(q*b,bombo,.2 if (q%2==0 or est==2) else 0)
            if q>=4 and q%2:pon(q*b,ruido(int(SR*.2),g,1900)*env(int(SR*.2),.001,.05),.2)
            if q>=4:pon(q*b+.3,ruido(int(SR*.08),g,8000)*env(int(SR*.08),.001,.018),.16)
            if q>=8:pon(q*b+.15,ruido(int(SR*.06),g,9500)*env(int(SR*.06),.001,.012),.07);pon(q*b+.45,ruido(int(SR*.06),g,9500)*env(int(SR*.06),.001,.012),.07)
    mus=y.copy();y[:]=0;duck=np.ones(len(y))
    for t0,k in j['fx']:
        s=fx(k,g,.88+.24*((num*7%15)/14));pon(max(0,t0-(.05 if k in('pase','pasex','barrido') else 0)),s,.5);p=int(t0*SR);duck[p:p+int(.25*SR)]*=.72
    duck=np.convolve(duck,np.ones(2400)/2400,'same');z=(sala(mus,g,1.1,.2)*duck+sala(y,g,.7,.16))[:N];f=int(.5*SR);z[-f:]*=np.linspace(1,0,f)
    d=int(.011*SR);iz=z;de=z*.86+np.concatenate([np.zeros(d),z[:-d]])*.14
    st=np.tanh(np.stack([iz,de],1)*1.15);st=st/np.abs(st).max()*.85
    w=wave.open(f'{out}/{i}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((st*32767).astype('<i2').tobytes());w.close()
