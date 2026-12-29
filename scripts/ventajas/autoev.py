# autoev.py v : recorre el vídeo sin pintarlo y apunta cuándo nace cada pieza animada (muelles, píldoras, sellos, burbujas, vistos, pases…) → s/{v}_auto.json
import sys,importlib,json,time,inspect,linecache
import skia; v=sys.argv[1]; T0_=time.time(); E=importlib.import_module('e_'+v); import vid,pie,pie2,mot; V=E.V
REG={}; AH=[0.]
def sitio():
    f=sys._getframe(2)
    while f and not f.f_code.co_filename.split('/')[-1].startswith(f'e_{v}'): f=f.f_back
    return (f.f_code.co_name,f.f_lineno) if f else ('?',0)
def apunta(tipo,q,k,**d):
    fn,li=sitio(); c=(tipo,fn,li,k)
    if c not in REG and -1<q<V.dur: REG[c]=dict(t=round(float(q),3),tipo=tipo,fn=fn,li=li,**d)
DT=.04
def m_mu(t,f=2.1,z=.62):
    if 0<t<=DT+1e-6: apunta('mu',AH[0]-t,round(AH[0]-t,2),f=f,z=z)
    return mot.mu(t,f,z)
def env(nom,pos): # aparece la primera vez que z>0 con ese texto
    g=getattr(E,nom,None)
    if g is None: return
    def w(c,*a,**k):
        try:
            if nom=='pild': x,y,ic,s_,al,z=a[:6]
            elif nom=='sello': x,y,s_,z=a[:4]; al=a[4] if len(a)>4 else 1; ic=''
            if z>0 and al>.03: apunta(nom,AH[0],s_,x=float(x),s=s_)
        except Exception: pass
        return g(c,*a,**k)
    setattr(E,nom,w)
env('pild',0); env('sello',0)
if hasattr(E,'burbuja'):
    _b=E.burbuja
    def bb(c,t,q,L,x,y,mia,*a,**k):
        if 0<t-q<=DT+1e-6: apunta('burbuja',q,round(q,2),x=float(x),mia=bool(mia),s=' '.join(l[0] for l in L)[:40])
        return _b(c,t,q,L,x,y,mia,*a,**k)
    E.burbuja=bb
if hasattr(E,'visto'):
    _v=E.visto
    def vv(c,x,y,r,p,*a,**k):
        if 0<p<.35: apunta('visto',AH[0],(round(x/60),round(y/60)),x=float(x))
        return _v(c,x,y,r,p,*a,**k)
    E.visto=vv
if hasattr(E,'aspa'):
    _x=E.aspa
    def xx(c,x,y,r,p,*a,**k):
        if 0<p<.35: apunta('aspa',AH[0],(round(x/60),round(y/60)),x=float(x))
        return _x(c,x,y,r,p,*a,**k)
    E.aspa=xx
if hasattr(E,'pulso'):
    _p=E.pulso
    def pp(c,x,y,p,*a,**k):
        if 0<p<.10: apunta('pulso',AH[0],(round(x/80),round(y/80),int(AH[0]/1.2)),x=float(x))
        return _p(c,x,y,p,*a,**k)
    E.pulso=pp
if hasattr(E,'raton'):
    _r=E.raton
    def rr_(c,x,y,a=1.,pul=0.,osc=False):
        if 0<pul<.25: apunta('raton',AH[0],round(AH[0],0),x=float(x))
        return _r(c,x,y,a,pul,osc)
    E.raton=rr_
E.mu=m_mu; V.pinta_alex=lambda *a,**k:None; vid.fondo=lambda *a,**k:None; V.pinta_sub=lambda *a,**k:None
s=skia.Surface(8,8); c=s.getCanvas(); c.clipRect(skia.Rect.MakeWH(0,0)); n=int(V.dur/DT); err=0
for k in range(n+1):
    t=k*DT+1e-4; AH[0]=t; c.save()
    try: V.pinta(c,t)
    except Exception as e: err+=1; (print('fallo',round(t,2),repr(e)[:120]) if err<4 else None)
    c.restoreToCount(1)
L=sorted(REG.values(),key=lambda d:d['t']); json.dump(dict(ev=L,esc=[(round(e['a'],3),e['d'].__name__,e['f']) for e in V.esc],modos=[(round(q[0],3),q[1]) for q in V.modos]),open(f's/{v}_auto.json','w'))
from collections import Counter; print(v,len(L),dict(Counter(d['tipo'] for d in L)),f'{time.time()-T0_:.0f}s fallos {err}')
