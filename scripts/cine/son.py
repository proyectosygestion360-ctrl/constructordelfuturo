# caja de herramientas de sonido (48 kHz, coma flotante)
import numpy as np, subprocess, wave, json, os
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve,resample_poly
SR=48000
def lee(f,ch=2,vel=1.):
    a=[] if vel==1. else ['-af',f'atempo={vel}']
    r=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,*a,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(r,np.float32).reshape(-1,ch).astype(np.float64)
def eq(x,tipo,f,o=2): return sosfiltfilt(butter(o,f,tipo,fs=SR,output='sos'),x,axis=0)
def campana(x,f,g,q=1.):
    A=10**(g/40); w=2*np.pi*f/SR; a=np.sin(w)/(2*q); b=np.array([1+a*A,-2*np.cos(w),1-a*A]); c=np.array([1+a/A,-2*np.cos(w),1-a/A]); return sosfilt(np.r_[b/c[0],c/c[0]][None],x,axis=0)
def fund(x,a=.01,b=.02):
    n=len(x); e=np.ones(n); i=min(n,int(a*SR)); j=min(n,int(b*SR))
    if i: e[:i]=np.sin(np.linspace(0,np.pi/2,i))**2
    if j: e[-j:]*=np.cos(np.linspace(0,np.pi/2,j))**2
    return x*e[:,None]
def pon(m,x,t,g=1.):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    k=min(len(x),len(m)-i)
    if k>0: m[i:i+k]+=x[:k]*g
def env(x,at=.008,re=.12):
    a=np.abs(x).max(1); n=int(.005*SR); a=a[:len(a)//n*n].reshape(-1,n).max(1); y=np.zeros_like(a); ka,kr=np.exp(-.005/at),np.exp(-.005/re); v=0
    for i,q in enumerate(a): k=ka if q>v else kr; v=k*v+(1-k)*q; y[i]=v
    return np.interp(np.arange(len(x)),np.arange(len(y))*n,y)
def compr(x,um=-20,r=3.,at=.006,re=.14,mk=0.):
    e=20*np.log10(env(x,at,re)+1e-9); g=np.where(e>um,(um-e)*(1-1/r),0)+mk; return x*(10**(g/20))[:,None]
def rms(x,v=1.1):
    n=int(v*SR); p=(x**2).mean(1); c=np.cumsum(np.pad(p,(n//2+1,n-n//2),'edge')); return np.sqrt(np.maximum((c[n:n+len(p)]-c[:len(p)])/n,1e-12))
def nivela(M,ts,db,lo=-8,hi=19,v=1.1,s=.5):
    meta=np.interp(np.arange(len(M))/SR,ts,db); g=np.clip(meta-20*np.log10(rms(M,v)),lo,hi); k=int(s*SR); g=fftconvolve(np.pad(g,(k//2,k-k//2-1),'edge'),np.hanning(k)/np.hanning(k).sum(),'valid'); return M*(10**(g/20))[:,None]
def voz(x): x=eq(x,'highpass',70); x=campana(x,210,-1.5,.9); x=campana(x,3400,2.4,.8); x=campana(x,9500,1.6,.7); return compr(x,-22,3.,mk=3.)
def tono(x,semis): # cambia el tono (y la duración) para que ningún efecto suene igual dos veces
    r=2**(semis/12); q=int(round(1000*r)); return resample_poly(x,1000,q,axis=0)
def sala(x,seg=1.2,g=.2,corte=5200,semilla=1):
    n=int(seg*SR); r=np.random.default_rng(semilla).normal(size=(n,2))*np.exp(-np.arange(n)/SR*6.2/seg)[:,None]; r=eq(r,'lowpass',corte); r=eq(r,'highpass',220); r/=np.sqrt((r**2).sum(0)); w=np.stack([fftconvolve(x.mean(1) if x.shape[1]>1 else x[:,0],r[:,c]) for c in(0,1)],1); y=np.zeros((len(w),2)); y[:len(x)]+=x; return y+w*g
def guarda(f,x):
    o=(np.clip(x,-1,1)*32767).astype(np.int16); w=wave.open(f,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(o.tobytes()); w.close()
db=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9)
def planos(P,N,gan):
    """sonido real de cada plano, colocado donde cae en el montaje"""
    A=np.zeros((N,2))
    for p in P['planos']:
        v=p.get('vel',1.); x=lee(os.path.join(P['dir'],p['clip']),2,v); i=int(p['ini']/v*SR); d=p['t1']-p['t0']; x=x[i:i+int((d+.10)*SR)]
        if len(x)<100: continue
        x=fund(x,.03,.10); x=eq(x,'highpass',45); pon(A,x,p['t0'],gan.get(p['id'],1.))
    return A
