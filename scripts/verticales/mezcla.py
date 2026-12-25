# mezcla.py <anuncio> : junta voces, sonido real de los clips, efectos y música. Todo sale del mismo plan que la imagen.
import sys,json,os; sys.path.insert(0,'../cine'); from son import *
A=json.load(open(sys.argv[1]+'.json')); T=A['dur']; N=int(T*SR); g=lambda d:10**(d/20); _c={}
def ab(f,ch=2):
    if (f,ch) not in _c: _c[f,ch]=lee(f,ch)
    return _c[f,ch]
def rec(x,a,b,fa=.008,fb=.04): return fund(x[int(max(0,a)*SR):int(b*SR)].copy(),fa,fb)
def nivel(x,db_):  # lleva la parte hablada a un nivel fijo
    e=env(x,.005,.05); m=e>e.max()*.12; r=np.sqrt((x[m]**2).mean()) if m.any() else 1e-3; return x*(g(db_)/r)
# narrador
V=np.zeros((N,1)); fs=sorted({v['f'] for v in A['voz']})
for f in fs:
    y=nivel(voz(ab(f,1)),-17.)
    for v in A['voz']:
        if v['f']==f: pon(V,rec(y,v['a'],v['b']),v['t'])
V=np.repeat(compr(V,-15,2.2,.005,.10),2,1); V=V+sala(V,.35,.03,5200)[:N]
# personajes: cada uno suena en su sitio
D=np.zeros((N,2))
for d in A.get('dial',[]):
    y=nivel(voz(ab(d['f'],1)),-18.5); y=rec(y,d['a'],d['b'],.01,.09); y=np.repeat(y,2,1); y=np.r_[y,np.zeros((int(.7*SR),2))]
    s=d.get('sala')
    if s=='telefono': z=eq(eq(y,'highpass',330),'lowpass',3600); y=np.tanh(z*3.4)/1.55
    y=sala(y,.35,.07,4600,5)[:len(y)] if s=='salon' else sala(eq(y,'lowpass',7000),.5,.08,3800,9)[:len(y)] if s=='bar' else sala(y,.55,.10,3600,3)[:len(y)] if s=='pasillo' else sala(y,.75,.17,5600,7)[:len(y)] if s=='baño' else y; pon(D,y,d['t'])
# sonido real del rodaje
R=np.zeros((N,2))
for n in A.get('nat',[]):
    x=eq(ab(n['f']),'highpass',70); y=rec(x,n['a'],n['b'],n.get('fa',.02),n.get('fb',.05)); y=resample_poly(y,1000,int(1000*n['v']),axis=0) if 'v' in n else y; pon(R,y*g(n['g']),n['t'])
# efectos
E=np.zeros((N,2))
for s in A.get('sfx',[]):
    f,a,b,t,db_=s[:5]; x=ab(f'sfx/{f}.mp3'); x=tono(x,s[5]) if len(s)>5 else x; pon(E,rec(x,a,b,.004,.12)*g(db_),t)
# música: trozos cosidos en el pulso
M=np.zeros((N,2)); m=A['mus']; x=ab(m['f']); t=m.get('t',0.); k=int(.03*SR)
for i,(a,b) in enumerate(m['cortes']):
    y=x[max(0,int(a*SR)-(k if i else 0)):int(b*SR)].copy(); w=np.linspace(0,1,k)[:,None]
    if i: y[:k]*=np.sin(w*np.pi/2)
    if i<len(m['cortes'])-1: y=np.r_[y,x[int(b*SR):int(b*SR)+k]*0]; 
    pon(M,y,t-(k/SR if i else 0)); t+=b-a
for a,b,s in m.get('otra',[]): pon(M,rec(x,a,b,.012,.3),s)
if m.get('f2'):
    x2=ab(m['f2'])
    for a,b,s in m['otra2']: pon(M,rec(x2,a,b,.004,.3)*g(m.get('g2',0)-m.get('g',0)),s)
if m.get('brillo'):   # armónicos para que el contrabajo se oiga también en el altavoz de un móvil
    k0,k1,q=m['brillo']; i0,i1=int(k0*SR),int(k1*SR); z=M[i0:i1]; h=np.tanh(z*9); h=eq(eq(h,'highpass',420),'lowpass',4200); M[i0:i1]=z*.8+fund(h,.01,.25)*q
if m.get('tapa'):   # la música se oye desde el piso de abajo: solo pasan los graves
    L_=eq(eq(M,'lowpass',420),'lowpass',420)*1.15; c=np.zeros(N); (a0,f0),(a1,f1)=m['tapa']; tt=np.arange(N)/SR; c=np.clip((tt-a0)/f0,0,1)*np.clip((a1+f1-tt)/f1,0,1); M=M*(1-c[:,None])+L_*c[:,None]
M=campana(M,2800,-2.,.6)
if m.get('nivel'): M=nivela(M,m['nivel'][0],m['nivel'][1])
if m.get('env'): M*=(10**(np.interp(np.arange(N)/SR,m['env'][0],m['env'][1])/20))[:,None]
ev=env(V+D,.02,.35); M*=(1-.50*np.clip(ev/.12,0,1))[:,None]; R*=(1-.30*np.clip(ev/.12,0,1))[:,None]
ee=env(E+R,.01,.25); M*=(1-.25*np.clip(ee/.25,0,1))[:,None]
if A.get('hueco'):   # mientras hablan, música, rodaje y efectos se apartan solo en la zona de las palabras
    from scipy.signal import butter,sosfiltfilt
    _s=butter(2,[330,3900],'bandpass',fs=SR,output='sos'); _d=np.clip(ev/.12,0,1)[:,None]; M,R,E=[x-sosfiltfilt(_s,x,axis=0)*A['hueco']*_d for x in(M,R,E)]
fi=np.ones(N); n=int(.45*SR); fi[-n:]=np.cos(np.linspace(0,np.pi/2,n))**2
gm,gr,ge=g(m.get('g',0)),g(A.get('gr',0)),g(A.get('ge',0)); mix=(V*1.05+D+R*gr+E*ge+M*gm)*fi[:,None]; mix=compr(mix,-9,1.7,.01,.20,.4); guarda(f'mix_{sys.argv[1]}.wav',np.tanh(mix*.95)/.95)
for nn,xx in(('voz',V),('diálogo',D),('rodaje',R*gr),('efectos',E*ge),('música',M*gm)): print(nn,round(db(xx),1),end=' · ')
print(); L=[(t/2) for t in range(0,int(T*2))]
for nn,xx in(('voz',V+D),('rod',R*gr),('efe',E*ge),('mús',M*gm)): print('%-4s'%nn,' '.join('%3.0f'%max(-99,db(xx[int(t*SR):int((t+.5)*SR)])) for t in L))
