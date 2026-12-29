# e_d3.py : Ventaja 8 · BASIS · presupuestos hablando
from vid import *; from bano import *
V=Video('d3'); a,b=V.a,V.b; T0,T1=V.tit['a'],V.tit['b']; ROJ=0xFFE5484D
V.ap=dict(f='osc',col='neg',cual=7,num=8,ent='centro',ico='mic',tit=[[('Presupuestos',300)],[('hablando',700)]],pie='Con BASIS, la IA para constructores',tam=116)
V.ci=dict(l1=[('Tú hablas. ',300),('BASIS escribe',700,AM)],l2='Ventaja 8 · Presupuestos hablando',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 8 · BASIS'; V.chips=[(T1+.4,T1+4.55)]
V.negrita((95,96),(105,106),(109,111),143,148,167,170,173,(176,178),181,189,271,(272,274),398,(557,562),(567,569),573,576,580,(587,588),(694,696),713,721,731,791,(795,799),(809,812),(948,950),964,968,(970,972),(978,980),986,(988,989),994,1000,1008,(1017,1018),1027,(1032,1034),(1220,1221),1227,(1230,1231),1236,1239,1244,(1245,1246),1250,1255,(1257,1258),1265,(1267,1269),(1271,1275)); V.corte|={96,98,106,146,168,173,178,184,560,569,579,583,696,721,950,964,968,975,986,989,1005,1022,1027,1224,1228,1235,1243,1251,1262,1267}
def logo(c,x,y,h,al=1.,claro=True,cen=False): i=img('img/basis-claro.png' if claro else 'img/basis-oscuro.png'); n=h*i.width()/i.height(); pon(c,i,x-(n/2 if cen else 0),y,n,h,0,al); return n
def hoja(c,t,x,y,w,h,F,al=1.,fin=1e9,prec=-9,som=.30,lee=None): # el presupuesto: cada fila entra con su luz verde
    if al<=.003: return
    e=w/480; tarj(c,x,y,w,h,38*e,al,som=som); logo(c,x+32*e,y+28*e,36*e,al,False); tex(c,'Presupuesto',x+w-32*e,y+56*e,27*e,500,GRI,al,-.01,'r'); tex(c,'María Pérez',x+32*e,y+118*e,42*e,700,NEG,al,-.035); tex(c,'Calle…, 7 · Reforma de baño',x+32*e,y+153*e,25*e,400,GRI,al,-.015); c.drawRect(R(x+32*e,y+174*e,w-64*e,2),pin(NEG,.10*al)); fh=(h-190*e)/max(9.4,len(F)+.4)
    for j,(q,s_,otro) in enumerate(F):
        p=sal(P(t,q,.42)); Y=y+184*e+j*fh; cy=Y+fh/2
        if p<=0: continue
        aj=lambda s_,w_:min(31.,31.*300/max(1,anc(s_,31,w_,-.02)))*e; g=1-P(t,q+.12,.7); (caja(c,x+16*e,Y+3,w-32*e,fh-6,15*e,VE,.34*g*al*p) if g>0 else None); m=es(P(t,otro[0],.5)) if otro else 0; X=x+66*e; n=0
        c.drawCircle(x+42*e,cy,6.5*e*p,pin(VEO if m<.5 else VEO,al))
        if m<1: n=tex(c,s_,X+(1-p)*26,cy+11*e,aj(s_,500),500,NEG,al*p*(1-m),-.02); (c.drawRect(R(X,cy-1,n*cl(P(t,otro[0]-.25,.3)),3*e),pin(ROJ,al*(1-m))) if otro and t>otro[0]-.25 else None)
        if m>0: g2=1-P(t,otro[0]+.3,.7); (caja(c,x+16*e,Y+3,w-32*e,fh-6,15*e,VE,.34*g2*al*m) if g2>0 else None); tex(c,otro[1],X,cy+11*e+(1-m)*14,aj(otro[1],600),600,NEG,al*m,-.02)
        z=sal(P(t,max(prec,q+.12)+j*.04 if prec>0 else q+.2,.4)); w_=(44+22*ruido(j*2.7))*e; on=es(P(t,prec+.10+j*.07,.35)) if prec>0 else 0; caja(c,x+w-32*e-w_*z,cy-8*e,w_*z,16*e,8*e,mez(0xD9DAE0,0xF6B51E,on),al)
        if lee and t>lee: v=P(t,lee+j*.085,.3); visto(c,x+42*e,cy,10*e,v,VEO,al*cl(v*3),5*e) if v>0 else None
    return fh
FI=[(0,'Plato de ducha, 1,50 m',None),(0,'Mampara',None),(0,'Espejo',None),(0,'Bidé, inodoro y lavabo',None),(0,'20 m² de alicatado',None),(0,'4 m² de suelo',None),(0,'Quitar el techo falso',None),(0,'Techo de pladur',None)]
def onda2(c,t,x,y,w,h,n=40,a=1.,osc=True): # la voz de verdad, con el verde de BASIS en el centro
    p_=w/n
    for j in range(n):
        d=abs(j-(n-1)/2)/(n/2); e=nivel('d3',t-d*.42-.02); H__=max(p_*.55,h*(.05+.95*min(1,e)**1.05)*(1-.62*d)*(.74+.26*math.sin(j*2.1+t*5))); caja(c,x+j*p_+p_*.21,y-H__/2,p_*.58,H__,p_*.29,mez(0x2FCB8B,0xF6B51E if osc else 0xE0A018,cl(d*1.15)),a*(1-.35*d))
# ------------------------------------------------ gancho: lo dices y se escribe
def h1(c,t):
    q2=a(769)-.1; qe=a(773)-.10; f=su(P(t,-.25,a(770)+.45)); r=es(P(t,qe-.1,.55)); c.save(); giro(c,800,380,8-3*t/2.4,-20+9*t/2.4,5-2*t/2.4,1.0+.02*t,2000); x,y,w,h=500,52,560,664; sombra(c,x,y,w,h,44,90,50,.5); tarj(c,x,y,w,h,44,1,som=.0); logo(c,x+38,y+36,44,1,False); tex(c,'Presupuesto',x+38,y+158,62,700,NEG,1,-.045)
    for j in range(8):
        v=cl(f*9.2-j); Y=y+206+j*52; ww=(330,250,300,210,340,270,230,310)[j]
        if v>0: caja(c,x+38,Y,ww*v,22,11,0xFF24252A,.86); caja(c,x+w-38-96*v,Y,96*v,22,11,mez(0xD9DAE0,0xF6B51E,v),1); (halo(c,x+38+ww*v,Y+11,64,VE,.9) if v<1 else None)
    z=mu(t-qe,2.1,.55); 
    if z>0: e_=.86+.14*z; c.save(); c.translate(x+w/2,y+h-62); c.scale(e_,e_); c.translate(-x-w/2,-y-h+62); sombra(c,x+38,y+h-100,w-76,76,38,34,14,.35*cl(z),0x0B7E54); caja(c,x+38,y+h-100,w-76,76,38,VEO,cl(z)); tex(c,'Listo para enviar',x+w/2-24,y+h-50,36,700,BLA,cl(z),-.025,'c'); ico(c,'arrow',x+w-126,y+h-80,38,BLA,cl(z),2.6); c.restore()
    c.restore(); cx,cy=290,330; v=nivel('d3',t); g=skia.Path(); g.moveTo(cx+120,cy); g.cubicTo(cx+230,cy-60,cx+230,cy+60,600,cy-30); [c.drawCircle(*en(g,(t*1.2+j/9)%1),7*(1-abs(((t*1.2+j/9)%1)-.5)),pin(VE,.9)) for j in range(9) if f<1]
    anillo(c,cx,cy,168,f,20,1,True,VE); orbe(c,cx,cy,86,t,v)
    c.drawRect(R(0,600,W,480),skia.Paint(Dither=True,Shader=lin(0,600,0,1080,[rgb(0xFF101114,0),rgb(0xFF101114,.90)])))
    for j,L in enumerate(([('El ',300,-.15,BLA),('presupuesto',700,-.05,BLA)],[('en ',300,a(768)-.2,BLA),('2 minutos',700,q2,AM)])):
        X=110
        for s_,w_,i,co in L: p=sal(P(t,i,.42)); X+=tex(c,s_,X,(866,980)[j]+(1-p)*50,122,w_,co,p,-.05,'l',26)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(T1-.6,.6)
# ------------------------------------------------ con el papel, en blanco; con las manos, un diez
t1=a(91)-.25; t2=b(111)+.13
def blanco(c,t):
    k=io(t,t1,t2+.35,.55,.35); qn,qs=a(103)-.2,a(107)-.12; m=es(P(t,qs,.8)); z=mu(t-t1-.05,1.4,.72); x,y,w,h=le(290,84,m),le(120,150,m)+(1-z)*140,le(600,410,m),le(740,560,m); c.save(); c.rotate(-5*m,x+w/2,y+h/2); al=k*cl(z)*(1-.25*m); e=w/600; tarj(c,x,y,w,h,46*e,al,som=.22); tex(c,'Presupuesto',x+46*e,y+98*e,56*e,700,NEG,al,-.04)
    for j in range(6): c.drawRect(R(x+46*e,y+(210+j*82)*e,w-92*e,2.5),pin(NEG,.13*al))
    T_=['Baño…','¿Metros?','¿Material?','¿Horas?']; u=max(0,t-t1-.5); j=int(u/1.0); f=u%1.0; s_=T_[j%4]; n=int(len(s_)*cl(f/.35)) if f<.62 else int(len(s_)*(1-cl((f-.62)/.25))); X=x+46*e; Y=y+192*e
    if t<qs+.5: X+=tex(c,s_[:n],X,Y,52*e,500,GRI,al,-.03)
    if (t*2)%1<.6: caja(c,X+6,Y-44*e,5*e,54*e,2,AM,al)
    g=es(P(t,qn,.5)); [tex(c,'?',x+w*(.30+.22*j_),y+h*(.62+.05*math.sin(t*3+j_)),190*e,700,ROJ,al*sal(P(t,qn+j_*.10,.4))*.9,-.02,'c') for j_ in range(3)] if g>0 else None; c.restore()
    if m>0:
        z=mu(t-qs-.05,1.35,.68); X,Y,ww,hh=470,100+(1-z)*560,680,770; i=img('img/ducha_ok.png'); sombra(c,X,Y,ww,hh,54,90,40,.34*k*cl(z*1.5)); pon(c,i,X,Y,ww,hh,54,k*cl(z*1.5),cubre(i,ww,hh,1.12-.05*P(t,qs,4),.62,.5)); c.drawRRect(rr(X+2,Y+2,ww-4,hh-4,52),pin(BLA,.6*k*cl(z*1.5),Style=TR,StrokeWidth=4)); etiqueta(c,'Imagen recreada',.95*k*cl(z),X+ww-196,Y+26)
        qz=a(110)-.1; sello(c,X+ww/2,Y+hh-96,'Muy bien hecho',mu(t-qz,2.1,.52),k,'check',-4,58)
V.E(t1,t2,'cla',blanco,'D',True)
# ------------------------------------------------ BASIS, para echar una mano
t3=b(151)+.14
def viene(c,t):
    k=io(t,t2,t3+.35,.5,.35); q=a(143)-.25; z=mu(t-t2-.06,1.35,.66); halo(c,590,560,620,VE,.34*k*(.85+.15*math.sin(t*3))); y0=78; n=es(P(t,q+.02,.6)); i=img('img/basis-claro.png'); lw,lh=596,150; c.save(); c.clipRect(R(590-lw/2-10,y0-30,(lw+20)*n,lh+60)); pon(c,i,590-lw/2,y0,lw,lh,0,k); c.restore(); gx,gy=590-lw/2+lw*.2145,y0+lh*.83; v=es(P(t,q+.5,.4)); halo(c,gx,gy,120,VE,.8*k*v*(.7+.3*math.sin(t*6)))
    a_=img('img/alex-basis.png'); h=620; w=h*a_.width()/a_.height(); Y=272+(1-z)*700; c.save(); giro(c,590,Y+h,0,(1-min(1,z))*-20+3*math.sin(t*1.4),0,1,1800); pon(c,a_,590-w/2,Y,w,h,0,k*cl(z*2)); c.restore(); [pulso(c,590+w*.18,Y+h*.215,P(t,a(148)-.1+u*.16,.9),30,260,VE,.8*k) for u in range(3)]
V.E(t2,t3,'osc',viene,None,True)
# ------------------------------------------------ primero te conoce: tus precios, tu forma de trabajar, tus presupuestos
c1=V.cap[0]; t4=c1['a']+.1
def conoce(c,t):
    k=io(t,t3,t4+.3,.5,.25); L=[(a(172)-.2,'euro','Tus precios'),(a(175)-.2,'hammer','Tu forma de trabajar'),(a(180)-.2,'doc','Tus presupuestos')]; m=es(P(t,a(182)-.15,.8)); cx,cy=590,le(270,330,m); lle=sum(es(P(t,q+.75,.4)) for q,*_ in L); r=96+12*lle; 
    for j in range(3): aro(c,cx,cy,r+46+j*26,VEO,k*(.10+.55*es(P(t,L[j][0]+.75,.4)))*(1-m),9)
    qi=a(166)-.15; zi=mu(t-t3-.25,1.6,.68)*(1-es(P(t,L[0][0]-.30,.35)))
    if zi>.01: # la aplicación: instalar… y ya te conoce
        x_,y_,w_,h_=250,540+(1-min(1,zi))*80,680,150; tarj(c,x_,y_,w_,h_,46,k*cl(zi)); logo(c,x_+40,y_+34,50,k*cl(zi),False); tex(c,'La IA para constructores',x_+42,y_+122,29,400,GRI,k*cl(zi),-.015); on=es(P(t,qi+.12,.35)); bw=190; pu=1-.07*math.sin(math.pi*P(t,qi,.24)); c.save(); c.translate(x_+w_-40-bw/2,y_+75); c.scale(pu,pu); (dorado if on<.5 else negro)(c,-bw/2,-36,bw,72,36,k*cl(zi)); tex(c,'Instalar',0,12,33,700,NEG,k*cl(zi)*(1-on),-.02,'c'); tex(c,'Lista',14,12,33,700,BLA,k*cl(zi)*on,-.02,'c'); visto(c,-52,1,10,P(t,qi+.22,.3),VE,k*cl(zi)*cl(on*2),5); c.restore(); raton(c,x_+w_-70+(1-es(P(t,qi-.7,.6)))*150,y_+92+(1-es(P(t,qi-.7,.6)))*160,k*cl((t-qi+.8)*4)*(1-cl((t-qi-.5)*4)),P(t,qi,.5))
    orbe(c,le(cx,300,m),le(cy,470,m),r*le(1,.62,m),t,.10+.25*math.exp(-3*max(0,t-max([q+.75 for q,*_ in L if t>=q+.75],default=-9))),k*mu(t-t3-.1,1.6,.7),False)
    for j,(q,ic,s_) in enumerate(L):
        z=mu(t-q,1.6,.66)
        if z<=0: continue
        y=520+j*126; f=es(P(t,q+.35,.55)); g=arco(590,y+50,cx,cy+r,-.35 if j%2 else .35); ficha(c,t,q,250,y,680,110,ic,s_,None,k*(1-m),False,es(P(t,q+.7,.3)),46)
        if 0<f<1: X,Y=en(g,f); halo(c,X,Y,70,VE,.9*k); c.drawCircle(X,Y,17,pin(VE,k))
    if m>0: # con él en el bolsillo, a ver al cliente
        h=640; movil(c,300-h*.487/2,150+(1-m)*90,h,lambda c,x,y,w,h_,a_:(c.drawPaint(skia.Paint(Alphaf=a_,Shader=lin(0,y,0,y+h_,[0xFF1B2A25,0xFF0C0F0E]))),logo(c,x+w/2,y+74,50,a_,True,True),orbe(c,x+w/2,y+h_*.50,56,t,.2,a_)),k*m,2,14*(1-m)-6); g=arco(480,560,940,470,.45); traza(c,g,es(P(t,a(184)-.1,1.1)),0xFFE0A018,k,7,(2,17)); q=a(188)-.25; z=mu(t-q,1.8,.55); u=230*z; X,Y=960,430
        if z>0: [pulso(c,X,Y,((t-q)*.8+v/2)%1,110,220,0xFFE0A018,.7*k) for v in range(2)]; dorado(c,X-u/2,Y-u/2,u,u,u*.31,k*cl(z)); ico(c,'home',X-u*.27,Y-u*.27,u*.54,NEG,k*cl(z),1.7); tex(c,'Un cliente',X,Y+190,48,700,NEG,k*cl(z),-.035,'c')
V.E(t3,t4+.2,'cla',conoce,'D',True)
# ------------------------------------------------ escuchar al cliente
t5=c1['b']-.12; t6=b(277)+.2
def escucha(c,t):
    k=io(t,t5,t6+.4,.4,.35); foto(c,'banera',t,t5,t6+.5,k,1.16,1.05,.12,.5); q=a(272)-.05; L=[('Quiero',a(272),False),('cambiar',a(273),False),('la',a(273)+.12,False),('bañera',a(273)+.18,True),('por',a(275)-.05,False),('una',a(275)+.08,False),('ducha.',a(276),True)]; burbuja(c,t,q,L,190,170,False,k,64,None,False,700)
V.E(t5,t6,'foto',escucha,'D',True)
# ------------------------------------------------ desde casa, lo cuentas
t7=a(426)-.22
def cuentas(c,t):
    k=io(t,t6,t7+.35,.55,.35); h=800; w=h*.487; x,y=96,72; z=mu(t-t6-.1,1.3,.72); v=nivel('d3',t); on=es(P(t,a(400)-.1,.4))
    def dentro(c,X,Y,W_,H__,a_):
        c.drawPaint(skia.Paint(Alphaf=a_,Shader=lin(0,Y,0,Y+H__,[0xFF1C3029,0xFF0E1412,0xFF0B0D0C],[0,.5,1]))); logo(c,X+W_/2,Y+86,56,a_,True,True); orbe(c,X+W_/2,Y+330,88,t,v*on,a_); onda2(c,t,X+34,Y+560,W_-68,150,24,a_*on); tex(c,'Te escucho' if on>.5 else 'Habla cuando quieras',X+W_/2,Y+696,32,500,BLA,a_*.8,-.015,'c')
    halo(c,x+w/2,y+330,560,VE,.22*k); movil(c,x,y+(1-z)*700,h,dentro,k*cl(z*1.5),2,8-6*P(t,t6,6))
    zz=mu(t-a(397)+.1,1.9,.6)*(1-es(P(t,a(401)-.1,.35))); (pild(c,600,430,'home','Desde casa',k,zz,False,50) if zz>.01 else None)
    for j in range(3): zq=es(P(t,a(400)-.1+j*.1,.5))*(1-es(P(t,(a(407),a(411),a(416))[j]-.1,.3))); yy=196+j*190; (caja(c,548,yy,620,160,48,BLA,.05*k*zq,BLA,.10),caja(c,575,yy+27,106,106,33,BLA,.06*k*zq),caja(c,734,yy+52,250-j*30,22,11,BLA,.09*k*zq),caja(c,734,yy+94,130,16,8,BLA,.06*k*zq)) if zq>.01 else None
    for j,(q,ic,s1,s2) in enumerate(((a(407)-.15,'user','María Pérez','Cliente'),(a(411)-.12,'pin','Calle…, número 7','Dónde'),(a(416)-.10,'drop','Reformar un baño','Qué quiere'))):
        yy=196+j*190; z=ficha(c,t,q,548,yy,620,160,ic,s1,s2,k,True,0,45,0,-160); f=P(t,q-.10,.4)
        if 0<f<1: X,Y=le(x+w-30,600,es(f)),le(y+400,yy+80,es(f)); halo(c,X,Y,90,VE,.9*k)
        if z>0: v_=P(t,q+.45,.35); X,Y=1122,yy+80; (c.drawCircle(X,Y,28*sal(v_),pin(VEO,k)),visto(c,X,Y,12,v_,BLA,k,6)) if v_>0 else None
V.E(t6,t7,'osc',cuentas,None,True)
# ------------------------------------------------ y mientras hablas, el baño se dibuja y el presupuesto se escribe
t8=b(556)+.22
QB=dict(caja=t7+.05,banera=a(428)-.1,mampara=a(434)-.12,espejo=a(437)-.12,bide=a(440)-.12,inodoro=a(445)-.15,lavabo=a(448)-.15,nuevo=a(455)-.15,plato=a(462)-.1,medida=a(466)-.15,ali0=a(539)-.1,ali1=b(542)+.05,sue0=a(543)-.1,sue1=b(545)+.2,techo=a(548)-.35,tumbar=a(553)-.10,pladur=a(555)-.25)
def dibuja(c,t):
    k=io(t,t7,t8+.35,.5,.35); v=nivel('d3',t); halo(c,360,560,560,VE,.16*k); bano(c,t,Iso(352,604,148),QB,k); z=mu(t-t7-.1,1.7,.7)
    x,y,w,h=60,44+(1-z)*-120,430,84; caja(c,x,y,w,h,42,0xFF23262A,.92*k*cl(z),BLA,.12); orbe(c,x+44,y+42,20,t,v,k*cl(z)); onda2(c,t,x+88,y+42,w-124,58,26,k*cl(z))
    F=[(QB['banera']+.15,'Bañera de 1,50 m',(QB['plato']+.1,'Plato de ducha, 1,50 m')),(QB['mampara']+.12,'Mampara',(QB['nuevo']+.12,'Mampara nueva')),(QB['espejo']+.12,'Espejo',(QB['nuevo']+.18,'Espejo nuevo')),(QB['bide']+.12,'Bidé',(QB['nuevo']+.24,'Bidé nuevo')),(QB['inodoro']+.12,'Inodoro',(QB['nuevo']+.30,'Inodoro nuevo')),(QB['lavabo']+.12,'Lavabo',(QB['nuevo']+.36,'Lavabo nuevo')),(a(540)-.05,'20 m² de alicatado',None),(a(544)-.05,'4 m² de suelo',None),(QB['tumbar']+.05,'Quitar el techo falso',None),(QB['pladur']+.15,'Techo de pladur',None)]
    zz=mu(t-t7-.18,1.35,.72); hoja(c,t,704,64+(1-zz)*500,482,836,F,k*cl(zz*1.5),som=.5)
V.E(t7,t8,'osc',dibuja,None,True)
# ------------------------------------------------ dos o tres minutos… y lo revisas tú
c2=V.cap[1]; t9=c2['a']+.1
def saca(c,t):
    k=io(t,t8,t9+.3,.5,.25); q2,q3,qs=a(567)-.12,a(568)-.12,a(571)-.25; m=es(P(t,qs,.85)); al=k*(1-m); cx,cy=590,450
    if al>0:
        f=.62*es(P(t,t8+.6,q2-t8-.5))+.38*es(P(t,q3-.05,.6)); 
        for j,(_,s_,_o) in enumerate(FI): # los datos entran
            u=es(P(t,a(560)-.2+j*.10,.65)); px,py=[(360,120),(820,150),(1000,330),(890,770),(230,300),(985,590),(250,600),(420,790)][j]; X,Y=le(px,cx,.9*u),le(py,cy,.9*u); z=mu(t-t8-.05-j*.04,1.8,.7); 
            if u<1 and z>0: n=anc(s_,34,600,-.02)+56; e=z*(1-.7*u); c.save(); c.translate(X,Y); c.scale(e,e); a_=al*cl(z)*(1-cl((u-.75)*4)); sombra(c,-n/2,-36,n,72,36,34,14,.20*a_,0x4A3A12); caja(c,-n/2,-36,n,72,36,BLA,a_); tex(c,s_,0,12,34,600,NEG,a_,-.02,'c'); c.restore()
        p=sal(P(t,a(563)-.1,.5)); anillo(c,cx,cy,236,f,30,al*p,False,VEO); orbe(c,cx,cy,104*le(1,.86,p),t,.25+.2*math.sin(t*9),al,False); pp=sal(P(t,q2,.4)); tex(c,'2' if t<q3 else '2 – 3',cx,cy+372,120,700,NEG,al*pp,-.05,'c') if False else None
        if pp>0: s_='2 minutos' if t<q3 else '2 o 3 minutos'; tex(c,s_,cx,cy+376+(1-pp)*30,84,700,NEG,al*pp,-.045,'c')
    if m>0:
        w=le(200,610,m); h=w*1.30; x=le(cx-w/2,84,m); y=le(cy-h/2,70,m); q=a(580)-.25; qp=a(587)-.2; c.save(); giro(c,x+w/2,y+h/2,0,(1-m)*50-8*math.exp(-2*max(0,t-qs))+3*math.sin(t*.9),0,1,2000); hoja(c,t,x,y,w,h,FI,k*cl(m*2),prec=qp,lee=q); 
        if q<t<q+1.4: # la mirada que va bajando fila a fila
            u=su(P(t,q,1.1)); Y=y+h*(.20+.72*u); fa=math.sin(math.pi*P(t,q,1.35)); c.drawRect(R(x,Y-46,w,92),skia.Paint(Shader=lin(0,Y-46,0,Y+46,[rgb(VE,0),rgb(VE,.30*fa*k),rgb(VE,0)])))
        c.restore(); z=mu(t-q,1.9,.58); (pild(c,722,250,'eye','Lo revisas tú',k,z,True,46) if z>0 else None); z=mu(t-qp,1.9,.55); (pild(c,722,420,'euro','Tus precios',k,z,False,48) if z>0 else None)
V.E(t8,t9+.2,'cla',saca,'D',True)
# ------------------------------------------------ se acuerda de lo que se te olvida
t10=c2['b']-.12; t11=b(741)+.22
QC={k_:-9 for k_ in QB}; QC.update(medida=1e9,techo=1e9,tumbar=1e9,ali0=-9,ali1=-8,sue0=-9,sue1=-8,focos=b(705)+.05,ventana=a(721)-.15,extractor=b(741)-.18)
_L=lambda i0,i1,neg:[(__import__('re').sub('[«»"]','',V.pal[V.i[i]]['w']).replace('?.','?'),a(i),i in neg) for i in range(i0,i1+1) if i in V.i and V.pal[V.i[i]]['w']]
def acuerda(c,t):
    k=io(t,t10,t11+.35,.4,.35); halo(c,360,560,560,VE,.16*k); bano(c,t,Iso(352,604,148),QC,k); q1,q2,q3=a(700)-.15,a(732)-.15,a(738)-.12; v=nivel('d3',t); hab=max(P(t,q1,.2)*(1-P(t,b(708),.3)),P(t,q2,.2)*(1-P(t,b(741),.3))); x0=716; z=mu(t-t10-.15,1.7,.7); s1=es(P(t,a(714)-.1,.5))
    orbe(c,x0+44,150,44*z,t,v*hab,k); logo(c,x0+112,126,50,k*cl(z),True)
    qo=a(694)-.15; zo=mu(t-qo,1.8,.6)*(1-es(P(t,q1-.15,.3))) # ¿se te ha olvidado algo?
    if zo>.01: [tex(c,'?',x0+70+j*120,430+18*math.sin(t*3+j),210,700,VE if j==1 else BLA,k*cl(zo)*(.9 if j==1 else .25),-.02,'c') for j in range(3)]
    if s1<1: c.save(); c.translate(0,-60*s1); H1=burbuja(c,t,q1,_L(700,708,{704,705}),x0,230,False,k*(1-s1),54,None,True,390); z=mu(t-a(709)+.05,1.9,.6); (pild(c,x0,230+H1+34,'bell','Te lo recuerda',k*(1-s1),z,False,40) if z>0 else None); c.restore()
    qv=a(720)-.1; zv=mu(t-qv,1.8,.62)*(1-es(P(t,q2-.2,.35))); (ficha(c,t,qv,x0,260,450,130,'window','¿Y las ventanas?',None,k*(1-es(P(t,q2-.2,.35))),True,1,42) if zv>.01 else None)
    if t>q2-.1: H2=burbuja(c,t,q2,_L(732,737,{736}),x0,230,False,k,54,None,True,390); burbuja(c,t,q3,_L(738,741,{740,741}),x0,230+H2+28,False,k,54,None,True,390)
V.E(t10,t11,'osc',acuerda,'D',True); V.nosub+=[(a(700)-.12,b(708)+.25),(a(732)-.12,b(741)+.4)]
# ------------------------------------------------ cinco, seis, siete al día… y directos al cliente
t12=b(812)+.16
def cuantos(c,t):
    k=io(t,t11,t12+.35,.5,.35); Q=[a(795)-.12,a(796)-.12,a(797)-.12]; n=5+(t>=Q[1])+(t>=Q[2]); qe=a(807)-.12; m=es(P(t,qe,.7)); p=sal(P(t,Q[0],.4)); g=1+.10*math.exp(-9*max(0,t-Q[n-5]))*(t>Q[n-5]); tex(c,str(n) if t>=Q[0]-.02 else '¿?',250,560,420*g,200,NEG if t>=Q[0] else 0xFFC9CAD0,k*(1-m)*(1 if t<Q[0]-.02 else p),-.05,'c'); tex(c,'al día',250,650,64,700,NEG,k*p*(1-m),-.035,'c')
    for j in range(7):
        q=(t11+.1+j*.12) if j<5 else Q[j-4]; z=mu(t-q,1.6,.66); 
        if z<=0: continue
        if t<Q[0] and j>=5: continue
        an=(j-(n-1)/2)*8.5; w=330; h=440; X,Y=790,300; u=es(P(t,qe+j*.045,.55)); c.save(); c.translate(le(X,590,u),le(Y+h*.95,690,u)); c.scale(le(1,.10,u),le(1,.10,u)); c.rotate(an*z*(1-u)); c.translate(0,-h*.95+(1-min(1,z))*600); al=k*cl(z*1.6)*(1-cl((u-.8)*5)); sombra(c,-w/2,-h/2,w,h,28,44,18,.26*al,0x4A3A12); caja(c,-w/2,-h/2,w,h,28,BLA,al); logo(c,-w/2+26,-h/2+26,30,al,False); [caja(c,-w/2+26,-h/2+92+r_*38,(200,150,180,130,190,160,140,170)[(r_+j)%8],14,7,0xFFD9DAE0,al) for r_ in range(8)]; [caja(c,w/2-26-54,-h/2+92+r_*38,54,14,7,AM,al*.8) for r_ in range(8)]; c.restore()
    if m>0:
        h=760; w=h*.487; z=mu(t-qe-.02,1.35,.70); qn=qe+.55
        def dentro(c,X,Y,W_,H__,a_):
            i=img('img/cliente.png'); pon(c,i,X,Y,W_,H__,0,a_,cubre(i,W_,H__,1.0,.28,.5)); c.drawRect(R(X,Y,W_,H__),pin(0xFF0B0B0D,.40*a_)); tex(c,'9:41',X+W_/2,Y+190,104,300,BLA,a_,-.03,'c'); zz=mu(t-qn,2.,.58); 
            if zz>0: yy=Y+250-(1-zz)*160; caja(c,X+16,yy,W_-32,132,36,BLA,.96*cl(zz)*a_); caja(c,X+34,yy+28,76,76,24,0xFF141416,a_*cl(zz)); orbe(c,X+72,yy+66,20,t,0,a_*cl(zz)); tex(c,'Tu presupuesto',X+126,yy+62,28,700,NEG,a_*cl(zz),-.03); tex(c,'Reforma de baño',X+126,yy+98,25,400,GRI,a_*cl(zz),-.01)
        movil(c,590-w/2,86+(1-z)*760,h,dentro,k*cl(z*1.5),2,6*math.sin(t*.9)); zz=P(t,qn+.02,.7); pulso(c,590,86+330,zz,150,420,VEO,.8*k)
V.E(t11,t12,'cla',cuantos,None,True); V.llena(t12-.05,.6)
def cobrar(c,t,r): frase(c,t,a(868)-.1,b(875)+.3,'Un trabajo bien hecho',[('se tiene que ',300),('cobrar',700,AM)],tam=128)
V.nosub.append((a(868)-.12,b(875)+.35))
# ------------------------------------------------ el gasto, de viva voz
c3=V.cap[2]; t13=c3['b']-.12; t14=a(960)-.18; t15=a(973)-.05; t16=b(980)+.2
OB=[('Baño','drop',.62,0),('Cocina','tiles',.48,0),('Tejado','roof',.80,1)]
def obras(c,t):
    k=io(t,t13,t14+.35,.4,.35)
    for j,(n,ic,f,_) in enumerate(OB): z=mu(t-t13-.1-j*.10,1.6,.68); x=230+j*360; y=440; (anillo(c,x,y,132*z,f*es(P(t,t13+.35+j*.1,1.1)),24,k*cl(z),False,VEO),ico(c,ic,x-52*z,y-52*z,104*z,NEG,k*cl(z),1.5),tex(c,n,x,y+222,52,700,NEG,k*cl(z),-.035,'c')) if z>0 else None
V.E(t13,t14,'cla',obras,'D',True)
def compras(c,t):
    k=io(t,t14,t15+.4,.5,.35); foto(c,'voz',t,t14,t16,k,1.04,1.16,.0,.35); v=nivel('d3',t); w=560; caja(c,60,742,w,104,52,0xFF14181A,.80*k,BLA,.16); orbe(c,116,794,26,t,v,k); onda2(c,t,170,794,w-210,74,30,k)
    for j,(q,ic,s_) in enumerate(((a(965)-.05,'brick','Cemento'),(a(967)-.1,'tiles','Azulejo'),(a(969)-.05,'drop','Grifería'))): z=mu(t-q,1.9,.58); (pild(c,820,250+j*112,ic,s_,k,z,j%2==1,44) if z>0 else None)
V.E(t14,t15,'foto',compras,None,True)
def comovas(c,t):
    k=io(t,t15,t16+.35,.5,.35); q=a(978)-.3; z=mu(t-t15-.05,1.4,.7); x,y,w,h=120,150+(1-z)*200,940,640; tarj(c,x,y,w,h,64,k*cl(z),som=.26); caja(c,x+48,y+46,104,104,34,0xFF141416,k*cl(z)); ico(c,'drop',x+74,y+72,52,AM,k*cl(z),1.8); tex(c,'Reforma de baño',x+180,y+118,58,700,NEG,k*cl(z),-.04)
    for j,(s_,f,co) in enumerate((('Previsto',1.,0xFFCFD0D7),('Gastado',.62,AM))): Y=y+240+j*138; tex(c,s_,x+50,Y,38,500,GRI,k*cl(z),-.02); caja(c,x+50,Y+24,w-100,46,23,NEG,.06*k*cl(z)); g=es(P(t,t15+.2+j*.25,.9)); (caja if j==0 else dorado)(c,x+50,Y+24,max(46,(w-100)*f*g),46,23,*((co,k*cl(z)) if j==0 else (k*cl(z),)))
    sello(c,x+w/2,y+h-70,'Vas bien',mu(t-q,2.,.55),k,'check',-3,60)
V.E(t15,t16,'cla',comovas,None,True)
# ------------------------------------------------ y al acabar, el análisis
t17=a(995)-.15; t18=b(1018)+.2
def acabada(c,t):
    k=io(t,t16,t17+.35,.5,.35); q1,q2=a(987)-.15,a(991)-.15; w,h=530,700
    for j,(n,q,fx,s_,ic) in enumerate((('chalet_ok',q1,.42,'Reforma integral','home'),('ducha_ok',q2,.62,'Reforma de baño','drop'))):
        z=mu(t-(t16+.05+j*.10),1.35,.70); on=es(P(t,q,.45)); X=60+j*(w+30); Y=112+(1-z)*600; e=.95+.05*on; c.save(); c.translate(X+w/2,Y+h/2); c.scale(e,e); c.translate(-X-w/2,-Y-h/2); i=img(f'img/{n}.png'); sombra(c,X,Y,w,h,54,80,36,.45*k); pon(c,i,X,Y,w,h,54,k*cl(z*1.5)*(.45+.55*on),cubre(i,w,h,1.14-.06*P(t,t16,5),fx,.5)); c.drawRRect(rr(X+2,Y+2,w-4,h-4,52),pin(BLA,.35*k,Style=TR,StrokeWidth=4))
        f=P(t,q+.1,1.2); 
        if 0<f<1: cor(c,X,Y,w,h,54); yy=Y-80+(h+160)*su(f); c.drawRect(R(X,yy-90,w,180),skia.Paint(Shader=lin(0,yy-90,0,yy+90,[rgb(VE,0),rgb(VE,.55*k),rgb(VE,0)]))); c.drawRect(R(X,yy-2,w,4),pin(0xFFD6FFEC,k)); c.restore()
        c.restore(); zz=mu(t-q-.05,1.9,.58); n_=anc(s_,42,600,-.02)+104; (pild(c,X+w/2-n_/2,Y+h-118,ic,s_,k,zz,False,42) if zz>0 else None)
    etiqueta(c,'Imágenes recreadas',.9*k,60,54)
V.E(t16,t17,'osc',acabada,None,True)
def analisis(c,t):
    k=io(t,t17,t18+.35,.5,.35); q1,q2,q3=a(1000)-.25,a(1008)-.35,a(1018)-.35; z=mu(t-t17-.05,1.4,.7); x,y,w,h=80,96+(1-z)*200,1070,780; tarj(c,x,y,w,h,64,k*cl(z),True,som=.4); orbe(c,x+86,y+88,34*cl(z),t,.2,k); tex(c,'Análisis de la obra',x+146,y+108,56,700,BLA,k*cl(z),-.04); m=es(P(t,q2,.8)); g_=es(P(t,q3,.8))
    for j,(s_,ic,p0,r0,r1) in enumerate((('Material','brick',.60,.74,.60),('Horas','clock',.70,.93,.68),('Viajes','swap',.40,.58,.36))):
        Y=y+214+j*132; e=es(P(t,q1+j*.12,.7)); r_=le(r0,r1,m); bw=620; X=x+330; ico(c,ic,x+56,Y+4,48,AM,k*e,2); tex(c,s_,x+122,Y+46,44,500,BLA,k*e,-.025); caja(c,X,Y,bw,54,27,BLA,.07*k*e); caja(c,X,Y,max(54,bw*r_*e),54,27,mez(0xE5484D,0x2FCB8B,m),k*e); c.drawRect(R(X+bw*p0-2,Y-12,5,78),pin(BLA,.85*k*e)); 
    tex(c,'Lo previsto',x+330+620*.70,y+196,28,400,GRC,k*es(P(t,q1+.3,.5))*(1-g_*.0),-.01,'c')
    gx,gy,gw,gh=x+60,y+640,950,110; g=skia.Path(); g.moveTo(gx,gy+80); g.cubicTo(gx+260,gy+76,gx+380,gy+40,gx+520,gy+30); g.cubicTo(gx+680,gy+16,gx+800,gy-10,gx+gw-60,gy-30); f=es(P(t,q3-.25,.9)); traza(c,g,f,AM,k,12); 
    if f>0: X,Y=en(g,f); halo(c,X,Y,90,AM,.8*k); zz=mu(t-q3-.1,2,.55); u=86*max(.3,zz); dorado(c,X-u/2,Y-u/2,u,u,u*.5,k); ico(c,'euro',X-u*.28,Y-u*.28,u*.56,NEG,k*cl(zz),2.2); tex(c,'Ganar más',gx,gy+20,54,700,BLA,k*sal(P(t,q3,.45)),-.04)
    zz=mu(t-q2+.05,1.9,.6); (tex(c,'Aquí puedes mejorar',gx,gy+20,54,700,VE,k*cl(zz)*(1-es(P(t,q3-.25,.3))),-.04) if zz>0 else None)
V.E(t17,t18,'osc',analisis,None,True)
# ------------------------------------------------ el último ladrillo: enero de 2027
c4=V.cap[3]; t19=c4['a']+.1
LAD=(.1749,.655,.0856,.345)
def nace(c,t):
    k=io(t,t18,t19+.3,.5,.25); q=a(1027)-.35; qe=a(1031)-.25; i=img('img/basis-oscuro.png'); lw=820; lh=lw*i.height()/i.width(); x,y=590-lw/2,le(330,150,es(P(t,qe-.1,.7))); bx=(.0878,.668,.052,.335); e=es(P(t,t18+.05,.7)) # ladrillo verde del logotipo
    fx,fy,fw,fh=LAD; X,Y,ww,hh=x+lw*fx,y+lh*fy,lw*fw,lh*fh; c.save(); c.clipRect(R(X,Y,ww,hh),skia.ClipOp.kDifference,True); pon(c,i,x,y,lw,lh,0,k*e); c.restore(); u=t-q; cae=(1-(max(0,u)/.38)**2)*560 if u<.38 else abs(math.sin((u-.38)*13))*math.exp(-(u-.38)*7)*30
    if u>0: pon(c,i,X,Y-cae,ww,hh,0,k*cl(u*8),(i.width()*fx,i.height()*fy,i.width()*fw,i.height()*fh)); [pulso(c,X+ww/2,Y+hh/2,P(t,q+.38+v*.12,.8),30,300,VEO,.8*k) for v in range(3)]
    z=mu(t-qe,1.4,.66)
    if z>0:
        w,h=440,420; x0,y0=590-w/2,440+(1-z)*500; sombra(c,x0,y0,w,h,56,90,40,.30*k,0x4A3A12); caja(c,x0,y0,w,h,56,BLA,k); f=P(t,a(1032)-.15,.55); cor(c,x0,y0,w,h,56); c.drawRect(R(x0,y0,w,116),pin(0xFF16171A,k)); tex(c,'ENERO' if f>.5 else 'DICIEMBRE',x0+w/2,y0+78,52,700,BLA,k,.02,'c'); tex(c,'2027' if f>.5 else '2026',x0+w/2,y0+314,190,200,NEG,k,-.055,'c')
        if 0<f<1: # la hoja que pasa
            g=math.cos(math.pi*f); hh_=(h-116); c.save(); c.translate(0,y0+116); c.scale(1,max(.001,abs(g))); (caja(c,x0,0,w,hh_,0,mez(0xFFFFFF,0xC9CBD2,1-abs(g)),k)); (tex(c,'2026',x0+w/2,198,190,200,NEG,k*cl(g),-.055,'c') if g>0 else None); c.restore() if g>0 else c.restore()
        c.restore(); [c.drawRRect(rr(x0+100+j*216,y0-24,24,58,12),pin(0xFFB9BCC4,k)) for j in range(2)]
V.E(t18,t19+.2,'cla',nace,'D',True)
# ------------------------------------------------ nadie sobra
t20=c4['b']-.12; t21=b(1246)+.16
def nadie(c,t):
    k=io(t,t20,t21+.35,.4,.35); q=[a(1230)-.25,a(1238)-.2,a(1245)-.15]; zo=mu(t-a(1220)+.1,1.5,.66); f1,f2=es(P(t,q[0]-.1,.7)),es(P(t,q[1]-.1,.7)); f3=es(P(t,q[2]-.1,.7)); ox=590; oy=164; halo(c,590,480,620,VE,.12*k)
    P3=[(330,'casco','Tu arquitecto','técnico'),(850,'calendar','Tu secretaria','')]
    for j,(x,ic,s1,s2) in enumerate(P3):
        z=mu(t-t20-.15-j*.12,1.5,.68); on=es(P(t,q[j]+.1,.4)); em=math.sin(math.pi*P(t,q[j]-.15,.55)); w=440; h=400; X=x-w/2+(26*em if j else -26*em); Y=318+(1-z)*400; tarj(c,X,Y,w,h,58,k*cl(z),True,som=.4); u=150; (dorado if on>.5 else negro)(c,x-u/2+(X-x+w/2),Y+46,u,u,48,k*cl(z)); ico(c,ic,X+w/2-40,Y+81,80,NEG if on>.5 else BLA,k*cl(z),1.6); tex(c,s1,X+w/2,Y+266,46,700,BLA,k*cl(z),-.035,'c'); tex(c,s2,X+w/2,Y+314,40,400,GRC,k*cl(z),-.02,'c') if s2 else None
        v=mu(t-q[j]-.55,2,.55); (sello(c,X+w/2,Y+h+2,'Se queda',v,k,'check',0,42) if v>0 else None); aro_=P(t,q[j]-.05,.8); (c.drawRRect(rr(X-20*aro_,Y-20*aro_,w+40*aro_,h+40*aro_,58+20*aro_),pin(VE,k*(1-aro_),Style=TR,StrokeWidth=6)) if 0<aro_<1 else None)
    for j in range(9): # y el resto del equipo, tampoco
        z=mu(t-q[2]-j*.05,2.,.6); x=590+(j-4)*112; u=88*z
        if z>0: dorado(c,x-u/2,846-u/2,u,u,u*.31,k*cl(z)); ico(c,('hammer','user','roller','user','bolt','user','drop','user','key')[j],x-u*.27,846-u*.27,u*.54,NEG,k*cl(z),2)
    X=le(le(590,330,f1*(1-f2)),850,f2)*(1-f3)+590*f3; Y=oy+10*math.sin(t*2.6); orbe(c,X,Y,76*zo,t,.12+.2*nivel('d3',t),k); 
V.E(t20,t21,'osc',nadie,'D',True)
# ------------------------------------------------ menos papeles, más vida
t22=a(1259)-.2
def tiempo(c,t):
    k=io(t,t21,t22+.4,.5,.35); q0,q=a(1250)-.25,a(1257)-.25; m=.55*su(P(t,q0,2.2))+.45*su(P(t,q-.1,1.1)); cx,cy,r=590,430,290; z=mu(t-t21-.05,1.4,.7); aro(c,cx,cy,r,NEG,.05*k,74); pap=le(.50,.07,m)
    for f0,f1,co in ((0,pap,0xFF3A3B42),(pap,.72,AM),(.72,1.,0xFFD3D4DA)): p=skia.Path(); p.addArc(R(cx-r,cy-r,2*r,2*r),-90+360*f0+3,max(.5,(360*(f1-f0)-6)*cl(z))); c.drawPath(p,pin(co,k*cl(z*2),Style=TR,StrokeWidth=66*min(1,z),StrokeCap=skia.Paint.kButt_Cap))
    for j in range(24): an=math.radians(j*15-90); g=(r-58,r-(78 if j%6==0 else 68)); c.drawLine(cx+math.cos(an)*g[0],cy+math.sin(an)*g[0],cx+math.cos(an)*g[1],cy+math.sin(an)*g[1],pin(NEG,.34*k*cl(z),StrokeWidth=4 if j%6==0 else 2.5,Style=TR,StrokeCap=skia.Paint.kRound_Cap))
    def rot(f,ic,co,al): an=math.radians(-90+360*f); X,Y=cx+math.cos(an)*r,cy+math.sin(an)*r; ico(c,ic,X-23,Y-23,46,co,al,2.3)
    rot(pap/2,'doc',BLA,k*cl(z)*cl((pap-.10)*14)); rot((pap+.72)/2,'heart',NEG,k*cl(z)); rot(.86,'clock',0xFF6E6E76,k*cl(z))
    for j in range(30): # papeles que se van con BASIS
        qq=q0+.05+j*(a(1258)-q0)/30; u=es(P(t,qq,.62)); an=math.radians(-90+360*(le(.44,.10,j/29)+.05*(ruido(j*1.9)-.5))); 
        if 0<u<1: X,Y=le(cx+math.cos(an)*r,cx,u),le(cy+math.sin(an)*r,cy,u); w=(98*(1-.72*u)); al=k*cl(u*8)*(1-cl((u-.82)*6)); c.save(); c.translate(X,Y); c.rotate((ruido(j)-.5)*70*(1-u)+u*120); sombra(c,-w/2,-w*.64,w,w*1.28,9,18,7,.28*al); caja(c,-w/2,-w*.64,w,w*1.28,w*.12,BLA,al); [caja(c,-w*.34,-w*.42+v*w*.24,w*(.68 if v%2==0 else .46),w*.08,3,0xFFC9CAD1,al) for v in range(4)]; c.restore()
    pal=sum(math.exp(-9*abs(t-(q0+.05+j*(a(1258)-q0)/30+.54))) for j in range(30))*.7; orbe(c,cx,cy,82*cl(z),t,.25*min(1.3,pal),k,False)
    p=sal(P(t,q+.12,.45)); tex(c,'Más tiempo',cx,868+(1-p)*30,76,700,NEG,k*p,-.045,'c'); p=sal(P(t,t21+.2,.45))*(1-es(P(t,q,.25))); tex(c,'Menos papeles',cx,868,76,300,NEG,k*p,-.045,'c')
V.E(t21,t22,'cla',tiempo,None,True)
t23=V.fin['a']+.3
def vida(c,t):
    k=io(t,t22,t23,.6,.3); z=mu(t-t22-.02,1.15,.78); p=P(t,t22,6); x,y,w,h=60,92,1116,744; halo(c,590,460,760,0xFFFFB02E,.20*k); c.save(); giro(c,x+w/2,y+h/2,4*(1-z),-14*(1-min(1,z)),0,.90+.10*z,2200); i=img('img/escena-descanso.png'); sombra(c,x,y,w,h,56,110,50,.6*k); pon(c,i,x,y,w,h,56,k*cl(z*1.5),cubre(i,w,h,1.02+.10*p,.32,.55)); c.drawRRect(rr(x+2,y+2,w-4,h-4,54),pin(BLA,.30*k,Style=TR,StrokeWidth=4)); c.restore()
V.E(t22,t23,'osc',vida,None,True); V.llena(a(1267)-.25,.8)
def gana(c,t,r): frase(c,t,a(1267)-.05,V.fin['a']+.1,'Más tiempo para hacer',[('lo que te dé ',300),('la gana',700,AM)],tam=128)
V.nosub.append((a(1267)-.1,V.dur)); V.sobre_=[cobrar,gana]
V.pases=[pase(c1['a'],c1['b'],'',[[('¿Cómo ',300),('funciona?',700)]],'onda'),pase(c2['a'],c2['b'],'',[[('Se acuerda ',300),('de todo',700)]],'onda','neg'),pase(c3['a'],c3['b'],'',[[('Y además, ',300),('el gasto',700)]],'onda'),pase(c4['a'],c4['b'],'',[[('No viene a ',300),('sustituir',700)]],'onda','neg')]
if __name__=='__main__': main(V)
