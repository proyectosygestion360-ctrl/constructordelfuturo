# e_p1.py : Ventaja 1 · Parte 1 · Qué es
from vid import *; from pie import *
V=Video('p1'); a,b=V.a,V.b
V.ap=dict(f='osc',col='ama',cual=0,num=1,tit=[[('Equilibrar la',300)],[('carga de trabajo',700)]],pie='Parte 1 de 3 · Qué es',partes=(1,3),tam=106)
V.ci=dict(l1=[('Siguiente: ',300),('Cómo funciona',700,AM)],l2='Ventaja 1 · Parte 2 de 3',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 1 · Parte 1 de 3'; V.chips=[(V.tit['b']+.5,V.tit['b']+8)]
V.negrita(2,6,18,27,32,(45,45),(49,49),(52,52),58,66,(99,100),111,113,124,138,(139,141),(152,154),171,(176,178),(181,182),199,206,207,(216,220),230,240,247,262,272,273,284,296,299,303,(333,337),(354,355),(369,371),(380,383),(387,387),403,408,412,(415,416),435,440,448,460,(461,465),493,495,502,(509,511))
T0=V.tit['a']
# --- gancho: una torre de 40 presupuestos
def h1(c,t):
    k=1.; q2=a(480)-.12; pr=es(P(t,q2,.5)); n=int(round(40*es(P(t,.1,1.35)))); bam=(1.5*math.sin((t-q2)*4.4)*(1+.3*(t-q2))+.95)*cl((t-q2)*1.4) if t>q2 else 0
    # torre de hojas
    bx,by=806+44*pr,905; N=40; vis=40*es(P(t,.05,1.5))
    for j in range(N):
        z=cl(vis-j)
        if z<=0: continue
        f=j/N; ox=bam*f*f*62+(ruido(j)-.5)*22; y=by-j*15.4-(1-sal(z))*260; rot=-32+(ruido(j+40)-.5)*13+bam*f*2; c.save(); giro(c,bx+ox,y,61,0,rot,1,2600); al=k*cl(z*2)
        if j==0: sombra(c,bx+ox-150,y-190,300,380,24,120,40,.6*al)
        ult=j>=int(vis)-1 or j==N-1; col=0xFFF7B51E if j%8==7 else mez(0xD9D9DE,0xFFFFFF,ruido(j+9)); c.drawRRect(rr(bx+ox-150,y-190+7,300,380,22),pin(0xFF6E6E74 if j%8!=7 else 0xFFB57F08,al)); c.drawRRect(rr(bx+ox-150,y-190,300,380,22),pin(col,al))
        if ult:
            tex(c,'Presupuesto',bx+ox-118,y-126,34,700,NEG,al,-.02); [caja(c,bx+ox-118,y-92+u*34,[210,236,180,220][u],10,5,NEG,.13*al) for u in range(4)]; caja(c,bx+ox-118,y+86,190,62,31,AM if j%8!=7 else NEG,al); tex(c,'Aceptado',bx+ox-90,y+128,30,700,NEG if j%8!=7 else BLA,al,-.02)
        c.restore()
    u=k*(1-pr); dy=-pr*60; z=sal(P(t,.02,.45)); tex(c,'MÁS DE',118,236+dy,24,600,GRC,u*z,.09); tex(c,str(n),98,500+dy+(1-z)*60,330,200,AM,u*z,-.055)
    for s_,w,i,x in (('presupuestos',300,478,116),('aceptados',700,479,116)): p=sal(P(t,a(i)-.1,.42)); tex(c,s_,x,(590 if i==478 else 662)+dy+(1-p)*40,66,w,BLA,u*p,-.035)
    for j,(L,i) in enumerate((([('No sé ',300)],480),([('cómo los',300)],482),([('voy a hacer.',700)],484))):
        p=sal(P(t,a(i)-.12,.45)); X=112
        for s_,w in L: X+=tex(c,s_,X,430+j*102+(1-p)*56,95,w,BLA if w<500 else AM,k*p,-.045)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(V.tit['b']-.6,.6)
# --- 4, 16, 30 y una más
t1=a(39)-.35; t2=b(66)+.25
def crece(c,t):
    k=io(t,t1,t2+.4,.5,.35); q4,q16,q30,qn=a(45)-.12,a(49)-.15,a(52)-.12,a(57)-.12
    v=4*es(P(t,q4,.3))+12*es(P(t,q16,.6))+14*es(P(t,q30,.6))+es(P(t,qn,.35)); n=int(round(v)); tx=str(min(30,n)); y=430
    if t<q4+.3: z=sal(P(t,t1+.3,.5))*(1-P(t,q4-.05,.1)); tex(c,'EMPECÉ CON',116,y-300*.82,23,600,GRC,z,.09)
    x=numero(c,t,q4-.02,t2+.4,'EMPECÉ CON' if t<q16 else 'YA SON' if t<qn else 'Y HOY, UNA MÁS',max(1,int(tx)),'ventajas' if n>1 else '',None,y=y,tam=300); z=mu(t-qn,1.8,.6)
    if z>0: tex(c,'+1',112+anc('30',300,200,-.05)+30,y-150+(1-z)*60,110,700,BLA,k*cl(z),-.04)
    q=a(64)-.1
    for j in range(40):
        f,co=divmod(j,8); X=116+co*122; Y=520+f*(96); on=cl(v-j); s_=mu(t-t1-.15-(co+f)*.03,1.9,.7) if j<32 else 0
        if j==30 and t<qn: caja(c,X,Y,100,76,22,0xFF2A2B30,k*cl(s_),BLA,.10,1.5); continue
        if j==30: cae=mu(t-qn,1.6,.58); Y-=(1-cae)*420; on=cl((t-qn)*8)
        if j>=32: continue
        if j==31: on=0
        al=k*cl(s_); lat=.06*math.sin(t*3-j*.5) if t>q else 0
        caja(c,X,Y,100,76,22,0x2A2B30|0xFF000000,al,BLA,.10+(.22*cl((t-q)*2)*(j==31)),1.5)
        if on>0: e=.7+.3*sal(on); sombra(c,X,Y,100,76,22,26,8,.25*on*al,0x6A4800); dorado(c,X+50-50*e,Y+38-38*e,100*e,76*e,22*e,al*on)
V.E(t1,t2,'osc',crece,'D',True)
# --- cliente contento
t3=a(82)-.15; t4=b(118)+.05
t3b=a(104)-.15
V.E(t2,t3b,'foto',lambda c,t:foto(c,'cliente',t,t2,t3b+.4,1,1.14,1.02,.35,.45),None,True)
V.E(t3b,t4,'foto',lambda c,t:foto(c,'orgulloso',t,t3b,t4+.4,1,1.20,1.34,.06,.40),None,True)
# --- cien por cien → boca a boca
t5=b(154)+.12
def cien(c,t):
    k=io(t,t4,t5+.3,.5,.35); f=su(P(t,t4+.35,b(141)-t4-.45)); qb=a(143)-.05; m=es(P(t,qb,.7)); cx,cy=le(630,630,m),le(430,250,m); r_=le(232,64,m)
    red=[(0,-1)]+[(j,0) for j in range(-1,2)]+[(j,1) for j in range(-3,4)]
    # red de recomendaciones
    pos=lambda j,n: (cx+(j)*[0,300,150][n],[250,500,740][n]); L0=[(0,0)]; L1=[(-1,1),(0,1),(1,1)]; L2=[(j,2) for j in range(-3,4)]
    def nodo(p,z,n):
        if z<=0: return
        x,y=p; w=[128,96,76][n]*z; sombra(c,x-w/2,y-w/2,w,w,w*.32,36,14,.22*k,0x5A4310); negro(c,x-w/2,y-w/2,w,w,w*.32,k*cl(z)); ico(c,'user',x-w*.27,y-w*.27,w*.54,AM,k*cl(z),1.8)
    def linea(p,q_,z):
        if z<=0: return
        P0,P1=pos(*p),pos(*q_); g=skia.Path(); g.moveTo(*P0); my=(P0[1]+P1[1])/2; g.cubicTo(P0[0],my,P1[0],my,P1[0],P1[1]); me=skia.PathMeasure(g,False); d=skia.Path(); me.getSegment(0,me.getLength()*z,d,True); c.drawPath(d,pin(0xFFD9A019,k*.9,Style=skia.Paint.kStroke_Style,StrokeWidth=4,StrokeCap=skia.Paint.kRound_Cap))
    if m>0:
        q1,q2=a(145)-.05,a(151)-.05
        for j,p in enumerate(L1): linea((0,0),p,es(P(t,q1+j*.06,.4)))
        for j,p in enumerate(L2): linea(L1[min(2,max(0,round((p[0]+3)/2.5)))],p,es(P(t,q2+j*.05,.4)))
        for j,p in enumerate(L1): nodo(pos(*p),mu(t-q1-.28-j*.06,1.9,.62),1)
        for j,p in enumerate(L2): nodo(pos(*p),mu(t-q2-.28-j*.05,1.9,.62),2)
    if m<1:
        al=k*(1-m); c.drawCircle(cx,cy,r_,pin(NEG,.07*al,Style=skia.Paint.kStroke_Style,StrokeWidth=34)); p=skia.Path(); p.addArc(R(cx-r_,cy-r_,2*r_,2*r_),-90,359.9*f)
        if f>0: c.drawPath(p,skia.Paint(AntiAlias=True,Alphaf=al,Style=skia.Paint.kStroke_Style,StrokeWidth=34,StrokeCap=skia.Paint.kRound_Cap,Shader=lin(cx-r_,cy-r_,cx+r_,cy+r_,[0xFFFFD04A,0xFFEFA60A])))
        tex(c,f'{int(round(100*f))}',cx-18,cy+58,170,200,NEG,al,-.05,'c'); tex(c,'%',cx+anc(f'{int(round(100*f))}',170,200,-.05)/2-6,cy+58,64,300,NEG,al,0); z=sal(P(t,a(138)-.1,.45)); X=cx-(anc('Cliente ',58,300,-.03)+anc('satisfecho',58,700,-.03))/2; X+=tex(c,'Cliente ',X,cy+360+(1-z)*36,58,300,NEG,al*z,-.03); tex(c,'satisfecho',X,cy+360+(1-z)*36,58,700,NEG,al*z,-.03)
    if m>0: nodo(pos(0,0),cl(m*1.2),0)
V.E(t4,t5,'cla',cien,None,True); V.llena(t5-.05,.8)
# --- muchísimo / no tanto (dos agendas con bloques)
t6=a(179)-.3; t7=b(185)+.25
def columnas(c,t,al,A,B,nA=9,nB=2,eq=0.,ti=True,vuelo=None): # dos torres de bloques
    for x,n,nom in ((230,A,'Muchos'),(690,B,'Otros')):
        caja(c,x,820,340,10,5,NEG if not V.osc(t) else BLA,.16*al)
V_ICO=['home','drop','bolt','brick','roller','tiles','window','pool','roof','plank','key','beam']
def torre(c,x,n,al,t0,t,yb=806,an=340,h=62,paso=.09,desde=0):
    for j in range(int(math.ceil(n))):
        z=mu(t-t0-j*paso,1.9,.72)
        if z<=0: continue
        y=yb-(j+1)*(h+8)-(1-z)*300; bloque(c,x+(ruido(j+x)-.5)*12*(j>5),y,an,h,al*cl(z*1.5),0,V_ICO[(j+desde)%12])
def dos(c,t):
    k=io(t,t6,t7+.35,.5,.35); q1,q2=a(181)-.35,a(183)-.05
    for x in (130,690): caja(c,x,812,440,10,5,NEG,.13*k)
    torre(c,180,9,k,q1,t,804); torre(c,740,1,k,q2+.15,t,804,desde=5)
    for s_,s2,x,i in (('Muchos','muchísimo trabajo',130,179),('Otros','no tanto',690,183)): p=sal(P(t,a(i)-.1,.45)); X=x+(1-p)*-30; n=tex(c,s_+': ',X,872,38,400,GRI,k*p,-.02); tex(c,s2,X+n,872,38,700,NEG,k*p,-.02)
V.E(t6,t7,'cla',dos,'D',False); V.llena(t7,.8)
# --- equilibrar: los bloques pasan de una torre a la otra y el nivel se centra
c1=V.cap[0]; t8=c1['b']-.1; t9=b(220)+.35
def nivel(c,t):
    k=io(t,t8,t9+.35,.45,.3); q=a(216)-.25; h=56; mv=4; yb=850
    p=[es(P(t,q+.0+j*.17,.62)) for j in range(mv)]; dif=sum(p)/mv
    for x in (150,690): caja(c,x-10,yb+8,420,9,4,BLA,.16*k)
    for j in range(9):
        if j>=9-mv:
            u=p[8-j]; y0=yb-(j+1)*(h+8); jj=1+(8-j); y1=yb-(jj+1)*(h+8)+0; X=le(170,710,u); Y=le(y0,y1,u)-math.sin(math.pi*u)*150; c.save(); c.translate(X+180,Y+h/2); c.rotate(math.sin(math.pi*u)*8); c.translate(-X-180,-Y-h/2); bloque(c,X,Y,360,h,k,0,V_ICO[j]); c.restore()
        else: bloque(c,170,yb-(j+1)*(h+8),360,h,k*cl((t-t8)*4),0,V_ICO[j])
    bloque(c,710,yb-(h+8),360,h,k,0,V_ICO[10])
    # el nivel
    inc=le(-9,0,dif)+(2.2*math.sin((t-q-1.2)*9)*math.exp(-(t-q-1.2)*3.2) if t>q+1.2 else 0); cy=196; ok=cl((t-q-1.35)*4); c.save(); c.translate(630,cy); c.rotate(inc); sombra(c,-430,-38,860,76,38,60,24,.45*k); dorado(c,-430,-38,860,76,38,k); caja(c,-120,-25,240,50,25,0xFFF7F0C0,k); c.drawRRect(rr(-120,-25,240,50,25),skia.Paint(AntiAlias=True,Alphaf=k,Shader=lin(0,-25,0,25,[0xFFE9F58A,0xFFB6CF3A,0xFFD9EE6E],[0,.6,1])))
    bxx=-inc*8.2; caja(c,bxx-34,-17,68,34,17,0xFFFBFFE0,.95*k); [c.drawRect(R(s_*42-1.5,-25,3,50),pin(NEG,.75*k)) for s_ in(-1,1)]; c.restore()
    if ok>0: tex(c,'Equilibrado',630,cy+100,44,700,BLA,k*ok,-.02,'c')
V.E(t8,t9,'osc',nivel,'D',True)
# --- dos ejemplos: dos fichas… y luego una fila que no se acaba
t10=V.cap[1]['a']+.1
def ejemplos(c,t):
    k=1-es(P(t,t10-.0,.3)); q1,q2,q3=a(236)-.15,a(242)-.15,a(257)-.1; m=es(P(t,q3,.8)); des=m*250+max(0,t-q3-.5)*64
    F=[('c_alex',q1),('c_lleno',q2),('g4',q3),('g9',q3+.05),('g7',q3+.1),('g11',q3+.15)]
    for j,(q,n) in enumerate(((q1,'c_alex'),(q2,'c_lleno'))): # las dos fichas esperan su sitio desde que dice «dos ejemplos»
        e_=sal(P(t,a(229)-.15+j*.14,.6)); g_=e_*(1-cl(mu(t-q,1.5,.68)*1.3))*k; h=430*MED[('ui_e',n)][3]/MED[('ui_e',n)][2]
        if g_>.01: caja(c,170+j*490,206+(1-e_)*60,430,h,44,BLA,(.52+.12*math.sin(t*3-j*1.2))*g_,NEG,.10); caja(c,174+j*490,206-62+(1-e_)*60,150+j*110,26,13,NEG,.08*g_)
    for j,(n,q) in enumerate(F):
        z=mu(t-q,1.5,.68); w=le(430,322,m)
        if z<=0: continue
        X=le(170+j*490,130+j*346,m)-des*m+(1-m)*0; Y=206+m*44+(1-z)*(340 if j<2 else 0); X+=(1-z)*(0 if j<2 else 420); ui(c,'ui_e',n,X,Y,w,cl(z)*k,1,0,(1-z)*(24 if j==0 else -24))
        if j<2:
            zz=mu(t-q-.25,2,.55); p0=(X+4,Y-34); tex(c,'Yo' if j==0 else 'Un compañero',p0[0],p0[1],40,700,NEG,k*cl(zz)*(1-m),-.025)
V.E(t9,t10+.3,'cla',ejemplos,None,True)
# --- el caso de Alex
c2=V.cap[1]; V.llena(c2['b']-.7,.5)
t11=a(285)-.3; t12=b(303)+.2
AV=[('Cambio de bañera','Palma'),('Reforma de cocina','Inca'),('Baño completo','Manacor'),('Plato de ducha','Llucmajor'),('Reforma integral','Calvià'),('Cambio de bañera','Alcúdia'),('Baño completo','Sóller')]
def movil(c,t):
    k=io(t,t11,t12+.4,.4,.35); z=mu(t-t11-.05,1.35,.78); x,y,w,h=1000,58+(1-z)*700,404,820; al=k*cl(z*1.5); c.save(); giro(c,x+w/2,y+h/2,3,-9+4*P(t,t11,6),0); sombra(c,x,y,w,h,74,110,50,.6*al); caja(c,x,y,w,h,74,0xFF0B0B0D,al); c.drawRRect(rr(x+1.5,y+1.5,w-3,h-3,72),pin(BLA,.22*al,Style=skia.Paint.kStroke_Style,StrokeWidth=3)); c.save(); c.clipRRect(rr(x+13,y+13,w-26,h-26,62),skia.ClipOp.kIntersect,True); c.drawPaint(skia.Paint(Alphaf=al,Shader=lin(x,y,x+w,y+h,[0xFF35322C,0xFF17181C,0xFF3E2E08],[0,.55,1]))); tex(c,'9:41',x+w/2,y+168,92,300,BLA,al,-.04,'c'); caja(c,x+w/2-62,y+30,124,36,18,0xFF000000,al)
    n=0
    for j,(s1,s2) in enumerate(AV):
        q=t11+.75+j*.62*(1-.05*j); u=mu(t-q,1.7,.7)
        if u<=0: continue
        n=j+1; Y=y+214+sum(98*sal(P(t,t11+.75+m*.62*(1-.05*m),.4)) for m in range(j+1,len(AV)))+(1-u)*-70; e=.85+.15*u; aa=al*cl(u)*cl((y+h-120-Y)/50); X=x+28; W_=w-56
        if aa<=0: continue
        c.save(); c.translate(X+W_/2,Y+44); c.scale(e,e); c.translate(-X-W_/2,-Y-44); caja(c,X,Y,W_,88,28,BLA,.93*aa); dorado(c,X+14,Y+15,58,58,18,aa); ico(c,'chat',X+27,Y+28,32,NEG,aa,2); tex(c,'Nueva solicitud',X+88,Y+38,24,700,NEG,aa,-.02); tex(c,f'{s1} · {s2}',X+88,Y+67,21,400,GRI,aa,-.01); c.restore()
    c.restore(); c.restore()
    if n: u=mu(t-t11-.75-(n-1)*.62*(1-.05*(n-1)),2.4,.5); e=.86+.14*u; c.save(); c.translate(x+w-6,y+26); c.scale(e,e); sombra(c,-48,-40,96,80,40,30,10,.4*al); dorado(c,-48,-40,96,80,40,al); tex(c,str(n),0,18,50,700,NEG,al,-.03,'c'); c.restore()
    X=1500; 
    for j,(s_,w_,i) in enumerate((('Muchísima',700,302),('gente',300,303))): p=sal(P(t,a(i)-.1,.45)); tex(c,s_,X-36,440+j*84+(1-p)*40,72,w_,BLA if j else AM,k*p,-.04)
V.E(t11,t12,'osc',movil,'I',True)
# --- 15 obras, 3 personas
t13=a(376)-.2; q50=a(369)-.15
def obras(c,t):
    k=io(t,t12,t13+.35,.5,.35); q3=a(352)-.1; m=es(P(t,q3,.6)); x0=800
    if m<1:
        u=k*(1-m); n=int(round(15*es(P(t,a(332)-.05,1.25)))); z=sal(P(t,t12+.05,.5)); tex(c,'EN MARCHA',x0+4,200,24,600,GRI,u*z,.09); w_=tex(c,str(n),x0-10,430,290,200,NEG,u*z,-.055); tex(c,'obras',x0+w_+20,430,76,300,NEG,u*z,-.03)
        for j in range(15):
            f,co=divmod(j,5); X=x0+co*190; Y=500+f*138; zz=mu(t-a(332)-.05-j*.07,1.9,.66)
            if zz>0: e=.6+.4*zz; w=160*e; sombra(c,X+80-w/2,Y+58-58*e,w,116*e,30*e,26,10,.16*u*cl(zz),0x5A4310); caja(c,X+80-w/2,Y+58-58*e,w,116*e,30*e,BLA,u*cl(zz)); ico(c,['crane','home','roof','window','tiles'][j%5],X+80-28*e,Y+58-28*e,56*e,0xFFB98200,u*cl(zz),1.7)
    if m>0:
        u=k*m; f=es(P(t,q50,.5)); fu=es(P(t,a(373)-.1,.9)); z=sal(P(t,q3,.5)); tex(c,'A MI LADO',x0+4,200,24,600,GRI,u*z*(1-f),.09); tex(c,'ANTES',x0+4,200,24,600,GRI,u*f*(1-fu),.09); tex(c,'HOY',x0+4,200,24,600,GRI,u*fu,.09); nn=3 if f<=0 else int(round(le(3,50,f))) if fu<=0 else int(round(le(50,3,fu))); w_=tex(c,str(nn),x0-10,430,290,200,NEG,u*z,-.055); tex(c,'personas',x0+w_+20,430,76,300,NEG,u*z,-.03)
        g=1-es(P(t,q50-.1,.55)) # al principio, las tres en grande
        for j in range(50):
            fi,co=divmod(j,10); X=x0+48+co*96; Y=572+fi*74; es3=j in(0,1,2); ap=(mu(t-q3-.1-j*.1,1.9,.6) if es3 else sal(P(t,q50+.02+(co+fi)*.03,.35))*(1-sal(P(t,a(373)-.1+(14-co-fi)*.035,.4))))
            if ap<=0: continue
            persona(c,le(X,x0+150+j*300,g) if es3 else X,(le(Y,850,g) if es3 else Y)+(1-min(1,ap))*20,(le(70,330,g) if es3 else 70)*(.7+.3*ap),0xFFF0AC12 if es3 else 0xFFB9BAC4,u*cl(ap))
V.E(t12,t13,'cla',obras,None,True)
# --- compartir la abundancia
t14=b(387)+.25
def reparte(c,t):
    k=io(t,t13,t14+.35,.5,.35); q=a(384)-.35; cx,cy=1290,420; DE=[(860,210),(1720,210),(810,560),(1770,560),(1290,760)]
    for j,(x,y) in enumerate(DE):
        z=es(P(t,q+j*.05,.5)); c.drawLine(cx,cy,le(cx,x,z),le(cy,y,z),pin(AM,.35*k*z,StrokeWidth=3,Style=skia.Paint.kStroke_Style))
    for j,(x,y) in enumerate(DE):
        z=mu(t-t13-.25-j*.06,1.8,.68)
        if z>0: w=112*z; sombra(c,x-w/2,y-w/2,w,w,34,40,16,.4*k); caja(c,x-w/2,y-w/2,w,w,34*z,0xFF24252A,k*cl(z),BLA,.16); ico(c,'user',x-28*z,y-28*z,56*z,BLA,k*cl(z)*.9,1.7)
    for j in range(15):
        d=DE[j%5]; u=es(P(t,q+.1+(j//5)*.34+(j%5)*.05,.8)); an=j/15*2*math.pi+t*.5; rr_=118; x0,y0=cx+math.cos(an)*rr_,cy+math.sin(an)*rr_; x1=d[0]+(j//5-1)*64; y1=d[1]+88; X,Y=le(x0,x1,u),le(y0,y1,u)-math.sin(math.pi*u)*70; z=mu(t-t13-.1-j*.03,1.9,.7); w=54*z
        if z>0: dorado(c,X-w/2,Y-w/2,w,w,16,k*cl(z)); ico(c,'home',X-16*z,Y-16*z,32*z,NEG,k*cl(z),2.1)
    z=mu(t-t13-.02,1.7,.7); w=150*z; sombra(c,cx-w/2,cy-w/2,w,w,46,60,20,.5*k); caja(c,cx-w/2,cy-w/2,w,w,46,BLA,k*cl(z)); tex(c,'Yo',cx,cy+20,56,700,NEG,k*cl(z),-.03,'c')
V.E(t13,t14,'osc',reparte,None,True)
t15=V.cap[2]['a']+.1
V.E(t14,t15+.3,'foto',lambda c,t:foto(c,'pensar',t,t14,t15+.3,1,1.02,1.12,.3,.5),'D',True)
# --- al siguiente nivel: escalera
c3=V.cap[2]; t16=c3['b']-.12; t17=b(465)+.62
def escalera(c,t):
    k=io(t,t16,t17+.4,.4,.35); L=[('clock','Más tiempo ','para nosotros',435),('euro','Ganar ','bien',440),('handshake','Sin guerra ','de precios',445),('briefcase','Siempre habrá ','trabajo',461)]
    for j,(ic,s1,s2,i) in enumerate(L):
        z=mu(t-a(i)+.22,1.5,.7)
        if z<=0: continue
        x=116+j*62; y=742-j*168; act=1-es(P(t,a(L[j+1][3])-.22,.4)) if j<3 else 1; w=812; Y=y+(1-z)*130; sombra(c,x,Y,w,140,44,60,24,.20*k*cl(z),0x4A3A12); caja(c,x,Y,w,140,44,BLA,k*cl(z)); (dorado if act>.5 else negro)(c,x+22,Y+22,96,96,30,k*cl(z)); ico(c,ic,x+46,Y+46,48,NEG if act>.5 else AM,k*cl(z),1.9); X=x+150; X+=tex(c,s1,X,Y+88,52,300,NEG,k*cl(z),-.03); tex(c,s2,X,Y+88,52,700,NEG,k*cl(z),-.03); ico(c,'check',x+w-76,Y+48,46,0xFFB98200,k*sal(P(t,a(i)+.15,.4)),2.4)
V.E(t16,t17,'cla',escalera,'D',True); V.llena(t17,.8)
def fr(c,t,r): frase(c,t,a(499)-.1,b(511)+.0,'La idea del club:',[('vamos a ',300),('compartir',700,AM)])
V.sobre_=[fr]; V.nosub.append((a(499)-.12,V.dur))
V.pases=[pase(c1['a'],c1['b'],'Ventaja 1',[[('Equilibrar la',300)],[('carga de trabajo',700)]],'nivel'),pase(c2['a'],c2['b'],'Ejemplo 1',[[('Lo que me pasa ',300),('a mí',700)]],'nivel','neg'),pase(c3['a'],c3['b'],'',[[('Al siguiente ',300),('nivel',700)]],'nivel')]
if __name__=='__main__':
    m=sys.argv[1]
    if m=='foto': __import__('vid').foto(V,float(sys.argv[2]),sys.argv[3])
    elif m=='hoja': hojas(V,[float(x) for x in sys.argv[3].split(',')],sys.argv[2],int(sys.argv[4]) if len(sys.argv)>4 else 4)
    elif m=='corre': corre(V,float(sys.argv[2]),float(sys.argv[3]),sys.argv[4],int(sys.argv[5]) if len(sys.argv)>5 else 17,int(sys.argv[6]) if len(sys.argv)>6 else 1)
