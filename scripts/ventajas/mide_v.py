# mide_v.py etiqueta caras.pkl voz.wav palabras.json [ventanas] : desfase boca-voz de un vídeo montado, entero y por tramos
import sys,json,pickle,numpy as np,torch,time
from sinc import *
torch.set_num_threads(int(__import__('os').environ.get('HILOS','2'))); et,fc,fw,fj=sys.argv[1:5]; NV=int(sys.argv[5]) if len(sys.argv)>5 else 420; t0=time.time(); Z=pickle.load(open(fc,'rb')); C,ini=Z['C'],Z['ini']; x=voz16(fw)[int(ini*16000):int((ini+len(C)/25+1.6)*16000)]; W=json.load(open(fj))['palabras']; hab=np.zeros(len(C)+9,bool)
for w in W: hab[max(0,int((w['a']-ini)*25)):max(0,int((w['b']-ini)*25)+1)]=True
L=np.array([k for k in range(min(len(C),len(x)//640)-6) if hab[k:k+5].mean()>.7]); L=L[::max(1,len(L)//NV)]; M=red(); A=rasgos_voz(M,x); V=rasgos_boca(M,C,np.arange(len(C)),L); D=curva(V,A,L); r,c,m=minimo(D); T=L*.04+ini; q=max(12,(T[-1]-T[0])/8)
print(f'{et}: la boca llega {r:+.0f} ms · confianza {c:.2f} · {len(L)} ventanas · {time.time()-t0:.0f}s ·',' '.join(f'{a:.0f}s:{minimo(D[(T>=a)&(T<a+q)])[0]:+.0f}({minimo(D[(T>=a)&(T<a+q)])[1]:.1f})' for a in np.arange(T[0],T[-1]-q*.5,q) if ((T>=a)&(T<a+q)).sum()>20),flush=True)
