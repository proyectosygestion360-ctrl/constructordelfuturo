# cortes2.py [v…] : monta la voz respetando el ritmo de Alex. Solo acorta las pausas largas, deja el aire y las respiraciones de verdad
# alrededor de cada corte y no se come arranques ni finales → m2/{v}_voz.wav , m2/{v}.json (mismos campos que m/{v}.json + aire real a cada lado del corte)
import sys,json,os,numpy as np,soundfile as sf
sys.path.insert(0,'../cine')
from cortes import *
BASE={'F':.55,'C':.42,'N':.38}; TOPE=.64 # una pausa de menos de 0,64 s es suya: no se toca
def tipo(n,P,k):
    w=TXT.get(n,{}).get(k); w=P[k]['w'] if w in(None,'') else w; w=w.rstrip('»"'); return 'F' if w[-1:] in '.?!:…' else 'C' if w[-1:] in ',;' else 'N'
def meta(p,t): return BASE[t]+.10*min(1,max(0,p-BASE[t])/1.2)
def tranquilo(e,i0,paso,n,umb): # cuántas ventanas seguidas (5 ms) hay por debajo del umbral desde i0
    k=0; malo=0
    while k<n and 0<=i0+paso*k<len(e):
        malo=malo+1 if e[i0+paso*k]>umb else 0
        if malo>=3: return max(0,k-6)
        k+=1
    return k
def tono(n): # aire de la habitación de esa grabación
    y,e,P=fuente(n); v=np.percentile(e,88); L=int(.35*SR/H); q=np.convolve(e,np.ones(L)/L,'valid'); b=[i for i in np.argsort(q)[:4000] if q[i]>-88][:1] or [int(np.argmin(q))]; return y[b[0]*H:(b[0]+L)*H].copy()
def monta2(v,F=1.):
    from sucias import mira
    n,L=G[v]; y,e,P=fuente(n); d=H/SR; voz=np.percentile(e,88); U=voz-24; oc=lambda i:any(not peg and mx>-14 and du>=.09 for _,du,peg,mx in (mira(n,i,y,e,P,voz) or []))
    T=[];M=[];t=0;prev=None;seg=[]
    for q in L:
        if isinstance(q[0],str): seg.append(q); continue
        a,b=q[:2]; g=q[2] if len(q)>2 else None; k=a
        while k<=b:
            j=k
            while j<b:
                p=P[j+1]['a']-P[j]['b']; tt_=tipo(n,P,j)
                if oc(j): break
                if p>TOPE and e[int((P[j]['b']+.02)*SR/H):int((P[j+1]['a']-.02)*SR/H)].min()<=voz-28: break
                j+=1
            seg.append((k,j,g if k==a else 'P')); k=j+1
    out=[]; pend=None
    for q in seg:
        if q[0]=='TITA': tt=t; t+=q[1]; prev=None; continue
        if q[0]=='ESP': t+=q[1]; prev=None; continue
        if q[0]=='TITB': t=max(t+q[1],tt+q[2]); M.append(dict(tipo='TIT',a=round(tt,3),b=round(t,3))); prev=None; continue
        if isinstance(q[0],str):
            M.append(dict(tipo=q[0],a=round(t,3),b=round(t+q[1],3))); t+=q[1]; prev=None; continue
        k,j,g=q; ini,fin=P[k]['a'],P[j]['b']; ant=P[k-1]['b'] if k else 0; sig=P[j+1]['a'] if j+1<len(P) else fin+.6; s0,f0=bordes(v,e,voz,k,j,ini,fin,ant,sig)
        # aire disponible antes y después (sin pisar otra palabra ni un ruido que no toca)
        dis_a=tranquilo(e,int(s0/d)-1,-1,int(max(0,s0-ant-.015)/d),U)*d; dis_b=tranquilo(e,int(f0/d)+1,1,int(max(0,sig-.015-f0)/d),U)*d
        if prev is not None:
            pk=prev['j']; ty=tipo(n,P,pk); p=P[k]['a']-P[pk]['b']; g=('H' if oc(pk) else 'P') if k==pk+1 else g # si van seguidas en la grabación, manda la pausa de verdad
            if g=='P' and p<=TOPE: T[-1]['j']=j; T[-1]['f']=f0; prev=dict(j=j,f=f0,dis=dis_b); T[-1]['_d']=dis_b; t=T[-1]['o']+T[-1]['f']-T[-1]['s']; continue
            if g=='P': gg=meta(p,ty)*F
            elif g=='H': gg={'F':.52,'C':.36,'N':.26}[ty]*F
            elif g is None: gg={'F':.55,'C':.36,'N':.18}[ty]*F
            elif g>=.3: gg=max(g+.05,.55 if ty=='F' else .42)*F
            elif g>=.1: gg=(g+.12)*F
            else: gg={'F':.45,'C':.22,'N':.08}[ty]*F
            ya=(prev['f']-P[pk]['b'])+(ini-s0) # lo que ya hay entre palabra y palabra
            fal=max(0,gg-ya); xb=min(prev['dis'],fal*.46); xa=min(dis_a,fal-xb); xb=min(prev['dis'],fal-xa)
            if g=='P' and xa+xb+.004>=(s0-prev['f']): # la pausa cabe entera: no se corta
                T[-1]['j']=j; T[-1]['f']=f0; prev=dict(j=j,f=f0,dis=dis_b); t=T[-1]['o']+T[-1]['f']-T[-1]['s']; continue
            T[-1]['f']=prev['f']+xb; T[-1]['ab']=round(xb,3); t=T[-1]['o']+T[-1]['f']-T[-1]['s']; r=fal-xa-xb; t+=max(0,r) if r>.012 else 0; s=s0-xa
            T.append(dict(s=s,f=f0,o=t,k=k,j=j,aa=round(xa,3),ab=0.,da=round(max(0,dis_a-xa),3)))
        else:
            xa=min(dis_a,.16); s=s0-xa; T.append(dict(s=s,f=f0,o=t,k=k,j=j,aa=round(xa,3),ab=0.,da=round(max(0,dis_a-xa),3)))
        prev=dict(j=j,f=f0,dis=dis_b); t=T[-1]['o']+f0-s; ult=(dis_b,)
        T[-1]['_d']=dis_b
        # si detrás viene un título o el final, se deja caer la última palabra con su aire
        T[-1]['_t']=t
    # cola de las últimas palabras antes de cada marca (el hueco ya existe, no alarga nada)
    E=[q['o']+q['f']-q['s'] for q in T]
    for h,q in enumerate(T):
        lim=(T[h+1]['o']-E[h]) if h+1<len(T) else 1.; mk=any(E[h]-.05<=m['a']<=E[h]+lim+.05 for m in M)
        if mk: x=min(q['_d'],.22,max(0,lim-.3)); q['f']+=x; q['ab']=round(x,3)
    W=[]
    for q in T:
        for i in range(q['k'],q['j']+1): W.append(dict(w=TXT.get(n,{}).get(i,P[i]['w']),i=i,a=round(max(P[i]['a'],q['s'])-q['s']+q['o'],3),b=round(min(P[i]['b'],q['f'])-q['s']+q['o'],3)))
    W2=[]
    for w in W:
        if w['w']=='' and W2: W2[-1]['b']=w['b']
        elif w['w']!='': W2.append(w)
    x=np.zeros(int((t+.05)*SR)); A=tono(n); A=np.r_[A,A[::-1]]; na=len(A); fa=int(.02*SR); fon=np.resize(A,len(x))*.0
    for h,q in enumerate(T):
        z=y[int(q['s']*SR):int(q['f']*SR)].copy(); ps=e[int(q['s']/d)]-voz; pf=e[min(len(e)-1,int(q['f']/d))]-voz; q['ps'],q['pf']=round(float(ps),1),round(float(pf),1); fi=int((.004 if ps>-22 else .018)*SR); fo=int((.006 if pf>-22 else .04)*SR); z[:fi]*=np.sin(np.linspace(0,np.pi/2,fi)); z[-fo:]*=np.cos(np.linspace(0,np.pi/2,fo)); i=int(q['o']*SR); x[i:i+len(z)]+=z[:len(x)-i]
        if h+1<len(T): # hueco sin aire propio: aire de la misma habitación
            a,b=q['o']+q['f']-q['s'],T[h+1]['o']; mk=any(a-.05<=m['a']<=b+.05 for m in M)
            if not mk and b-a>.02: i,j_=int((a-.03)*SR),int((b+.012)*SR); w=np.resize(A,j_-i).copy(); f_=min(fa,len(w)//3); w[:f_]*=np.linspace(0,1,f_); w[-f_:]*=np.linspace(1,0,f_); x[i:j_]+=w[:len(x)-i]
    for q in T:
        q['db']=round(max(0,q['_d']-q['ab']),3)
        for k_ in('_d','_t'): q.pop(k_,None)
        for k_ in('s','f','o'): q[k_]=round(q[k_],4)
    return n,T,M,W2,x,t
if __name__=='__main__':
    os.makedirs('m2',exist_ok=True)
    for v in (sys.argv[1:] or G):
        n,T,M,W,x,t=monta2(v); json.dump(dict(fuente=n,dur=round(t,3),trozos=T,marcas=M,palabras=W),open(f'm2/{v}.json','w'),ensure_ascii=False); sf.write(f'm2/{v}_voz.wav',x,SR); D0=json.load(open(f'm/{v}.json'))
        print(f"{v} {n}: antes {D0['dur']:.1f} s y {len(D0['trozos'])-1} cortes · ahora {t:.1f} s y {len(T)-1} cortes · en plena voz:",[(q['k'],q['j'],q['ps'],q['pf']) for q in T if q['ps']>-20 or q['pf']>-20],flush=True)
