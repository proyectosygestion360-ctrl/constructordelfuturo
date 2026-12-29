# ctc.py n hilos : solo la probabilidad de cada letra cada 20 ms → a/{n}_ctc.npy
import sys,time; n=sys.argv[1]; hi=int(sys.argv[2])
from alin import *
torch.set_num_threads(hi); t0=time.time(); x,sr=sf.read(f'a/{n}.wav'); x=x.mean(1) if x.ndim>1 else x; x=sosfiltfilt(butter(4,70,'hp',fs=sr,output='sos'),x); g=np.gcd(sr,16000); y=resample_poly(x,16000//g,sr//g).astype(np.float32); f=red(); FP=.02; T=len(y)//320; P=np.full((T,len(VOC)),-30.,np.float32); P[:,BL]=0; C,M=int(16/FP),int(1.6/FP)
with torch.inference_mode():
    for i in range(0,T,C):
        a,b=max(0,i-M),min(T,i+C+M); z=y[a*320:b*320+80]
        if len(z)<3200: break
        q=f(torch.from_numpy(np.ascontiguousarray(z))); k0=i-a; k1=min(len(q),k0+C); P[i:i+k1-k0]=q[k0:k1]; print(n,i*FP,f'{time.time()-t0:.0f}s',flush=True)
np.save(f'a/{n}_ctc.npy',P)
