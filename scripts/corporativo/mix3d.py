import sys,os; sys.path.insert(0,'TRABAJO/cine'); from son import *
import random
os.chdir('TRABAJO/corp'); T=40; N=T*SR; g=lambda d:10**(d/20); s=lambda f:lee('sfx/'+f+'.mp3'); R=random.Random(5)
def rec(x,a,b,fa=.01,fb=.08): return fund(x[int(a*SR):int(b*SR)],fa,fb)
# música: 80 pulsos por minuto exactos, tres trozos cosidos en el pulso; el silencio de la canción cae justo antes del derrumbe
m=lee('musica.mp3'); k=int(.06*SR); w=np.linspace(0,1,k)[:,None]; M=np.zeros((N,2))
def tr(a,b): return m[int(a*SR)-k//2:int(b*SR)+k//2]
def cose(M,x,t,ini=False):
    i=int(t*SR)-k//2; x=x.copy(); x[:k]*=np.sin(w*np.pi/2); x[-k:]*=np.cos(w*np.pi/2); j=max(0,-i); n=min(len(x)-j,N-max(i,0)); M[max(i,0):max(i,0)+n]+=x[j:j+n]
x0=m[:int(7.5*SR)+k//2].copy(); x0[-k:]*=np.cos(w*np.pi/2); M[:len(x0)]+=x0; cose(M,tr(37.5,61.5),7.5); cose(M,tr(84,92.45),31.5)
M=campana(M,2600,-1.5,.7); aj=np.interp(np.arange(N)/SR,[0,7.3,7.6,14.8,15.5,20.7,21.0,30.6,31.0,35.6,36.2,39.2,39.95],[2,2,0,0,5,5,0,0,-2.5,-2.5,0,0,-40]); M*=(10**(aj/20))[:,None]
E=np.zeros((N,2)); G=[s('golpe%d'%i) for i in(1,2,3,4)]; pre=[.14,.18,.12,.07]
def golpe(t,db_,semi=0,pan=0.):
    i=R.randrange(4); x=tono(G[i],semi+R.uniform(-1.6,1.6)); x=rec(x,0,min(.62,len(x)/SR),.002,.12); x=x*np.array([1-max(0,pan)*.6,1+min(0,pan)*.6]); pon(E,x,t-pre[i]*2**(-semi/12)-.005,g(db_))
# A: cada piedra suena cuando toca (los tiempos salen de la propia animación)
orden=sorted(range(44),key=lambda i:(i//11,abs(i%11-5)+.01*(i%11)))
for n,i in enumerate(orden): golpe(.50 if n==0 else .95+2.05*((n-1)/42)**.80,-1 if n==0 else -9-(n%3)*1.5-2*(n>10),-4 if n==0 else 1.5*(i//11)-1,(i%11-5)/6)
pon(E,rec(s('vuelo1'),.6,3.2,.15,.3),3.75,g(2)); 
for n in range(26): golpe(4.68+.95*(n/25),-13-R.random()*4,2+3*n/25,R.uniform(-.6,.8))
for n in range(8): golpe(5.55+.035*n,-12,6+n*.4,.4)
# D: Alex asoma y el cincel talla la palabra letra a letra
ci=s('cincel'); pon(E,rec(ci,0,2.6,.02,.35),9.42,g(3))
for c in range(11): golpe(9.5+.135*c,-15,7,(c-5)/6)
# E: la piedra del emblema sale del muro, casi en silencio
de=s('desliza'); pon(E,rec(de,.4,.95,.03,.12),17.33,g(3)); pon(E,rec(tono(de,1),.6,1.1,.03,.12),17.93,g(4)); pon(E,rec(de,1.3,3.1,.05,.35),18.52,g(5))
# F: se cae el muro con el golpe de la canción
dr=s('derrumbe'); pon(E,rec(dr,.30,3.5,.004,.5),20.90,g(1)); pon(E,rec(eq(tono(G[3],-9),'lowpass',420),0,.9,.002,.3),20.9,g(4))
for t in(21.9,22.15,22.5,23.0): golpe(t,-10-R.random()*4,1,R.uniform(-.8,.8))
# G: las mismas piedras levantan la casa
pon(E,rec(s('vuelo2'),.4,3.0,.2,.3),24.15,g(4))
for n in range(44): golpe(25.0+1.95*(n/43)**.92,-11-R.random()*3,-1+6*n/43,.45+R.uniform(-.25,.25))
for n in range(8): golpe(27.30+.055*n,-10,7+n*.4,.5)
# H: se van unas letras, llegan otras, y la tilde de oro
pon(E,rec(tono(s('vuelo1'),3),1.1,2.3,.08,.25),32.95,g(0))
for t,d in((33.42,-5),(33.56,-5),(33.70,-4),(33.72,-7),(33.83,-6)): golpe(t,d,0,.3)
o=s('oro'); pon(E,rec(o,0,2.,.001,.5),34.485,g(4)); pon(E,rec(tono(o,2),0,1.,.001,.3),34.735,g(-6)); golpe(34.5,-6,3)
E=sala(E,.9,.10,4800)[:N]
V=np.zeros((N,1)); v=voz(lee('../voz/fin/co1.mp3',1)); v/=np.abs(v).max(); t0=31.02; pon(V,rec(v,.0,2.3,.01,.12),t0,.8); pon(V,rec(v,2.62,3.6,.012,.05),33.42,.8); pon(V,rec(v,3.62,4.48,.012,.2),34.60,.84); V2=sala(V,.7,.05,4200)[:N]
ev=env(V2,.03,.4); M*=(1-.42*np.clip(ev/.16,0,1))[:,None]; E*=(1-.18*np.clip(ev/.16,0,1))[:,None]
mix=V2+M*.9+E*.9; mix=compr(mix,-10,1.6,.02,.25,.5); guarda('mix3d.wav',np.tanh(mix*.95)/.95)
for n,x in(('voz',V2),('música',M*.9),('piedra',E*.9)): print(n,round(db(x),1),end=' · ')
print(); print(' | '.join('%d m%.0f p%.0f'%(t,db(M[t*SR:(t+2)*SR]*.9),db(E[t*SR:(t+2)*SR]*.9)) for t in range(0,40,2)))
