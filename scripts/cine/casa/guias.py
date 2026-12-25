# guias.py : coloca cada frase en su segundo, plano a plano. Sale una guía para la boca (solo quien habla en ese plano)
import sys; sys.path.insert(0,'../cine'); from son import lee,SR
import numpy as np, wave
def escribe(f,x):
    w=wave.open(f,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(np.repeat(x[:,None],2,1),-1,1)*32767).astype('<i2').tobytes()); w.close()
V={n:lee(f'voz/{n}.mp3',1)[:,0] for n in('alex','nico','marga','toni','clienta')}
#        plano: dur, [(voz, desde, hasta, en el segundo)]
G=dict(A=(8.0,[('alex',.04,.44,.84),('alex',1.22,3.62,2.84),('alex',4.60,5.10,5.44),('alex',5.48,6.24,6.02)]),
       B=(6.0,[('nico',.04,.74,.98),('nico',1.96,3.20,1.84),('nico',5.88,6.62,3.96),('nico',7.06,7.92,4.68)]),
       C=(7.0,[('marga',.10,.92,.56),('marga',2.12,3.50,1.98),('marga',6.10,6.64,4.50),('marga',7.08,8.0,5.06)]),
       D=(5.0,[('toni',.04,.88,.46),('toni',1.0,1.64,1.34),('toni',1.72,3.34,1.98)]),
       E=(6.0,[('alex',6.90,7.60,4.30)]),
       G=(10.0,[('alex',8.36,9.16,.34),('alex',9.88,11.52,1.34),('alex',12.28,16.82,3.22),('alex',17.21,17.78,7.96),('alex',18.0,18.72,8.62)]))
if __name__=='__main__':
    for k,(d,L) in G.items():
        x=np.zeros(int(d*SR))
        for v,a,b,t in L:
            s=V[v][int(a*SR):int(b*SR)].copy(); n=int(.012*SR); s[:n]*=np.linspace(0,1,n); s[-n:]*=np.linspace(1,0,n); i=int(t*SR); x[i:i+len(s)]+=s[:len(x)-i]
        x*=.8/np.abs(x).max(); escribe(f'voz/g_{k}.wav',x); print(k,d,'habla hasta',round(max(t+b-a for v,a,b,t in L),2))
