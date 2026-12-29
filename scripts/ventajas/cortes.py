# cortes.py [v…] : monta la voz de cada vídeo según guion.py → m/{v}_voz.wav , m/{v}.json (trozos, palabras y marcas en el tiempo final)
import sys,json,numpy as np,soundfile as sf
sys.path.insert(0,'../cine')
from son import *
from guion import G,TXT
H=int(.005*SR); C={}
def fuente(n):
    if n in C: return C[n]
    y=lee(f'a/{n}.wav',1)[:,0]; z=eq(y[:,None],'highpass',80)[:,0]; k=len(z)//H; e=np.sqrt((z[:k*H].reshape(k,H)**2).mean(1))+1e-9; C[n]=(y,20*np.log10(e),json.load(open(f'a/{n}_pal.json'))); return C[n]
def busca(e,a,b): # punto de menor energía entre a y b (segundos), media de 3 ventanas
    i,j=int(a*SR/H),max(int(a*SR/H)+1,int(b*SR/H)); q=np.convolve(e[max(0,i-1):j+2],np.ones(3)/3,'valid')[:max(1,j-i)]; return (i+int(np.argmin(q))+.5)*H/SR
AJ=json.load(open('ajustes.json')) if __import__('os').path.exists('ajustes.json') else {}
def bordes(v,e,voz,k,j,ini,fin,ant,sig):
    d=H/SR; U=voz-33; I=lambda t:min(len(e)-1,max(0,int(t/d)))
    # entrada: si hay pausa antes, retrocede hasta el silencio; si no, el valle entre las dos palabras
    if ini-ant>.07:
        i=I(ini+.02); lim=I(ant+.015)
        while i>lim and not (e[max(lim,i-3):i+1]<U).all(): i-=1
        s=max(ant+.01,(i-2)*d) if i>lim else busca(e,ant,ini)
    else: s=busca(e,max(0,min(ant,ini)-.035),ini+.03)
    if sig-fin>.07:
        i=I(fin-.02); lim=I(sig-.01)
        while i<lim and not (e[i:min(lim,i+4)+1]<U-3).all(): i+=1
        f=min(sig-.01,(i+7)*d) if i<lim else busca(e,fin,sig)
    else: f=busca(e,fin-.035,max(fin,sig)+.025)
    q=AJ.get(v,{}); s+=q.get(f's{k}',0); f+=q.get(f'f{j}',0); s=q.get(f'S{k}',s); f=q.get(f'F{j}',f); return s,max(f,s+.09)

def frase(w): return w.rstrip('»"').endswith(('.','?','!'))
def monta(v,PAU=.24,COMA=.13,MAXP=.32,DEJA=.17,DEJAF=.27):
    n,L=G[v]; y,e,P=fuente(n); T=[]; M=[]; t=0; prev=None; voz=np.percentile(e,88)
    seg=[] # (in,out,gap)
    for q in L:
        if isinstance(q[0],str): seg.append(q); continue
        a,b=q[:2]; g=q[2] if len(q)>2 else None; k=a
        while k<=b:
            j=k
            while j<b and (P[j+1]['a']-P[j]['b']<=MAXP or e[int((P[j]['b']-.02)*SR/H):int((P[j+1]['a']+.03)*SR/H)].min()>voz-30): j+=1
            seg.append((k,j,g if k==a else (DEJAF if frase(P[k-1]['w']) else DEJA))); k=j+1
    for q in seg:
        if q[0]=='TITA': tt=t; t+=q[1]; prev=None; continue # cabecera con la voz por encima
        if q[0]=='ESP': t+=q[1]; prev=None; continue # aire para que se vea algo
        if q[0]=='TITB': t=max(t+q[1],tt+q[2]); M.append(dict(tipo='TIT',a=round(tt,3),b=round(t,3))); prev=None; continue
        if isinstance(q[0],str): M.append(dict(tipo=q[0],a=round(t,3),b=round(t+q[1],3))); t+=q[1]; prev=None; continue
        k,j,g=q; ini,fin=P[k]['a'],P[j]['b']; ant=P[k-1]['b'] if k else 0; sig=P[j+1]['a'] if j+1<len(P) else fin+.5
        s,f=bordes(v,e,voz,k,j,ini,fin,ant,sig)
        if prev is not None:
            if g is None: g=PAU if frase(P[prev]['w']) else COMA
            t+=max(0,g-.06) if g>0 else 0
        T.append(dict(s=round(s,4),f=round(f,4),o=round(t,4),k=k,j=j,ps=round(float(e[int(s*SR/H)]-voz),1),pf=round(float(e[min(len(e)-1,int(f*SR/H))]-voz),1))); t+=f-s; prev=j
    W=[]
    for q in T:
        for i in range(q['k'],q['j']+1): W.append(dict(w=TXT.get(n,{}).get(i,P[i]['w']),i=i,a=round(max(P[i]['a'],q['s'])-q['s']+q['o'],3),b=round(min(P[i]['b'],q['f'])-q['s']+q['o'],3)))
    W2=[]
    for w in W: # palabra vacía = se dice pero no se escribe (alarga la anterior)
        if w['w']=='' and W2: W2[-1]['b']=w['b']
        elif w['w']!='': W2.append(w)
    W=W2; x=np.zeros(int((t+.05)*SR))
    for q in T:
        z=y[int(q['s']*SR):int(q['f']*SR)].copy(); fi=int((.004 if q['ps']>-22 else .012)*SR); fo=int((.006 if q['pf']>-22 else .03)*SR); z[:fi]*=np.linspace(0,1,fi); z[-fo:]*=np.linspace(1,0,fo); i=int(q['o']*SR); x[i:i+len(z)]+=z
    return n,T,M,W,x,t
if __name__=='__main__':
    import os; os.makedirs('m',exist_ok=True)
    for v in (sys.argv[1:] or G):
        n,T,M,W,x,t=monta(v); json.dump(dict(fuente=n,dur=round(t,3),trozos=T,marcas=M,palabras=W),open(f'm/{v}.json','w'),ensure_ascii=False); sf.write(f'm/{v}_voz.wav',x,SR)
        ma=[f"{q['tipo']}@{q['a']:.1f}" for q in M]; duros=[(P0['k'],P0['j'],P0['ps'],P0['pf']) for P0 in T if P0['ps']>-20 or P0['pf']>-20]
        print(v,n,'dura %.1f s (%d:%02d)'%(t,t//60,t%60),'trozos',len(T),' '.join(ma)); print('   cortes en plena voz (dB respecto a la voz):',duros)
