# junta_curvas.py v k cara.pkl voz.wav m.json : guarda la curva de desfase de un tramo (para sumarlas todas cuando la grabación trae pocas imágenes)
import sys,json,pickle,numpy as np,torch
from sinc import *
torch.set_num_threads(1); v,k,fc,fw,fj=sys.argv[1:6]; NV=45; Z=pickle.load(open(fc,'rb')); C,ini=Z['C'],Z['ini']; x=voz16(fw)[int(ini*16000):int((ini+len(C)/25+1.6)*16000)]; W=json.load(open(fj))['palabras']; hab=np.zeros(len(C)+9,bool)
for w in W: hab[max(0,int((w['a']-ini)*25)):max(0,int((w['b']-ini)*25)+1)]=True
L=np.array([q for q in range(min(len(C),len(x)//640)-6) if hab[q:q+5].mean()>.7]); L=L[::max(1,len(L)//NV)]; M=red(); A=rasgos_voz(M,x); V=rasgos_boca(M,C,np.arange(len(C)),L); np.savez(f't/cu_{v}_{k}.npz',D=curva(V,A,L),T=L*.04+ini)
