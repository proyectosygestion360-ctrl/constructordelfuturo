# trans.py <anuncio>.json : sustituye los cortes secos por cambios con motivo. Lee los fotogramas limpios de b_<ad>0 y escribe en b_<ad>.
# Durante el cambio los dos planos van a media velocidad, así hay imagen para los dos sin congelar nada.
import sys,json,os,shutil,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
cv2.setNumThreads(1); W,H=1080,1920; SUB=7
se=lambda x:(lambda x:x*x*x*(x*(6*x-15)+10))(min(1.,max(0.,x))); so=lambda x:(lambda x:x*x*(3-2*x))(min(1.,max(0.,x))); mx=lambda a,b,t:a+(b-a)*t
lin=lambda im:(im.astype(np.float32)/255.)**2.2; gam=lambda x:np.clip(np.power(np.maximum(x,0),1/2.2)*255,0,255)
def warp(im,s=1.,c=(.5,.5),d=(0.,0.)):
    """escala s alrededor del punto c (0..1) y desplaza d píxeles"""
    cx,cy=c[0]*W,c[1]*H; return cv2.warpAffine(im,np.float32([[s,0,cx*(1-s)+d[0]],[0,s,cy*(1-s)+d[1]]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
def media(f,p0,p1): # desenfoque de movimiento: promedia varios instantes
    a=0
    for i in range(SUB): a=a+f(mx(p0,p1,(i+.5)/SUB))
    return a/SUB
def zum(im,g,p0,p1): # zoom con desenfoque de verdad: tantos pasos como píxeles se mueva el borde. g(u) → (escala, centro, desplazamiento)
    a,b=g(p0),g(p1); v=max(abs(b[0]/a[0]-1)*1100,abs(b[2][0]-a[2][0]),abs(b[2][1]-a[2][1])); n=int(np.clip(v/7,1,56))
    if n<4: z,c,d=g((p0+p1)/2); return warp(im,z,c,d)
    m=n>9; s=cv2.resize(im,(W//2,H//2),interpolation=cv2.INTER_AREA) if m else im; w,h=(W//2,H//2) if m else (W,H); r=0
    for i in range(n):
        z,c,d=g(mx(p0,p1,(i+.5)/n)); k=.5 if m else 1; cx,cy=c[0]*w,c[1]*h; r=r+cv2.warpAffine(s,np.float32([[z,0,cx*(1-z)+d[0]*k],[0,z,cy*(1-z)+d[1]*k]]),(w,h),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    r=r/n; return cv2.resize(r,(W,H),interpolation=cv2.INTER_CUBIC) if m else r
def fbm(sem,w=270,h=480): # humo: ruido en cinco tamaños, retorcido sobre sí mismo
    r=np.random.default_rng(sem); a=0
    for o in range(6): a=a+cv2.resize(r.random((int(5*1.9**o)+2,int(3*1.9**o)+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*.56**o
    Y,X=np.mgrid[0:h,0:w].astype(np.float32); u=cv2.GaussianBlur(a,(0,0),9); gx=cv2.Sobel(u,cv2.CV_32F,1,0,ksize=5); gy=cv2.Sobel(u,cv2.CV_32F,0,1,ksize=5); a=cv2.remap(a,X+gy*14,Y-gx*14,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); return (a-a.min())/(a.max()-a.min())
def losa(): # corte del forjado: suelo de roble, mortero, hormigón con su hierro y una tubería, y el yeso del techo de abajo
    g=np.random.default_rng(4); L=[]
    for h,c,s in((34,(70,104,150),10),(10,(30,42,58),4),(52,(118,126,130),14),(16,(60,64,66),6),(300,(74,80,84),20),(14,(44,50,54),6),(40,(150,160,166),6),(54,(34,42,46),3)):
        n=cv2.resize(g.normal(0,1,(max(2,h//6),180)).astype(np.float32),(W,h),interpolation=cv2.INTER_CUBIC); L.append(np.float32(c)[None,None]+(n*s)[...,None])
    b=np.vstack(L); y0=34+10+52+16
    for y in(70,214): b[y0+y:y0+y+12]=np.float32([52,74,104])+np.linspace(-26,30,12)[:,None,None]
    for x in g.integers(20,W-60,34):
        y=int(g.integers(y0+10,y0+280)); rr=int(g.integers(5,15)); cv2.ellipse(b,(int(x),y),(rr,int(rr*.75)),float(g.uniform(0,90)),0,360,tuple(float(v) for v in g.uniform(84,132)*np.array([.96,1.,1.04])),-1,cv2.LINE_AA)
    b[y0+116:y0+186,:]=np.float32([58,92,164])*np.clip(1.25-np.abs(np.linspace(-1,1,70))*1.1,.2,1.3)[:,None,None]   # tubería de cobre
    return lin(np.clip(b,0,255).astype(np.uint8))
def yeso(sem=7): # yeso fresco extendido con llana: vetas en el sentido de la pasada
    g=np.random.default_rng(sem); a=cv2.resize(g.normal(0,1,(150,14)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); b=cv2.resize(g.normal(0,1,(480,30)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); c=cv2.resize(g.normal(0,1,(9,6)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    n=a*.55+b*.35; M=cv2.getRotationMatrix2D((W/2,H/2),14,1.35); n=cv2.warpAffine(n,M,(W,H),borderMode=cv2.BORDER_REFLECT); re=(n-cv2.warpAffine(n,np.float32([[1,0,-2],[0,1,6]]),(W,H),borderMode=cv2.BORDER_REFLECT))
    return lin(np.clip(np.float32([206,216,222])[None,None]+(re*20+c*7)[...,None],0,255).astype(np.uint8))
def uno(a):
    A,T,k,n,out,fO,fI=a; O=[lin(cv2.imread(f)) for f in fO]; I=[lin(cv2.imread(f)) for f in fI]; o=O[0] if len(O)==1 else O[0]*.5+O[1]*.5; q=I[0] if len(I)==1 else I[0]*.5+I[1]*.5
    if 'capa' in T: ca_=lin(cv2.imread(T['capa'][0])); ca_=cv2.resize(ca_,(W,H),interpolation=cv2.INTER_AREA) if ca_.shape[:2]!=(H,W) else ca_; q=q.copy(); q[:,:T['capa'][1]]=ca_[:,:T['capa'][1]]
    x0,x1=k/n,(k+1)/n; x=(k+.5)/n; t=T['tipo']
    if t=='fundido':
        za,zb=T.get('za',1.10),T.get('zb',1.12); ca,cb=T.get('ca',[.5,.5]),T.get('cb',T.get('ca',[.5,.5])); m=se((x-.12)/.76)
        r=media(lambda u:warp(o,mx(1,za,so(u)**1.4),ca),x0,x1)*(1-m)+media(lambda u:warp(q,mx(zb,1,1-(1-so(u))**1.4),cb),x0,x1)*m
    elif t=='mueve' and T.get('losa'): # la cámara atraviesa el suelo: los dos pisos y el forjado son una sola imagen alta
        dy=T['dir'][1]; B=losa(); B=cv2.resize(B,(W,T.get('banda',520))); L=H+len(B); A_=np.vstack([o,B,q] if dy>0 else [q,B[::1],o]); p0,p1=se(x0),se(x1); p=se(x); y=(p if dy>0 else 1-p)*L; bl=abs(p1-p0)*L*.8; A_=cv2.blur(A_,(1,max(1,int(bl)))); r=cv2.warpAffine(A_,np.float32([[1,0,0],[0,1,-y]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    elif t=='mueve':
        dx,dy=T['dir']; ba=T.get('banda',0); L=(W if dx else H)+ba; col=lin(np.uint8([[T.get('col',[14,17,20])]]))[0,0]
        def f(u,bl):
            p=se(u); k=(max(1,int(bl)) if dx else 1,max(1,int(bl)) if dy else 1); a=warp(cv2.blur(o,k),1,d=(-dx*p*L,-dy*p*L)); b=warp(cv2.blur(q,k),1,d=(dx*(1-p)*L,dy*(1-p)*L)); ej=np.arange(W if dx else H,dtype=np.float32); s=dx or dy; pos=(1-p)*L if s>0 else (W if dx else H)-(1-p)*L   # borde de entrada del plano nuevo
            fe=T.get('suave',150)+bl; nv=np.clip((ej-pos)/fe+.5,0,1) if s>0 else np.clip((pos-ej)/fe+.5,0,1); nv=nv*nv*(3-2*nv); nv=nv[None,:,None] if dx else nv[:,None,None]
            if not ba: return a*(1-nv)+b*nv
            p2=pos-ba if s>0 else pos+ba; vj=np.clip((p2-ej)/fe+.5,0,1) if s>0 else np.clip((ej-p2)/fe+.5,0,1); vj=vj*vj*(3-2*vj); vj=vj[None,:,None] if dx else vj[:,None,None]; return a*vj+b*nv+col*np.clip(1-vj-nv,0,1)
        r=f(x,abs(se(x1)-se(x0))*L*.85)
    elif t=='agujero':
        c=T['c']; z=T.get('z',9.); r=zum(o,lambda u:(z**(se(u/.62)**1.15),c,(0,0)),x0,x1)*(1-so((x-.36)/.24)); b=zum(q,lambda u:(mx(1.16,1,so((u-.45)/.55)),T.get('cb',[.5,.5]),(0,0)),x0,x1); r=r+b*so((x-.52)/.44)
    elif t=='empareja': # se acerca a un punto del plano viejo hasta que coincide con el mismo punto del nuevo
        (ax,ay),(bx,by),s=T['a'],T['b'],T['s']; m=so((x-.36)/.30); g=lambda u:se(u/.86)
        r=zum(o,lambda u:(s**g(u),(ax,ay),((bx-ax)*W*g(u),(by-ay)*H*g(u))),x0,x1)*(1-m)+zum(q,lambda u:(mx(1.30,1,1-(1-so((u-.30)/.70))**2),(bx,by),(0,0)),x0,x1)*m
    elif t=='aleja': # al revés: el nuevo empieza pegado al mismo punto y se abre
        (ax,ay),(bx,by),s=T['a'],T['b'],T['s']; m=so((x-.10)/.34); g=lambda u:1-se((u-.06)/.94)
        r=zum(o,lambda u:(1+.05*so(u),(ax,ay),(0,0)),x0,x1)*(1-m)+zum(q,lambda u:(s**g(u),(bx,by),((ax-bx)*W*g(u),(ay-by)*H*g(u))),x0,x1)*m
    elif t=='pase': # cambio de capítulo: una sombra cálida cruza la pantalla
        col=lin(np.uint8([[T.get('col',[16,22,30])]]))[0,0]; s=T.get('dir',1)
        def f(u):
            p=so(u); X=np.arange(W,dtype=np.float32)[None,:]+np.arange(H,dtype=np.float32)[:,None]*.18; X=X if s>0 else W+H*.18-X; an=1500.; c=mx(-an*.8,W+H*.18+an*.8,p); e=(X-c)/an
            al=np.clip(1.9-np.abs(e)*3.8,0,1); al=al*al*(3-2*al); nv=(e<0).astype(np.float32); a=warp(o,1+.06*p,d=(s*40*p,0)); b=warp(q,1.06-.06*p,d=(-s*40*(1-p),0)); return (a*(1-nv[...,None])+b*nv[...,None])*(1-al[...,None])+col*al[...,None]
        r=media(f,x0,x1)
    elif t=='yeso': # una llana extiende yeso y, al pasar, deja la pared terminada
        G=yeso(); X=np.arange(W,dtype=np.float32)[None,:]; Y=np.arange(H,dtype=np.float32)[:,None]; co=X+(H-Y)*.42; tot=W+H*.42; g=np.random.default_rng(3); n1=cv2.resize(g.normal(0,1,(26,5)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); n2=cv2.resize(g.normal(0,1,(120,40)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC); e0=co+n1*46+n2*12
        fe=lambda u:mx(-260,tot+260,so(min(1,u/.62))); at=lambda u:mx(-420,tot+300,so(max(0,(u-.34)/.66))); b1=abs(fe(x1)-fe(x0))*.6+9; b2=abs(at(x1)-at(x0))*.6+7
        cu=np.clip((fe(x)-e0)/b1+.5,0,1); de=np.clip((at(x)-(co+n1*18))/b2+.5,0,1); m=cu*(1-de); gr=np.clip(1-np.abs(fe(x)-e0-34)/60,0,1)*cu; sb=np.clip(1-(e0-fe(x))/120,0,1)*(1-cu); ll=np.clip(1-np.abs(co-at(x)-30)/36,0,1)*(1-de)*.9
        base=o*(1-de[...,None])+warp(q,1.05-.05*so(x))*de[...,None]; r=base*(1-m[...,None])*(1-.45*sb[...,None])+G*(1+.16*gr[...,None])*m[...,None]; r=r*(1-ll[...,None]*m[...,None])+np.float32([.62,.66,.68])*(ll*m)[...,None]*(1.15-.5*np.clip((co-at(x))/60,0,1)[...,None])
    elif t=='nevera': # la puerta de la nevera se cierra y se apaga la luz
        D=lin(cv2.imread('pg_nevera.jpg')); Y=np.arange(H,dtype=np.float32)[:,None]; X=np.arange(W,dtype=np.float32)[None,:]; ed=mx(60,W*.97,se(min(1,x/.66))**1.15); mm=np.clip((ed-X)/26+.5,0,1)*np.clip((np.where(X>470,1404,1238)-Y)/16+.5,0,1)*np.clip((Y-338)/16+.5,0,1); sh=np.clip(1-(X-ed)/190,0,1)*(1-np.clip((ed-X)/26+.5,0,1))*np.clip((1260-Y)/60,0,1); lu=1-so((x-.60)/.16); r=(o*(1-mm[...,None])*(1-.55*sh[...,None])+D*(.72+.28*np.clip((ed-X)/500,0,1))[...,None]*mm[...,None])*lu
    elif t=='brillo': # un destello limpia la pared
        X=np.arange(W,dtype=np.float32)[None,:]-np.arange(H,dtype=np.float32)[:,None]*.30+H*.30
        def f(u):
            c=mx(-420,W+H*.30+420,so(u)); e=X-c; nv=np.clip(.5-e/320,0,1); nv=(nv*nv*(3-2*nv))[...,None]; g=np.exp(-(e/150)**2)[...,None]; return o*(1-nv)+q*nv+g*np.float32([.62,.60,.58])*(o*.35+.55)
        r=media(f,x0,x1)
    elif t=='polvo': # el polvo del golpe tapa la pared vieja y al irse está la nueva
        sm=T.get('sem',5); N,N2=fbm(sm),fbm(sm+1); c=T.get('c',[.50,.60]); k_=mx(1.0,1.55,x); cc=(c[0]*270,c[1]*480); mv=lambda n,z,dy:cv2.warpAffine(n,np.float32([[z,0,cc[0]*(1-z)],[0,z,cc[1]*(1-z)+dy]]),(270,480),borderMode=cv2.BORDER_REFLECT_101)
        mo=mv(N,k_*1.25,-26*x)*.62+mv(N2,k_*.9+.35,14*x)*.38; Y,X=np.mgrid[0:480,0:270].astype(np.float32); d=np.hypot(X/270-c[0],(Y/480-c[1])*1.6); s=so(x/.42); fu=so((x-.46)/.54)
        sube=np.clip((mo-.92+1.45*s-d*.75*(1-s))*1.25,0,1); baja=np.clip((mo+.62-1.62*fu)*1.25,0,1); al=sube if x<.46 else baja; al=al*al*(3-2*al); lz=cv2.GaussianBlur(mo,(0,0),7); lz=(lz-cv2.warpAffine(lz,np.float32([[1,0,-9],[0,1,12]]),(270,480),borderMode=cv2.BORDER_REPLICATE))*.55; mo2=cv2.GaussianBlur(mo,(0,0),5)
        al=cv2.resize(cv2.GaussianBlur(al,(0,0),2.4),(W,H),interpolation=cv2.INTER_CUBIC)[...,None]; tn=cv2.resize(np.clip(.84+.30*(mo2-.5)+lz-.10*(Y/480),.35,1.35),(W,H),interpolation=cv2.INTER_CUBIC)[...,None]
        m=so((x-.38)/.14); r=(o*(1-m)+q*m)*(1-al)+np.float32([.42,.52,.61])*tn*al; r=warp(r,1+.025*np.sin(np.pi*x))
    elif t in('anochece','amanece'):
        m=se((x-.10)/.80); bl=np.sin(np.pi*x); ca=warp(o,1+.05*so(x)); cb=warp(q,1.05-.05*so(x)); g=np.float32([1.25,.62,.42]) if t=='anochece' else np.float32([.80,1.18,1.42]); a=ca*(1-.75*so(x)+0*bl)*mx(np.float32([1,1,1]),g,so(x)) if t=='anochece' else ca*(1+1.2*so(x))*mx(np.float32([1,1,1]),g,so(x)); b=cb*(1-.35*(1-so(x))) if t=='anochece' else cb*(1+.55*(1-so(x)))
        r=a*(1-m)+b*m
    elif t=='sabana': # una sábana sube y tapa
        S=lin(cv2.imread('pg_sabana.jpg')); X=np.arange(W,dtype=np.float32); Y=np.arange(H,dtype=np.float32)[:,None]; yy=lambda u:mx(H+190,-520,u**1.25); bl=abs(yy(x1)-yy(x0)); y=yy(x); bo=y+84*np.sin(X/W*4.4+2.2*x)+34*np.sin(X/W*10+1.7-4*x)
        e=(Y-bo[None,:]); m=np.clip(e/max(6,bl*.62)+.5,0,1); m=(m*m*(3-2*m))[...,None]; so_=np.clip(1-(-e)/210,0,1)[...,None]; pl=1-.10*(.5+.5*np.sin(X/W*31+1.3*np.sin(X/W*7)))[None,:]*np.exp(-np.maximum(0,e)/520); sh=warp(cv2.blur(S,(1,max(1,int(bl*.5)))),1.06,d=(0,(y+520)*.35))*pl[...,None]*(1-.20*np.exp(-np.maximum(0,e)/46))[...,None]
        r=o*(1-m)*(1-.42*so_*(1-m))+sh*m; w=so((x-.62)/.36); r=r*(1-w)+q*w
    cv2.imwrite(out,gam(r),[1,95]); return 1
def prepara(A):
    b,b0=A['b'],A['b'].rstrip('/')+'0/'
    if not os.path.isdir(b0): shutil.copytree(b,b0)
    J=[]; hechos=set()
    for T in A['tr']:
        c=round(T['t']*24); n=round(T.get('n',12)); a=c-round(n*T.get('antes',.5)); 
        for k in range(n):
            i=a+k; u=(k+.5)/n
            so_=(c-(n-0)/2)+ (k+.5)/2 if T.get('antes',.5)==.5 else a+(k+.5)*(c-a)/n; si=c+(k+.5)*(a+n-c)/n if (a+n-c)>0 else c
            def par(s,lo,hi): j=int(np.floor(s)); j=min(max(j,lo),hi); j2=min(j+1,hi); return [f'{b0}{j:05d}.jpg'] if s-j<.25 or j2==j else [f'{b0}{j2:05d}.jpg'] if s-j>.75 else [f'{b0}{j:05d}.jpg',f'{b0}{j2:05d}.jpg']
            J.append((A['b'],T,k,n,f'{b}{i:05d}.jpg',par(so_,0,c-1),par(si,c,10**6))); hechos.add(i)
    return J,hechos
if __name__=='__main__':
    A=json.load(open(sys.argv[1])); J,h=prepara(A)
    if len(sys.argv)>2: q={int(x) for x in sys.argv[2].split(',')}; J=[j for j in J if int(j[4][-9:-4]) in q]
    with ProcessPoolExecutor(4) as ex: print('cambios',len(A['tr']),'· fotogramas',sum(ex.map(uno,J)))
    json.dump(sorted(h),open(sys.argv[1].replace('.json','_tr.lst'),'w'))
