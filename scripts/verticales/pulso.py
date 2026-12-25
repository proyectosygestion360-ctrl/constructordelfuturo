# pulso.py música pulsos… : dónde cae el primer golpe, si el pulso es el pedido y dónde están los acentos más fuertes
import sys; sys.path.insert(0,'../cine')
from son import *
for a in sys.argv[1:]:
    f,b=a.split('='); b=float(b); x=lee(f'mus/{f}.mp3',1)[:,0]; h=256; n=len(x)//h-4; w=np.hanning(1024); S=np.array([np.abs(np.fft.rfft(x[i*h:i*h+1024]*w)) for i in range(n)]); L=np.log1p(40*S); o=np.maximum(0,np.diff(L,axis=0)).sum(1); o=o-np.convolve(o,np.ones(43)/43,'same'); o=np.maximum(o,0); t=(np.arange(len(o))+1)*h/SR+512/SR
    best=(0,)
    for q in np.arange(b*.94,b*1.06,.1):
        p=60/q
        for ph in np.arange(0,p,.01):
            k=np.arange(ph,t[-1]-.1,p); s=np.interp(k,t,o).mean()
            if s>best[0]: best=(s,q,ph)
    s,q,ph=best; p=60/q; k=np.arange(ph,t[-1]-.1,p); lo=np.array([np.abs(np.fft.rfft(x[int(max(0,z-.02)*SR):int(max(0,z-.02)*SR)+4096]*np.hanning(4096)))[2:14].sum() for z in k if int(max(0,z-.02)*SR)+4096<len(x)]); m=[round(float(lo[i::4].mean()),1) for i in range(4)]
    r=[20*np.log10(np.sqrt((x[int(i*.5*SR):int((i+1)*.5*SR)]**2).mean())+1e-6) for i in range(int(len(x)/SR*2))]; top=np.argsort(-o)[:60]; z=[]
    for i in top:
        if all(abs(t[i]-u)>.25 for u in z): z.append(round(float(t[i]),2))
        if len(z)>9: break
    print(f,'dur',round(len(x)/SR,2),'pulso',round(q,1),'fase',round(ph,2),'graves por tiempo',m,'acentos',sorted(z)); print('   nivel',' '.join('%d'%-v for v in r))
