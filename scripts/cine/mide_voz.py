# mide_voz.py carpeta : cuánto sobresale la voz de todo lo demás, frase a frase, en la banda de las palabras (300-4000 Hz)
import sys,os,numpy as np
from scipy.signal import butter,sosfiltfilt
os.chdir(sys.argv[1]); sys.path.insert(0,'.'); sys.path.insert(0,'..'); sys.path.insert(0,'../cine')
import mezcla as m
SR=48000; kv=float(sys.argv[2]); kr=float(sys.argv[3]); km=float(sys.argv[4])
s=butter(4,[300,4000],'bandpass',fs=SR,output='sos'); f=lambda x:sosfiltfilt(s,x.mean(1))
V=f(m.V)*kv; O=f(m.R*kr+m.E+m.M*km); h=int(.05*SR); n=min(len(V),len(O))//h
r=lambda x:np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-14); v,o=20*np.log10(r(V)),20*np.log10(r(O)); act=v>-42
i=0
while i<n:
    if act[i]:
        j=i
        while j<n and act[j:j+7].any(): j+=1
        k=[q for q in range(i,j) if act[q]]; d=v[k]-o[k]
        print(f'{i*.05:6.2f}–{j*.05:5.2f}  voz {v[k].mean():6.1f}  resto {o[k].mean():6.1f}  ventaja media {d.mean():5.1f}  peor cuarto {np.percentile(d,25):5.1f}  tapada {100*(d<0).mean():3.0f} %'); i=j
    else: i+=1
