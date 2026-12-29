# voz_l.py v : voz limpia y con cuerpo → s/{v}_v.wav (48 kHz, estéreo). Tono igualado entre las tres grabaciones, eses suaves y nivel constante
import sys; sys.path.insert(0,'../cine')
from son import *
from scipy.signal import firwin2,stft,istft
from scipy.ndimage import gaussian_filter1d,minimum_filter1d
os.makedirs('s',exist_ok=True); v=sys.argv[1]; x=lee(f'm/{v}_voz.wav',1)[:,0]
x=x/np.sqrt(np.mean(x[np.abs(x)>np.abs(x).max()*.02]**2))*.1; x=sosfiltfilt(butter(3,72,'highpass',fs=SR,output='sos'),x)
# 1) aire de la habitación: baja hasta 12 dB lo que está por debajo del ruido medido en las pausas
f,t,Z=stft(x,SR,nperseg=2048,noverlap=1536); A=np.abs(Z); e=10*np.log10((A**2).sum(0)+1e-12); vivo=e>e.max()-95; ru=A[:,vivo][:,e[vivo]<np.percentile(e[vivo],10)]; R_=np.sqrt((ru**2).mean(1))[:,None]*1.9
G=np.clip(1-(R_/np.maximum(A,1e-12))**2,0,1)**.5; G=np.maximum(G,10**(-12/20)); G=gaussian_filter1d(gaussian_filter1d(G,1.2,axis=0),1.1,axis=1); _,x=istft(Z*G,SR,nperseg=2048,noverlap=1536)
# 2) mismo color para las tres grabaciones (corrección de 6 dB como mucho)
f,t,Z=stft(x,SR,nperseg=4096); P=np.abs(Z)**2; e=P.sum(0); P=P[:,e>np.percentile(e,62)].mean(1); B=[90,180,350,700,1400,2800,5600,10500]; meta=np.array([-5.5,0,0,-4,-12.5,-17.5,-25,-33.]); b=np.array([10*np.log10(P[(f>=c/1.41)&(f<c*1.41)].mean()+1e-15) for c in B]); d=meta-b; d-=np.average(d,weights=[.3,1,1,1,1,1,.6,.3]); d=np.clip(d,-6,6)
fr=np.array([0,40]+B+[17000,24000]); g=np.r_[d[0],d[0],d,d[-1]-2,d[-1]-8]; q=np.geomspace(30,24000,120); gg=gaussian_filter1d(np.interp(np.log(q),np.log(np.maximum(fr,20)),g),4); h=firwin2(2047,np.r_[0,q[:-1],24000]/24000,10**(np.r_[gg[0],gg[:-1],gg[-1]]/20)); x=fftconvolve(x,h,'same')
# 3) eses
s=sosfiltfilt(butter(3,[5200,10500],'bandpass',fs=SR,output='sos'),x); es=env(s[:,None],.001,.05); et=env(x[:,None],.004,.09); r=20*np.log10(es/np.maximum(et,1e-6)+1e-9); gs=10**(-np.clip((r+11)*.75,0,9)/20); n=int(.004*SR); gs=fftconvolve(np.pad(gs,n,'edge'),np.hanning(2*n+1)/np.hanning(2*n+1).sum(),'valid'); x=x-s*(1-gs)
# 4) nivel: suave a lo largo del vídeo y compresión en dos pasos
x=x[:,None]; x=campana(x,280,-1.5,1.1); x=campana(x,3300,1.8,.8); act=np.interp(np.arange(len(x)),np.arange(0,len(x),480),(rms(x,.4)[::480]>10**(-42/20)).astype(float))
x=nivela(x,[0,1],[-21,-21],-7,9,.9,.7); x=compr(x,-24,2.2,at=.012,re=.18,mk=2); x=compr(x,-16,3.2,at=.004,re=.09,mk=1.5); # 5) las palabras que se come (que, de, y…) suben sin tocar las fuertes
for k_ in range(2):
    e=20*np.log10(rms(x,.07)+1e-9); u=np.clip((-21-e)*.42,0,7)*np.clip((e+52)/9,0,1); n=int(.018*SR); u=fftconvolve(np.pad(u,n,'edge'),np.hanning(2*n+1)/np.hanning(2*n+1).sum(),'valid'); x=x*(10**(u/20))[:,None]
x*=10**(-18/20)/np.sqrt(np.mean(x[np.abs(x[:,0])>.02]**2)); pk=np.abs(x).max(); x=np.tanh(x*1.05)/1.05 if pk>.98 else x
guarda(f's/{v}_v.wav',np.repeat(x,2,1)); print(v,'corrección',[round(float(k),1) for k in d],'pico %.1f'%(20*np.log10(np.abs(x).max())))
