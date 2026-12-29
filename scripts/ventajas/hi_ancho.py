# hi_ancho.py n : el mismo medidor de retraso.py pero buscando hasta 1,6 s, entero y por tramos de 30 s, pesando solo los ratos con imagen
import sys,json,numpy as np
from retraso import datos,filas
n=sys.argv[1]; H=.01; g,X,Y=datos(n); W=np.load('a/boca_W.npy'); Z=filas(X); y=np.c_[Z,np.ones(len(Z))]@W; y=(y-y.mean(0))/y.std(0)
P=np.sort(np.array([float(x.split(',')[0]) for x in open(f'a/{n}_pts.txt') if x.strip()])); d=np.diff(P); i=np.clip(np.searchsorted(P,g,side='right')-1,0,len(d)-1); den=(d[i]<.2).astype(float) # ratos con imágenes seguidas
L=np.arange(-40,161); pes=np.array([1.,1.,.5]); E=(y[:,None,:]*0) if 0 else None
def par(m): # parecido por retraso, solo donde la imagen (desplazada) es densa
    o=[]
    for s in L:
        w=np.roll(den,-s)*m; q=(y*np.roll(Y,-s,0)*pes).sum(1)/pes.sum(); o.append((q*w).sum()/max(w.sum(),1))
    return np.array(o)
def pico(c):
    k=int(c.argmax()); e=np.sort(np.array([c[j] for j in range(1,len(c)-1) if c[j]>c[j-1] and c[j]>=c[j+1] and abs(j-k)>8]))[::-1]; return f'{L[k]*10:+d} ms ({c[k]:.2f}; segundo pico {e[0] if len(e) else 0:.2f})'
print(n,'entero:',pico(par(np.ones(len(g)))),'densidad',round(den.mean(),2))
for a in range(0,int(g[-1])-15,30): m=((g>=a)&(g<a+30)).astype(float); print(f'  {a}-{a+30}s:',pico(par(m)),'· parecido en 290:',round(float(par(m)[list(L).index(29)]),2))
