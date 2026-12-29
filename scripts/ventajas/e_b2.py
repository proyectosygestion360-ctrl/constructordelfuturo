# e_b2.py : Ventaja 4 · Parte 2 · Departamento fiscal
from vid import *; from pie2 import *
V=Video('b2'); a,b=V.a,V.b; T0,T1=V.tit['a'],V.tit['b']; ROJ=0xFFE5484D
V.ap=dict(f='cla',col='ama',cual=3,num=4,ent='centro',ico='percent',tit=[[('Departamento',300)],[('jurídico y ',300),('fiscal',700)]],pie='Parte 2 de 2 · Fiscal',partes=(2,2),tam=106)
V.ci=dict(l1=[('La puerta está ',300),('abierta',700,AM)],l2='Entrar es gratis. Estos servicios son opcionales y de pago.',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 4 · Parte 2 de 2'; V.chips=[(T1+.4,T1+7)]
V.negrita(193,196,200,201,227,232,(235,236),241,243,(290,291),293,297,302,304,309,313,318,321,326,329,(248,249),370,375,379,386,392,(396,396),(402,403),405,564,566,568,570,572); V.corte|={372,375,193,201,227,236,242,302,312,318,321,387,394,398}
# ------------------------------------------------ gancho: cartas que caen… y de un manotazo, fuera
CT=[(-1.2,470,330,-7,'Aviso','Segundo aviso',False),(-.7,90,150,6,'Factura','Pendiente',False),(.15,560,120,9,'Requerimiento','Contestar en plazo',True),(1.1,150,430,-10,'Notificación','Certificada',False),(a(266)-.32,400,250,-4,'Hacienda','Notificación',True),(a(268)-.30,210,330,5,'Seguridad Social','Notificación',True)]
def h1(c,t):
    q=a(273)-.12
    for j,(q0,x,y,rot,n,sb,ro) in enumerate(CT):
        u=(t-q0)/.42; f=cl(u); s_=1.9-.9*(1-(1-f)**3); al=cl(u*3); g=ent(P(t,q+j*.045,.5)) if t>q else 0
        if u<=0 or g>=1: continue
        reb=1+.03*math.sin((u-1)*12)*math.exp(-(u-1)*4) if u>1 else 1; carta(c,x-g*1500,y-140*g*(1-g)*4,520,n,al,14*(1-f),-10*(1-f)-50*g,rot+(1-f)*24-40*g,s_*reb,ro,sb)
    c.drawRect(R(0,640,W,440),skia.Paint(Dither=True,Shader=lin(0,640,0,1080,[rgb(0xFF101114,0),rgb(0xFF101114,.82)]))); k1=1-es(P(t,a(272)-.40,.24)); X=112
    for s_,w,co,qq in (('¿Más ',300,BLA,-.2),('cartas?',700,AM,.05)): p=sal(P(t,qq,.42)); X+=tex(c,s_,X,930+(1-p)*50-(1-k1)*40,124,w,co,p*k1,-.05,'l',26)
    X=112
    for s_,w,i,co in (('Ni las ',300,272,BLA),('quiero ',300,274,BLA),('leer',700,275,AM)): p=sal(P(t,a(i)-.14,.38)); X+=tex(c,s_,X,930+(1-p)*50,124,w,co,p,-.05,'l',26)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(T1-.6,.6)
# ------------------------------------------------ el veterano y el novato
t1=a(195)-.35; t2=b(201)+.12
def cascos(c,t):
    f=foto_lado(c,'p_12',t,t1,t2+.4,.5,.62,500); q=a(200)-.2; x,y=f(.725,.70); pulso(c,x,y,P(t,q,.9),110,290,BLA,.9); pulso(c,x,y,P(t,q+.18,.9),110,290,AM,.9)
V.E(t1,t2,'foto',cascos,'D',True)
# ------------------------------------------------ la burocracia es un laberinto
import random as _rn
NX,NY,CE=9,7,104; X0,Y0=122,130
def _laberinto():
    r=_rn.Random(12); vis={(0,NY-1)}; ab=set(); pila=[(0,NY-1)]
    while pila:
        x,y=pila[-1]; V_=[(x+dx,y+dy) for dx,dy in((1,0),(-1,0),(0,1),(0,-1)) if 0<=x+dx<NX and 0<=y+dy<NY and (x+dx,y+dy) not in vis]
        if not V_: pila.pop(); continue
        n=r.choice(V_); ab.add(frozenset(((x,y),n))); vis.add(n); pila.append(n)
    # camino
    from collections import deque
    q=deque([(0,NY-1)]); pr={(0,NY-1):None}
    while q:
        u=q.popleft()
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            v=(u[0]+dx,u[1]+dy)
            if v not in pr and frozenset((u,v)) in ab: pr[v]=u; q.append(v)
    C=[(NX-1,0)]
    while pr[C[-1]]: C.append(pr[C[-1]])
    W_=[]
    for x in range(NX):
        for y in range(NY):
            if x<NX-1 and frozenset(((x,y),(x+1,y))) not in ab: W_.append((x+1,y,x+1,y+1))
            if y<NY-1 and frozenset(((x,y),(x,y+1))) not in ab: W_.append((x,y+1,x+1,y+1))
    W_+=[(x,0,x+1,0) for x in range(NX)]+[(x,NY,x+1,NY) for x in range(NX)]+[(0,y,0,y+1) for y in range(NY-1)]+[(NX,y,NX,y+1) for y in range(1,NY)]
    return W_,C[::-1]
MU_,CAM=_laberinto()
def laber(c,t,k,f,cae=0.,osc=False,t0=0): # f=cuánto camino llevas; cae=los muros se hunden y el camino se estira
    P_=lambda x,y:(X0+x*CE,Y0+y*CE); co=0xFF3E3F46 if osc else 0xFF2A2A2F
    for h in (14,0):
        for j,(x,y,x2,y2) in enumerate(MU_):
            z=mu(t-t0-(x+y)*.022,1.8,.75); g=es(cl(cae*1.7-ruido(j)*.6)); 
            if z<=0 or g>=1: continue
            A,B=P_(x,y),P_(x2,y2); d=(1-min(1,z))*-60+g*90; c.drawLine(A[0],A[1]+h+d,B[0],B[1]+h+d,pin(mez(co,0x000000,.45) if h else co,k*cl(z)*(1-g),StrokeWidth=15,Style=TR,StrokeCap=skia.Paint.kRound_Cap))
    Q=[P_(x+.5,y+.5) for x,y in CAM]; n=len(Q); A,B=Q[0],Q[-1]; e=es(cl(cae*1.5-.45)); Q=[(le(q[0],le(A[0],B[0],i/(n-1)),e),le(q[1],le(A[1],B[1],i/(n-1)),e)) for i,q in enumerate(Q)]; g=skia.Path(); g.moveTo(*Q[0]); [g.lineTo(*q) for q in Q[1:]]
    traza(c,g,f,AM,k,20); X,Y=en(g,f)
    for (x,y),ic,oro in ((A,'user',True),(B,'home',f>=1)): u=84; sombra(c,x-u/2,y-u/2,u,u,26,26,10,.35*k); (dorado if oro else negro)(c,x-u/2,y-u/2,u,u,26,k); ico(c,ic,x-23,y-23,46,NEG if oro else AM,k,2)
    if 0<f<1: halo(c,X,Y,70,AM,.6*k); c.drawCircle(X,Y,17,pin(BLA,k)); c.drawCircle(X,Y,8,pin(NEG,k))
c1=V.cap[0]; t3=c1['a']+.1
def buro(c,t): # va, se pierde, vuelve atrás…
    k=io(t,t2,t3+.3,.5,.25); u=P(t,t2+.5,t3-t2-.3); f=.50*u+.055*math.sin(u*17)*(1 if u<1 else 0); laber(c,t,k,max(.004,f),0,False,t2); z=mu(t-a(243)+.25,2,.55); (pild(c,420,40,'clock','Tediosa',k,z,True,40) if z>0 else None)
V.E(t2,t3+.2,'cla',buro,None,True)
# ------------------------------------------------ la carga del que empieza… y quién se la lleva
t4=c1['b']-.12; t5=b(331)+.18; CG=[('Alta de autónomo','user',297,-.35),('Facturas','doc',302,-.35),('Impuestos','percent',304,-.25),('Seguros','shield',304,.12),('Más papeles','layers',307,-.05)]
def carga(c,t):
    k=io(t,t4,t5+.35,.4,.35); px,py=590,880; qs=[a(i)+d for _,_,i,d in CG]; n=sum(1 for q in qs if t>q+.22); q6=a(313)+.05; sale=[a(318)-.25,a(318)+.10,a(321)-.25,a(326)-.35,a(329)-.30]; DE=[0,0,1,0,1]
    ap=sum(.022*math.exp(-max(0,t-q-.24)*7)*(1 if t>q+.24 else 0) for q in qs); peso=sum(1-es(P(t,s_,.4)) for q,s_ in zip(qs,sale) if t>q+.24); esc=1-.030*peso-ap*2.2; lib=es(P(t,sale[-1]+.1,.5)); tem=(3.2*math.sin(t*37)*(peso>=5)*cl((t-a(309))*3)*(1 if t<sale[0] else 0))
    # los dos departamentos
    for j,(ic,s_,i) in enumerate((('percent','Fiscal',318),('balanza','Jurídico',321))):
        z=mu(t-a(i)+.50,1.6,.66); x=84 if j==0 else 806
        if z>0: Y=300+(1-z)*200; w,h=290,330; m=sum(1 for s2,d in zip(sale,DE) if d==j and t>s2+.45); g=1+.03*sum(math.exp(-max(0,t-s2-.45)*6)*(t>s2+.45) for s2,d in zip(sale,DE) if d==j); c.save(); c.translate(x+w/2,Y+h/2); c.scale(g,g); c.translate(-x-w/2,-Y-h/2); tarj(c,x,Y,w,h,48,k*cl(z),True); dorado(c,x+w/2-62,Y+46,124,124,39,k*cl(z)); ico(c,ic,x+w/2-35,Y+73,70,NEG,k*cl(z),1.7); tex(c,s_,x+w/2,Y+230,44,700,BLA,k*cl(z),-.035,'c'); [caja(c,x+w/2-54+u*40,Y+266,28,12,6,AM if u<m else BLA,k*cl(z)*(1 if u<m else .16)) for u in range(3)]; c.restore()
    caja(c,430,884,320,8,4,BLA,.16*k); hp=300*esc; co=mez(0xC9CAD0,0xF6B51E,lib); halo(c,px,py-150,260,AM,.4*lib*k); persona(c,px+tem*.4,py,hp,co,k*sal(P(t,t4+.05,.5)))
    ch=hp*.25; c.save(); c.translate(px+tem*.4,py-hp*.86); g=skia.Path(); g.addArc(R(-ch,-ch*.95,2*ch,2*ch*.95),180,180); g.close(); c.drawPath(g,pin(BLA,k*sal(P(t,t4+.05,.5)))); caja(c,-ch*1.25,-4,ch*2.5,13,6,BLA,k*sal(P(t,t4+.05,.5))); caja(c,-19,-ch*.70,38,38,6,0xFF1E7A46,k*sal(P(t,t4+.05,.5))); tex(c,'L',0,-ch*.70+30,32,700,BLA,k*sal(P(t,t4+.05,.5)),0,'c'); c.restore()
    top=py-hp*.86-hp*.245; m=0
    for j,((s_,ic,_,_),q,s2,d) in enumerate(zip(CG,qs,sale,DE)):
        u=(t-q)/.26
        if u<=0: continue
        niv=sum(1-es(P(t,x,.35)) for x in sale[:j]); y1=top-(niv+1)*82; y=le(-140,y1,min(1,u*u)); w=386; x=px-w/2+(ruido(j+3)-.5)*26+tem*(1+j*.35); f=es(P(t,s2,.55)); tx,ty=(84 if d==0 else 806)+145,440; X,Y=le(x,tx-w/2,f),le(y,ty,f)-math.sin(math.pi*f)*120; e=1-.82*f; al=k*(1-cl((f-.82)*6))
        if al<=0: continue
        c.save(); c.translate(X+w/2,Y+36); c.rotate((ruido(j)-.5)*5+(-14 if d==0 else 14)*math.sin(math.pi*f)); c.scale(e,e); c.translate(-w/2,-36); sombra(c,0,0,w,72,22,22,9,.4*al); caja(c,0,0,w,72,22,BLA if j%2 else 0xFFF4EFE0,al); negro(c,12,12,48,48,15,al); ico(c,ic,23,23,26,AM,al,2.2); tex(c,s_,78,47,33,700,NEG,al,-.02); c.restore()
    if peso>=5 and t>a(309)-.1: aa=.5+.5*math.sin(t*12); aro(c,px,top-205,0,ROJ,0)
V.E(t4,t5,'osc',carga,'D',True); V.llena(t5-.05,.7)
# ------------------------------------------------ cada uno a lo suyo: manos
c2=V.cap[1]; t6=a(366)-.0; t7=b(387)+.12; Q3=[a(378)-.35,a(381)-.12,a(384)-.12]
def manos(c,t):
    n=0 if t<Q3[1] else 1 if t<Q3[2] else 2; q=Q3[n]; pl=['H1','H2','H3'][n]; p=P(t,q,.34); 
    if n and p<1: clip(c,['H1','H2','H3'][n-1],t,Q3[n-1]-.4,1,24,.5,1.,False)
    c.save(); (cor(c,0,0,W*es(p)+1,H,0) if n and p<1 else None); clip(c,pl,t,q-(.4 if n==0 else 0),1,24,.5,1.,True,t7+.3); (c.restore() if n and p<1 else None); c.restore()
def respaldo(c,t): # antes: Alex respaldado por dos columnas
    k=io(t,c2['b']-.12,Q3[0]+.35,.4,.35); q=a(374)-.3; cx=590
    for j,(ic,s_) in enumerate((('percent','Fiscal'),('casco','Tú'),('balanza','Jurídico'))):
        z=mu(t-(c2['b']-.05)-(0 if j==1 else .35 if t<q else .35),1.6,.66); m=es(P(t,q,.6)); x=cx+(j-1)*le(400,318,m); y=440 if j==1 else 470; u=300 if j==1 else 220
        if z<=0: continue
        w=u*z; (dorado if j==1 else negro)(c,x-w/2,y-w/2,w,w,w*.3,k*cl(z)); ico(c,ic,x-w*.26,y-w*.26,w*.52,NEG if j==1 else AM,k*cl(z),1.5); tex(c,s_,x,y+u/2+66,44,700,NEG,k*cl(z),-.03,'c')
        if j!=1 and m>0: s2=1 if j==0 else -1; c.drawLine(x+s2*(u/2+4),y,x+s2*(u/2+4+m*(318-150-110-8)),y,pin(AM,k,StrokeWidth=14,Style=TR,StrokeCap=skia.Paint.kRound_Cap))
V.E(c2['b']-.12,Q3[0],'cla',respaldo,'D',True); V.E(Q3[0],t7,'foto',manos,None,True)
# ------------------------------------------------ y el laberinto se cae: camino recto
t8=b(398)+.10
def recto(c,t): k=io(t,t7,t8+.35,.45,.35); q=a(391)-.15; laber(c,t,k,le(.42,1,es(P(t,q+.35,1.0))),P(t,q,1.5),True,t7-1.2)
V.E(t7,t8,'osc',recto,None,True)
# ------------------------------------------------ solo las decisiones importantes
t9=b(405)+.18; qd=a(405)-.05
def decide(c,t):
    k=io(t,t8,t9+.35,.45,.35); z=mu(t-t8-.15,1.5,.68); x,y,w,h=130,230+(1-z)*140,920,470; tarj(c,x,y,w,h,64,k*cl(z),som=.26); negro(c,x+48,y+48,100,100,32,k*cl(z)); ico(c,'casco',x+72,y+70,52,AM,k*cl(z),2); tex(c,'Decisión importante',x+180,y+90,34,400,GRI,k*cl(z),-.01); tex(c,'¿Cogemos esta obra?',x+180,y+140,50,700,NEG,k*cl(z),-.04)
    ok=t>qd; m=es(P(t,t8+.6,qd-t8-.75))
    for j,s_ in enumerate(('Sí','No')):
        bw=390; bx=x+48+j*(bw+44); by=y+270; e=1-.06*math.sin(math.pi*P(t,qd-.02,.25)) if j==0 else 1; c.save(); c.translate(bx+bw/2,by+66); c.scale(e,e); c.translate(-bx-bw/2,-by-66); on=j==0 and ok; (dorado(c,bx,by,bw,132,54,k*cl(z)) if on else caja(c,bx,by,bw,132,54,0xFFF0F0F3 if j else 0xFF1C1C20,k*cl(z)*(1 if not ok or j==0 else .5))); tex(c,s_,bx+bw/2+(22 if on else 0),by+88,64,700,NEG if on or j else BLA,k*cl(z)*(1 if not ok or j==0 else .4),-.03,'c'); (visto(c,bx+bw/2-62,by+66,20,P(t,qd,.3),NEG,k,8) if on else None); c.restore()
    raton(c,le(1000,x+330,m),le(880,y+350,m),k*(1-P(t,qd+.6,.3)),P(t,qd,.5))
V.E(t8,t9,'cla',decide,None,True)
# ------------------------------------------------ la puerta se abre
def puerta(c,t):
    k=io(t,t9,V.fin['a']+.4,.5,.3); q=a(567)-.25; f=su(P(t,q,1.35)); x,y,w,h=430,120,330,680; g=104*f; luz=es(P(t,q+.05,1.1)); 
    c.drawRect(R(0,y+h,W,H),skia.Paint(Dither=True,Shader=lin(0,y+h,0,H,[rgb(0xFFB97800,.55*k),rgb(0xFFB97800,.12*k)])))
    sombra(c,x-26,y-26,w+52,h+26,20,40,18,.35*k,0x4A3000); caja(c,x-26,y-26,w+52,h+28,20,0xFF1A1A1D,k); cor(c,x,y,w,h,6); c.drawPaint(skia.Paint(AntiAlias=True,Alphaf=k,Shader=lin(0,y,0,y+h,[0xFF0E0E10,0xFF17171A]))); halo(c,x+w/2,y+h*.44,460,0xFFFFE3A0,.95*luz*k); emblema(c,x+w/2,y+h*.42,150,k*luz); c.restore()
    if luz>0: g2=skia.Path(); g2.addPoly([skia.Point(x,y+h),skia.Point(x+w,y+h),skia.Point(x+w+230,H+40),skia.Point(x-230,H+40)],True); c.drawPath(g2,skia.Paint(AntiAlias=True,Shader=lin(0,y+h,0,H,[rgb(0xFFFFF4CF,.85*luz*k),rgb(0xFFFFF4CF,0)])))
    c.save(); T=skia.Matrix(); giro(c,x,y+h/2,0,-g,0,1,1700); caja(c,x,y,w,h,6,0xFF232327,k); c.drawRRect(rr(x,y,w,h,6),skia.Paint(AntiAlias=True,Alphaf=k,Shader=lin(x,0,x+w,0,[0xFF2E2E33,0xFF1B1B1E])))
    for (px,py,pw,ph) in ((38,44,112,250),(180,44,112,250),(38,350,112,286),(180,350,112,286)): caja(c,x+px,y+py,pw,ph,12,0xFF141416,k); c.drawRRect(rr(x+px,y+py,pw,ph,12),pin(BLA,.10*k,Style=TR,StrokeWidth=2))
    caja(c,x+w-34,y+h*.50,14,96,7,AM,k); c.drawCircle(x+w-27,y+h*.5+22,13,pin(0xFFFFE08A,k)); c.restore()
    for j,(s_,i) in enumerate((('Gratis',564),('Fácil',566),('Para todos',572))): z=mu(t-a(i)+.15,2,.58); pild(c,846,206+j*108,'check',s_,k,z,True,42)
V.E(t9,V.fin['a']+.1,'ama',puerta,None,True)
V.pases=[pase(c1['a'],c1['b'],'',[[('Si estás ',300),('empezando',700)]],'vuelta'),pase(c2['a'],c2['b'],'',[[('Tú, ',300),('a lo tuyo',700)]],'vuelta','neg')]
if __name__=='__main__': main(V)
