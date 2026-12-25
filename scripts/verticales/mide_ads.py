# mide_ads.py anuncio… : ventaja de la voz (narrador y personajes) sobre lo demás, frase a frase, en 300-4000 Hz. No escribe nada.
import sys,numpy as np
from scipy.signal import butter,sosfiltfilt
sys.path.insert(0,'../cine'); src=open('mezcla.py').read().split('mix=(V*1.05')[0]
for a in sys.argv[1:]:
    sys_argv=sys.argv; sys.argv=['mezcla.py',a]; G={}; exec(src,G); sys.argv=sys_argv
    SR=48000; s=butter(4,[300,4000],'bandpass',fs=SR,output='sos'); f=lambda x:sosfiltfilt(s,x.mean(1))
    V=f(G['V']*1.05+G['D']); O=f(G['R']*G['gr']+G['E']*G['ge']+G['M']*G['gm']); h=int(.05*SR); n=min(len(V),len(O))//h
    r=lambda x:20*np.log10(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-14)); v,o=r(V),r(O); act=v>-42; i=0; L=[]
    while i<n:
        if act[i]:
            j=i
            while j<n and act[j:j+7].any(): j+=1
            k=[q for q in range(i,j) if act[q]]; d=v[k]-o[k]; L.append((i*.05,j*.05,d.mean(),np.percentile(d,25),100*(d<0).mean())); i=j
        else: i+=1
    L=[q for q in L if q[1]-q[0]>.25]
    print(f'{a:9s} peor {min(q[2] for q in L):5.1f} dB  ·  '+'  '.join(f'{q[0]:.1f}-{q[1]:.1f}:{q[2]:.0f}'+('*' if q[2]<6 else '') for q in L),flush=True)
