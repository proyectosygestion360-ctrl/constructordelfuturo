# son_v.py v [solo] : voz + música por secciones (el compás cae en el título, en cada capítulo y en el cierre) + efectos propios afinados con la canción → s/{v}_mix.wav
import sys,importlib,time; from pal import *
v=sys.argv[1]; E=importlib.import_module('e_'+v); V=E.V; a,b=V.a,V.b; N=int(V.dur*SR); T,FI,CAP=V.tit,V.fin,V.cap; t0_=time.time()
RAIZ={'p1':2,'p2':2,'p3':7,'h':0,'n':7}[v]; PENT=[0,2,4,7,9]; VOZDB=-18.
FAM={'p1':dict(aire=['aire1','aire2'],pop='pop1',st=0),'p2':dict(aire=['pasa1','pasa4','pasa2'],pop='pop2',st=0),'p3':dict(aire=['aire3','aire4'],pop='pop4',st=-1.5),'h':dict(aire=['aire7','aire5','aire8'],pop='toque',st=0),'n':dict(aire=['aire6','pasa3'],pop='pop3',st=1.)}[v]
EF=np.zeros((N+SR*4,2)); EV=[]
def rnd(k): x=np.sin(k*127.1+311.7)*43758.5453; return x-np.floor(x)
def ev(t,n,db=-14.,st=0.,pan=0.,nota=None,corte=None):
    x,g,m=suena(n); k=len(EV); s=(nota-m) if (nota is not None and m) else st+(rnd(k)-.5)*.7; x=tono(x,s) if abs(s)>.02 else x; g=g/2**(s/12)
    if corte: x=fund(x[:int(corte*SR)],.001,min(.4,corte*.4))
    w=(pan+1)*np.pi/4; y=x*np.array([np.cos(w),np.sin(w)])*1.414*10**((db+(rnd(k+.5)-.5)*1.2)/20); pon(EF,y,t-g); EV.append((round(t,2),n,db))
def crudo(t,x,db=-14.): pon(EF,x*10**((db-7)/20),t); EV.append((round(t,2),'tono',db))
def nt(i,n): m=PAL[n][4] or 72; d=(RAIZ-round(m))%12; d=d-12 if d>6 else d; return round(m)+d+12*(i//5)+PENT[i%5]
def pop(t,i=0,db=-15.,pan=0.,n=None): n=n or FAM['pop']; ev(t,n,db,0,pan,nt(i,n))
# --- automáticos: Alex cambia de sitio, pases, título y cierre
MIT=lambda q:q[0]+(q[2] if len(q)>2 else .8)*.46
oc=[(T['a']-.35,T['b']+.25),(FI['a']-.2,V.dur)]+[(c['a']-.35,c['b']+.3) for c in CAP]; ka=0
for q in V.modos[1:]:
    t=MIT(q)
    if any(x<=t<=y for x,y in oc): continue
    n=FAM['aire'][ka%len(FAM['aire'])]; ev(t,n,-13.5,FAM['st']+[0,-1.6,1.2,-.7][ka%4],[-.15,.15][ka%2]); ka+=1
q0=T['a']-.3; ev(q0+.40,FAM['aire'][0],-12,-2.); ev(q0+.42,'rej1' if v in('p1','p3','n') else 'rej2',-17,{'p1':0,'p2':1,'p3':-2,'h':-1,'n':2}[v]); pop(q0+1.30,0,-13); ev(q0+1.60,'grave1' if v in('p1','p3','n') else 'grave2',-10,{'p1':0,'p2':1.5,'p3':-1,'h':-2,'n':1}[v]); ev(q0+1.76,'brillo1' if v in('p2','n') else 'brillo2',-20); tot=T['b']-T['a']+.5; ev(q0+tot-.40,FAM['aire'][-1],-13)
if V.ap.get('partes'): ev(q0+2.3,'tic',-22); ev(q0+2.85,'clic3',-20)
fi=FI['a']-.1; ev(fi+.40,FAM['aire'][0],-13); ev(fi+.62,'logo',-9,0,0,62+(RAIZ-2 if RAIZ<=6 else RAIZ-2)); pop(fi+1.26,2,-17); ev(fi+2.1,'brillo2',-24)
def PASE(k,st=0.,db=-8.):
    c=CAP[k]; A=c['a']-.34; B_=c['b']+.30; m=A+.28; s=B_-.28
    if v=='p1': ev(m,'losa1' if k%2==0 else 'losa2',db,st); ev(s,'aire1',-14,-3)
    elif v=='p2': ev(m,'pased1' if k%2==0 else 'pased2',db,st); ev(s,'pasa2',-14,-1)
    elif v=='p3': [ev(A+.21+j*.07,'pasa3',-15,-2+j*2,[-.6,0,.6][j]) for j in range(3)]; ev(A+.45,'pase31' if k%2==0 else 'pase32',db,st); [ev(B_-.30+j*.05,'pasa2',-19,j*1.5,[-.6,0,.6][j]) for j in range(3)]
    elif v=='h': ev(m+.04,'tortilla',db+1,st); ev(A+.52,'grave1',-13,st-2); ev(s,'aire5',-14,1)
    else: ev(A+.26,'aire3',-14,1,-.5); ev(A+.26,'aire4',-14,1.5,.5); ev(A+.50,'paseu1' if k%2==0 else 'paseu2',-12,-3); ev(A+.52,'grave2',-13,2); ev(s,'aire6',-14,0)
for k in range(len(CAP)): PASE(k,[0,-1.5,1.,-2.5][k])
# --- los de cada escena
def cue(): pass
import s_ev; fun_=getattr(s_ev,v); s_ev.pon_en(globals()); fun_()
# --- música
def tema(f): c=json.load(open(f'mus/{f}.json')); x=lee(f'mus/{f}.mp3'); x=x*10**(-14/20)/np.sqrt((x**2).mean()); bar=240/c['bpm']; d0={'m_h2':.082,'m_p2':.416}.get(f,0.); return dict(x=x,bar=bar,d0=d0,n=int((len(x)/SR-d0-.05)/bar))
TM={}
def bucle(f,c,dur): # desde el compás c, dur segundos, dando la vuelta en el compás
    q=TM.setdefault(f,tema(f)); o=np.zeros((int(dur*SR)+SR,2)); p=0.; k=c%q['n']; fx=.035
    while p<dur:
        s=q['d0']+k*q['bar']; e=q['d0']+q['n']*q['bar']; L=e-s; i=int((s-fx)*SR); pre=fx
        if i<0: pre=s; i=0
        y=q['x'][i:int((e+fx)*SR)]; y=fund(y,2*fx if pre==fx else .002,2*fx); pon(o,y,p-pre); p+=L; k=0
    return o[:int(dur*SR)]
SEC=s_ev.SEC[v](T['a']+1.24,[c['a']+.14 for c in CAP],fi+.60); M=np.zeros((N+SR,2)); 
for j,(t,f,c) in enumerate(SEC):
    fin=SEC[j+1][0] if j+1<len(SEC) else V.dur; q=TM.setdefault(f,tema(f)); ini=t
    if j==0: # el gancho entra a contratiempo para que el compás caiga justo en el título
        r=fin; n_=int(np.ceil(r/q['bar'])); c=(q['n']-n_)%q['n'] if q['n']>n_ else 0; y=bucle(f,c,n_*q['bar']+.08); y=y[int((n_*q['bar']-r)*SR):]; ini=0.
    else: y=bucle(f,c,fin-t+.08)
    y=fund(y,.004 if j else .05,.075); pon(M,y,ini)
M=M[:N]
tt=np.arange(N)/SR; Vz=lee(f's/{v}_v.wav'); Vz=np.pad(Vz,((0,max(0,N-len(Vz))),(0,0)))[:N]; hop=480; act=(rms(Vz,.12)[::hop]>10**(-38/20)).astype(float); from scipy.ndimage import maximum_filter1d,gaussian_filter1d as gf
act=maximum_filter1d(act,45); act=gf(act,12); act=np.interp(tt,np.arange(len(act))*hop/SR,act) # 1 = habla
tap=np.interp(tt,*zip(*s_ev.TAPA[v](T,CAP,fi,V.dur,a,b))); Ml=eq(M,'lowpass',520,2); M=M*(1-tap)[:,None]+Ml*(tap*1.25)[:,None]
M=campana(M,2300,-3.5,.8); M=campana(M,900,-1.5,.8); M=eq(M,'highpass',38); g=-(21.*act+12.*(1-act))-(1.5 if v=='p2' else 0); g=g+np.interp(tt,[0,fi+1.2,V.dur-.25],[0,0,0])
cola=np.interp(tt,[0,fi+1.9,V.dur-.05,V.dur],[1,1,0,0])**1.6; M=M*10**(g/20)[:,None]*cola[:,None]
Ef=sala(EF[:N],.7,.10,6000,4)[:N]; duck=-3.0*act; Ef=Ef*10**(duck/20)[:,None]*10**(2.5/20)
mix=Vz+M+Ef; guarda(f's/{v}_mix.wav',mix*.8)
# --- ¿se entiende siempre?
so=butter(4,[300,4000],'bandpass',fs=SR,output='sos'); f_=lambda x:sosfiltfilt(so,x.mean(1)); h=int(.05*SR); r=lambda x:10*np.log10((x[:len(x)//h*h].reshape(-1,h)**2).mean(1)+1e-12); vv,oo=r(f_(Vz)),r(f_(M+Ef)); ac=vv>-40; print(v,'efectos',len(EV),'· ventaja de la voz: media %.1f dB · peor décimo %.1f · tapada %.1f %%'%((vv-oo)[ac].mean(),np.percentile((vv-oo)[ac],10),100*((vv-oo)[ac]<0).mean()),'· %.0f s'%(time.time()-t0_))
mm,ee=r(f_(M)),r(f_(Ef)); print('   frente a música %.1f · frente a efectos %.1f (peor décimo %.1f)'%((vv-mm)[ac].mean(),(vv-ee)[ac].mean(),np.percentile((vv-ee)[ac],10))); fr=V.grupos(); peor=sorted((float(np.mean((vv-oo)[int(g[0]['a']/.05):max(int(g[0]['a']/.05)+1,int(g[-1]['b']/.05))])),g[0]['a'],' '.join(z['w'] for z in g)) for g in fr)[:4]; print('   más justas:',[(round(p,1),round(t,1),w[:34]) for p,t,w in peor])
json.dump(sorted(EV),open(f's/{v}_ev.json','w'))
