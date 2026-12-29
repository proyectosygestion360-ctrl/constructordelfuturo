# e_a3.py : Ventaja 2 · Parte 3 · Jóvenes y terrenos
from vid import *; from pie2 import *
V=Video('a3'); a,b=V.a,V.b; T0,T1=V.tit['a'],V.tit['b']; ROJ=0xFFE5484D; VE=0xFF1F8F4E
V.ap=dict(f='osc',col='img/p12w.png',cual=1,num=2,ent='diag',ico='users',tit=[[('Multiplica tus',300)],[('posibilidades',700)],[('de negocio',300)]],pie='Parte 3 de 3 · Jóvenes y terrenos',partes=(3,3),tam=88)
V.ci=dict(l1=[('Hazte ',300),('más grande',700,AM)],l2='Ventaja 2 · Parte 3 de 3',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 2 · Parte 3'; V.chips=[(T1+.4,T1+6.)]
V.negrita(926,(928,930),986,(989,990),993,999,1000,1038,1044,1050,1055,1058,1061,(1069,1070),1073,1078,1081,(1084,1086),1104,1109,1111,1114,1123,1130,1398,(1401,1404),1506,(1509,1510),(1515,1520),1526,(1531,1532),(1534,1535),1539,(1541,1542),1551,1554,(1558,1559),(1594,1597),1602,1605,1638,1641,1647,1652,(1654,1655),1669,1672); V.corte|={926,929,987,991,994,999,1040,1044,1047,1050,1055,1058,1070,1073,1081,1100,1104,1109,1112,1123,1129,1402,1510,1514,1516,1520,1524,1535,1552,1597,1602,1634,1638,1641,1650,1655,1667}
def L_(c,cx,cy,l,k,rot=0.): # la L de prácticas
    c.save(); c.translate(cx,cy); c.rotate(rot); sombra(c,-l/2,-l/2,l,l,l*.16,l*.3,l*.10,.35*k); caja(c,-l/2,-l/2,l,l,l*.16,BLA,k); caja(c,-l*.43,-l*.43,l*.86,l*.86,l*.12,VE,k); tex(c,'L',0,l*.26,l*.74,700,BLA,k,0,'c'); c.restore()
def joven(c,X,Y,u,k,t,ele=1.,oro=0.): # el joven: casco blanco con su L
    if k<=0 or u<=0: return
    sombra(c,X-u/2,Y-u/2,u,u,u*.31,u*.35,u*.14,.35*k); (dorado if oro>.5 else caja)(c,X-u/2,Y-u/2,u,u,u*.31,*((k,) if oro>.5 else (BLA,k,NEG,.10))); ico(c,'casco',X-u*.30,Y-u*.32,u*.60,NEG,k,1.6)
    if ele>0: L_(c,X+u*.40,Y-u*.38+(1-ele)*u*1.6,u*.36,k*cl(ele*2),(1-ele)*160+6*math.sin(t*3))
# ------------------------------------------------ gancho: la chispa va dibujando el emblema
_E=json.load(open(f'{AQUI}/t/emb_cont.json')); EH=600; EX,EY=575,345; CO=[]
for q in _E['c']:
    g=skia.Path(); [(g.moveTo if j==0 else g.lineTo)(EX+(u-.5)*EH,EY+(v-.5)*EH) for j,(u,v) in enumerate(q)]; g.close(); CO.append(g)
LE=[skia.PathMeasure(g,False).getLength() for g in CO]; LT=sum(LE); Q0,Q1=-.45,a(1145)-.05
def cabeza(t): # dónde está la chispa en el momento t → (contorno, fracción)
    s_=cl((t-Q0)/(Q1-Q0))*LT; j=0
    while j<len(LE)-1 and s_>LE[j]: s_-=LE[j]; j+=1
    return j,s_/LE[j]
_AR=skia.Paint(AntiAlias=True)
def h1(c,t):
    j0,f0=cabeza(t); fin=es(P(t,Q1,.35)); c.save(); giro(c,EX,EY,6-3*t,-13+7*t,0,1.0+.03*t+.05*math.sin(math.pi*P(t,Q1,.4)),2200); halo(c,EX,EY,620,AM,.20+.28*fin)
    for j,g in enumerate(CO):
        c.drawPath(g,pin(0xFF26272D,1)); c.drawPath(g,pin(0xFF44464E,1,Style=TR,StrokeWidth=3)); f=1 if j<j0 else f0 if j==j0 else 0
        hecho=es(P(t,Q0+(Q1-Q0)*sum(LE[:j+1])/LT-.02,.35))
        if hecho>0: c.drawPath(g,skia.Paint(AntiAlias=True,Alphaf=hecho,Shader=lin(EX-EH/2,EY-EH/2,EX+EH/2,EY+EH/2,[0xFFFFE08A,0xFFF8B81F,0xFFD98E00],[0,.5,1])))
        if f>0:
            me=skia.PathMeasure(g,False); d=skia.Path(); me.getSegment(0,me.getLength()*f,d,True); c.drawPath(d,pin(AM,.75*(1-.7*hecho),Style=TR,StrokeWidth=20,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,12))); c.drawPath(d,pin(0xFFFFB02E,1-.8*hecho,Style=TR,StrokeWidth=8,StrokeCap=skia.Paint.kRound_Cap))
            if j==j0 and f<1: d=skia.Path(); me.getSegment(me.getLength()*max(0,f-.22),me.getLength()*f,d,True); c.drawPath(d,pin(0xFFFFF3CE,1,Style=TR,StrokeWidth=9,StrokeCap=skia.Paint.kRound_Cap))
    if t<Q1+.8: # chispas que salen de donde está la punta
        for j in range(300):
            nac=Q0+(Q1-Q0)*(j+ruido(j*3.7))/300; vd=.30+.62*ruido(j*1.9); u=t-nac
            if not 0<=u<vd: continue
            k_,f_=cabeza(nac); X,Y=en(CO[k_],f_); an=math.radians(70+(ruido(j*7.1)-.5)*250); v=260+950*ruido(j*5.3); vx,vy=math.cos(an)*v,-abs(math.sin(an))*v*.55 if ruido(j*2.2)>.45 else math.sin(an)*v; F=lambda q:(X+vx*q*(1-.3*q),Y+vy*q*(1-.3*q)+.5*1700*q*q); A,B=F(max(0,u-.026)),F(u); al=(1-u/vd)**.7; c.drawLine(*A,*B,pin(mez(0xFFF6D8,0xFF8A12,cl(u/vd*1.4)),al,StrokeWidth=2.4+2.8*ruido(j),Style=TR,StrokeCap=skia.Paint.kRound_Cap))
        if t<Q1: X,Y=en(CO[j0],f0); fl=.8+.2*math.sin(t*90); halo(c,X,Y,250*fl,0xFFFFB02E,.75); halo(c,X,Y,74,0xFFFFFFFF,1.); c.drawCircle(X,Y,9,pin(BLA))
    c.restore(); fl=math.exp(-9*max(0,t-Q1))*(t>=Q1); (halo(c,EX,EY,900,0xFFFFF0C4,.75*fl) if fl>.01 else None)
    c.drawRect(R(0,560,W,520),skia.Paint(Dither=True,Shader=lin(0,560,0,1080,[rgb(0xFF101114,0),rgb(0xFF101114,.72),rgb(0xFF101114,.95)],[0,.45,1]))); q=a(1140)-.14; s1=1-es(P(t,q-.12,.26))
    for j,L in enumerate(([('¿Cómo ',300,-.3,BLA),('emprendimos',700,-.2,BLA)],[('nosotros?',300,a(1139)-.12,BLA)])):
        X=108
        for s_,w_,i,co in L: p=sal(P(t,i,.4)); X+=tex(c,s_,X,(856,966)[j]+(1-p)*50-(1-s1)*30,102,w_,co,p*s1,-.05,'l',26)
    for j,(s_,w_,i,co) in enumerate((('¿Qué fue',300,q,BLA),('la chispa?',700,a(1143)-.16,AM))): p=sal(P(t,i,.42)); tex(c,s_,108,(842,972)[j]+(1-p)*54,138,w_,co,p,-.05,'l',28)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(T1-.6,.6)
# ------------------------------------------------ enchufados a la formación
t1=a(920)-.25; t2=b(930)+.18
def conecta(c,t):
    k=io(t,t1,t2+.35,.55,.35); z=mu(t-t1-.1,1.5,.68); Q=[a(928)-.10,a(930)-.10]; w=236*z; cx,cy=236,452
    for j,(l1,l2,ic,y) in enumerate((('Formación','profesional','hammer',212),('Universidades','','gorro',512))):
        q=Q[j]; on=es(P(t,q+.02,.25)); zz=mu(t-t1-.2-j*.1,1.5,.7); x=640+(1-min(1,zz))*300; h=228; al=k*cl(zz*1.5); gol=math.exp(-10*max(0,t-q))*(t>q)*8; x+=gol; (halo(c,x+260,y+h/2,420,AM,.26*k*on) if on>0 else None); tarj(c,x,y,520,h,54,al,True,som=.45); (c.drawRRect(rr(x+3,y+3,514,h-6,51),pin(AM,al*on,Style=TR,StrokeWidth=6)) if on>0 else None); u=124; (dorado if on>.5 else caja)(c,x+52,y+52,u,u,39,*((al,) if on>.5 else (0xFF34353C,al))); ico(c,ic,x+52+u*.23,y+52+u*.23,u*.54,NEG if on>.5 else BLA,al,1.7)
        if l2: tex(c,l1,x+204,y+108,48,700,BLA,al,-.035); tex(c,l2,x+204,y+158,44,300,BLA,al*.85,-.03)
        else: tex(c,l1,x+204,y+130,44,700,BLA,al,-.035)
        caja(c,x-16,y+h/2-38,32,76,14,0xFF0D0D0F,al,BLA,.22); [caja(c,x-7,y+h/2-20+v*28,14,12,5,0xFF3A3B42,al) for v in(0,1)] # toma
        f=su(P(t,q-.62,.62)); X,Y=le(cx+170,x-60,f),le(cy+(y+h/2-cy)*.25,y+h/2,f)+30*math.sin(math.pi*f); g=skia.Path(); g.moveTo(cx+40,cy+(j-.5)*70); g.cubicTo(cx+230,cy+(j-.5)*70,X-190,Y,X-36,Y); p_=al*cl((t-t1-.35)*4); c.drawPath(g,pin(0xFF000000,.5*p_,Style=TR,StrokeWidth=24)); c.drawPath(g,pin(0xFF3B3C44,p_,Style=TR,StrokeWidth=17)); c.drawPath(g,pin(BLA,.16*p_,Style=TR,StrokeWidth=5))
        if on>0: c.drawPath(g,pin(AM,.85*k*on,Style=TR,StrokeWidth=7)); [ (lambda q_:halo(c,*q_,34,0xFFFFE9A8,.95*k*on))(en(g,(t*.9+v/3)%1)) for v in range(3)]
        dorado(c,X-40,Y-32,54,64,15,p_); [caja(c,X+12,Y-19+v*26,22,11,4,0xFFD9DBE1,p_) for v in(0,1)]
        if 0<t-q<.6: chispas(c,t,q,q+.12,x-14,y+h/2,-180,70,46,700,k)
    sombra(c,cx-w/2,cy-w/2,w,w,w*.3,60,24,.5*k); negro(c,cx-w/2,cy-w/2,w,w,w*.3,k*cl(z)); emblema(c,cx,cy,138*z,k*cl(z))
V.E(t1,t2,'osc',conecta,'D',True)
# ------------------------------------------------ todos los oficios… y la domótica
t3=b(1002)+.2; OF=[('Albañilería','brick'),('Fontanería','drop'),('Electricidad','bolt'),('Pintura','roller'),('Carpintería','hammer'),('Soldadura','spark'),('Alicatado','tiles'),('Domótica','home')]
def oficios(c,t):
    k=io(t,t2,t3+.35,.55,.35); q=a(987)-.2; d=(a(999)-q)/7.2; qd=a(1000)-.18; m=es(P(t,qd+.12,.75))
    for j,(s_,ic) in enumerate(OF):
        f_,co=divmod(j,4); x,y=66+co*272,150+f_*300; qq=q+j*d if j<7 else qd; z=mu(t-qq,1.8,.6); w,h=252,272; es_=es(P(t,t2+.15,.5))*(1-cl(z*2)); al=k*(1-m) if j<7 else k
        if es_>0: caja(c,x,y,w,h,56,NEG,.045*k*es_)
        if z<=0: continue
        if j==7: X,Y,ww,hh=le(x,66,m),le(y,96,m),le(w,1068,m),le(h,770,m)
        else: X,Y,ww,hh=x,y,w,h
        e=.75+.25*z if j<7 or m<=0 else 1; c.save(); c.translate(X+ww/2,Y+hh/2); c.scale(e,e); c.translate(-X-ww/2,-Y-hh/2); tarj(c,X,Y,ww,hh,56,al*cl(z*1.6),som=.20); a7=al*(1-(m*2 if j==7 else 0)); u=112; (dorado(c,X+ww/2-u/2,Y+38,u,u,35,a7*cl(z)),ico(c,ic,X+ww/2-31,Y+63,62,NEG,a7*cl(z),1.8),tex(c,s_,X+ww/2,Y+212,37,700,NEG,a7*cl(z),-.03,'c')) if a7>0 else None
        if j==7 and m>.5: # la casa que obedece
            v=al*cl((m-.5)*2); ql=qd+.62; lu=es(P(t,ql,.4)); cor(c,X,Y,ww,hh,56); c.drawRect(R(X,Y,ww,hh),skia.Paint(Alphaf=v*.92,Shader=lin(X,Y,X+ww,Y+hh,[0xFF25282F,0xFF14161A]))); I=Iso(X+268,Y+424,37); halo(c,X+300,Y+410,400,0xFFFFC85A,.42*v*lu*(.9+.1*math.sin(t*9))); casa(c,I,t,-20,1.,'panel',v)
            for (p,r_) in ((I.p(3.9,6,1.55),70),(I.p(8,3.3,1.55),70)): halo(c,*p,r_*2.1,0xFFFFD98A,.95*v*lu)
            c.restore(); tex(c,'Domótica',X+610,Y+142,72,700,BLA,v,-.045)
            for u_,(n,ic_) in enumerate((('Luz','bolt'),('Persianas','window'),('Clima','clock'))): qi=ql+u_*.26; on=es(P(t,qi,.25)); Y_=Y+206+u_*168; caja(c,X+606,Y_,404,142,44,BLA,(.07+.07*on)*v,BLA,.12*v); ico(c,ic_,X+636,Y_+42,56,AM if on>.5 else GRC,v,1.9); tex(c,n,X+714,Y_+85,39,600,BLA,v,-.025); interruptor(c,X+896,Y_+43,96,on,v,True)
        c.restore()
V.E(t2,t3,'cla',oficios,None,True)
# ------------------------------------------------ prácticas
t4=a(1046)-.1; t5=b(1063)+.2; c1=V.cap[0]
def practicas(c,t):
    k=io(t,t3,t4+.4,.5,.35); P_=foto_lado(c,'p_12',t,t3,t4+.4,.5,.62,520,1236,1.02,1.12,k,.55); z=mu(t-a(1044)+.15,1.9,.56); (pild(c,96,120,'gorro','Prácticas',k,z,False,56) if z>0 else None)
V.E(t3,t4,'foto',practicas,None,True)
EM=[('crane',-1.0),('home',-.67),('hammer',-.34),('bolt',0),('roller',.34),('tiles',.67),('pool',1.0)]
def ofrecen(c,t):
    k=io(t,t4,t5+.35,.55,.35); qe=a(1050)-.35; qv=a(1058)-.15; cx,cy=590,770; z=mu(t-t4-.1,1.5,.66); m=su(P(t,qv,.85)); G_=[]
    for j,(ic,f) in enumerate(EM):
        an=math.radians(-90+f*82); X,Y=cx+math.cos(an)*462,cy-20+math.sin(an)*590; q=qe+abs(j-3)*.10+(j>3)*.05; G_.append((X,Y,q,ic))
    tx,ty=G_[4][0],G_[4][1]+4
    for j,(X,Y,q,ic) in enumerate(G_):
        zz=mu(t-q,1.7,.6)
        if zz<=0: continue
        el=j==4; di=1 if el else 1-.62*m; g=skia.Path(); g.moveTo(cx,cy-60); g.quadTo((cx+X)/2+(X-cx)*.12,(cy+Y)/2+60,X,Y+76); traza(c,g,es(P(t,q+.12,.4)),AM,k*(.40 if not el else .4+.6*m)*di,5 if not (el and m>0) else 9,None if el else (2,16)); u=138*zz*(1+.14*m*el); al=k*cl(zz)*di; (halo(c,X,Y,230,AM,.6*k*m) if el else None); sombra(c,X-u/2,Y-u/2,u,u,u*.31,40,16,.4*al); caja(c,X-u/2,Y-u/2,u,u,u*.31,BLA,al); ico(c,ic,X-u*.27,Y-u*.27,u*.54,0xFFB98200,al,1.8); qb=a(1053)-.1+j*.07; zb=mu(t-qb,2.,.55)*(1-m); (burbuja(c,t,qb,[('Aquí',qb,True)],X-62,Y-176 if abs(EM[j][1])<.9 else Y-172,False,al*(1-m),36,None,False,300) if zb>.02 and j in(1,3,5,0,6) and Y>200 else None)
    f=m; g=skia.Path(); g.moveTo(cx,cy); g.quadTo((cx+tx)/2-30,(cy+ty)/2-60,tx,ty); X,Y=en(g,f) if 0<f<1 else ((cx,cy) if f<=0 else (tx,ty)); hop=math.sin(math.pi*f)*0; joven(c,X,Y-hop,le(190,128,f)*z*(1-.0*f),k*cl(z)*(1 if f<1 else 1),t)
V.E(t4,t5,'osc',ofrecen,None,True)
# ------------------------------------------------ dos caminos
t6=a(1110)-.12; t7=b(1115)+.2
def caminos(c,t):
    k=io(t,t5,t6+.35,.55,.35); q2=a(1069)-.2; f=es(P(t,t5+.15,.7)); g0=skia.Path(); g0.moveTo(590,915); g0.lineTo(590,700); gi=skia.Path(); gi.moveTo(590,700); gi.cubicTo(590,590,290,680,290,540); gd=skia.Path(); gd.moveTo(590,700); gd.cubicTo(590,590,890,680,890,540); qi,qo,qd=a(1073)-.1,a(1095)-.15,a(1101)-.1; mi=su(P(t,qi,1.0))*(1-su(P(t,qo,.55))); md=su(P(t,qd,1.15)); 
    for g,p,q in ((g0,f,0),(gi,es(P(t,q2,.6)),qi),(gd,es(P(t,q2+.08,.6)),qd)): traza(c,g,p,0xFFDADBE2,k,74); traza(c,g,p,BLA,.95*k,5,(22,24))
    ri=es(P(t,qi+.7,.4))*(1-es(P(t,qo,.4))); rd=es(P(t,qd+.85,.4)); 
    for j,(x,on,l1,l2,ic,q) in enumerate(((290,ri,'Tu empresa','Trabaja contigo','home',q2+.35),(890,rd,'Su empresa','Emprende','sube',q2+.45))):
        z=mu(t-q,1.5,.66); w,h=440,300; X,Y=x-w/2,120+(1-z)*-200
        if z<=0: continue
        (halo(c,x,Y+h/2,420,0xFFFFC23A,.5*k*on) if on>0 else None); tarj(c,X,Y,w,h,58,k*cl(z*1.5),som=.22); (c.drawRRect(rr(X+4,Y+4,w-8,h-8,54),pin(AM,k*on,Style=TR,StrokeWidth=8)) if on>0 else None); u=124; (dorado if on>.5 else negro)(c,x-u/2,Y+32,u,u,39,k*cl(z)); ico(c,ic,x-34,Y+60,68,NEG if on>.5 else AM,k*cl(z),1.8); tex(c,l1,x,Y+216,50,700,NEG,k*cl(z),-.04,'c'); tex(c,l2,x,Y+262,34,400,GRI,k*cl(z),-.015,'c')
    if md>0: X,Y=en(gd,md)
    elif mi>0: X,Y=en(gi,mi)
    else: X,Y=en(g0,su(P(t,t5+.25,.8)))
    el=(1-es(P(t,qi+.95,.5))) if t<qo else es(P(t,qo,.3))*(1-es(P(t,qd+1.15,.5))); 
    if t>a(1098)-.1: zz=mu(t-a(1098)+.1,1.9,.58); gx,gy=(en(gd,max(0,md-.0)) if md>0 else (590,700)); u=96*zz; negro(c,gx+86-u/2,gy+40-u/2,u,u,u*.31,k*cl(zz)); emblema(c,gx+86,gy+40,54*zz,k*cl(zz)) # el club, a su lado
    joven(c,X,Y-20,150,k*cl((t-t5-.1)*4),t,el,1 if (t<qo and t>qi+1.0) or t>qd+1.05 else 0)
V.E(t5,t6,'cla',caminos,None,True)
def empezar(c,t): k=io(t,t6,t7+.4,.5,.35); clip(c,'K1',t,t6,k,24,.15,1.,False,t7); etiqueta(c,'Animación',.9*k)
V.E(t6,t7,'foto',empezar,None,True); V.llena(t7-.05,.75)
# ------------------------------------------------ animarles
t8=a(1149)-.2; t9=c1['a']+.1
def animar(c,t):
    k=io(t,t8,t9+.3,.5,.25); z=mu(t-t8-.05,1.3,.66)
    for j,(n,dx,r0,q) in enumerate((('port_08',-300,-13,.10),('port_02',300,12,.16),('port_12',0,-3,0))): w,h=(600,750) if j==2 else (470,588); zz=mu(t-t8-.05-q,1.3,.66); i=img(f'img/{n}.png'); X,Y=590+dx*min(1,zz),470+(1-zz)*700; c.save(); c.translate(X,Y); c.rotate(r0*zz+1.2*math.sin(t*1.3+j)); sombra(c,-w/2,-h/2,w,h,46,70,32,.30*k,0x4A3A12); pon(c,i,-w/2,-h/2,w,h,46,k*cl(zz*1.5),cubre(i,w,h)); c.drawRRect(rr(-w/2+2,-h/2+2,w-4,h-4,44),pin(BLA,.5*k,Style=TR,StrokeWidth=4)); c.restore()
    zz=mu(t-a(1157)+.12,2.,.52); (sello(c,590,800,'A emprender',zz,k,'sube',-4,60) if zz>0 else None)
V.E(t8,t9+.2,'cla',animar,'D',True)
# ------------------------------------------------ 2027 cae a plomo
t10=c1['b']-.12; t11=b(1404)+.18; ICT=['drop','home','bolt','roller','tiles','hammer','window','pool','roof','brick','key','crane','plank']
def pesa(c,t):
    k=io(t,t10,t11+.35,.4,.35); q=a(1398)-.05; f=P(t,q-.55,.55); cae=f*f; g=t-q; bo=math.exp(-7*max(0,g))*math.sin(max(0,g)*34)*10 if g>0 else 0; su_=842; w,h=640,330; x,y=590-w/2,le(-420,su_-h,cae)+bo; tem=math.exp(-6*max(0,g))*math.sin(g*70)*12 if g>0 else 0; c.save(); c.translate(0,tem); c.drawLine(70,su_+4,1110,su_+4,pin(BLA,.30*k,StrokeWidth=6,Style=TR,StrokeCap=skia.Paint.kRound_Cap)); sb=es(P(t,q+.25,.7)); 
    [c.drawLine(590+s_*230,y+10-sb*900,590,y-190-sb*900,pin(0xFFB9BCC4,k*(1-sb),StrokeWidth=7,Style=TR)) for s_ in(-1,1)]; c.drawLine(590,y-190-sb*900,590,-40,pin(0xFFB9BCC4,k*(1-sb),StrokeWidth=9,Style=TR))
    sombra(c,x,y+20,w,h,60,60,26,.5*k); dorado(c,x,y,w,h,60,k); tex(c,'2027',590,y+232,240,700,NEG,k,-.055,'c')
    if g>0: 
        for j in range(26): v=P(t,q,.7+.5*ruido(j)); lado=-1 if j%2 else 1; X=590+lado*(w/2+20+330*sal(v)*ruido(j+3)); Y=su_-10-130*math.sin(math.pi*v)*ruido(j+5); (c.drawCircle(X,Y,(16+26*ruido(j+9))*(1-v*.4),pin(0xFFC9BFA8,.35*k*(1-v),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,8))) if v<1 else None)
    q2=a(1400)-.12; d=(b(1404)-.1-q2)/27.
    for j in range(27): # y encima, trabajo y más trabajo
        fi,co=divmod(j,9); qq=q2+j*d*.92; u=(t-qq)/.32
        if u<=0: continue
        X=590+(co-4)*106+(26 if fi%2 else -10)*.6; Yf=su_-h-50-fi*100; Y=le(-140,Yf,min(1,u*u)); l=94; r_=(ruido(j*3)-.5)*12*min(1,u); c.save(); c.translate(X,Y); c.rotate(r_); sombra(c,-l/2,-l/2,l,l,29,22,9,.35*k); (caja(c,-l/2,-l/2,l,l,29,BLA,k) if j%3 else caja(c,-l/2,-l/2,l,l,29,0xFF33353D,k,BLA,.16)); ico(c,ICT[(j*5)%13],-25,-25,50,0xFFB98200 if j%3 else AM,k,2); c.restore()
    c.restore()
V.E(t10,t11,'osc',pesa,'D',True)
# ------------------------------------------------ el terreno que espera
t12=b(1526)+.2
def terreno(c,t):
    k=io(t,t11,t12+.35,.55,.35); I=Iso(575,470,49); z=es(P(t,t11+.1,.7)); L,A=9.,7.; q1,q2,q3=a(1506)-.2,a(1509)-.2,a(1513)-.1; esp=P(t,q3,b(1526)-q3); c.save(); c.translate(*I.p(L/2,A/2,-.5)); c.scale(1,.5); c.drawCircle(0,0,430*z,pin(NEG,.12*k,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,40))); c.restore(); bloc(c,I,0,0,-.55*z,L,A,.55*z,0xB98B57,k*z); vd=mez(0xD9B987,0x8FB35A,esp); poli(c,[I.p(0,0,0),I.p(L,0,0),I.p(L,A,0),I.p(0,A,0)],vd,k*z)
    for lado in range(4): # lindes
        P0,P1=[(0,0),(L,0),(L,A),(0,A)][lado],[(L,0),(L,A),(0,A),(0,0)][lado]; f=es(P(t,q1+.1+lado*.09,.35)); X0,Y0=I.p(*P0,.55); X1,Y1=I.p(le(P0[0],P1[0],f),le(P0[1],P1[1],f),.55); (c.drawLine(X0,Y0,X1,Y1,pin(BLA,k,StrokeWidth=5,Style=TR)) if f>0 else None); zz=mu(t-q1-lado*.09,2,.6); (bloc(c,I,P0[0]-.08,P0[1]-.08,0,.16,.16,.75*zz,0xF6B51E,k) if zz>0 else None)
    r=es(P(t,q2,1.0)); M=[[(1.2,1.2),(6.2,1.2),(6.2,3.),(7.8,3.),(7.8,5.8),(1.2,5.8),(1.2,1.2)],[(1.2,3.6),(4.2,3.6)],[(4.2,1.2),(4.2,5.8)],[(4.2,4.2),(7.8,4.2)]]
    for j,l in enumerate(M): # el proyecto, en líneas sobre la tierra
        g=skia.Path(); [(g.moveTo if u==0 else g.lineTo)(*I.p(x,y,.03)) for u,(x,y) in enumerate(l)]; (c.drawPath(g,pin(0xFF1D5FBF,.10*k*r)) if j==0 else None); traza(c,g,cl(r*1.3-j*.1),0xFF1D5FBF,k*(1-.55*esp),6)
    for j in range(150): # la hierba crece mientras esperas
        x,y=ruido(j*1.7)*L,ruido(j*2.3+5)*A; h=(.12+1.25*ruido(j+9))*esp**1.2*(.6+.4*ruido(j+2)); 
        if h>.03: X,Y=I.p(x,y,0); v=math.sin(t*1.6+j)*.10*h; X2,Y2=I.p(x+v,y-v,h); c.drawLine(X,Y,X2,Y2,pin(mez(0x5E8A34,0x9CC95A,ruido(j+4)),k,StrokeWidth=4.5,Style=TR,StrokeCap=skia.Paint.kRound_Cap))
    zz=mu(t-q1-.1,1.8,.6); (pild(c,86,96,'pin','Tu terreno',k*(1-es(P(t,q2-.1,.3))),zz,True,48) if zz>0 else None); zz=mu(t-q2-.1,1.8,.6); (pild(c,86,96,'medir','Proyecto básico',k*(1-es(P(t,q3-.05,.3))),zz,True,48) if zz>0 else None)
    zz=mu(t-q3,1.6,.66)
    if zz>0: # la licencia que no llega
        m1,m2=es(P(t,q3+.2,b(1516)-q3-.1)),es(P(t,a(1519)-.05,.6)); me=24*m1+6*m2; x,y,w_=70,70+(1-zz)*-160,520; tarj(c,x,y,w_,232,56,k*cl(zz),som=.26); tex(c,'Licencia',x+40,y+66,42,700,NEG,k*cl(zz),-.03); al2=.55+.45*math.sin(t*5); caja(c,x+w_-226,y+30,190,50,25,0xFFFFF1CE,k*cl(zz)); tex(c,'Esperando…',x+w_-131,y+63,27,600,0xFF9A6B00,k*cl(zz)*(.6+.4*al2),-.015,'c'); n=tex(c,str(int(round(me))),x+36,y+190,128,200,NEG,k*cl(zz),-.05); tex(c,'meses',x+56+n,y+190,46,400,GRI,k*cl(zz),-.02); aro(c,x+w_-92,y+152,42,NEG,.12*k*cl(zz),8); an=math.radians(-90+me*30); c.drawLine(x+w_-92,y+152,x+w_-92+math.cos(an)*30,y+152+math.sin(an)*30,pin(0xFFE0A018,k*cl(zz),StrokeWidth=8,Style=TR,StrokeCap=skia.Paint.kRound_Cap))
V.E(t11,t12,'cla',terreno,None,True)
# ------------------------------------------------ en dos años pasan muchas cosas
t13=a(1536)-.12; t14=b(1542)+.24
def viento(c,t): k=io(t,t12,t13+.4,.4,.3); clip(c,'K3',t,t12,k,24,2.45,1.35,False,t13); etiqueta(c,'Animación',.9*k)
def barro(c,t): k=io(t,t13,t14+.4,.45,.35); clip(c,'K4',t,t13,k,24,1.35,.9,False,t14); etiqueta(c,'Animación',.9*k)
V.E(t12,t13,'foto',viento,None,True); V.E(t13,t14,'foto',barro,None,True)
# ------------------------------------------------ buscar terrenos
t15=b(1559)+.16
_PZ=[(0,0,2,1.6),(2.1,0,1.5,1.6),(3.7,0,2.2,1.6),(6,0,1.6,1.6),(0,1.7,1.4,1.7),(1.5,1.7,2.1,1.7),(4.2,1.7,1.5,1.7),(5.8,1.7,1.8,1.7),(0,4.,2.2,1.5),(2.3,4.,1.3,1.5),(4.2,4.,1.9,1.5),(6.2,4.,1.4,1.5),(0,5.6,1.6,1.6),(1.7,5.6,1.9,1.6),(4.2,5.6,1.4,1.6),(5.7,5.6,1.9,1.6)]; BU=[5,2,10,12,7]
def plano(c,I,t,k,q,on=1.):
    for j,(x,y,dx,dy) in enumerate(_PZ):
        z=es(P(t,q+(x+y)*.045,.45)); 
        if z>0: el=j in BU; bloc(c,I,x,y,0,dx,dy,.10+.0*z,mez(0xDCE3D2,0xBFD79A,.5+.5*ruido(j)) if not el else mez(0xCFE0B4,0xF6B51E,on),k*z)
def busca(c,t):
    k=io(t,t14,t15+.35,.55,.35); I=Iso(600,384,61); q=a(1551)-.1; bloc(c,I,-.4,-.4,-.35,8.4,8.,.30,0xEDEAE2,k*es(P(t,t14+.05,.5))); qp=a(1557)-.12; plano(c,I,t,k,t14+.2,es(P(t,qp,.4))); z=mu(t-t14-.05,1.6,.72); buscador(c,t,110,74-(1-z)*160,960,'terrenos con licencia',a(1553)-.10,.048,k*cl(z),108,False,46)
    for j,n in enumerate(BU): # los que ya la tienen
        x,y,dx,dy=_PZ[n]; zz=mu(t-qp-.03-j*.075,1.9,.52)
        if zz<=0: continue
        X,Y=I.p(x+dx/2,y+dy/2,.1); u=84*min(1.15,zz); yy=Y-92-(1-min(1,zz))*320; c.save(); c.translate(X,Y); c.scale(1,.5); c.drawCircle(0,0,26*min(1,zz),pin(NEG,.30*k)); c.restore(); c.drawLine(X,yy+u*.4,X,min(Y,yy+92),pin(NEG,k,StrokeWidth=7,Style=TR,StrokeCap=skia.Paint.kRound_Cap)); negro(c,X-u/2,yy-u/2,u,u,u*.5,k); visto(c,X,yy+2,u*.22,P(t,qp+.2+j*.075,.3),AM,k,8)
V.E(t14,t15,'cla',busca,None,True)
# ------------------------------------------------ de reformista a autopromotor
c2=V.cap[1]; t16=c2['a']+.1
def promotor(c,t):
    k=io(t,t15,t16+.3,.55,.25); I=Iso(598,386,24); q=a(1594)-.35; d=(a(1601)-q)/4.6; halo(c,600,560,640,AM,.16*k); bloc(c,I,-1,-1,-.9,22,20.6,.8,0x33353C,k*es(P(t,t15+.02,.5)))
    LT_=[(0,0,'madera'),(11,0,'panel'),(0,10,'acero'),(11,10,'madera')]
    for j,(x,y,_m) in enumerate(LT_): z=es(P(t,t15+.15+j*.06,.4)); bloc(c,I,x,y,-.1,9.4,8.8,.12,0x7E9A55,k*z)
    for j,(x,y,m_) in enumerate(LT_):
        qq=q+j*d; J=Iso(*I.p(x+.9,y+1.3,.02),I.k); (casa(c,J,t,qq,1.9,m_,k,7.4,5.8,3.) if t>qq else None)
    q1,q2=a(1602)-.2,a(1605)-.35; z=mu(t-q1,1.8,.6)*(1-es(P(t,q2-.05,.35))); n=(anc('Reformista',44,600,-.02)+104)*58/44; (pild(c,590-n/2,64,'roller','Reformista',k,z,True,58) if z>.01 else None); z=mu(t-q2,1.7,.55); n=(anc('Autopromotor',44,600,-.02)+104)*72/44; (pild(c,590-n/2,64,'crane','Autopromotor',k,z,False,72) if z>0 else None)
V.E(t15,t16+.2,'osc',promotor,None,True)
# ------------------------------------------------ gente potente
t17=c2['b']-.12; t18=b(1647)+.16
def gente(c,t):
    k=io(t,t17,t18+.35,.4,.35)
    for j in range(4):
        q=a(1634)-.15+j*.30; z=mu(t-t17-.1-j*.08,1.5,.68); on=es(P(t,q,.5)); fl=on*(.85+.15*math.sin(t*2+j)); w,h=248,560; x=62+j*276; y=150+(1-z)*300-(26 if j%2 else 0); al=k*cl(z*1.5); sombra(c,x,y,w,h,50,70,30,.5*al); cor(c,x,y,w,h,50); c.drawRect(R(x,y,w,h),skia.Paint(Alphaf=al,Shader=lin(0,y,0,y+h,[0xFF2A2C33,0xFF131417]))); halo(c,x+w/2,y+h*.40,250,AM,.85*al*fl); g=skia.Path(); g.moveTo(x+w/2-34,y-10); g.lineTo(x+w/2+34,y-10); g.lineTo(x+w*.92,y+h); g.lineTo(x+w*.08,y+h); g.close(); c.drawPath(g,skia.Paint(AntiAlias=True,Shader=lin(0,y,0,y+h,[rgb(0xFFFFE9A8,.42*al*fl),rgb(0xFFFFE9A8,0)]))); persona(c,x+w/2,y+h-28,390,0xFF0C0C0E,al); c.restore(); c.drawRRect(rr(x+2,y+2,w-4,h-4,48),pin(AM if on>.5 else BLA,al*(.16+.7*on),Style=TR,StrokeWidth=4))
    z=mu(t-a(1641)+.15,1.9,.57); n=anc('Gente potente del sector',50,600,-.02)+104; (pild(c,590-n/2,772,'star','Gente potente del sector',k,z,False,50) if z>0 else None)
V.E(t17,t18,'osc',gente,'D',True)
# ------------------------------------------------ pódcast
t19=b(1672)+.18
def podcast(c,t):
    k=io(t,t18,t19+.35,.55,.35); cx,cy=590,430; qv=a(1654)-.2; m=es(P(t,qv,.7)); z=mu(t-t18-.05,1.5,.66); v=nivel('a3',t); R0=190
    if m>0: # se abre a vídeo
        x,y,w,h=le(cx-200,80,m),le(cy-200,70,m),le(400,1020,m),le(400,740,m); sombra(c,x,y,w,h,60,80,34,.30*k*m,0x4A3A12); c.drawRRect(rr(x,y,w,h,60),skia.Paint(AntiAlias=True,Alphaf=k*m,Shader=lin(x,y,x+w,y+h,[0xFF2A2B31,0xFF121316]))); [ (lambda g:(g.moveTo(x+40+(w-80)*u,y+40+(h-80)*v_+(70 if v_==0 else -70)),g.lineTo(x+40+(w-80)*u,y+40+(h-80)*v_),g.lineTo(x+40+(w-80)*u+(70 if u==0 else -70),y+40+(h-80)*v_),c.drawPath(g,pin(BLA,.85*k*m,Style=TR,StrokeWidth=6,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join))))(skia.Path()) for u in(0,1) for v_ in(0,1)]; pr=.5+.5*math.sin(t*6); c.drawCircle(x+w-136,y+74,13,pin(ROJ,k*m*(.45+.55*pr))); tex(c,'REC',x+w-112,y+86,32,700,BLA,k*m,.02)
    for j in range(72): # la voz de Alex alrededor del micro
        an=j/72*2*math.pi+t*.12; e=nivel('a3',t-abs(((j*2)%72)-36)*.012); H__=16+118*min(1,e)*(.45+.55*ruido(j*3.1)); r0=R0+16; c.drawLine(cx+math.cos(an)*r0,cy+math.sin(an)*r0,cx+math.cos(an)*(r0+H__),cy+math.sin(an)*(r0+H__),pin(mez(0xE0A018,0xFFD04A,min(1,e)),k*cl(z),StrokeWidth=9,Style=TR,StrokeCap=skia.Paint.kRound_Cap))
    u=2*R0*z*(1+.03*v); sombra(c,cx-u/2,cy-u/2,u,u,u/2,60,24,.34*k); (negro if m<.5 else dorado)(c,cx-u/2,cy-u/2,u,u,u/2,k*cl(z)); ico(c,'mic',cx-96*z,cy-96*z,192*z,AM if m<.5 else NEG,k*cl(z),1.3)
    for j,(s_,x,y,q) in enumerate((('¿Y la licencia?',120,140,a(1666)-.1),('¿Por dónde empiezo?',664,196,a(1668)-.02),('¿Cómo lo cobro?',150,640,a(1669)+.12),('¿Con quién hablo?',700,660,a(1670)+.1))): 
        zz=mu(t-q,1.9,.56); (burbuja(c,t,q,[(s_,q,False)],x,y,False,k,42,None,False,900) if zz>0 else None); vv=P(t,a(1672)-.15+j*.08,.3); n=anc(s_,42,400,-.02)+76; (c.drawCircle(x+n-6,y+10,26*sal(vv),pin(VE,k)),visto(c,x+n-6,y+10,11,vv,BLA,k,6)) if vv>0 else None
V.E(t18,t19,'cla',podcast,None,True); V.llena(t19-.05,.75)
# ------------------------------------------------ para que te hagas más grande
def f1_(c,t,r): frase(c,t,a(1306)-.08,b(1312)+.14,'Yo aquí no estoy',[('para ',300),('venderte nada',700,AM)],tam=132)
def f2_(c,t,r): p=es(P(t,a(1318)-.1,b(1324)-a(1318))); frase(c,t,a(1313)-.05,a(1325)-.02,'Estoy aquí para que te hagas',[('más ',300),('grande',700,AM)],tam=round(132+62*p,1))
def f3_(c,t,r): frase(c,t,a(1325)-.03,V.fin['a']+.1,'',[('Porque ',300),('se puede',700,AM)],tam=170)
V.nosub.append((a(1306)-.1,V.dur)); V.sobre_=[f1_,f2_,f3_]
V.pases=[pase(c1['a'],c1['b'],'',[[('¿Qué viene ',300),('en 2027?',700)]],'nivel'),pase(c2['a'],c2['b'],'',[[('Y no vas ',300),('solo',700)]],'nivel','neg')]
if __name__=='__main__': main(V)
