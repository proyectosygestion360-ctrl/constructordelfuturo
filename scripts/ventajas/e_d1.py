# e_d1.py : Ventaja 8 · Parte 1 · Te eligen por confianza
from vid import *; from pie2 import *
V=Video('d1'); a,b=V.a,V.b; T0,T1=V.tit['a'],V.tit['b']; ROJ=0xFFE5484D
V.ap=dict(f='osc',col='ama',cual=7,num=8,ent='diag',ico='handshake',tit=[[('Te eligen por',300)],[('confianza',700)]],pie='Parte 1 · El cliente',tam=112,tn=a(56)-.15,tl=[a(57)-.05,a(58)+.1])
V.ci=dict(l1=[('Damos la cara ',300),('por ti',700,AM)],l2='Siguiente: que nos conozcan muy rápido',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 8 · Parte 1'; V.chips=[(T1+.4,T1+7)]
V.negrita(63,71,74,78,(228,231),235,241,(251,252),(285,286),(288,290),(296,297),(309,310),(313,315),322,333,338,(345,346),389,(391,394),398,(403,405),410,426,433,(467,468),473,475,476,(484,486),498,506,508,515,516,518,(534,536),539,577,579,(583,584),590,(600,602),608); V.corte|={71,74,219,231,241,286,290,310,315,398,405,422,426,468,475,498,503,508,513,524,573,579,584,590}
# ------------------------------------------------ gancho: la balanza
def balz(c,cx,cy,k,L,ang,izq,der,osc=True): # izq/der = funciones que pintan lo que hay en cada plato
    co=0xFFE9E9EC if osc else 0xFF2A2A2F; c.drawLine(cx,cy,cx,cy+560,pin(co,k*.9,StrokeWidth=13,Style=TR,StrokeCap=skia.Paint.kRound_Cap)); caja(c,cx-130,cy+552,260,20,10,co,k*.9); an=math.radians(ang)
    P_=[(cx-math.cos(an)*L,cy-math.sin(an)*L),(cx+math.cos(an)*L,cy+math.sin(an)*L)]; c.drawLine(*P_[0],*P_[1],pin(co,k,StrokeWidth=15,Style=TR,StrokeCap=skia.Paint.kRound_Cap)); halo(c,cx,cy,70,AM,.5*k); c.drawCircle(cx,cy,23,pin(AM,k)); c.drawCircle(cx,cy,9,pin(NEG,k))
    for (x,y),f in zip(P_,(izq,der)):
        for s_ in(-1,1): c.drawLine(x,y,x+s_*118,y+232,pin(co,.55*k,StrokeWidth=4,Style=TR))
        f(x,y+232); g=skia.Path(); g.moveTo(x-140,y+232); g.quadTo(x,y+300,x+140,y+232); g.close(); c.drawPath(g,skia.Paint(AntiAlias=True,Alphaf=k,Shader=lin(0,y+232,0,y+290,[0xFFF8F8FA,0xFF9A9BA3] if osc else [0xFF3A3A40,0xFF141416])))
def angulo(t,q,a0=-13.,a1=14.): # oscila hasta posarse
    if t<q: return a0+.8*math.sin(t*2.2)
    u=t-q; return a1+(a0-a1)*math.exp(-u*3.4)*math.cos(u*8.2)
def h1(c,t):
    q=a(419)+.05; cae=(t-q+.34)/.34; ang=angulo(t,q)
    def precio(x,y): u=150; sombra(c,x-u/2,y-u,u,u,46,30,12,.35); caja(c,x-u/2,y-u-2,u,u,46,0xFF34353C,1,BLA,.18); ico(c,'euro',x-42,y-u+33,84,0xFFB9BAC2,1,1.7); tex(c,'Precio',x,y+92,40,600,GRC,1,-.02,'c')
    def conf(x,y):
        if cae<=0: return
        f=cl(cae); yy=y-(1-f*f)*560; u=196; halo(c,x,yy-u/2,220,AM,.4*f); sombra(c,x-u/2,yy-u,u,u,60,40,16,.4*f); dorado(c,x-u/2,yy-u-2,u,u,60,cl(f*3)); ico(c,'handshake',x-58,yy-u+38,116,NEG,cl(f*3),1.6); tex(c,'Confianza',x,y+92,42,700,AM,cl((f-.7)*3.3),-.03,'c')
    balz(c,590,178,1.,330,ang,precio,conf); c.drawRect(R(0,680,W,400),skia.Paint(Dither=True,Shader=lin(0,680,0,1080,[rgb(0xFF101114,0),rgb(0xFF101114,.88)]))); X=112
    for s_,w,i,co in (('Por ',300,418,BLA),('confianza',700,419,AM)): p=sal(P(t,a(i)-.3,.42)); X+=tex(c,s_,X,900+(1-p)*50,118,w,co,p,-.05,'l',24)
    p=sal(P(t,a(420)-.12,.4)); X=112; n=tex(c,'no por ',X,990+(1-p)*40,76,300,BLA,p,-.04,'l',18); n2=tex(c,'precio',X+n,990+(1-p)*40,76,500,GRC,p,-.04,'l',18); f=es(P(t,a(422)+.12,.35)); (c.drawLine(X+n-8,966,X+n-8+(n2+16)*f,966,pin(ROJ,1,StrokeWidth=8,Style=TR,StrokeCap=skia.Paint.kRound_Cap)) if f>0 else None)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(T1-.6,.6)
# ------------------------------------------------ solo para la fase premium
t1=a(63)-.3; t2=b(78)+.16
def premium(c,t):
    k=io(t,t1,t2+.35,.55,.35); q=a(71)-.5; f=es(P(t,q,.75)); z=mu(t-t1-.12,1.4,.7)
    for j in (0,1):
        w,h=le(500,440,f) if j==0 else le(470,600,f),le(640,520,f) if j==0 else le(560,680,f); x=le(110,96,f) if j==0 else le(560,430,f); y=(200 if j==0 else le(250,110,f))+(1-z)*220; aa=k*cl(z)*(1-.45*f if j==0 else 1)
        c.save(); giro(c,x+w/2,y+h/2,0,le(0,16,f) if j==0 else le(-14,-4+3*math.sin(t),f),0,1,2200)
        if j==0: tarj(c,x,y,w,h,54,aa); tex(c,'Gratis',x+50,y+104,64,700,NEG,aa,-.045); [caja(c,x+50,y+160+u*52,(300,250,280,200)[u],16,8,NEG,.12*aa) for u in range(4)]
        else:
            halo(c,x+w/2,y+h/2,520,AM,.22*f*k); sombra(c,x,y,w,h,58,100,46,.38*aa); c.drawRRect(rr(x,y,w,h,58),skia.Paint(AntiAlias=True,Alphaf=aa,Shader=lin(x,y,x+w,y+h,[0xFF36373D,0xFF151518,0xFF0D0D0F],[0,.5,1]))); c.drawRRect(rr(x+2,y+2,w-4,h-4,56),skia.Paint(AntiAlias=True,Style=TR,StrokeWidth=4,Shader=lin(0,y,0,y+h,[rgb(AM,(.25+.75*f)*aa),rgb(AM,.12*aa)]))); u=le(84,116,f); dorado(c,x+50,y+50,u,u,u*.31,aa); ico(c,'crown',x+50+u*.24,y+50+u*.24,u*.52,NEG,aa,1.9); tex(c,'Premium',x+48,y+50+u+104,le(72,104,f),700,BLA,aa,-.05)
            for m,(ic,s_,i) in enumerate((('user','Inscrito en el club',74),('euro','Es de pago',78))):
                zz=mu(t-a(i)+.15,1.9,.6); yy=y+h-218+m*92; (caja(c,x+44,yy,w-88,76,28,BLA,.08*aa*cl(zz)),ico(c,ic,x+68,yy+20,36,AM,aa*cl(zz),2),tex(c,s_,x+122+(1-cl(zz))*-20,yy+50,36,600,BLA,aa*cl(zz),-.02),visto(c,x+w-88,yy+38,15,P(t,a(i)+.05,.35),AM,aa,6)) if zz>0 else None
            sh=P(t,q+.45,.9)
            if 0<sh<1: cor(c,x,y,w,h,58); X=x-200+(w+400)*es(sh); c.save(); c.rotate(16,x+w/2,y+h/2); c.drawRect(R(X-90,y-200,180,h+400),skia.Paint(Shader=lin(X-90,0,X+90,0,[rgb(BLA,0),rgb(BLA,.26),rgb(BLA,0)]))); c.restore(); c.restore()
        c.restore()
V.E(t1,t2,'cla',premium,'D',True); V.llena(t2-.05,.75)
def futuro(c,t,r): frase(c,t,a(214)-.05,a(220)-.12,'El constructor del futuro',[('eres ',300),('tú',700,AM)],tam=150)
V.nosub.append((a(213)-.1,a(220)-.1))
# ------------------------------------------------ todos somos constructores
t3=a(221)-.3; t4=b(235)+.16
def todos(c,t): clip(c,'w7',t,t3,1,24,.4,.8,True,t4+.3)
V.E(t3,t4,'foto',todos,'D',True)
# ------------------------------------------------ tomar acciones: una ficha empuja a la otra
t5=V.cap[0]['a']+.1
def fichas(c,t):
    k=io(t,t4,t5+.3,.5,.25); q=a(251)-.10; yb=790; N=9; paso=92; h=250; w=36; caja(c,80,yb+2,1060,10,5,BLA,.16*k); al=[]; L=[]
    for j in range(N):
        qq=q+j*.115; u=max(0,t-qq); lim=66. if j<N-1 else 58.; g=min(lim,lim*(u/.30)**2) if u>0 else 0; L.append(g)
    for j in range(N-1,-1,-1):
        x=150+j*paso; g=L[j]; z=mu(t-t4-.08-j*.05,1.9,.68); 
        if z<=0: continue
        c.save(); c.translate(x+w,yb); c.rotate(g); H_=h*min(1.05,z); sombra(c,-w,-H_,w,H_,12,26,10,.35*k); br=cl(g/20); c.drawRRect(rr(-w,-H_,w,H_,12),skia.Paint(AntiAlias=True,Alphaf=k,Shader=lin(-w,0,0,0,[mez(0xF7F7F9,0xFFD04A,br),mez(0xBFC0C7,0xE09A00,br)]))); [c.drawCircle(-w/2,-H_*(.28+.44*m),5,pin(NEG,.55*k)) for m in(0,1)]; c.restore()
    # la mano que empuja: tú
    f=es(P(t,q-.45,.42)); X=le(20,96,f)-(20*es(P(t,q+.1,.5))); z=mu(t-t4-.2,1.8,.65); u=96*max(.01,z); dorado(c,X-u/2,560-u/2,u,u,u*.31,k*cl(z)); ico(c,'user',X-u*.27,560-u*.27,u*.54,NEG,k*cl(z),2)
    # al final, tu futuro
    qf=q+(N-1)*.115+.20; on=es(P(t,qf,.4)); X,Y=1030,680; z=mu(t-t4-.45,1.7,.66); g=1+.10*math.exp(-max(0,t-qf)*5)*(t>qf); u=190*max(.01,z)*g; halo(c,X,Y,330,AM,.55*on*k); pulso(c,X,Y,P(t,qf,.8),90,300,AM,.9*k); (dorado if on>.5 else negro)(c,X-u/2,Y-u/2,u,u,u*.31,k*cl(z)); ico(c,'home',X-u*.27,Y-u*.27,u*.54,NEG if on>.5 else GRC,k*cl(z),1.7); tex(c,'Tu futuro',X,Y+u/2+0-u-24,38,700,AM if on>.5 else GRC,k*cl(z),-.02,'c')
V.E(t4,t5+.2,'osc',fichas,None,True)
# ------------------------------------------------ tu empresa, mañana
c1=V.cap[0]; t6=c1['b']-.12; t7=b(299)+.14
def manana(c,t):
    k=io(t,t6,t7+.35,.4,.35); z=mu(t-t6-.08,1.5,.7); x,y,w,h=112,130+(1-z)*160,960,740; tarj(c,x,y,w,h,64,k*cl(z),som=.24); negro(c,x+48,y+46,112,112,36,k*cl(z)); ico(c,'casco',x+76,y+72,56,AM,k*cl(z),1.9); tex(c,'Tu empresa',x+190,y+98,56,700,NEG,k*cl(z),-.045); tex(c,'el día de mañana',x+190,y+144,36,400,GRI,k*cl(z),-.015)
    for j,(ic,s_,i,f_) in enumerate((('sube','Bien posicionado',286,.92),('briefcase','Trabajo de sobra',290,.97),('euro','Cobrando bien',297,.90))):
        zz=mu(t-a(i)+.28,1.7,.66); yy=y+212+j*170; g_=1-cl(zz*2); 
        if g_>0: caja(c,x+48,yy,w-96,142,40,NEG,.045*k*cl(z)*g_)
        if zz<=0: continue
        br=math.exp(-max(0,t-a(i))*1.8); caja(c,x+48,yy,w-96,142,40,mez(0xF3F3F6,0xFFF0C4,br),k*cl(zz)); dorado(c,x+70,yy+22,98,98,31,k*cl(zz)); ico(c,ic,x+95,yy+47,48,NEG,k*cl(zz),2); tex(c,s_,x+196,yy+66,44,700,NEG,k*cl(zz),-.035); u=es(P(t,a(i)-.1,.9)); ww=w-96-196-40; caja(c,x+196,yy+90,ww,20,10,NEG,.09*k*cl(zz)); dorado(c,x+196,yy+90,max(20,ww*f_*u),20,10,k*cl(zz))
V.E(t6,t7,'cla',manana,'D',True)
# ------------------------------------------------ la corriente: todos iguales hacia el mismo lado… y uno al revés
t8=V.cap[1]['a']+.1; OFE=['¡OFERTA!','-20 %','¡LLAMA YA!','EL MÁS BARATO','¡SOLO HOY!','-50 %','¡GRATIS!','REBAJAS']
def rio(c,t):
    k=io(t,t7,t8+.3,.55,.25); q1,q2,q3=a(319)-.4,a(333)-.2,a(343)-.15; vel=le(120,330,es(P(t,q1,.8))); d=(t-t7)*120+max(0,t-q1)*210*es(P(t,q1,1.2)); mas=es(P(t,q2,.7)); ap=es(P(t,q3,.8)); xo=le(1500,560,sal(P(t,q3,1.5)))-26*(t-q3 if t>q3 else 0); yo=470
    for f in range(6):
        y=58+f*142; dir_=1; sep=le(400,318,mas)
        for co in range(-1,8):
            n=co+f*3; w,h=294,112; x=((co*sep+d*(1+.10*math.sin(f*2.3))+f*130)%(8*sep))-sep; s_=OFE[(int(((co*sep+d*(1+.10*math.sin(f*2.3))+f*130)//(8*sep)))*3+n)%8]
            if mas<=.02 and (n%3==2): continue
            al=1 if n%3!=2 else mas; dx,dy=x+w/2-xo,y+h/2-yo; di=math.hypot(dx,dy*1.5); emp=ap*max(0,1-di/430)*170; yy=y+(emp if dy>=0 else -emp); gris=mas*.75
            c.save(); c.translate(x+w/2,yy+h/2); c.rotate(math.sin(t*3+n)*1.5+(emp*.05 if dy>=0 else -emp*.05)); sombra(c,-w/2,-h/2,w,h,30,24,10,.3*k*al); caja(c,-w/2,-h/2,w,h,30,mez([0xE5484D,0x3A6FD8,0x3FA35B,0xE08A2E][n%4],0x4A4B52,gris),k*al*.96); tex(c,s_,0,15,anc(s_,40,700,-.02) and min(40,40*250/anc(s_,40,700,-.02)),700,BLA,k*al*(1-.35*mas),-.02,'c'); c.restore()
    if t>q3: # el nuestro
        w,h=470,210; [c.drawLine(xo+w/2+20+j*10,yo-64+j*42,xo+w/2+150+90*ruido(j),yo-64+j*42,pin(AM,k*.7*(1-P(t,q3+1.2,.6)*.4),StrokeWidth=7,Style=TR,StrokeCap=skia.Paint.kRound_Cap)) for j in range(4)]; halo(c,xo,yo,420,AM,.35*k); sombra(c,xo-w/2,yo-h/2,w,h,62,70,28,.5*k); dorado(c,xo-w/2,yo-h/2,w,h,62,k); e=img(EMB); negro(c,xo-w/2+28,yo-64,128,128,40,k); emblema(c,xo-w/2+92,yo,76,k); tex(c,'Nosotros',xo-w/2+182,yo-8,56,700,NEG,k,-.045); tex(c,'al revés',xo-w/2+184,yo+48,42,400,NEG,k*.8,-.02)
V.E(t7,t8+.2,'osc',rio,None,True)
# ------------------------------------------------ dos, tres, cuatro, cinco presupuestos
def hoja(c,x,y,w,n,k=1.,osc=False,sel=0.,duda=0.): 
    h=w*1.34; tarj(c,x,y,w,h,w*.13,k,False,som=.24); u=w*.27; (dorado if sel>.5 else negro)(c,x+w*.10,y+w*.10,u,u,u*.31,k); tex(c,str(n),x+w*.10+u/2,y+w*.10+u*.70,u*.60,700,NEG if sel>.5 else AM,k,-.03,'c'); tex(c,'Presupuesto',x+w*.10,y+w*.56,w*.125,700,NEG,k,-.035); [caja(c,x+w*.10,y+w*(.68+j*.11),w*(.80,.62,.72)[j],w*.045,w*.02,NEG,.11*k) for j in range(3)]; caja(c,x+w*.10,y+w*1.08,w*.80,w*.16,w*.06,mez(0xF0F0F3,0xFFE7A8,sel),k); tex(c,'€ € €',x+w*.5,y+w*1.19,w*.10,700,mez(0x8A8A92,0x7A5600,sel),k,.05,'c')
c2=V.cap[1]; t9=c2['b']-.12; t10=b(410)+.14
def cinco(c,t):
    k=io(t,t9,t10+.35,.4,.35); Q=[a(390)-.35,a(391)-.18,a(392)-.18,a(393)-.18,a(394)-.18]; n=sum(1 for q in Q if t>q); qm,qc=a(405)-.35,a(407)-.2; w=318; PO=[(70,110),(424,84),(778,110),(210,470),(626,470)]
    z=mu(t-t9-.12,1.6,.68)*(1-es(P(t,Q[0]+.25,.35)))
    if z>.01: tarj(c,214,330+(1-min(1,z))*120,760,250,60,k*cl(z),som=.24); dorado(c,254,370+(1-min(1,z))*120,170,170,52,k*cl(z)); ico(c,'home',298,414+(1-min(1,z))*120,82,NEG,k*cl(z),1.7); p1=sal(P(t,a(386)-.15,.45)); p2=sal(P(t,a(389)-.2,.45)); tex(c,'Quiero reformar',464,450+(1-min(1,z))*120,56,300,NEG,k*cl(z)*p1,-.035); tex(c,'mi baño',464,518+(1-min(1,z))*120,62,700,NEG,k*cl(z)*p2,-.045)
    for j,(q,(x,y)) in enumerate(zip(Q,PO)):
        z=mu(t-q,1.7,.64)
        if z<=0: continue
        rot=[-5,2,6,-3,4][j]; pr=es(P(t,qm+j*.05,.4))*(1-es(P(t,qc-.1,.4))); du=mu(t-qc-j*.07,2,.55); c.save(); c.translate(x+w/2,y+w*.67+(1-z)*-420); c.rotate(rot*(1 if z>.5 else 1)+ (1-min(1,z))*25); c.scale(.86+.03*pr,.86+.03*pr); hoja(c,-w/2,-w*.67,w,j+1,k*cl(z*2),False,pr); 
        if du>0: u=118*du; caja(c,w*.28-u/2+20,-w*.60-u/2+20,u,u,u*.31,NEG,k*cl(du)); tex(c,'?',w*.28+20,-w*.60+20+u*.26,u*.72,700,AM,k*cl(du),0,'c')
        c.restore()
V.E(t9,t10,'cla',cinco,'D',True); V.llena(t10-.05,.75)
# ------------------------------------------------ de cinco, nada: uno
t11=a(465)-.3; t12=V.cap[2]['a']+.1
def uno(c,t):
    k=io(t,t11,t12+.3,.5,.25); qn=a(475)-.10; qu=a(476)-.12; qe=a(484)-.25; w=196
    for j in range(5):
        z=mu(t-t11-.08-j*.06,1.8,.68); f=ent(P(t,qn+j*.035,.46)); x=80+j*210; y=330
        if z<=0 or f>=1: continue
        c.save(); c.translate(x+w/2,y+w*.67+(1-z)*200-f*120); c.translate(-f*1500,0); c.rotate(-f*70+[-3,2,-1,3,-2][j]); hoja(c,-w/2,-w*.67,w,j+1,k*cl(z)*(1-.3*f)); c.restore()
    z=mu(t-qu,1.9,.52); m=es(P(t,qe-.35,.6))
    if z>0: e=2.0-1.0*min(1.08,z); c.save(); c.translate(590,le(620,300,m)); s_=e*le(1,.42,m); c.scale(s_,s_); tex(c,'1',0,190,620,700,AM,k*cl(z*2)*(1-m),-.05,'c',30); c.restore(); pulso(c,590,470,P(t,qu+.1,.8),120,560,AM,.9*k)
    z=mu(t-qe,1.4,.64)
    if z>0: ww=520; hh=alto('ui_e','g7',ww); x,y=330,150+(1-z)*300; halo(c,590,450,560,AM,.32*k*cl(z)); ui(c,'ui_e','g7',x,y,ww,k*cl(z*1.5),1,0,(1-z)*30+4*math.sin(t)); q3=a(484)+.12; sello(c,590+190,y+hh-40,'Elegida para ti',mu(t-q3,2.1,.52),k,'check',-6,48); n=anc('Ejemplo',22,500,0)+34; caja(c,x,y-58,n,38,19,BLA,.10*k*cl(z)); tex(c,'Ejemplo',x+17,y-32,22,500,GRC,k*cl(z),0)
V.E(t11,t12+.2,'osc',uno,'D',True)
# ------------------------------------------------ baños, cocinas, casas, chalets
c3=V.cap[2]; t13=c3['b']-.12; t14=b(518)+.16; FO=[('ducha_ok',506,'Un baño',.3,.5),('cliente',508,'Una cocina',.06,.45),('vecinos',515,'Una casa',.30,.4),('chalet_ok',516,'Un chalet',.35,.45)]
def oficio(c,t):
    k=io(t,t13,t14+.35,.4,.35); qp=a(518)-.2
    for j,(n,i,s_,fx,fy) in enumerate(FO):
        x,y,w,h=84+(j%2)*520,84+(j//2)*416,496,392; z=mu(t-a(i)+.26,1.6,.68); g_=1-cl(z*2); zz0=sal(P(t,t13+.1+j*.05,.5))
        if g_>0: caja(c,x,y,w,h,50,NEG,.05*k*g_*zz0)
        if z<=0: continue
        e=(.86+.14*z)*(1+.02*math.sin(math.pi*P(t,qp+j*.05,.4))); c.save(); c.translate(x+w/2,y+h/2); c.scale(e,e); c.translate(-x-w/2,-y-h/2); foto_en(c,n,x,y,w,h,50,k*cl(z*1.5),1.25-.05*P(t,a(i),4),fx,fy); cor(c,x,y,w,h,50); c.drawRect(R(x,y+h*.5,w,h*.5),skia.Paint(Shader=lin(0,y+h*.5,0,y+h,[rgb(0xFF000000,0),rgb(0xFF000000,.72*k)]))); c.restore(); tex(c,s_,x+34+(78 if x>480 and y<400 else 0),y+h-38,48,700,BLA,k*cl(z),-.035); v=mu(t-qp-j*.06,2.1,.55); (dorado(c,x+w-94-(100 if x<480 and y>400 else 0),y+26,68*v,68*v,34,k*cl(v)),visto(c,x+w-94-(100 if x<480 and y>400 else 0)+34*v,y+26+34*v,14*v,P(t,qp+.1+j*.06,.3),NEG,k,7)) if v>0 else None; c.restore()
    z=mu(t-t13-.12,1.7,.62)*(1+.05*math.sin(math.pi*P(t,qp,.4))); u=158*max(.01,z); X,Y=590,484; sombra(c,X-u/2,Y-u/2,u,u,u*.31,50,18,.42*k); negro(c,X-u/2,Y-u/2,u,u,u*.31,k*cl(z)); emblema(c,X,Y,88*z,k*cl(z))
V.E(t13,t14,'cla',oficio,'D',True); V.llena(t14-.05,.75)
def cara_(c,t,r): frase(c,t,a(534)-.1,b(539)+.2,'Porque nosotros',[('damos ',300),('la cara',700,AM)],tam=128)
V.nosub.append((a(534)-.12,b(539)+.3))
# ------------------------------------------------ la página real por la que entra el cliente
t15=a(567)-.12; t16=b(602)+.12
def pagina(c,t):
    k=io(t,t15,t16+.35,.55,.35); m=es(P(t,a(577)-.45,.9)); z=mu(t-t15-.05,1.2,.8); x,y,w,h=le(70,-60,m),le(96,150,m)+(1-z)*400,1060,716; ventana(c,x,y,w,h,'ui_f/banos.png',0,k*cl(z*1.4)*(1-.25*m),1-.06*m,3,le(-7,10,m),osc=False); qc=a(573)-.05
    if m<1: mr=es(P(t,t15+.5,qc-t15-.55)); raton(c,le(1010,x+w*.80,mr),le(960,y+54+(h-54)*.895,mr),k*(1-m),P(t,qc,.5))
    z=mu(t-a(577)+.10,1.4,.64)
    if z>0:
        ww=440; X,Y=640,150+(1-z)*420; hh=alto('ui_e','g7',ww); ui(c,'ui_e','g7',X,Y,ww,k*cl(z*1.5),1,0,(1-z)*-28-3+2*math.sin(t*.9)); sello(c,X+ww*.62,Y+hh-14,'Como Dios manda',mu(t-a(600)+.05,2.1,.52),k,'check',-6,44)
        z2=mu(t-a(583)+.2,1.8,.62)*(1-es(P(t,a(586),.5)))
        if z2>.01: n=anc('Pedir más presupuestos',36,500,-.02)+112; XX,YY=X+ww/2-n/2,Y+hh+54; caja(c,XX,YY,n,80,40,BLA,k*cl(z2),NEG,.16,2); ico(c,'plus',XX+30,YY+21,38,GRI,k*cl(z2),2.2); tex(c,'Pedir más presupuestos',XX+82,YY+52,36,500,0xFF3C3C42,k*cl(z2),-.02)
V.E(t15,t16,'cla',pagina,'D',True); V.llena(t16-.05,.75)
def fin_(c,t,r): frase(c,t,a(604)-.1,V.fin['a']+.1,'La gente busca eso:',[('confianza',700,AM)],tam=150)
V.nosub.append((a(603)-.12,V.dur)); V.sobre_=[futuro,cara_,fin_]
V.pases=[pase(c1['a'],c1['b'],'',[[('Contra ',300),('corriente',700)]],'izq'),pase(c2['a'],c2['b'],'',[[('De cinco a ',300),('uno',700)]],'izq','neg'),pase(c3['a'],c3['b'],'',[[('Aquí ',300),('dentro',700)]],'izq')]
if __name__=='__main__': main(V)
