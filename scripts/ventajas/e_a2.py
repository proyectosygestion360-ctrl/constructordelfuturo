# e_a2.py : Ventaja 2 · Parte 2 · Nada a la basura
from vid import *; from pie2 import *
V=Video('a2'); a,b=V.a,V.b; T0,T1=V.tit['a'],V.tit['b']; ROJ=0xFFE5484D; VE=0xFF3FA35B
V.ap=dict(f='cla',col='neg',cual=1,num=2,ent='lluvia',ico='users',tit=[[('Multiplica tus',300)],[('posibilidades',700)],[('de negocio',300)]],pie='Parte 2 de 3 · Nada a la basura',partes=(2,3),tam=88)
V.ci=dict(l1=[('Nada ',300),('a la basura',700,AM)],l2='Ventaja 2 · Sigue en la parte 3',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 2 · Parte 2'; V.chips=[(T1+.4,T1+5.0)]
V.negrita(533,(536,539),542,(547,549),(558,559),(565,568),(570,571),631,636,(646,649),661,692,(694,695),701,707,722,(723,724),(725,726),(727,728),734,738,(744,745),748,(751,754),757,(761,762),842,(850,852),863,(867,868),874,878,(881,882),888,892,(901,902),907,(911,914),(917,919)); V.corte|={533,539,549,553,559,564,571,636,643,650,654,658,693,695,699,703,722,724,726,731,734,738,749,754,758,844,855,859,863,868,874,878,882,888,893,899,906}
# ------------------------------------------------ piezas
def papelera(c,x,y,w,h,ab=0.,k=1.,delante=None): # x = centro, y = borde; ab = tapa abierta; delante() pinta lo que cae, tapado por la cara de delante
    if k<=.003: return
    wb=w*.76; f=lambda u,v:(x+(u-.5)*le(w,wb,v),y+v*h); c.save(); c.translate(x,y+h+6); c.scale(1,.16); c.drawCircle(0,0,w*.56,pin(NEG,.34*k,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,24))); c.restore()
    c.save(); c.translate(x,y); c.scale(1,.17); c.drawCircle(0,0,w/2,pin(0xFF141518,k)); c.restore()
    if delante: delante()
    g=skia.Path(); g.moveTo(*f(0,0)); g.lineTo(*f(.035,.96)); g.quadTo(*f(.04,1.04),*f(.14,1.05)); g.lineTo(*f(.86,1.05)); g.quadTo(*f(.96,1.04),*f(.965,.96)); g.lineTo(*f(1,0)); g.arcTo(R(x-w/2,y-w*.085,w,w*.17),0,180,False); g.close(); c.drawPath(g,skia.Paint(AntiAlias=True,Alphaf=k,Shader=lin(x-w/2,0,x+w/2,0,[0xFF3B3D45,0xFF6C6F79,0xFF4C4E57,0xFF2A2B31],[0,.28,.62,1])))
    c.save(); c.clipPath(g,skia.ClipOp.kIntersect,True); [c.drawLine(*f(u,.10),*f(u,.98),pin(0xFF000000,.22*k,StrokeWidth=9,Style=TR,StrokeCap=skia.Paint.kRound_Cap)) or c.drawLine(f(u,.10)[0]+6,f(u,.10)[1],f(u,.98)[0]+6,f(u,.98)[1],pin(BLA,.13*k,StrokeWidth=3,Style=TR)) for u in (.16,.33,.5,.67,.84)]; c.restore()
    p=skia.Path(); p.addArc(R(x-w/2,y-w*.085,w,w*.17),0,180); c.drawPath(p,pin(0xFF9C9FA9,k,Style=TR,StrokeWidth=11,StrokeCap=skia.Paint.kRound_Cap)); p=skia.Path(); p.addArc(R(x-w/2,y-w*.085,w,w*.17),180,180); c.drawPath(p,pin(0xFF5A5D66,k*(1 if ab>.05 else .0),Style=TR,StrokeWidth=8))
    c.save(); c.translate(x+w*.52,y-8); c.rotate(74*ab); c.translate(-x-w*.52,-y+8); caja(c,x-w*.54,y-34,w*1.08,38,19,0xFF7C7F8A,k); c.drawRRect(rr(x-w*.54,y-34,w*1.08,38,19),skia.Paint(AntiAlias=True,Alphaf=k,Shader=lin(0,y-34,0,y+4,[0xFFA7AAB4,0xFF63666F,0xFF43454D],[0,.5,1]))); caja(c,x-w*.13,y-60,w*.26,30,14,0xFF6C6F79,k); c.restore()
def nono(c,cx,cy,s_,z,k=1.,ang=-9,tam=110): # tampón rojo
    if z<=0: return
    n=anc(s_,tam,700,-.03)+tam*.9; h=tam*1.55; e=1.9-.9*min(1.1,z); c.save(); c.translate(cx,cy); c.rotate(ang); c.scale(e,e); al=k*cl(z*2); caja(c,-n/2,-h/2,n,h,tam*.32,0xFFFFFFFF,.90*al); c.drawRRect(rr(-n/2+5,-h/2+5,n-10,h-10,tam*.28),pin(ROJ,al,Style=TR,StrokeWidth=11)); tex(c,s_,0,tam*.35,tam,700,ROJ,al,-.03,'c'); c.restore()
def pared(c,x,y,w,h,k,osc=False): # azulejo de cocina
    c.drawRect(R(x,y,w,h),skia.Paint(Alphaf=k,Shader=lin(x,y,x+w*.6,y+h,[0xFFF3F6F8,0xFFD9E0E6] if not osc else [0xFF2C3036,0xFF16181C]))); L=92
    for j in range(int(w/L)+2): c.drawLine(x+j*L,y,x+j*L,y+h,pin(0xFF8A97A3 if not osc else BLA,(.30 if not osc else .07)*k,StrokeWidth=2.5,Style=TR))
    for j in range(int(h/L)+2): c.drawLine(x,y+j*L,x+w,y+j*L,pin(0xFF8A97A3 if not osc else BLA,(.30 if not osc else .07)*k,StrokeWidth=2.5,Style=TR))
def mundo(c,t,x,y,w,h,k,L,osc=False,llave=0.,kk=1.35,r=56): # el grifo que gotea, dentro de una tarjeta
    cor(c,x,y,w,h,r); pared(c,x,y,w,h,k,osc); su_=y+h-54; c.drawRect(R(x,su_-26,w,90),skia.Paint(Alphaf=k,Shader=lin(0,su_-26,0,su_+64,[0xFFB9C3CC if not osc else 0xFF33383F,0xFF8E99A4 if not osc else 0xFF1B1E23]))); gx,gy=x+w*.5-330*kk*.62,y+h*.36; X,Y=gx+330*kk,gy+190*kk; ch=sum(1 for q in L if t>q+.45); c.save(); c.translate(X,su_); c.scale(1,.24); c.drawCircle(0,0,(60+22*min(8,ch)),pin(0xFF7FC1E8,.55*k)); c.drawCircle(-10,-16,(44+18*min(8,ch)),pin(0xFFD6EEFB,.50*k)); c.restore(); goteo(c,t,L,X,Y,su_,kk,k); grifo(c,gx,gy,kk,k,llave); c.restore(); c.drawRRect(rr(x+2,y+2,w-4,h-4,r-2),pin(BLA,.5*k,Style=TR,StrokeWidth=4))
def rotulo(c,x,y,ic,s_,k,z,osc=True,tam=44): return pild(c,x,y,ic,s_,k,z,osc,tam) if z>0.01 else 0
# ------------------------------------------------ gancho: del grifo al chalet, todo a la papelera
GO=[-.35,.45,1.25,2.05,2.85,3.65,4.45]
def h1(c,t):
    q2=a(499)-.30; q3=a(511)-.15; qt=a(515)-.25; qd=a(518)-.12; m=es(P(t,q2,.65)); al_=mu(t-q3+.05,1.5,.72); xb,yb,wb,hb=575,520+(1-min(1,al_))*620,330,250; ab=es(P(t,q3+.15,.35))*(1-es(P(t,qd,.22)))
    def carta_(n,f): # f: 0 en su sitio → 1 dentro de la papelera
        g=su(f); W0,H0=940,650; X0,Y0=(le(100,56,m),le(52,40,m)) if n==0 else (le(1200,300,m),le(120,96,m)); w,h=(W0*le(1,.70,m),H0*le(1,.70,m)) if n==0 else (W0*.80,H0*.80); cx,cy=X0+w/2,Y0+h/2; e=le(1,.20,g); X=le(cx,xb,g); Y=le(cy,yb+70,g)-230*math.sin(math.pi*min(1,f*1.05))*(f>0); rot=(-4*m if n==0 else 3)+(210 if n else -170)*g; c.save(); c.translate(X,Y); c.rotate(rot); c.scale(e,e); sombra(c,-w/2,-h/2,w,h,56,80,36,.45)
        if n==0: c.save(); c.scale(w/W0,h/H0); mundo(c,t,-W0/2,-H0/2,W0,H0,1,GO,False,0,1.45); rotulo(c,-W0/2+36,H0/2-120,'grifo','Cambiar un grifo',1,mu(t-a(482)+.15,1.9,.6),True,50); nono(c,W0*.24,-H0*.10,'No',mu(t-a(485)+.05,2.,.5),1,-10,150); c.restore()
        else: i=img('img/chalet.png'); pon(c,i,-w/2,-h/2,w,h,56,1,cubre(i,w,h,1.1-.05*P(t,q2,4),.35,.55)); c.drawRRect(rr(-w/2+2,-h/2+2,w-4,h-4,54),pin(BLA,.5,Style=TR,StrokeWidth=4)); rotulo(c,-w/2+34,-h/2+34,'home','Construir un chalet',1,mu(t-a(500)+.1,1.9,.6),True,46); nono(c,w*.22,h*.12,'No',mu(t-a(502)-.02,2.,.5),1,9,140); etiqueta(c,'Imagen recreada',.9,-w/2+34,h/2-74)
        c.restore()
    f0,f1=P(t,qt,.72),P(t,qt+.22,.72)
    if t<qt: carta_(0,0); (carta_(1,0) if m>0 else None)
    if al_>0: c.save(); papelera(c,xb,yb,wb,hb,ab,min(1,al_),lambda:(c.save(),c.clipRect(R(0,-400,1920,yb+400+hb*.9)),(carta_(0,f0) if t>=qt and f0<1 else None),(carta_(1,f1) if t>=qt and f1<1 else None),c.restore())); c.restore()
    c.drawRect(R(0,650,W,430),skia.Paint(Dither=True,Shader=lin(0,650,0,1080,[rgb(0xFF101114,0),rgb(0xFF101114,.93)]))) if t<q3+.4 else None
    s1=1-es(P(t,q3-.05,.3)); X=108
    for s_,w_,i,co in (('Rechazamos ',300,-.25,BLA),('trabajos',700,a(480)-.18,AM)): p=sal(P(t,i,.42)); X+=tex(c,s_,X,956+(1-p)*54,108,w_,co,p*s1,-.05,'l',26)
    X=108
    for s_,w_,i,co in (('Y todo, ',300,a(511)-.1,BLA),('a la basura',700,a(516)-.12,ROJ)): p=sal(P(t,i,.42)); X+=tex(c,s_,X,956+(1-p)*54,108,w_,co,p,-.05,'l',26)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(T1-.6,.6)
# ------------------------------------------------ dentro del club, gente que sabe
t1=a(531)-.05; t2=b(542)+.2
def dentro(c,t):
    k=io(t,t1,t2+.35,.55,.35); f=P(t,t1,5.); ventana(c,70,110,1070,780,'ui_d/larga_socios.png',60+430*su(P(t,t1+.4,3.6)),k,1,2,-7+5*f,osc=True); q=a(536)-.15
    z=mu(t-q,1.9,.58); (sombra(c,600,640,480,180,56,60,24,.5*k*cl(z)) if False else None)
    for j,(s_,ic,qq) in enumerate((('Saben su oficio','casco',a(539)-.2),('Ya están dentro','check',a(541)-.1))): z=mu(t-qq,1.9,.56); n=anc(s_,50,600,-.02)+104; (pild(c,1090-n,(620,730)[j],ic,s_,k,z,j==0,50) if z>0 else None)
V.E(t1,t2,'osc',dentro,'D',True)
# ------------------------------------------------ y yo, ¿a cuántas conozco?
t3=b(571)+.16; c1=V.cap[0]; N5=5662; _i=np.arange(N5); _an=_i*2.399963; _rr=6.15*np.sqrt(_i+.5); GX=np.stack([590+_rr*np.cos(_an),446+_rr*np.sin(_an)*.92],1); CON=[0,1,2,3,4,5,6,7,8,9]
def conozco(c,t):
    k=io(t,t2,t3+.35,.55,.35); q=a(547)-.2; Q=[a(565)-.12,a(566)-.12,a(567)-.12,a(568)-.12]; n=0 if t<Q[0] else 5 if t<Q[1] else 6 if t<Q[2] else 7 if t<Q[3] else 10; f=es(P(t,q,1.5)); m=es(P(t,Q[0]-.45,.9)); gi=(t-t2)*.05; R0=_rr.max()*f; vis=_rr<=R0; C_,S_=math.cos(gi),math.sin(gi); dx,dy=GX[:,0]-590,GX[:,1]-446; XY=np.stack([590+dx*C_-dy*S_,446+dx*S_+dy*C_],1); bor=vis&(_rr>R0-34)&(f<1); lej=_rr>190*m
    ptos(c,XY[vis&~bor&lej],7.2,0xFF24252A,k*le(.80,.20,m)); ptos(c,XY[bor],10,0xFFE0A018,k)
    p=sal(P(t,a(547)-.1,.5))*(1-m); (caja(c,590-250,446-96,500,192,60,BLA,.94*k*p),tex(c,'5.662',590,446+38,128,200,NEG,k*p,-.05,'c'),tex(c,'empresas',590,446+78,30,500,GRI,k*p,-.01,'c')) if p>0 else None
    z=mu(t-a(557)+.1,1.9,.6)*(1-es(P(t,Q[0]-.4,.3))); (pild(c,590-(anc('30 años en el sector',44,600,-.02)+104)/2,742,'casco','30 años en el sector',k,z,True,44) if z>.01 else None)
    if m>0: # los que conozco
        c.drawCircle(590,446,190*m,pin(BLA,.92*k*m)); aro(c,590,446,190*m,0xFFE0A018,.9*k*m,6); g=1+.12*math.exp(-9*max(0,t-Q[(n-5) if n<10 else 3]))*(t>Q[0]) if n else 1; tex(c,str(n) if n else '¿?',590,446+72,200*g,200,NEG if n else 0xFFC9CAD0,k*m,-.06,'c')
        for j in range(10):
            qq=Q[0]+j*.05 if j<5 else Q[1] if j==5 else Q[2] if j==6 else Q[3]+(j-7)*.06; z=mu(t-qq,2.,.55); an=math.radians(-90+j*36); X,Y=590+math.cos(an)*276,446+math.sin(an)*262; u=92*z
            if z>0: sombra(c,X-u/2,Y-u/2,u,u,u*.31,24,10,.22*k*cl(z),0x4A3A12); dorado(c,X-u/2,Y-u/2,u,u,u*.31,k*cl(z)); ico(c,'user',X-u*.27,Y-u*.27,u*.54,NEG,k*cl(z),2)
        p=sal(P(t,a(570)-.05,.4)); tex(c,'Y no más',590,846+(1-p)*24,60,700,NEG,k*p,-.04,'c')
V.E(t2,t3,'cla',conozco,None,True)
# ------------------------------------------------ lo que no sabemos hacer
t4=c1['b']-.12; t5=b(649)+.16; TI=[('Madera','madera',a(630)-.05,a(642)-.05),('Acero','acero',a(630)+.12,a(645)-.02),('Paneles','panel',a(630)+.29,a(648)-.05)]
def nosabemos(c,t):
    k=io(t,t4,t5+.35,.4,.35)
    for j,(s_,mat,q,qn) in enumerate(TI):
        z=mu(t-q,1.4,.66); cae=ent(P(t,qn+.75,.55)); on=es(P(t,qn,.3)); w,h=352,600; x=62+j*378; y=150+(1-z)*500+cae*900
        if z<=0 or cae>=1: continue
        c.save(); c.translate(x+w/2,y+h/2); c.rotate((-6,5,-4)[j]*cae*3); c.translate(-x-w/2,-y-h/2); al=k*cl(z*1.5); tarj(c,x,y,w,h,48,al,True,som=.45); tex(c,'Presupuesto',x+w/2,y+62,28,500,GRC,al,-.01,'c'); tex(c,s_,x+w/2,y+116,54,700,BLA,al,-.04,'c'); casa(c,Iso(x+w/2-22,y+316,24),t,q+.25,1.25,mat,al*(1-.55*on)); [caja(c,x+34,y+h-82+u*30,(210,160)[u],12,6,BLA,.16*al) for u in(0,1)]; caja(c,x+w-94,y+h-82,60,12,6,AM,.8*al*(1-on)); c.restore()
        if on>0: nono(c,x+w/2,y+330,'No sé',mu(t-qn,2.,.5),k*(1-cae),-8+j*6,66)
V.E(t4,t5,'osc',nosabemos,'D',True)
# ------------------------------------------------ el hormigón y el chip
t6=a(688)-.2; t7=a(698)-.15; t8=a(719)-.25
def hormigon(c,t): k=io(t,t5,t6+.4,.5,.35); foto(c,'gris',t,t5,t6+.4,k,1.16,1.04,.20,.5); z=mu(t-a(661)+.12,1.9,.56); (pild(c,90,740,'brick','Hormigón',k,z,False,60) if z>0 else None)
V.E(t5,t6,'foto',hormigon,None,True)
def joven(c,t): # 125 años, sobre cemento
    k=io(t,t6,t7+.35,.5,.35); q=a(694)-.15; f=es(P(t,q-.4,.95)); x,y,w,h=70,120,1050,700; sombra(c,x,y,w,h,64,80,36,.5*k); cor(c,x,y,w,h,64); c.drawRect(R(x,y,w,h),skia.Paint(Alphaf=k,Shader=lin(x,y,x+w*.5,y+h,[0xFFB9BABB,0xFF97989A,0xFF7F8082],[0,.5,1])))
    for j in range(70): c.drawCircle(x+w*ruido(j*1.3),y+h*ruido(j*2.9+4),2+9*ruido(j+7)**3,pin(0xFF3B3C3E if j%3 else BLA,.20*k))
    [c.drawCircle(x+w*u,y+h*v,17,pin(0xFF55565A,.75*k)) or c.drawCircle(x+w*u,y+h*v+3,12,pin(0xFF2F3033,.8*k)) for u in(.05,.95) for v in(.09,.91)]; c.drawLine(x,y+h*.5,x+w,y+h*.5,pin(0xFF3B3C3E,.20*k,StrokeWidth=3,Style=TR)); p=sal(P(t,t6+.15,.5)); tex(c,'El hormigón armado tiene',x+w/2,y+160+(1-p)*20,54,400,NEG,k*p,-.03,'c'); tex(c,str(int(round(125*f))),x+w/2,y+480,400,200,NEG,k*sal(P(t,q-.4,.4)),-.06,'c'); p=sal(P(t,a(695)-.1,.45)); tex(c,'años',x+w/2,y+606+(1-p)*24,96,700,NEG,k*p,-.045,'c'); c.restore(); c.drawRRect(rr(x+2,y+2,w-4,h-4,62),pin(BLA,.4*k,Style=TR,StrokeWidth=4))
V.E(t6,t7,'osc',joven,None,True)
def chip_(c,cx,cy,l,k,t,on): # el chip
    for s_ in range(4):
        c.save(); c.translate(cx,cy); c.rotate(90*s_); [caja(c,-l*.36+j*l*.18-l*.035,-l*.66,l*.07,l*.18,l*.03,0xFFD9B45A,k) for j in range(5)]; c.restore()
    sombra(c,cx-l/2,cy-l/2,l,l,l*.16,40,16,.5*k); caja(c,cx-l/2,cy-l/2,l,l,l*.16,0xFF1A1B1F,k,BLA,.2); c.drawRRect(rr(cx-l*.36,cy-l*.36,l*.72,l*.72,l*.10),pin(AM,k*(.35+.55*on),Style=TR,StrokeWidth=l*.022)); halo(c,cx,cy,l*.9,AM,.55*k*on); tex(c,'Siempre',cx,cy-l*.02,l*.155,500,BLA,k,-.03,'c'); tex(c,'así',cx,cy+l*.18,l*.20,700,AM,k,-.04,'c')
def elchip(c,t):
    k=io(t,t7,t8+.35,.5,.35); q=a(701)-.35; f=su(P(t,q,.75)); on=es(P(t,q+.62,.3)); h=960; cx,by=590,1092; c.save(); c.clipRect(R(0,0,W,930)); g=0xFF3A3B43; r=h*.235; c.drawCircle(cx,by-h*.70,r,pin(g,k)); p=skia.Path(); rx=h*.42; p.addRoundRect(R(cx-rx,by-h*.42,2*rx,h*.7),[rx*.8,rx*.8,rx*.8,rx*.8,10,10,10,10]); c.drawPath(p,pin(g,k)); c.drawCircle(cx-r*.3,by-h*.70-r*.35,r*.9,skia.Paint(AntiAlias=True,Alphaf=k*.5,Shader=skia.GradientShader.MakeRadial((cx-r*.3,by-h*.70-r*.35),r*.9,[rgb(BLA,.22),rgb(BLA,0)]))); caja(c,cx-142,by-h*.70-142,284,284,52,0xFF17181B,k); c.restore()
    Y=le(-240,by-h*.70,f); chip_(c,cx+(1-f)*140,Y,228,k*cl(f*4),t,on); [pulso(c,cx,by-h*.70,P(t,q+.66+u*.15,.8),170,430,AM,.8*k) for u in range(3)]
    for j in range(7): # se le enciende la idea fija
        an=math.radians(-160+j*23.3); r0,r1=r+22,r+22+(66+20*math.sin(t*9+j))*on; (c.drawLine(cx+math.cos(an)*r0,by-h*.70+math.sin(an)*r0,cx+math.cos(an)*r1,by-h*.70+math.sin(an)*r1,pin(AM,k*on,StrokeWidth=8,Style=TR,StrokeCap=skia.Paint.kRound_Cap)) if on>0 else None)
V.E(t7,t8,'osc',elchip,None,True)
# ------------------------------------------------ hay otras maneras: se monta delante de ti
t9=a(732)-.2; t10=b(745)+.2
def otra(c,t):
    k=io(t,t8,t9+.35,.55,.35); I=Iso(560,470,58); c.save(); c.translate(I.p(4,3,-.3)[0],I.p(4,3,-.3)[1]); c.scale(1,.5); c.drawCircle(0,0,470*es(P(t,t8,.7)),pin(NEG,.10*k,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,40))); c.restore(); casa(c,I,t,t8+.25,.92,'madera',k)
    for j,(s_,ic,q) in enumerate((('Nuevas tecnologías','spark',a(726)-.2),('Nuevas técnicas','hammer',a(728)-.2))): z=mu(t-q,1.9,.57); n=anc(s_,44,600,-.02)+104; (pild(c,(84,1120-n)[j],(96,212)[j],ic,s_,k,z,j==0,44) if z>0 else None)
V.E(t8,t9,'cla',otra,None,True)
def carrera(c,t):
    k=io(t,t9,t10+.35,.5,.35); q=t9+.25; gan=q+3.35/2.3; c.drawLine(590,120,590,700,pin(NEG,.10*k,StrokeWidth=3,Style=TR))
    for j,(s_,mat,vel,X) in enumerate((('Como siempre','hormigon',.80,300),('Lo nuevo','panel',2.3,880))):
        z=sal(P(t,t9+.05+j*.1,.5)); tex(c,s_,X,112,46,700,NEG if j else GRI,k*z,-.035,'c'); I=Iso(X-28,372,39); c.save(); c.translate(*I.p(4,3,-.3)); c.scale(1,.5); c.drawCircle(0,0,300*z,pin(NEG,.10*k,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,34))); c.restore(); f=casa(c,I,t,q,vel,mat,k); caja(c,X-190,660,380,22,11,NEG,.08*k*z); (dorado if j else caja)(c,X-190,660,max(22,380*f),22,11,*((k*z,) if j else (0xFF9A9AA2,k*z)))
    z=mu(t-gan,2,.52); (sello(c,880,430,'Lista',z,k,'check',-6,58) if z>0 else None)
    for j,(s_,ic,qq) in enumerate((('Más rápido','clock',a(734)-.15),('Más calidad','star',a(738)-.15),('Precio más bajo','euro',a(745)-.35))):
        z=mu(t-qq,1.8,.58); n=anc(s_,40,600,-.02)+104; (pild(c,(70,430,780)[j],768,ic,s_,k,z,j==1,40) if z>0 else None)
V.E(t9,t10,'cla',carrera,None,True)
# ------------------------------------------------ arquitectos que lo apoyan
c2=V.cap[1]; t11=c2['a']+.1
def arqui(c,t):
    k=io(t,t10,t11+.3,.55,.25); foto(c,'pensar',t,t10,t11+.3,k,1.18,1.06,.0,.9); q=a(757)-.25; z=mu(t-q,1.9,.58); qh=a(757)-.05; e=es(P(t,a(749)-.1,.7)); I=Iso(720,470,33)
    if e>0: # la casa, en el aire sobre la mesa
        halo(c,740,560,360,AM,.45*k*e*(.85+.15*math.sin(t*7))*(.45+.55*P(t,qh,.5))); c.save(); c.translate(740,694); c.scale(1,.26); [aro(c,0,0,(150+60*((t*.6+v/3)%1))*e,AM,.7*k*e*(1-(t*.6+v/3)%1),6) for v in range(3)]; c.restore(); casa(c,I,t,qh+.05,1.25,'madera',k*.96)
    (pild(c,84,150,'medir','Arquitectos dentro',k,z,False,50) if z>0 else None)
V.E(t10,t11+.2,'foto',arqui,None,True)
# ------------------------------------------------ no lo tires: pásalo
t12=c2['b']-.12; t13=b(852)+.24
def pasalo(c,t):
    k=io(t,t12,t13+.35,.4,.35); q1=a(842)-.45; q2=a(850)-.12; ab=es(P(t,q1-.1,.4))*(1-es(P(t,q2+.25,.3))); xb,yb=300,520; ex,ey=900,420; w=470; h=alto('ui_e','t_chalet',w); on=mu(t-q2-.62,2,.5); ze=mu(t-t12-.15,1.6,.68); u=236*ze*(1+.10*on*math.exp(-3*max(0,t-q2-.62))); halo(c,ex,ey,420,AM,.6*k*cl(on)); [pulso(c,ex,ey,P(t,q2+.62+v*.15,.9),130,360,0xFFE0A018,.8*k) for v in range(3)]
    sombra(c,ex-u/2,ey-u/2,u,u,u*.3,60,24,.3*k,0x4A3A12); negro(c,ex-u/2,ey-u/2,u,u,u*.3,k*cl(ze)); emblema(c,ex,ey,u*.58,k*cl(ze)); f1=su(P(t,q1,q2-q1-.05)); f2=P(t,q2,.66)
    X,Y=le(xb,xb,f1),le(190,yb-70,f1*f1); r=le(-4,14,f1); e=le(1,.62,f1)
    if f2>0: g=su(f2); X=le(X,ex,g); Y=le(Y,ey,g)-300*math.sin(math.pi*f2); r=le(14,-360,g); e=le(.62,.12,g)
    z=mu(t-t12-.05,1.5,.7)
    def cae_(): (c.save(),c.translate(X,Y),c.rotate(r),c.scale(e,e),ui(c,'ui_e','t_chalet',-w/2,-h/2,w,k*cl(z)*(1-cl((f2-.9)*10))),c.restore()) if f2<1 else None
    if f2<=0: papelera(c,xb,yb+(1-min(1,ze))*400,330,270,ab,k*cl(ze),cae_)
    else: papelera(c,xb,yb,330,270,ab,k); cae_()
    p=sal(P(t,q2+.70,.4)); tex(c,'Pásalo al club',ex,ey+232+(1-p)*24,58,700,NEG,k*p,-.045,'c')
V.E(t12,t13,'cla',pasalo,'D',True)
# ------------------------------------------------ todo en orden
t14=a(864)-.12; t15=a(878)+.05
def ordenado(c,t):
    k=io(t,t13,t14+.35,.5,.35); q=a(856)-.15; T=[('t_bano',0),('t_chalet',1),('t_reforma',2),('t_tejado',3)]; w=508
    for j,(n,_) in enumerate(T):
        z=mu(t-t13-.05-j*.07,1.5,.7); g=es(P(t,q+j*.07,.75)); h=alto('ui_e',n,w); hm=min(h,400); X0,Y0,r0=(120,420,300,520)[j],(130,60,360,300)[j],(-13,9,14,-10)[j]; x,y=le(X0,62+(j%2)*(w+30),g),le(Y0,56+(j//2)*430,g); c.save(); c.translate(x+w/2,y+hm/2+(1-z)*500); c.rotate(r0*(1-g)); c.translate(-w/2,-hm/2); c.clipRect(R(-60,-60,w+120,hm+(80 if hm==h else 0))) if hm<h else None; ui(c,'ui_e',n,0,0,w,k*cl(z*1.5)); c.restore()
        v=P(t,q+.75+j*.09,.35); (c.drawCircle(x+w-26,y+26,34*sal(v),pin(VE,k)),visto(c,x+w-26,y+26,14,v,BLA,k,7)) if v>0 else None
V.E(t13,t14,'osc',ordenado,None,True)
# ------------------------------------------------ un mensaje, una persona… o varias empresas, y el chalet hecho
t16=a(889)-.05
def unmensaje(c,t):
    k=io(t,t14,t16+.35,.5,.35); q=a(866)-.1; qp=a(874)-.12; qv=a(881)-.15; qc=a(886)-.3; x,y,w,h=70,64,1050,560; f=su(P(t,qc,1.35)); z=mu(t-t14-.05,1.4,.7); sombra(c,x,y,w,h,56,70,30,.28*k,0x4A3A12); i,j_=img('img/chalet.png'),img('img/chalet_ok.png'); y+=(1-min(1,z))*160; pon(c,i,x,y,w,h,56,k*cl(z),cubre(i,w,h,1.04,.4,.5))
    if f>0: cor(c,x,y,w,h,56); c.clipRect(R(x,y,w*f,h)); pon(c,j_,x,y,w,h,0,k,cubre(j_,w,h,1.04,.4,.5)); c.restore(); (c.drawRect(R(x+w*f-4,y,8,h),pin(BLA,k)),halo(c,x+w*f,y+h/2,170,AM,.7*k)) if f<1 else None
    c.drawRRect(rr(x+2,y+2,w-4,h-4,54),pin(BLA,.6*k*cl(z),Style=TR,StrokeWidth=4)); etiqueta(c,'Imágenes recreadas',.9*k*cl(z),x+w-226,y+24); zz=mu(t-q,1.9,.58); 
    if zz>0: n=pild(c,110,722,'chat','Un solo mensaje',k*(1-es(P(t,qp-.12,.3))),zz,False,50)
    T=[('user',qp),('crane',qv),('hammer',qv+.09),('bolt',qv+.18),('drop',qv+.27),('roller',qv+.36)]
    for j,(ic,qq) in enumerate(T):
        u=mu(t-qq,1.9,.57); X=150+j*176+(0 if j else 0); l=138*u
        if u>0: Y=760; g=skia.Path(); g.moveTo(X,Y-66); g.lineTo(X,y+h+6); traza(c,g,es(P(t,qq+.15,.35)),0xFFE0A018,k,6); sombra(c,X-l/2,Y-l/2,l,l,l*.31,36,14,.24*k,0x4A3A12); (dorado if j==0 else negro)(c,X-l/2,Y-l/2,l,l,l*.31,k*cl(u)); ico(c,ic,X-l*.27,Y-l*.27,l*.54,NEG if j==0 else AM,k*cl(u),1.8)
V.E(t14,t16,'cla',unmensaje,None,True)
# ------------------------------------------------ y el grifo de María Antonia, arreglado
t17=a(904)-.15; qll=b(899)+.42; GA=[t16-.4+j*.72 for j in range(12) if t16-.4+j*.72<qll-.1]
def maria(c,t):
    k=io(t,t16,t17+.4,.5,.35); z=mu(t-t16-.03,1.3,.74); x,y,w,h=70,64+(1-min(1,z))*300,1070,800; sombra(c,x,y,w,h,60,90,40,.5*k); mundo(c,t,x,y,w,h,k,GA,False,1.0*es(P(t,qll,.45))*(1+.0),1.75,60); q=a(900)-.05; zz=mu(t-q,1.9,.58); (rotulo(c,x+40,y+h-132,'home','Casa de María Antonia',k,zz,True,48) if zz>0 else None)
    qf=a(895)-.1; zf=mu(t-qf,1.5,.66); gx,gy=x+w*.5-330*1.75*.62+130*1.75,y+h*.36-44*1.75-84*1.75; lle_=su(P(t,qll-.75,.55))
    if zf>0: # el fontanero del club, que llega y cierra
        X,Y=le(le(x+w+160,x+w-190,min(1,zf)),gx+232,lle_),le(y+h*.42,gy+4,lle_); u=150*min(1.1,zf); fu=1-es(P(t,qll+.75,.4)); al=k*cl(zf*2)*fu; [pulso(c,X,Y,((t-qf)*.8+v/2)%1,84,150,0xFFE0A018,.7*al) for v in range(2)]; sombra(c,X-u/2,Y-u/2,u,u,u*.31,36,14,.35*al); dorado(c,X-u/2,Y-u/2,u,u,u*.31,al); ico(c,'casco',X-u*.29,Y-u*.29,u*.58,NEG,al,1.7)
    zz=0; zz=mu(t-qll-.45,2.,.52); (sello(c,x+w-300,y+150,'Arreglado',zz,k,'check',-6,66) if zz>0 else None)
V.E(t16,t17,'osc',maria,None,True); V.llena(t17-.05,.75)
def fin_(c,t,r): frase(c,t,a(910)-.08,V.fin['a']+.1,'Mano de obra cualificada,',[('dentro ',300),('del club',700,AM)],tam=138)
V.nosub.append((a(910)-.1,V.dur)); V.sobre_=[fin_]
V.pases=[pase(c1['a'],c1['b'],'',[[('¿Y lo que no ',300)],[('sabemos hacer?',700)]],'lamas'),pase(c2['a'],c2['b'],'',[[('No lo ',300),('rechaces',700)]],'lamas','neg')]
if __name__=='__main__': main(V)
