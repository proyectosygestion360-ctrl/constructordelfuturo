# sinc.py : modelo de sincronía boca-voz (SyncNet). mide(caras, tiempos, wav) → curva de distancia según el desfase, cada 10 ms
import sys,json,pickle,numpy as np,cv2,torch,torch.nn as nn,soundfile as sf
from scipy.signal import resample_poly
from scipy.fftpack import dct
def mfcc(x,sr=16000): # igual que python_speech_features.mfcc con sus valores por defecto
    x=np.append(x[0],x[1:]-.97*x[:-1]); wl,ws=int(.025*sr),int(.01*sr); n=1+max(0,int(np.ceil((len(x)-wl)/ws))); x=np.append(x,np.zeros((n-1)*ws+wl-len(x)+1)); F=np.lib.stride_tricks.sliding_window_view(x,wl)[::ws][:n]
    S=np.abs(np.fft.rfft(F,512))**2/512; en=S.sum(1); en=np.where(en==0,np.finfo(float).eps,en); hz=lambda m:700*(10**(m/2595)-1); mel=lambda h:2595*np.log10(1+h/700); b=np.floor(513*hz(np.linspace(mel(0),mel(sr/2),28))/sr); fb=np.zeros((26,257))
    for j in range(26):
        for i in range(int(b[j]),int(b[j+1])): fb[j,i]=(i-b[j])/(b[j+1]-b[j])
        for i in range(int(b[j+1]),int(b[j+2])): fb[j,i]=(b[j+2]-i)/(b[j+2]-b[j+1])
    f=S@fb.T; f=np.where(f==0,np.finfo(float).eps,f); c=dct(np.log(f),type=2,axis=1,norm='ortho')[:,:13]; c*=1+11*np.sin(np.pi*np.arange(13)/22); c[:,0]=np.log(en); return c
def red():
    B2,B3,R=nn.BatchNorm2d,nn.BatchNorm3d,lambda:nn.ReLU()
    m=nn.Module()
    m.netcnnaud=nn.Sequential(nn.Conv2d(1,64,3,1,1),B2(64),R(),nn.MaxPool2d(1,1),nn.Conv2d(64,192,3,1,1),B2(192),R(),nn.MaxPool2d(3,(1,2)),nn.Conv2d(192,384,3,padding=1),B2(384),R(),nn.Conv2d(384,256,3,padding=1),B2(256),R(),nn.Conv2d(256,256,3,padding=1),B2(256),R(),nn.MaxPool2d(3,2),nn.Conv2d(256,512,(5,4)),B2(512),R())
    m.netfcaud=nn.Sequential(nn.Linear(512,512),nn.BatchNorm1d(512),R(),nn.Linear(512,1024)); m.netfclip=nn.Sequential(nn.Linear(512,512),nn.BatchNorm1d(512),R(),nn.Linear(512,1024))
    m.netcnnlip=nn.Sequential(nn.Conv3d(3,96,(5,7,7),(1,2,2)),B3(96),R(),nn.MaxPool3d((1,3,3),(1,2,2)),nn.Conv3d(96,256,(1,5,5),(1,2,2),(0,1,1)),B3(256),R(),nn.MaxPool3d((1,3,3),(1,2,2),(0,1,1)),nn.Conv3d(256,256,(1,3,3),padding=(0,1,1)),B3(256),R(),nn.Conv3d(256,256,(1,3,3),padding=(0,1,1)),B3(256),R(),nn.Conv3d(256,256,(1,3,3),padding=(0,1,1)),B3(256),R(),nn.MaxPool3d((1,3,3),(1,2,2)),nn.Conv3d(256,512,(1,6,6)),B3(512),R())
    m.load_state_dict(torch.load('mod/boca/syncnet_v2.model',map_location='cpu',weights_only=True)); return m.eval()
def voz16(f): x,sr=sf.read(f); x=x.mean(1) if x.ndim>1 else x; g=np.gcd(sr,16000); return resample_poly(x,16000//g,sr//g)*32768
def rasgos_voz(M,x): # uno cada 10 ms
    c=mfcc(x).T.astype(np.float32); N=c.shape[1]-20; O=[]
    with torch.inference_mode():
        for a in range(0,N,512): b=torch.from_numpy(np.stack([c[:,i:i+20] for i in range(a,min(N,a+512))])[:,None]); O.append(M.netfcaud(M.netcnnaud(b).flatten(1)))
    return torch.cat(O).numpy()
def rasgos_boca(M,caras,idx,L): # idx: qué cara toca en cada 1/25 s · L: por qué cuadros empieza cada ventana de 5
    D={}; O=[]
    def g(i):
        if i not in D:
            if len(D)>40: D.pop(next(iter(D)))
            z=caras[i]; D[i]=(cv2.imdecode(np.frombuffer(z,np.uint8),1) if isinstance(z,bytes) else z).astype(np.float32).transpose(2,0,1) if len(z) else np.full((3,224,224),110,np.float32)
        return D[i]
    with torch.inference_mode():
        for a in range(0,len(L),12): b=torch.from_numpy(np.stack([np.stack([g(idx[k+j]) for j in range(5)],1) for k in L[a:a+12]])); O.append(M.netfclip(M.netcnnlip(b).flatten(1)))
    return torch.cat(O).numpy()
def curva(V,A,L,S=60): # distancia media de cada ventana a la voz desplazada s·10 ms
    D=np.full((len(L),2*S+1),np.nan,np.float32)
    for j,k in enumerate(L):
        i=4*k+np.arange(-S,S+1); ok=(i>=0)&(i<len(A)); D[j,ok]=np.sqrt(((A[i[ok]]-V[j]+1e-6)**2).sum(1))
    return D
def minimo(D,S=60): # → retraso de la imagen en ms (+ = la boca llega tarde) y confianza
    m=np.nanmean(D,0); m=np.convolve(np.pad(m,2,mode='edge'),np.ones(5)/5,'valid'); k=int(np.argmin(m)); d=0
    if 0<k<len(m)-1: a,b,c=m[k-1],m[k],m[k+1]; d=.5*(a-c)/(a-2*b+c+1e-9)
    return -(k+d-S)*10,float(np.median(m)-m[k]),m
