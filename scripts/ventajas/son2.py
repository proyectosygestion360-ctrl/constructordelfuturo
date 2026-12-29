# son2.py v : voz + música arreglada por capítulos + efectos (los automáticos salen del propio dibujo; los grandes, a mano en s_ev2.py) → s/{v}_mix.wav
import sys,importlib,time; from sint import *; import s_ev2 as S2
from scipy.ndimage import maximum_filter1d,gaussian_filter1d as gf
v=sys.argv[1]; E=importlib.import_module('e_'+v); V=E.V; a,b=V.a,V.b; N=int(V.dur*SR); T,FI,CAP=V.tit,V.fin,V.cap; t0_=time.time(); KIT=S2.KIT[v]; vel=KIT.get('vel',1.); AF=12*np.log2(vel); RAIZ=KIT['raiz']; PENT=[0,2,4,7,9]
AU=json.load(open(f's/{v}_auto.json')); EF=np.zeros((N+SR*4,2)); EV=[]; FAM=KIT
def rnd(k): x=np.sin(k*127.1+311.7)*43758.5453; return x-np.floor(x)
SEM=sum(ord(q)*31**i for i,q in enumerate(v))%9973
def pone(t,x,g,db,pan,n):
    k=len(EV); w=(pan+1)*np.pi/4; y=x*np.array([np.cos(w),np.sin(w)])*1.414*10**((db+(rnd(k+.5)-.5)*1.2)/20); pon(EF,y,t-g); EV.append((round(float(t),2),n,round(float(db),1)))
def ev(t,n,db=-14.,st=0.,pan=0.,nota=None,corte=None):
    x,g,m=suena(n); k=len(EV); s=(nota+AF-m) if (nota is not None and m) else st+(rnd(k+SEM)-.5)*.9; x=tono(x,s) if abs(s)>.02 else x; g=g/2**(s/12)
    if corte: x=fund(x[:int(corte*SR)],.001,min(.4,corte*.4))
    pone(t,x,g,db,pan,n)
def si(t,fun,db=-14.,pan=0.,/,**k): # efecto hecho aquí, siempre con otra semilla
    k.setdefault('s',SEM+len(EV)*7+1); x,g=fun(**k); pone(t,x,g,db,pan,fun.__name__)
def crudo(t,x,db=-14.): pon(EF,x*10**((db-7)/20),t); EV.append((round(float(t),2),'tono',db))
def nt(i,n): m=PAL[n][4] or 72; d=(RAIZ-round(m))%12; d=d-12 if d>6 else d; return round(m)+d+12*(i//5)+PENT[i%5]
def pop(t,i=0,db=-15.,pan=0.,n=None): n=n or FAM['pop'][len(EV)%len(FAM['pop'])]; ev(t,n,db,0,pan,nt(i,n) if PAL[n][4] else None)
def ladr(t,k,db=-15,pan=0): ev(t,['lad1','lad3','lad5','lad2','lad6','lad4','lad7','lad8'][k%8],db,(k*5%7-3)*.5,pan)
def serie(ts,db=-21.,que=None,st0=0.,paso=.18,pan=(-.6,.5),tope=14):
    ts=list(ts); n=len(ts); 
    if n>tope: ts=[ts[int(round(j*(n-1)/(tope-1)))] for j in range(tope)]; n=tope
    F_=que or FAM['serie']
    for j,t in enumerate(ts):
        p=pan[0]+(pan[1]-pan[0])*j/max(1,n-1); q=F_[j%len(F_)]
        if callable(q): si(t,q,db,p)
        elif q=='madera': si(t,madera,db,p,f=520*2**((j*paso*2+(j*5%7-3)*.4)/12))
        else: ev(t,q,db,st0+j*paso,p)
def aire(t,k=0,db=-16.,pan=0.,st=0.): # una pasada de aire, cada vez de una casa
    F_=FAM['aire']; q=F_[k%len(F_)]
    if q=='soplo': si(t,soplo,db,pan,d=.42+.16*rnd(k+SEM),f0=380+240*rnd(k+3),f1=1900+1500*rnd(k+SEM+5),an=.6+.3*rnd(k+9),lado=1 if k%2 else -1)
    else: ev(t,q,db,st+[0,-1.6,1.2,-.7,2.][k%5],pan)
def sello(t,db=-9.,pan=0.,st=0.): ev(t+.04,'sello',db,st+(rnd(t)-.5)*3,pan); si(t+.045,golpe,db-7,pan,f=58+12*rnd(t))
# --- Alex cambia de sitio, título, cierre
MIT=lambda q:q[0]+(q[2] if len(q)>2 else .8)*.46
oc=[(T['a']-.35,T['b']+.25),(FI['a']-.2,V.dur)]+[(c['a']-.35,c['b']+.3) for c in CAP]; ka=0; MOV=[]
for q in V.modos[1:]:
    t=MIT(q)
    if any(x<=t<=y for x,y in oc): continue
    aire(t,ka,-13.5,[-.15,.15][ka%2],KIT.get('st',0)); MOV.append(t); ka+=1
q0=T['a']-.3; aire(q0+.40,ka+1,-12,0,-2.); ev(q0+.42,'rej1' if ord(v[1])%2 else 'rej2',-17,KIT.get('st',0)); pop(q0+1.30,0,-13); si(q0+1.60,golpe,-11,0,f=50+6*rnd(SEM)); ev(q0+1.60,'grave1' if ord(v[0])%2 else 'grave2',-14,KIT.get('st',0)); ev(q0+1.76,'brillo1' if ord(v[0])%2 else 'brillo2',-20,KIT.get('st',0)); tot=T['b']-T['a']+.5; aire(q0+tot-.40,ka+2,-13)
o=V.ap; TL=o.get('tl')
if TL: [ev(x+.06,'clic3',-23,j) for j,x in enumerate(TL)]; ev(o['tn']+.08,'pasa2',-19,1) if 'tn' in o else None
if o.get('partes'): z=(o.get('tp',TL[-1]+.45)+.3) if TL else q0+2.2; ev(z,'tic',-22); ev(z+.65,'clic3',-20)
fi=FI['a']-.1; aire(fi+.40,ka+3,-13); ev(fi+.62,'logo',-9,0,0,62+(RAIZ-2 if RAIZ<=6 else RAIZ-14)); pop(fi+1.26,2,-17); ev(fi+2.1,'brillo2',-24)
for k,c in enumerate(CAP): S2.pase_(globals(),KIT['pase'],k,c['a']-.34,c['b']+.30)
# --- lo que nace en pantalla
def grupos(L,sep=.19):
    g=[]; 
    for d in L:
        if g and d['t']-g[-1]['t']<=sep: g.append(d)
        else:
            if g: yield g
            g=[d]
    if g: yield g
NO=KIT.get('no',set()); A_=[d for d in AU['ev'] if d['fn'] not in NO and (d['fn'],d['tipo']) not in NO and (d['fn'],d['li']) not in NO and not (T['a']-.3<d['t']<T['b'])]; gr=[d['t'] for d in A_ if d['tipo'] in('pild','sello','burbuja')]; kk=0
from itertools import groupby
for (fn,li,tp),g in groupby(sorted(A_,key=lambda e:(e['fn'],e['li'],e['tipo'],e['t'])),key=lambda e:(e['fn'],e['li'],e['tipo'])):
    for c_ in grupos(list(g)):
        t=c_[0]['t']; n=len(c_); kk+=1; px=np.clip((c_[0].get('x',590)-590)/900,-.6,.6)
        if tp=='mu':
            if n==1 and any(abs(t-q)<.09 for q in gr): continue
            f=c_[0]['f']
            if n>3: serie([d['t']+.05 for d in c_],-21.5-min(3,n/9))
            else:
                for j,d in enumerate(c_):
                    if f<1.45: aire(d['t']+.13,kk+j,-17.5); si(d['t']+.26,golpe,-21,0,f=62+20*rnd(kk),d=.2)
                    elif f<1.78: ev(d['t']+.10,['pasa1','pasa2','pasa3','pasa4'][(kk+j)%4],-19,(kk*3%5-2)*.8,[-.2,.2][j%2]) if FAM.get('media','pasa')=='pasa' else si(d['t']+.08,hoja,-19,0,d=.2+.1*rnd(kk+j))
                    else: pop(d['t']+.03,(kk*2+j)%5,-17.5,[-.25,.1,.3][j%3])
        elif tp=='pild': [ (ev(d['t']+.03,['clic2','clic1','clic3'][(kk+j)%3],-17,(kk+j)%4-1.5,px),pop(d['t']+.04,(kk+j)%5,-17,px)) for j,d in enumerate(c_)]
        elif tp=='sello': [sello(d['t'],-9.5,px) for d in c_]
        elif tp=='burbuja': [ev(d['t']+.03,'envia1' if d.get('mia') else ['aviso','burbuja','toque'][(kk+j)%3],-16,0,px,nt((kk+j)%4,'envia1') if d.get('mia') else (nt((kk+j)%4,'aviso') if (kk+j)%3==0 else nt((kk+j)%3,'toque') if (kk+j)%3==2 else None)) for j,d in enumerate(c_)]
        elif tp=='visto': ts=[]; [ts.append(d['t']) for d in c_ if not ts or d['t']-ts[-1]>.06]; serie([x+.05 for x in ts],-19,['clic3'],1.5,.7)
        elif tp=='aspa': ts=[]; [ts.append(d['t']) for d in c_ if not ts or d['t']-ts[-1]>.05]; serie([x+.03 for x in ts],-19,['tic4','tic2'],-2,.1)
        elif tp=='raton': ev(t+.02,'clic1',-9,(kk%5-2)*.6,px)
if KIT.get('fondos',True): # cambio de escena sin que Alex se mueva: un roce
    for j,(x,n_,f_) in enumerate(AU['esc'][1:]):
        if n_ in NO or any(abs(x+.2-m)<.45 for m in MOV) or any(p-.3<=x+.25<=q+.3 for p,q in oc): continue
        aire(x+.22,j+7,-20.5,[-.3,.3][j%2])
getattr(S2,'ev_'+v)(globals())
# --- música: arreglada por capítulos
from fractions import Fraction
def tema(f,var):
    c=json.load(open(f'mus/{f}.json')); x=lee(f'mus/{f}.mp3'); r0=10**(-14/20)/np.sqrt((x**2).mean())
    if var!='lleno':
        h,p=np.load(f'mus/{f}_arm.npy').astype(np.float64),np.load(f'mus/{f}_rit.npy').astype(np.float64)
        if var=='arm': x=h*1.05+p*.18
        elif var=='rit': x=p*1.5+eq(h,'lowpass',210,3)*1.15+h*.16
        elif var=='aire': x=eq(h,'highpass',260)*1.1+p*.55
    if vel!=1.: q=Fraction(vel).limit_denominator(60); x=resample_poly(x,q.denominator,q.numerator,axis=0)
    bar=240/c['bpm']/vel; d0={'m_h2':.082,'m_p2':.416}.get(f,0.)/vel; return dict(x=x*r0,bar=bar,d0=d0,n=int((len(x)/SR-d0-.05)/bar))
TM={}
def bucle(f,var,c,dur):
    q=TM.setdefault((f,var),None) or TM.__setitem__((f,var),tema(f,var)) or TM[(f,var)]; o=np.zeros((int(dur*SR)+SR,2)); p=0.; k=c%q['n']; fx=.035
    while p<dur:
        s=q['d0']+k*q['bar']; e=q['d0']+q['n']*q['bar']; L=e-s; i=int((s-fx)*SR); pre=fx
        if i<0: pre=s; i=0
        y=q['x'][i:int((e+fx)*SR)]; y=fund(y,2*fx if pre==fx else .002,2*fx); pon(o,y,p-pre); p+=L; k=0
    return o[:int(dur*SR)]
SEC=KIT['sec'](T['a']+1.24,[c['a']+.14 for c in CAP],fi+.60,a,b); M=np.zeros((N+SR,2))
for j,(t,f,var,c) in enumerate(SEC):
    fin=SEC[j+1][0] if j+1<len(SEC) else V.dur; ini=t
    if j==0: # el gancho entra a contratiempo para que el compás caiga justo en el título
        bucle(f,var,0,.1); q=TM[(f,var)]; r=fin; n_=int(np.ceil(r/q['bar'])); c=(q['n']-n_)%q['n'] if q['n']>n_ else 0; y=bucle(f,var,c,n_*q['bar']+.08); y=y[int((n_*q['bar']-r)*SR):]; ini=0.
    else: y=bucle(f,var,c,fin-t+.08)
    pon(M,fund(y,.004 if j else .05,.075),ini)
M=M[:N]; tt=np.arange(N)/SR; Vz=lee(f's/{v}_v.wav'); Vz=np.pad(Vz,((0,max(0,N-len(Vz))),(0,0)))[:N]; hop=480; act=(rms(Vz,.12)[::hop]>10**(-38/20)).astype(float); act=maximum_filter1d(act,45); act=gf(act,12); act=np.interp(tt,np.arange(len(act))*hop/SR,act)
L=[(0,.70),(T['a']+.6,.80),(T['a']+1.24,0)]
for c in CAP: L+=[(c['a']-1.8,0),(c['a']-.35,.8),(c['a']+.14,0)]
L=sorted(L+[(fi-1.6,0),(fi+.1,.75),(fi+.6,0),(V.dur,0)]+list(KIT.get('tapa',lambda a,b:[])(a,b))); tap=np.interp(tt,*zip(*L)); Ml=eq(M,'lowpass',520,2); M=M*(1-tap)[:,None]+Ml*(tap*1.25)[:,None]
M=campana(M,2300,-3.5,.8); M=campana(M,900,-1.5,.8); M=eq(M,'highpass',38); g=-(21.*act+12.*(1-act))-KIT.get('mus',0.); X=KIT.get('volm',lambda a,b:[(0,0),(1,0)])(a,b); g=g+np.interp(tt,*zip(*X))
cola=np.interp(tt,[0,fi+1.9,V.dur-.05,V.dur],[1,1,0,0])**1.6; M=M*10**(g/20)[:,None]*cola[:,None]
Ef=sala(EF[:N],.7,.10,6000,4)[:N]; pre_=eq(Ef,'highpass',45); duck=-3.6*act; Ef=pre_*10**(duck/20)[:,None]*10**(2.5/20); pk=np.abs(Ef).max(1); lim=10**(-7/20); rr_=np.minimum(1,lim/np.maximum(maximum_filter1d(pk,481),1e-9)); rr_=np.convolve(rr_,np.hanning(961)/np.hanning(961).sum(),'same'); Ef=Ef*rr_[:,None]
# --- equilibrio: la música siempre a la misma distancia de la voz y ningún efecto por encima de lo que dice
_so=butter(4,[300,4000],'bandpass',fs=SR,output='sos'); _f=lambda x:sosfiltfilt(_so,x.mean(1)); _h=int(.05*SR); _r=lambda x:10*np.log10((x[:len(x)//_h*_h].reshape(-1,_h)**2).mean(1)+1e-12); _v,_m=_r(_f(Vz)),_r(_f(M)); _ac=_v>-40; dg=float(np.clip((_v-_m)[_ac].mean()-20.5,-6,3.)); M=M*10**(dg/20)
_e=_r(_f(Ef)); vs_=maximum_filter1d(_v,5); re=np.where(_ac,np.clip((_e+10.5)-vs_,0,14)*.8,0); re=maximum_filter1d(re,3); re=gf(re,1.2); Ef=Ef*10**(-np.interp(tt,(np.arange(len(re))+.5)*.05,re)/20)[:,None]
mix=Vz+M+Ef; guarda(f's/{v}_mix.wav',mix*.8)
so=butter(4,[300,4000],'bandpass',fs=SR,output='sos'); f_=lambda x:sosfiltfilt(so,x.mean(1)); h=int(.05*SR); r=lambda x:10*np.log10((x[:len(x)//h*h].reshape(-1,h)**2).mean(1)+1e-12); vv,oo=r(f_(Vz)),r(f_(M+Ef)); ac=vv>-40; mm,ee=r(f_(M)),r(f_(Ef)); print(v,'música %+.1f'%dg,'efectos',len(EV),'· ventaja de la voz: media %.1f dB · peor décimo %.1f · tapada %.1f %%'%((vv-oo)[ac].mean(),np.percentile((vv-oo)[ac],10),100*((vv-oo)[ac]<0).mean()),'· música %.1f · efectos %.1f (peor décimo %.1f) · %.0f s'%((vv-mm)[ac].mean(),(vv-ee)[ac].mean(),np.percentile((vv-ee)[ac],10),time.time()-t0_))
json.dump(sorted(EV),open(f's/{v}_ev.json','w'))
from collections import Counter; seg=Counter(int(t) for t,_,_ in EV); print('   más cargados:',seg.most_common(6),'· sonidos distintos',len({n for _,n,_ in EV}))
