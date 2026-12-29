# e_e1.py : Ventaja 27 · Controlar la rentabilidad de tus obras con tecnología
from vid import *; from pie2 import *
V=Video('e1'); a,b=V.a,V.b; T0,T1=V.tit['a'],V.tit['b']
V.ap=dict(f='cla',col='ama',cual=26,num=27,ent='lluvia',ico='medir',tit=[[('Controla la',300)],[('rentabilidad',700)],[('de tus obras',300)]],tam=100,tn=a(1)-.15,tl=[a(2)-.12,a(4)-.1,a(5)-.05])
V.ci=dict(l1=[('Sabes si ganas ',300),('cada día',700,AM)],l2='Ventaja 27 de 32',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 27'; V.chips=[(T1+.4,T1+7)]
V.negrita(40,44,46,(50,51),(54,54),57,(69,70),97,101,123,125,(185,186),189,(195,195),198,(210,211),(212,213),218,224,226,(230,231),(233,235),(241,243),(250,252),(254,255),257,(258,262),272,274,276,280,(286,288),(291,292),(296,297),300,307,309,330,334,339,349,357,(360,362),366,(377,378),387,390,(397,398),400); V.corte|={44,51,101,186,193,235,262,276,282,288,309,334,362,381,393}
E_IL=skia.Paint.kRound_Cap; ROJ=0xFFE5484D
# ------------------------------------------------ gancho: la aguja no se decide y la obra acaba sin saberlo
def h1(c,t):
    q2=a(83)-.16; m=es(P(t,q2,.6)); cx,cy=590,le(560,470,m); r=le(340,250,m); fin=a(90)+.02
    v=(.62*math.sin(t*3.1-.6)+.22*math.sin(t*7.3)) if t<q2 else (.30*math.sin(t*9)+.16*math.sin(t*15.3))*(1-P(t,fin,.25)); reloj_aguja(c,cx,cy,r,v)
    if t<q2+.4:
        u=1-es(P(t,q2-.05,.35))
        for s_,w,i,x,co in (('¿Ganando',300,61,112,BLA),('o perdiendo?',700,64,112,AM)): p=sal(P(t,a(i)-.42,.42)); tex(c,s_,x,(800 if i==61 else 908)+(1-p)*50,108,w,co,p*u,-.045,'l',20)
    if m>0:
        f=es(P(t,a(84)-.05,a(90)-a(84)+.12)); x,y,w=112,650,960; p=sal(P(t,q2+.05,.45)); tex(c,'La obra',x+2,y-26,34,500,BLA,p,-.01); tex(c,f'{int(round(100*f))} %',x+w,y-26,34,700,AM,p,-.01,'r'); caja(c,x,y,w,40,20,BLA,.12*p); dorado(c,x,y,max(40,w*f),40,20,p)
        z=mu(t-a(91)+.12,2.,.5); 
        if z>0: e=.6+.4*z; c.save(); c.translate(cx,cy-r*.42); c.scale(e,e); tex(c,'?',0,70,230,700,BLA,cl(z),-.03,'c',30); c.restore()
        X=110
        for s_,w_,i,co in (('No lo ',300,91,BLA),('sé',700,93,AM)): p=sal(P(t,a(i)-.13,.38)); X+=tex(c,s_,X,908+(1-p)*50,130,w_,co,p,-.05,'l',20)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(T1-.6,.6)
# ------------------------------------------------ previsto contra gastado: se va torciendo
t1=a(45)-.25; t2=b(70)+.12
def desvio(c,t):
    k=io(t,t1,t2+.35,.55,.35); q=a(65)-.15; x0,y0,w,h=150,820,880,600; c.save(); giro(c,590,520,6,9-7*P(t,t1,6),0,1+.02*P(t,t1,6),2400); tarj(c,80,130,1010,760,54,k,True)
    tex(c,'Gastos de la obra',130,206,42,700,BLA,k,-.03); n=anc('Ejemplo',22,500,0)+34; caja(c,1050-n,170,n,38,19,BLA,.10*k); tex(c,'Ejemplo',1050-n+17,196,22,500,GRC,k,0)
    for j in range(5): c.drawLine(x0,y0-j*130,x0+w,y0-j*130,pin(BLA,.09*k,StrokeWidth=2,Style=TR))
    f=es(P(t,t1+.3,.9)); g=skia.Path(); g.moveTo(x0,y0-20); g.lineTo(x0+w,y0-400); traza(c,g,f,BLA,.55*k,5,(4,16)); 
    d=es(P(t,q,1.5)); u=P(t,t1+.5,t2-t1-.7); L=[]; N=90
    for i in range(N+1):
        s_=i/N; 
        if s_>u: break
        dv=max(0,s_-.42)/.58; L.append((x0+w*s_,y0-20-380*s_-14*math.sin(s_*19)-(150*dv**1.7)*(1 if t>q-1 else 1)))
    if len(L)>1:
        if d>0 and L[-1][0]>x0+w*.42: # zona del desvío
            Q=[p for p in L if p[0]>=x0+w*.42]; z=skia.Path(); z.moveTo(*Q[0]); [z.lineTo(*p) for p in Q[1:]]; z.lineTo(Q[-1][0],y0-20-380*(Q[-1][0]-x0)/w); z.close(); c.drawPath(z,pin(ROJ,.32*k*d))
        g=skia.Path(); g.moveTo(*L[0]); [g.lineTo(*p) for p in L[1:]]; c.drawPath(g,pin(AM,k,Style=TR,StrokeWidth=9,StrokeCap=E_IL,StrokeJoin=skia.Paint.kRound_Join)); X,Y=L[-1]; halo(c,X,Y,60,AM if d<.5 else ROJ,.6*k); c.drawCircle(X,Y,14,pin(BLA,k))
        z=mu(t-q-.35,2,.55)
        if z>0: n=anc('Se desvía',44,700,-.03)+56; e=.7+.3*z; c.save(); c.translate(X-40,Y-70); c.scale(e,e); sombra(c,-n,-38,n,76,38,40,14,.4*k); caja(c,-n,-38,n,76,38,ROJ,k*cl(z)); tex(c,'Se desvía',-n/2,16,44,700,BLA,k*cl(z),-.03,'c'); c.restore()
    p=sal(P(t,t1+.8,.5)); tex(c,'Previsto',x0+w*.55,y0-20-380*.55+74,32,500,GRC,k*p,-.01); tex(c,'Gastado',x0+20,y0-120,32,700,AM,k*p*cl(1-(u-.5)*9 if u>.5 else 1)*0+k*p,-.01) ; c.restore()
V.E(t1,t2,'osc',desvio,'D',True); V.llena(t2-.05,.75)
# ------------------------------------------------ simplemente hablando
c1=V.cap[0]; t3=a(117)-.2; t4=c1['a']+.1
def hablando(c,t):
    foto(c,'voz',t,t3,t4+.3,1,1.04,1.13,.30,.42); k=io(t,t3+.25,t4+.3,.5,.3); q=a(124)-.15; z=mu(t-t3-.45,1.6,.66); w=640; x,y=112,76+(1-z)*60; tarj(c,x,y,w,120,60,k*cl(z),True); (dorado)(c,x+16,y+16,88,88,44,k*cl(z)); ico(c,'mic',x+37,y+37,46,NEG,k*cl(z),2); onda(c,'e1',t,x+128,y+60,w-170,72,40,k*cl(z)); pulso(c,x+60,y+60,(t*.9)%1,44,96,AM,.7*k*cl(z))
V.E(t3,t4+.3,'foto',hablando,'D',True)
# ------------------------------------------------ cada día, en la visita, tú o tu encargado
t5=c1['b']-.12; t6=b(206)+.12
def diario(c,t):
    k=io(t,t5,t6+.35,.4,.35); D_=['Lunes','Martes','Miércoles','Jueves','Viernes']; q=a(185)-.55; qv=a(189)-.15
    for j,n in enumerate(D_):
        z=mu(t-t5-.08-j*.06,1.6,.7); y=128+j*128
        if z<=0: continue
        X=800+(1-z)*200; tarj(c,X,y,990,108,38,k*cl(z),som=.14); tex(c,n,X+36,y+67,38,700 if t>q+j*.2 else 400,NEG,k*cl(z),-.025); zz=mu(t-q-j*.2,1.8,.62)
        if zz>0:
            w=560*(.6+.4*min(1,zz)); xx=X+990-18-w; (dorado if j==4 or t<q+(j+1)*.2+.2 else dorado)(c,xx,y+16,w,76,38,k*cl(zz)); ico(c,'mic',xx+22,y+34,40,NEG,k*cl(zz),2.1); N=30; [caja(c,xx+84+i*(w-190)/N,y+54-max(4,46*(.25+.75*abs(math.sin(i*1.3+j*2.1))*(.4+.6*ruido(i+j*40))))/2,(w-190)/N*.55,max(4,46*(.25+.75*abs(math.sin(i*1.3+j*2.1))*(.4+.6*ruido(i+j*40)))),5,NEG,k*cl(zz)*(.9 if i/N<(t-q-j*.2)*1.4 else .28)) for i in range(N)]; tex(c,f'0:{[24,31,18,27,22][j]}',xx+w-28,y+64,28,600,NEG,k*cl(zz),0,'r')
    for j,(ic,n,i) in enumerate((('user','Tú',195),('casco','Tu encargado',198))):
        z=mu(t-a(194)+.35-j*.08,1.9,.62); on=cl((t-a(i)+.1)*7)
        if z>0: x=800 if j==0 else 800+anc('Tú',38,700,-.02)+124+22; y=790; n_=anc(n,38,700,-.02)+124; aa=k*cl(z); sombra(c,x,y+(1-z)*40,n_,84,42,40,14,.2*aa); (dorado if on>.5 else negro)(c,x,y+(1-z)*40,n_,84,42,aa); ico(c,ic,x+28,y+(1-z)*40+22,40,NEG if on>.5 else AM,aa,2); tex(c,n,x+84,y+(1-z)*40+55,38,700,NEG if on>.5 else BLA,aa,-.02)
V.E(t5,t6,'cla',diario,'I',True)
# ------------------------------------------------ el parte: lo dices y se apunta solo
t7=c1['b'] and a(208)-.3; t8=V.cap[1]['a']+.1
FI=[('users','Oficiales','2',211),('user','Peón','1',213),('box','Material recibido','',218),('bolt','Electricidad','',224),('brick','Albañilería','',226)]
def parte(c,t):
    k=io(t,t7,t8+.35,.5,.3); z=mu(t-t7-.08,1.6,.68); x,y,w=96,104+(1-z)*-50,980; dorado(c,x,y,w,112,56,k*cl(z)); caja(c,x+14,y+14,84,84,42,NEG,k*cl(z)); ico(c,'mic',x+35,y+35,42,AM,k*cl(z),2.1); onda(c,'e1',t,x+124,y+56,w-170,74,62,k*cl(z),NEG)
    q=t7+.22; z=mu(t-q,1.5,.7); Y=250+(1-z)*120; H_=690; tarj(c,x,Y,w,H_-30,50,k*cl(z),True); tex(c,'Parte de hoy',x+44,Y+72,46,700,BLA,k*cl(z),-.035); n=anc('Ejemplo',22,500,0)+34; caja(c,x+w-n-36,Y+36,n,38,19,BLA,.10*k*cl(z)); tex(c,'Ejemplo',x+w-n-19,Y+62,22,500,GRC,k*cl(z),0)
    for j,(ic,n_,v,i) in enumerate(FI):
        g_=(1-es(P(t,a(i)-.12,.3)))*k*cl(z)
        if g_>0: sb=j>2; X=x+36+(60 if sb else 0); caja(c,X,Y+104+j*84,w-72-(60 if sb else 0),74,26,BLA,(.035+.02*math.sin(t*3-j*.8))*g_); caja(c,X+22,Y+104+j*84+27,(300,220,360,260,240)[j],20,10,BLA,.07*g_)
        zz=mu(t-a(i)+.18,1.9,.6)
        if zz<=0: continue
        sub=j>2; X=x+36+(60 if sub else 0)+(1-zz)*-60; yy=Y+104+(j if j<3 else j)*84; w_=w-72-(60 if sub else 0); br=math.exp(-max(0,t-a(i))*2.4); aa=k*cl(zz); caja(c,X,yy,w_,74,26,mez(0x2C2D33,0xF6B51E,.55*br),aa); ico(c,ic,X+22,yy+17,40,AM if br<.5 else NEG,aa,2); tex(c,n_,X+84,yy+49,36,600,BLA,aa,-.02)
        if v: # oficiales y peón, y mañana una persona menos
            cv=es(P(t,a(233)-.05,.45)) if j==0 else 0; X2=X+w_-60; 
            if cv<=0: tex(c,v,X2,yy+52,46,700,AM,aa,-.02,'c')
            else: cor(c,X2-40,yy+6,80,62); tex(c,'2',X2,yy+52-60*cv,46,700,AM,aa*(1-cv),-.02,'c'); tex(c,'1',X2,yy+52+60*(1-cv),46,700,AM,aa*cv,-.02,'c'); c.restore()
        else: visto(c,X+w_-54,yy+38,15,P(t,a(i)+.05,.35),AM,aa,6)
    zm=mu(t-a(227)+.12,1.8,.6)
    if zm>0: n=anc('Mañana',34,700,-.02)+88; e=.8+.2*zm; X=x+330; yy=Y+36; caja(c,X,yy,n,46,23,AM,k*cl(zm)); ico(c,'calendar',X+16,yy+9,28,NEG,k*cl(zm),2.2); tex(c,'Mañana',X+54,yy+34,30,700,NEG,k*cl(zm),-.02)
    # el coste de la obra se mueve
    qq=a(241)-.15; p=sal(P(t,qq-.25,.45)); yb=Y+H_-126
    if p>0: 
        f=le(.62,.49,es(P(t,qq,.8))); tex(c,'Coste de la obra',x+44,yb+24,34,600,BLA,k*p,-.02); xx=x+360; ww=w-404; caja(c,xx,yb,ww,30,15,BLA,.12*k*p); dorado(c,xx,yb,ww*f,30,15,k*p); X=xx+ww*f; c.drawCircle(X,yb+15,24,pin(BLA,k*p)); c.drawCircle(X,yb+15,10,pin(AM,k*p))
V.E(t7,t8,'osc',parte,'D',True)
# ------------------------------------------------ y tú preguntas
c2=V.cap[1]; t9=c2['b']-.12; t10=b(262)+.16; PR=[(258,'¿Cómo'),(259,'estoy'),(260,'en'),(261,'esta'),(262,'obra?')]
def pregunta(c,t):
    k=io(t,t9,t10+.35,.4,.3); z=mu(t-t9-.1,1.5,.68); q=a(258)-.2; m=es(P(t,q-.1,.5)); x,y=112,le(330,300,m); w,h=940,le(150,330,m); tarj(c,x,y+(1-z)*90,w,h,64,k*cl(z),som=.24); 
    L=[('Eso queda ',300),('registrado',700)]; X=x+2
    for s_,w_ in L: X+=tex(c,s_,X,y-54,62,w_,NEG,k*sal(P(t,a(250)-.15,.5)),-.035)
    if m<1: onda(c,'e1',t,x+170,y+75+(1-z)*90,w-220,84,56,k*cl(z)*(1-m))
    X=x+60; Y=y+128
    for i,s_ in PR:
        p=sal(P(t,a(i)-.1,.34)); neg=i in(259,262); n=anc(s_,92,700 if neg else 300,-.04)
        if X+n>x+w-60: X=x+60; Y+=104
        tex(c,s_,X,Y+(1-p)*36,92,700 if neg else 300,NEG,k*p*m,-.04); X+=n+26
    r=62+8*nivel('e1',t); cx,cy=x+w-92,y+h-76+(1-z)*90; pulso(c,cx,cy,(t*1.1)%1,50,120,AM,.8*k); dorado(c,cx-r,cy-r,2*r,2*r,r,k*cl(z)); ico(c,'mic',cx-30,cy-30,60,NEG,k*cl(z),2)
V.E(t9,t10,'cla',pregunta,'D',True); V.nosub.append((a(258)-.12,t10+.05))
# ------------------------------------------------ y te contesta: el tablero de la obra
t11=b(297)+.18
def tablero(c,t):
    k=io(t,t10,t11+.35,.5,.35); c.save(); giro(c,590,520,5,-8+6*P(t,t10,9),0,1.0+.015*P(t,t10,9),2600); x0,y0=84,100; W1,H1=486,300
    def caj(j,q,x,y,w,h): 
        z=mu(t-q,1.6,.68); 
        if z<=0: return None
        aa=k*cl(z*1.3); Y=y+(1-z)*90; tarj(c,x,Y,w,h,44,aa,True); br=math.exp(-max(0,t-q-.1)*1.6); c.drawRRect(rr(x+2,Y+2,w-4,h-4,42),pin(AM,.9*br*aa,Style=TR,StrokeWidth=4)); return x,Y,aa
    for j,(x,y,w,h,q) in enumerate(((x0,y0,W1,H1,a(271)-.25),(x0+W1+24,y0,W1,H1,a(276)-.3),(x0,y0+H1+24,W1,200,a(280)-.35),(x0+W1+24,y0+H1+24,W1,200,a(286)-.4),(x0,y0+H1+248,2*W1+24,232,a(291)-.35))):
        g_=1-es(P(t,q+.05,.35)); lat=.5+.5*math.sin(t*3.2-j*.7)
        if g_>0: z=sal(P(t,t10+.12+j*.06,.5)); caja(c,x,y,w,h,44,BLA,(.045+.03*lat)*k*g_*z,BLA,1.6,2); [caja(c,x+36,y+h/2-26+u*34,(w*.42,w*.26)[u],14,7,BLA,(.06+.05*lat)*k*g_*z) for u in(0,1)]
    for j,(n,i,f) in enumerate((('Materiales',274,.62),('Personal',276,.48))):
        r=caj(j,a(i)-.3 if j else a(271)-.25,x0+j*(W1+24),y0,W1,H1)
        if r: x,y,aa=r; u=es(P(t,a(i)-.15,.9))*f; anillo(c,x+140,y+150,86,u,26,aa,True); tex(c,f'{int(round(u*100))}%',x+140,y+166,46,700,BLA,aa,-.03,'c'); tex(c,'Gastado en',x+264,y+140,30,400,GRC,aa,-.01); tex(c,n,x+264,y+182,38,700,BLA,aa,-.03)
    r=caj(2,a(280)-.35,x0,y0+H1+24,W1,200)
    if r: x,y,aa=r; u=es(P(t,a(280)-.1,.8)); tex(c,'Falta por acabar',x+36,y+66,32,500,BLA,aa,-.02); tex(c,'35%',x+W1-36,y+70,46,700,AM,aa,-.03,'r'); caja(c,x+36,y+118,W1-72,30,15,BLA,.12*aa); dorado(c,x+36,y+118,(W1-72)*.65*u,30,15,aa)
    r=caj(3,a(286)-.4,x0+W1+24,y0+H1+24,W1,200)
    if r:
        x,y,aa=r; tex(c,'Plazo',x+36,y+66,32,500,BLA,aa,-.02); z=mu(t-a(288)+.05,2,.55); n=anc('Al día',34,700,-.02)+84; X=x+W1-36-n; caja(c,X,y+34,n,52,26,mez(0x3A3B42,0xF6B51E,cl(z)),aa); (visto(c,X+32,y+60,11,cl(z),NEG,aa,5) if z>0 else None); tex(c,'Al día' if z>.3 else '…',X+58,y+72,34,700,NEG if z>.3 else BLA,aa,-.02)
        for u in range(12): on=u<8; caja(c,x+36+u*(W1-72)/12,y+118,(W1-72)/12-8,30,9,AM if on else BLA,aa*(1 if on else .13)*cl((t-a(286)+.3)*6-u*.3))
    r=caj(4,a(291)-.35,x0,y0+H1+248,2*W1+24,232)
    if r:
        x,y,aa=r; tex(c,'Beneficio esperado',x+36,y+70,38,700,BLA,aa,-.03); tex(c,'si sigues así',x+36,y+112,30,400,GRC,aa*sal(P(t,a(295)-.1,.4)),-.01); u=es(P(t,a(291)-.1,1.5)); g=skia.Path(); g.moveTo(x+420,y+178); g.cubicTo(x+560,y+176,x+600,y+110,x+720,y+112); g.cubicTo(x+820,y+114,x+840,y+48,x+950,y+44); s2=skia.Path(); me=skia.PathMeasure(g,False); me.getSegment(0,me.getLength()*u,s2,True); X,Y=en(g,u); s2.lineTo(X,y+232); s2.lineTo(x+420,y+232); s2.close(); cor(c,x,y,2*W1+24,232,44); c.drawPath(s2,skia.Paint(AntiAlias=True,Alphaf=aa,Shader=lin(0,y+40,0,y+232,[rgb(AM,.42),rgb(AM,0)]))); c.restore(); traza(c,g,u,AM,aa,8); halo(c,X,Y,46,AM,.7*aa); c.drawCircle(X,Y,11,pin(BLA,aa))
    n=anc('Ejemplo',22,500,0)+34; caja(c,x0+2*W1+24-n,y0-54,n,38,19,BLA,.10*k); tex(c,'Ejemplo',x0+2*W1+24-n+17,y0-28,22,500,GRC,k,0); c.restore()
V.E(t10,t11,'osc',tablero,None,True)
# ------------------------------------------------ y la próxima, mejor: los tiempos se acortan
t12=b(309)+.12
def mejora(c,t):
    k=io(t,t11,t12+.35,.45,.35); q=a(307)-.25; u=es(P(t,q,.9)); T_=['Demolición','Fontanería','Alicatado','Remates']; L0=[(0,.22),(.22,.26),(.48,.34),(.82,.18)]; L1=[(0,.17),(.17,.19),(.36,.25),(.61,.12)]; x,y,w=112,190,960
    tarj(c,x-24,y-90,w+48,700,52,k,som=.22); tex(c,'Esta obra' if u<.5 else 'La próxima',x+16,y-18,50,700,NEG,k*abs(2*u-1),-.035)
    for j,n in enumerate(T_):
        z=mu(t-t11-.15-j*.07,1.7,.68); yy=y+60+j*128; tex(c,n,x+16,yy+18,30,500,GRI,k*cl(z),-.01); X0,X1=(le(L0[j][i],L1[j][i],u) for i in(0,1)); caja(c,x+16,yy+34,w-32,56,28,NEG,.06*k); W0=max(56,(w-32)*L0[j][1]*cl(z)); 
        if u>0: caja(c,x+16+(w-32)*L0[j][0],yy+34,(w-32)*L0[j][1],56,28,NEG,.10*k)
        dorado(c,x+16+(w-32)*X0,yy+34,max(56,(w-32)*X1*cl(z)),56,28,k*cl(z))
    if u>0: X=x+16+(w-32)*(le(1.,.73,u)); c.drawLine(X,y+52,X,y+590,pin(NEG,.8*k*u,StrokeWidth=4,Style=TR)); z=mu(t-q-.55,2,.55); (pild(c,X+18-150,y-66,'clock','Más rápido',k,z,True,32) if z>0 else None)
V.E(t11,t12,'cla',mejora,None,True)
# ------------------------------------------------ un dolor de muchos
t13=b(343)+.1
def dolor(c,t): foto(c,'exceso',t,t12,t13+.4,1,1.02,1.14,.35,.5)
V.E(t12,t13,'foto',dolor,None,True); V.llena(t13-.05,.75)
# ------------------------------------------------ toda la tecnología alrededor del club
c3=V.cap[2]; t14=c3['b']-.12; t15=b(368)+.12; TEC=['mic','camera','doc','medir','chat','spark','calendar','euro','layers','eye','bolt','phone']
def orbita(c,t):
    k=io(t,t14,t15+.35,.45,.35); cx,cy=600,500; q=t14+.12; ab=es(P(t,a(366)-.3,.9)); O=[]
    for j,ic in enumerate(TEC):
        an=j/12*2*math.pi*(1)+t*.55; r=(430 if j%2 else 300)*(1.9-.9*sal(P(t,q+j*.05,.9)))*(1-.05*ab)*1.06; x,y,zz=math.cos(an)*r,math.sin(an)*r*.42,math.sin(an); O.append((zz,cx+x,cy+y+(-40 if j%2 else 30),ic,j,sal(P(t,q+j*.05,.6))))
    for r in(300,430): c.save(); c.translate(cx,cy+(-40 if r>400 else 30)); c.scale(1,.42); aro(c,0,0,r*(1-.05*ab)*1.06,BLA,.12*k,3); c.restore()
    O.sort(); 
    def nucleo(): z=mu(t-t14-.1,1.6,.66); w=230*max(.01,z)*(1+.03*math.sin(t*3)); halo(c,cx,cy,330,AM,.42*k); negro(c,cx-w/2,cy-w/2,w,w,w*.29,k); emblema(c,cx,cy,132*z,k)
    pint=False
    for zz,x,y,ic,j,p in O:
        if zz>0 and not pint: nucleo(); pint=True
        w=(104+26*zz)*p
        if w>2: nodo(c,x,y,w,ic,1,k*p*(.62+.38*(zz+1)/2),j%3==0,True)
    if not pint: nucleo()
V.E(t14,t15,'osc',orbita,'D',True)
# ------------------------------------------------ fuera papeles: se los traga el móvil
t16=b(387)+.2
def papeles(c,t):
    k=io(t,t15,t16+.35,.45,.35); q=a(382)-.35; mx,my=470,110; z=mu(t-t15-.2,1.5,.7)
    def dentro(c_,x,y,w,h,al): c_.drawPaint(pin(0xFF141416,al)); n=int(26*P(t,q,1.5)); emblema(c_,x+w/2,y+h*.30,86,al); tex(c_,'Todo aquí',x+w/2,y+h*.50,44,700,BLA,al,-.03,'c'); tex(c_,f'{n} documentos',x+w/2,y+h*.56,26,400,GRC,al*cl(n),-.01,'c'); caja(c_,x+w*.18,y+h*.64,w*.64,14,7,BLA,.14*al); dorado(c_,x+w*.18,y+h*.64,max(14,w*.64*P(t,q,1.5)),14,7,al)
    r=lambda j:ruido(j*5.3); A=[(120+900*r(j),100+640*r(j+50),-28+56*r(j+90),j) for j in range(26)]
    movil(c,mx,my+(1-z)*760,800,dentro,k,3,-8+5*P(t,t15,5),0)
    for x,y,rot,j in A:
        ent_=mu(t-t15-.02-.012*j,1.6,.7); f=ent(P(t,q+j*.045,.55)); e=le(1,.06,f); X,Y=le(x,mx+195,f),le(y,my+330,f)-math.sin(math.pi*f)*60
        if ent_<=0 or f>=1: continue
        c.save(); c.translate(X,Y+(1-ent_)*-500); c.rotate(rot+f*160*(1 if j%2 else -1)); c.scale(e,e); al=k*cl(ent_*2)*(1-.6*f); sombra(c,-95,-125,190,250,14,30,12,.22*al); caja(c,-95,-125,190,250,14,[BLA,0xFFF7F3E6,0xFFFFFFFF][j%3],al); caja(c,-70,-96,96,14,7,NEG if j%4 else AM,.75*al); [caja(c,-70,-62+u*24,(140,118,140,92,126,70)[u],8,4,NEG,.14*al) for u in range(6)]; c.restore()
V.E(t15,t16,'cla',papeles,None,True); V.llena(t16-.05,.8)
def fr(c,t,r): frase(c,t,a(394)-.05,V.fin['a']+.1,'Para que ganemos',[('más tiempo ',700,AM),('para nosotros',300)])
V.sobre_=[fr]; V.nosub.append((a(394)-.08,V.dur))
V.pases=[pase(c1['a'],c1['b'],'',[[('Se lo ',300),('cuentas',700)]],'tres'),pase(c2['a'],c2['b'],'',[[('Y luego ',300),('preguntas',700)]],'tres','neg'),pase(c3['a'],c3['b'],'',[[('Menos papel,',300)],[('más tiempo',700)]],'tres')]
if __name__=='__main__': main(V)
