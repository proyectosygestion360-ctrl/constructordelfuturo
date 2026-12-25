# limpia.py : saca la voz de Alex de encima de la música suave del vídeo de la web (resta lo que suena en los silencios)
import sys; sys.path.insert(0,'../cine')
from son import *
from scipy.signal import stft,istft
from scipy.ndimage import uniform_filter1d,gaussian_filter
x=lee('trozos.wav',2); m=x.mean(1); print('lateral/central',round(db((x[:,0]-x[:,1])/2)-db(m),1))
f,t,Z=stft(m,SR,nperseg=2048,noverlap=1536); P=np.abs(Z)**2; e=10*np.log10(P[(f>150)&(f<5000)].mean(0)+1e-12); e=uniform_filter1d(e,5)
# silencios de verdad: los más flojos de cada tramo de 3 s
q=np.zeros(len(t),bool)
for a in np.arange(0,t[-1],1.5):
    k=np.where((t>=a-1)&(t<a+2.5))[0]; k=k[e[k]>-85]
    if len(k)>20: th=np.percentile(e[k],9); q[k[e[k]<=th]]=True
print('silencios',q.sum(),'nivel silencio',round(e[q].mean(),1),'voz',round(np.percentile(e,75),1))
# ruido que cambia despacio: media de los silencios cercanos
N=np.zeros_like(P); idx=np.where(q)[0]
for i in range(0,len(t),8):
    w=np.exp(-((t[idx]-t[i])/2.2)**2)+1e-6; N[:,i:i+8]=((P[:,idx]*w).sum(1)/w.sum())[:,None]
N=gaussian_filter(N,(1.2,0)); G=np.maximum(1-2.2*N/(P+1e-14),0); G=np.maximum(np.sqrt(G),10**(-17/20)); G=gaussian_filter(G,(.8,.9))
_,y=istft(Z*G,SR,nperseg=2048,noverlap=1536); y=y[:len(m)]; y=np.pad(y,(0,len(m)-len(y)))
# puerta muy suave entre frases
g=np.interp(np.arange(len(y))/SR,t,np.clip((e-(e[q].mean()+5))/7,0,1)); k=int(.05*SR); g=np.convolve(g,np.hanning(k)/np.hanning(k).sum(),'same'); y=y*(10**(-14/20)+(1-10**(-14/20))*g)
guarda('voz_limpia.wav',np.stack([y,y],1)/np.abs(y).max()*.8)
print('silencio antes/después',round(db(m[int(54.0*SR):int(54.15*SR)]),1),round(db(y[int(54.0*SR):int(54.15*SR)]),1),'· 33.4-33.8:',round(db(m[int(33.4*SR):int(33.8*SR)]),1),round(db(y[int(33.4*SR):int(33.8*SR)]),1))
