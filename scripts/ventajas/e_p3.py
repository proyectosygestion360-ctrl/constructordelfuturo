# e_p3.py : Ventaja 1 · Parte 3 · Qué ganas
from vid import *; from pie import *
import re
V=Video('p3'); a,b=V.a,V.b
V.ap=dict(f='osc',col='ama',cual=0,num=1,tit=[[('Equilibrar la',300)],[('carga de trabajo',700)]],pie='Parte 3 de 3 · Qué ganas',partes=(3,3),tam=106)
V.ci=dict(l1=[('Juntos somos ',300),('más fuertes',700,AM)],l2='Firma el decálogo y entra gratis',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 1 · Parte 3 de 3'; V.chips=[(44.7,47.2)]
V.negrita(1483,1485,(1487,1490),1495,(1499,1500),1505,1507,1509,(1511,1512),1027,1030,1032,1043,(1122,1123),1130,1133,1138,1140,1142,1144,1146,(1148,1151),(1183,1184),(1187,1190),(1197,1198),(1205,1207),1220,1230,1237,(1243,1244),1251,(1257,1258),(1262,1270),(1295,1296),(1299,1300),(1305,1306),1310,(1314,1315),(1317,1321),1342,(1345,1351),1522,1525,1527,1530,(1534,1535),1538,(1552,1555),(1557,1558),(1563,1564),(1567,1571),(1586,1588),(1591,1592),(1602,1604),1610,(1616,1617),(1620,1623),(1650,1655),(1659,1662),(1664,1667))
T0=V.tit['a']
def W_(i,j,neg=(),qu={}): return [(qu.get(n,re.sub('[«»"]|--','',V.pal[V.i[n]]['w'])),a(n)-.07,n in neg) for n in range(i,j+1) if n in V.i]
# --- gancho: las obras caen al contenedor… y rebobinan hacia quien tiene hueco
OB=[('t_chalet',62,236,-10,400),('t_tejado',430,196,8,384),('t_reforma',196,392,5,400),('t_bano',540,372,-7,376)]; CAE=[a(1431)-.05,a(1431)+.42,a(1432)+.08,a(1435)+.02]
def h1(c,t):
    k=1.; qv=a(1445)-.15; tb=sum(math.exp(-(t-q)*9)*math.sin((t-q)*62)*7 for q in CAE if t>q); i=img('img/contenedor.png'); pon(c,i,0,0,W,H,0,k,cubre(i,W,H,1.04+.08*P(t,0,T0)+abs(tb)*.0006,.12,.5+tb*.004),None,SM); velo(c,k); etiqueta(c,'Imagen recreada',k*sal(P(t,.3,.5)),44)
    zc=mu(t-a(1437)+.25,1.5,.68); xc,yc,wc=846,120,326; lleg=sum(mu(t-qv-.62-j*.12,3.0,.4)-mu(t-qv-.72-j*.12,3.0,.6) for j in range(4)) if t>qv+.5 else 0
    for j,(n,x,y,g,w) in enumerate(OB):
        q=CAE[j]; f=(t-q+.55)/.55
        if f<=0: continue
        u=t-q; Y=y-(1-ent(cl(f)))*760; Y-=abs(math.sin(u*9))*26*math.exp(-u*6) if u>0 else 0; G=g*ent(cl(f))+(1-ent(cl(f)))*g*-1.6; e=1.; X=x; al=k
        r_=es(P(t,qv+j*.12,.72))
        if r_>0: X=le(x,xc+wc/2-w/2,r_); Y=le(y,yc+130,r_)-math.sin(math.pi*r_)*150; G=g*(1-r_); e=le(1,.30,r_); al=k*(1-cl((r_-.86)*7))
        ui(c,'ui_e',n,X,Y,w,al,e,0,0,G)
    if zc>0:
        hh=alto('ui_e','c_hueco',wc); ne=1+.035*cl(lleg*3,-1,1); ui(c,'ui_e','c_hueco',xc+(1-zc)*420,yc,wc,k*cl(zc*1.4),ne,0,-16*(1-zc)); nob=sum(1 for j in range(4) if t>qv+.62+j*.12)
        if nob: z=mu(t-qv-.62-(nob-1)*.12,2.6,.5); c.save(); c.translate(xc+wc-8,yc+8); e=.8+.2*z; c.scale(e,e); sombra(c,-44,-44,88,88,44,30,12,.4*k); dorado(c,-44,-44,88,88,44,k); tex(c,str(nob),0,18,50,700,NEG,k,0,'c'); c.restore()
    frase(c,t,.02,a(1436)-.12,'Estamos tirando oportunidades económicas',[('a la ',300),('basura',700,AM)],y=952,tam=112); frase(c,t,a(1436)-.02,a(1442)-.08,'cuando otros compañeros',[('necesitarían ',300),('ese trabajo',700,AM)],y=952,tam=92); frase(c,t,a(1442)-.02,T0-.05,'La idea es:',[('¿Y si ',300),('cambiamos',700,AM),(' esto?',300)],y=952,tam=104)
V.modos=[(0,'D')]; V.E(0,T0+.05,'foto',h1,None,False); V.llena(V.tit['b']-.6,.6)
# --- la regla: la obra va, la comisión vuelve
t1=a(1482)-.35; t2=a(1026)-.2
def regla(c,t):
    k=io(t,t1,t2+.4,.5,.35); qo=a(1485)-.1; qd=a(1495)-.1; qc=a(1500)-.05; qm=a(1502)-.1; qa=a(1511)-.12; w=346; xl,xr,y=110,1176-w,78; am=es(P(t,qa,.45))
    # flechas: la obra va, la comisión vuelve
    def va(y0,f,de,col,s_,ic,z0):
        if f<=0: return
        g=skia.Path(); x0,x1=(xl+w+26,xr-26) if de>0 else (xr-26,xl+w+26); g.moveTo(x0,y0); g.lineTo(x1,y0); traza(c,g,1,NEG,.13*k*cl(f*3),5,(1,15)); traza(c,g,f,col,k,8); px=le(x0,x1,f); q=skia.Path(); q.moveTo(px-20*de,y0-20); q.lineTo(px,y0); q.lineTo(px-20*de,y0+20); c.drawPath(q,pin(col,k*cl(f*5),Style=skia.Paint.kStroke_Style,StrokeWidth=8,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join)); z=sal(P(t,z0,.45)); tex(c,s_,(x0+x1)/2,y0-30+(1-z)*24,40,700,NEG,k*z,-.025,'c')
    va(236,es(P(t,qo+.05,.95)),1,NEG,'La obra','home',qo+.25); va(376,es(P(t,qm+.3,.95)),-1,0xFFE9A20C,'La comisión','percent',a(1505)-.12)
    for j,(x,n) in enumerate(((xl,'c_alex'),(xr,'c_hueco'))):
        z=mu(t-t1-.05-j*.12,1.6,.7); h=alto('ui_e',n,w); y_=y+(1-z)*320
        if z<=0: continue
        if am>0: caja(c,x-9*am,y_-9*am,w+18*am,h+18*am,50,AM,am*k)
        ui(c,'ui_e',n,x,y_,w,k*cl(z*1.4))
        if am>0: zz=mu(t-qa-.1-j*.12,2.2,.52); r_=38*max(zz,.01); sombra(c,x+w-r_-6,y_-r_+6,2*r_,2*r_,r_,26,10,.3*k*am); dorado(c,x+w-r_-6,y_-r_+6,2*r_,2*r_,r_,k*am); ico(c,'check',x+w-6-21*zz,y_+6-21*zz,42*zz,NEG,k*am,2.6)
    zh=mu(t-qd,2.2,.5); hc=alto('ui_e','c_hueco',w)
    if 0<zh and t<qd+1.6:
        for u in range(2):
            o=P(t,qd+u*.35,.8)
            if 0<o<1: c.drawRRect(rr(xr-o*46,y-o*46,w+o*92,hc+o*92,48+o*40),pin(AM,(1-o)**1.5*.9*k,Style=skia.Paint.kStroke_Style,StrokeWidth=9*(1-o)+1))
    # abajo: la ficha de la obra pasa a la derecha y la comisión ocupa su sitio
    z=mu(t-t1-.3,1.6,.72); u=es(P(t,qo,.95)); wo=508; X=le(xl,1176-wo,u); Y=566-math.sin(math.pi*u)*58+(1-z)*300
    if z>0:
        ui(c,'ui_e','t_bano',X,Y,wo,k*cl(z*1.4),1,0,-16*math.sin(math.pi*u),3*math.sin(math.pi*u)); sello(c,X+wo/2+20,Y+168,'Obra cerrada',mu(t-qc,2.3,.52),k,'check',-6,52)
    v=es(P(t,qm+.3,.95))
    if v>0: ui(c,'ui_b','op_comision',le(1176-wo,xl,v),648-math.sin(math.pi*v)*40,508,k*cl(v*2.4-.6),1,0,14*math.sin(math.pi*v))
V.E(t1,t2,'cla',regla,'D',True)
# --- va dentro del presupuesto
t3=a(1120)-.3; NUM=[2,3,5,6,8,10]; QN=[1138,1140,1142,1144,1146,1149]
def barra(c,t,k,p,osc,y,z=1.):
    x,w,h=110,1046,150; n=tex(c,'EL PRESUPUESTO',x+8,y-32,24,600,GRC if osc else GRI,k,.09); sombra(c,x,y,w*z,h,h/2,60,24,(.45 if osc else .18)*k,0 if osc else 0x4A3A12); caja(c,x,y,w*z,h,h/2,BLA if osc else 0xFF1C1C20,k); c.save(); c.clipRRect(rr(x+10,y+10,w*z-20,h-20,h/2-10),skia.ClipOp.kIntersect,True)
    T=NEG if osc else BLA
    for j in range(1,10): c.drawRect(R(x+w*j/10-1,y+h-42,2,20),pin(T,.18*k*cl(z*10-j)))
    tex(c,'La obra',x+58,y+h/2+16,46,600,T,k*cl(z*3-1),-.025)
    if p>0: ww=(w-20)*p; xx=x+w*z-10-ww; dorado(c,xx,y+10,ww+60,h-20,6,k,False); c.drawRect(R(xx-5,y+10,5,h-20),pin(BLA if osc else 0xFF1C1C20,k))
    c.restore()
def flecha(c,t,k,p,osc,y,q): # señala la porción
    z=sal(P(t,q,.5)); x=110+1046-10-1026*p/2; c.drawLine(x,y+158,x,y+158+64*z,pin(AM if osc else 0xFFD99400,k*z,StrokeWidth=4,Style=skia.Paint.kStroke_Style,StrokeCap=skia.Paint.kRound_Cap)); tex(c,'Comisión',1156,y+158+64+50+(1-z)*24,44,700,AM if osc else NEG,k*z,-.025,'r')
def dentro(c,t):
    k=io(t,t2,t3+.4,.5,.35); q=a(1027)-.1; p=.085*es(P(t,q,.7)); barra(c,t,k,p,True,250,es(P(t,t2+.05,.7))); flecha(c,t,k,.085,True,250,q+.45); q1=a(1030)-.1; q2=a(1038)-.12; al=k*(1-es(P(t,q2-.08,.3)))
    X=112
    for s_,w,co,i in (('Va ',300,BLA,1029),('dentro',700,AM,1030),(' del presupuesto',300,BLA,1031)): z=sal(P(t,a(i)-.1,.42)); X+=tex(c,s_,X,740+(1-z)*46,100,w,co,al*z,-.04)
    z=sal(P(t,a(1042)-.1,.45)); X=112; n=tex(c,'Un agravio',X,740+(1-z)*46,118,300,BLA,k*z,-.04); f=es(P(t,a(1043)+.16,.45)); c.drawLine(X-14,704,X-14+(n+28)*f,704,pin(AM,k*cl(f*9),StrokeWidth=12,Style=skia.Paint.kStroke_Style,StrokeCap=skia.Paint.kRound_Cap)); z=sal(P(t,a(1044)-.1,.45)); tex(c,'para quien coge el trabajo',118,812+(1-z)*30,46,400,GRC,k*z,-.02)
V.E(t2,t3,'osc',dentro,None,False)
# --- del dos al diez: rueda de números
t4=a(1176)-.12
def rueda(c,t):
    k=io(t,t3,t4+.4,.45,.35); qw=a(1134)-.15; m=es(P(t,qw,.7)); y=le(250,150,m); pos=0
    for j in range(1,6): pos+=es(P(t,a(QN[j])-.22,.34))
    if t<a(1138)-.2: pos=-1+es(P(t,a(1138)-.32,.4))
    val=NUM[0] if pos<=0 else le(NUM[int(pos)],NUM[min(5,int(pos)+1)],pos-int(pos)); p=le(.085,val/100,es(P(t,a(1138)-.3,.5))); barra(c,t,k,p,False,y); flecha(c,t,k*(1-m),.085,False,y,t3-9)
    al=k*(1-m); q=a(1121)-.1; X=112; z=sal(P(t,q,.45)); X+=tex(c,'Un porcentaje ',X,740+(1-z)*46,92,300,NEG,al*z,-.04); z=sal(P(t,a(1123)-.12,.45)); tex(c,'pequeño',X,740+(1-z)*46,92,700,NEG,al*z,-.04)
    if m>0:
        al=k*m; cx,cy=632,640+(1-m)*140; w,h=600,300; sombra(c,cx-w/2,cy-h/2,w,h,86,80,34,.20*al,0x4A3A12); caja(c,cx-w/2,cy-h/2,w,h,86,BLA,al*.96,NEG,.06)
        c.save(); c.clipRect(R(cx-420,cy-262,840,524)); RA=250
        for j,n in enumerate(NUM):
            g=(j-pos)*46
            if abs(g)>86: continue
            Y=cy+RA*math.sin(math.radians(g)); f=math.cos(math.radians(g)); c.save(); c.translate(cx-60,Y); c.scale(1-.10*(1-f),max(.02,f)); act=cl(1-abs(j-pos)*1.6); tex(c,str(n),0,96,270,700 if act>.5 else 300,mez(0xA8A8B0,0x141416,act),al*(.12+.88*act)*cl(f*2.2),-.05,'c'); c.restore()
        c.restore(); tex(c,'%',cx+128,cy+62,170,300,0xFFD99400,al,0)
        q=a(1152)-.1; z=mu(t-q,2,.56); sello(c,cx+w/2-10,cy-h/2+4,'Sin problemas',z,al,'thumb',6,38)
V.E(t3,t4,'cla',rueda,None,True)
# --- lo pactáis vosotros
t5=b(1186)+.15
def pacto(c,t): clip(c,'H6',t,t4-.15,1,24,0,1.0,True,t5+.4); frase(c,t,a(1177)-.05,t5+.2,'Pero eso es algo que',[('vais a pactar ',300),('vosotros',700,AM)],y=952,tam=96)
V.E(t4,t5,'foto',pacto,None,False); V.llena(t5-.05,.8)
# --- equipo legal
t6=a(1194)-.1; c1=V.cap[0]
def legal(c,t):
    fin=c1['a']+.2; foto(c,'contrato',t,t6,fin+.3,1,1.02,1.14,.15,.6); k=1-es(P(t,fin-.35,.3)); q=a(1198)-.15; z=mu(t-q,1.8,.6)
    pild(c,110,112,'shield','Equipo legal, por si lo necesitáis',k,z); n=pild(c,110,206,'eye','Transparente',k,mu(t-a(1220)+.2,1.9,.6)); pild(c,110+max(n,330)+18,206,'check','Que se cumpla',k,mu(t-a(1230)+.2,1.9,.6))
V.E(t6,c1['a']+.1,'foto',legal,'D',True)
# --- ¿de quién es el cliente?
t7=c1['b']-.12; t8=a(1307)-.12
def nodos(c,t):
    k=io(t,t7,t8+.4,.45,.35); X=[230,636,1042]; Y=400; L=232; qk=[a(1237)-.15,a(1243)-.15,a(1264)-.4]; qe=a(1251)-.12; qf=a(1257)-.12; qs=a(1261)-.05; qn=a(1291)-.1; q3=a(1303)-.15
    z=[mu(t-q,1.7,.66) for q in (qk[0],qk[1]-.05,qk[1]+.12)]; l1=es(P(t,qk[1]+.2,.55)); l2=es(P(t,qk[1]+.45,.55)); pu=.5+.5*math.sin(t*5.2); fu=es(P(t,qs,.4))
    for j in range(3): # los tres huecos esperan desde el principio
        e_=sal(P(t,t7+.25+j*.13,.6)); g_=e_*(1-cl(z[j]*1.3))*k
        if g_>.01: caja(c,X[j]-L/2,Y-L/2+(1-e_)*46,L,L,L*.31,0xFF26272C,(.50+.14*math.sin(t*3-j))*g_,BLA,.14); caja(c,X[j]-74,Y+L/2+50+(1-e_)*46,148,20,10,BLA,.10*g_)
    if l1>0: c.drawLine(X[0]+L/2+10,Y,le(X[0]+L/2+10,X[1]-L/2-10,l1),Y,pin(AM,k,StrokeWidth=le(7,12+3*pu,fu),Style=skia.Paint.kStroke_Style,StrokeCap=skia.Paint.kRound_Cap))
    if l2>0: g=skia.Path(); g.moveTo(X[1]+L/2+10,Y); g.lineTo(X[2]-L/2-10,Y); traza(c,g,l2,BLA,.42*k,5,(1,15)); d=(t*.42)%1; w=54; xx=le(X[1]+L/2+40,X[2]-L/2-40,su(d)); a_=k*cl(min(d,1-d)*7)*cl(l2*4-3); dorado(c,xx-w/2,Y-w/2,w,w,17,a_); ico(c,'home',xx-16,Y-16,32,NEG,a_,2.2)
    # quién es: arquitecto o cliente final (la ficha se da la vuelta)
    f1=es(P(t,qe,.5)); f2=es(P(t,qf,.5)); est=0 if f1<.5 else 1 if f2<.5 else 2; gi=math.sin(math.pi*f1)*-90 if f1<1 else math.sin(math.pi*f2)*-90; gi=(-180*f1 if f1<1 else -180*f2); gi=gi if abs(gi)<90 else gi+180
    if z[0]>0: c.save(); giro(c,X[0],Y,0,gi,0,1); nodo(c,X[0],Y,L,['user','edit','home'][est],z[0],k,False); c.restore()
    nodo(c,X[1],Y,L,'user',z[1],k,True); nodo(c,X[2],Y,L,'users',z[2],k,False)
    for x,s_,zz,co in ((X[0],['El cliente','Un arquitecto','Un cliente final'][est],z[0]*abs(math.cos(math.radians(gi))),BLA),(X[1],'Tú',z[1],AM),(X[2],'El compañero',z[2],BLA)): tex(c,s_,x,Y+L/2+72,46,700 if co==AM else 500,co,k*cl(zz),-.02,'c')
    zt=mu(t-qs,2.1,.55)
    if zt>0: s_='Siempre es tuyo'; n=anc(s_,38,700,-.02)+96; xm=(X[0]+X[1])/2; c.save(); c.translate(xm,Y-172); e=.6+.4*zt; c.scale(e,e); sombra(c,-n/2,-38,n,76,38,40,16,.5*k*cl(zt)); dorado(c,-n/2,-38,n,76,38,k*cl(zt)); ico(c,'key',-n/2+22,-18,36,NEG,k*cl(zt),2.2); tex(c,s_,-n/2+70,13,38,700,NEG,k*cl(zt),-.02); c.restore()
    # el mismo cliente pide más obras al compañero
    g=skia.Path(); g.moveTo(X[0],Y+L/2+104); g.cubicTo(X[0]+70,Y+480,X[2]-70,Y+480,X[2],Y+L/2+104); f=es(P(t,a(1299)-.1,1.1)); traza(c,g,f,BLA,.7*k,5,(1,15))
    for j,ic in enumerate(('roof','pool','window')):
        q=q3+j*.24; zz=mu(t-q,1.9,.6); px,py=en(g,.32+j*.18)
        if zz>0: w=92*zz; sombra(c,px-w/2,py-w/2,w,w,28,34,14,.4*k); caja(c,px-w/2,py-w/2,w,w,28*zz,BLA,k*cl(zz)); ico(c,ic,px-25*zz,py-25*zz,50*zz,0xFFB98200,k*cl(zz),1.8); zz=mu(t-q-.12,2.2,.5); r_=17*max(zz,.01); c.drawCircle(px+38,py-38,r_,pin(AM,k*cl(zz))); tex(c,'+',px+38,py-38+11*zz,34*max(zz,.05),700,NEG,k*cl(zz),0,'c')
V.E(t7,t8,'osc',nodos,'D',True)
# --- respetar
V.llena(t8,.75); t9=a(1324)-.15
def resp(c,t,r): frase(c,t,a(1307)-.05,t9+.05,'Aquí tienes que',[('respetar',700,AM),(' de dónde vino',300)],y=962,tam=100)
V.nosub.append((a(1307)-.12,t9+.05))
c2=V.cap[1]
def avisa(c,t):
    k=io(t,t9,c2['a']+.35,.45,.3); z=mu(t-t9-.05,1.9,.65); caja(c,116,120,92*max(z,.01),92*max(z,.01),30,0xFF24252A,k*cl(z)); ico(c,'user',138,142,48,AM,k*cl(z),1.9); zz=k*sal(P(t,t9+.1,.5)); tex(c,'Quien te pasó el contacto',236,164,38,600,NEG,zz,-.02); c.drawCircle(246,190,7,pin(0xFF35B36A,zz)); tex(c,'En línea',262,199,25,400,GRI,zz,-.01); c.drawRect(R(116,246,1040,1.5),pin(NEG,.10*k))
    h=burbuja(c,t,a(1326)-.15,W_(1326,1337,(1328,1331,1335,1336,1337),{1326:'Escucha,',1337:'distinto.'}),1156,300,True,k,54,None,False,760); y=300+h+34; q=a(1338)-.05; q2=a(1342)-.1
    zc=sal(P(t,b(1337)+.15,.3)); ico(c,'check',1096,300+h+4,26,0xFFB98200,k*zc,2.6); ico(c,'check',1112,300+h+4,26,0xFFB98200,k*zc,2.6)
    if t<q2: zz=mu(t-q,2,.62); puntos(c,t,116,y+(1-zz)*40,k*cl(zz),False) if zz>0 else None
    else: zz=mu(t-q2,2.2,.52); w,hh=560,150; c.save(); c.translate(116,y+hh); e=.6+.4*zz; c.scale(e,e); c.translate(-116,-y-hh); sombra(c,116,y,w,hh,48,46,18,.2*k,0x4A3A12); caja(c,116,y,w,hh,48,BLA,k); dorado(c,140,y+24,102,102,34,k); ico(c,'handshake',163,y+47,56,NEG,k,1.8); X=272; X+=tex(c,'Lo ',X,y+92,54,300,NEG,k,-.03); tex(c,'negociáis',X,y+92,54,700,NEG,k,-.03); c.restore()
V.E(t9,c2['a']+.12,'cla',avisa,'D',False); V.nosub.pop(); V.nosub.append((t9,b(1337)+.1))
# --- los tres ganan
t10=c2['b']+.35; t11=a(1549)-.15
def ganan(c,t):
    k=io(t,t10,t11+.35,.5,.3); F=[('cliente','El cliente','encuentra un','profesional',a(1522)-.3,a(1525)-.1,.35,.45),('gris','El compañero','consigue','el trabajo',a(1527)-.3,a(1530)-.1,.14,.5),('contrato','Tú','obtienes una','remuneración',a(1532)-.3,a(1538)-.1,.24,.6)]
    for j,(n,s1,s2,s3,q,qk,fx,fy) in enumerate(F):
        z=mu(t-q,1.5,.7)
        if z<=0: continue
        w,h=338,700; x=110+j*362; y=130+(1-z)*520; al=k*cl(z*1.5); c.save(); giro(c,x+w/2,y+h/2,0,(1-z)*30,0,1); sombra(c,x,y,w,h,48,70,30,.22*al,0x4A3A12); caja(c,x,y,w,h,48,BLA,al); i=img(f'img/{n}.png'); c.save(); c.clipRRect(rr(x+12,y+12,w-24,430,38),skia.ClipOp.kIntersect,True); pon(c,i,x+12,y+12,w-24,430,0,al,cubre(i,w-24,430,1.04+.10*P(t,q,8),fx,fy)); c.restore(); tex(c,s1,x+34,y+506,42,700,NEG,al,-.03); tex(c,s2,x+34,y+562,37,300,NEG,al,-.025); tex(c,s3,x+34,y+608,37,600 if j<2 else 700,0xFFB98200,al*sal(P(t,qk-.05,.4)),-.025); zz=mu(t-qk,2.2,.52)
        if zz>0: r_=38*zz; cx,cy=x+w-52,y+430; sombra(c,cx-r_,cy-r_,2*r_,2*r_,r_,24,10,.3*al,0x5A3D00); dorado(c,cx-r_,cy-r_,2*r_,2*r_,r_,al); ico(c,['search','hammer','percent'][j],cx-20*zz,cy-20*zz,40*zz,NEG,al,2.2)
        c.restore()
    etiqueta(c,'Imágenes recreadas',.0)
V.E(t10-.25,t11,'cla',ganan,'D',True,.1)
# --- todos a la misma altura
t12=a(1559)-.15; AL=[9,2,7,1,8,3,6,4]
def todos(c,t):
    k=io(t,t11,t12+.4,.45,.35); q=a(1551)+.05; dur=b(1555)-q+.35; yb=850; an,h,g=112,54,7; X=lambda j:120+j*132
    sob=[(j,f) for j in range(8) for f in range(5,AL[j])]; fal=[(j,f) for j in range(8) for f in range(AL[j],5)]; sob.sort(key=lambda s:-s[1]); fal.sort(key=lambda s:(s[1],s[0]))
    for j in range(8): caja(c,X(j)-4,yb+8,an+8,8,4,BLA,.16*k)
    for j in range(8):
        for f in range(min(5,AL[j])): z=mu(t-t11-.02-j*.03-f*.03,2,.75); bloque(c,X(j),yb-(f+1)*(h+g)-(1-z)*200,an,h,k*cl(z*2)) if z>0 else None
    ult=0
    for n,((j,f),(j2,f2)) in enumerate(zip(sob,fal)):
        u=es(P(t,q+n*dur*.06,.62)); ult=max(ult,q+n*dur*.06+.62); z=mu(t-t11-.02-j*.03-f*.03,2,.75); x=le(X(j),X(j2),u); y=le(yb-(f+1)*(h+g),yb-(f2+1)*(h+g),u)-math.sin(math.pi*u)*(90+20*(n%3))-(1-z)*200; c.save(); c.translate(x+an/2,y+h/2); c.rotate(math.sin(math.pi*u)*(14 if X(j2)>X(j) else -14)); c.translate(-x-an/2,-y-h/2); bloque(c,x,y,an,h,k*cl(z*2)) if z>0 else None; c.restore()
    f=es(P(t,ult-.05,.5)); yl=yb-5*(h+g)-26
    if f>0: c.drawLine(630-540*f,yl,630+540*f,yl,pin(AM2,k,StrokeWidth=5,Style=skia.Paint.kStroke_Style,StrokeCap=skia.Paint.kRound_Cap)); z=sal(P(t,ult+.05,.5)); s1,s2='Entre todos, ','equilibrados'; X0=630-(anc(s1,70,300,-.035)+anc(s2,70,700,-.035))/2; X0+=tex(c,s1,X0,yl-70+(1-z)*40,70,300,BLA,k*z,-.035); tex(c,s2,X0,yl-70+(1-z)*40,70,700,AM,k*z,-.035)
V.E(t11,t12,'osc',todos,None,True)
# --- voluntario y gratis
t13=b(1576)+.2
def gratis(c,t):
    k=io(t,t12,t13+.35,.5,.35); z=mu(t-t12-.05,1.4,.7); w=356; h=alto('ui_c','plan_gratis',w); x,y=132,46; r_=-14+16*P(t,t12,6); 
    if z>0:
        ui(c,'ui_c','plan_gratis',x,y+(1-z)*500,w,k*cl(z*1.4),1,2,r_*.6,0); q=a(1567)-.1; f=es(P(t,q,.5))
    X=600; qv=a(1564)-.05; on=es(P(t,qv,.32)); zz=sal(P(t,a(1563)-.35,.5)); y1=300; tex(c,'Voluntario',X,y1+(1-zz)*40,96,700,NEG,k*zz,-.04); sx,sy,sw,sh=X+4,y1+44,196,108; zi=mu(t-a(1563)+.25,1.8,.65)
    if zi>0: c.save(); c.translate(sx+sw/2,sy+sh/2); c.scale(max(zi,.01),max(zi,.01)); c.translate(-sx-sw/2,-sy-sh/2); caja(c,sx,sy,sw,sh,54,mez(0xD5D6DC,0xF8B81F,on),k*cl(zi)); d=88; bx=le(sx+10,sx+sw-10-d,on); st=1+.18*math.sin(math.pi*P(t,qv,.32)); sombra(c,bx,sy+10,d,d,44,18,6,.28*k); caja(c,bx-(d*st-d)*on,sy+10,d*st,d,44,BLA,k*cl(zi)); c.restore()
    tex(c,'Tú decides cuándo',sx+sw+34,sy+68,40,400,GRI,k*sal(P(t,qv+.1,.45)),-.02)
    q2=a(1570)-.15; z2=sal(P(t,q2,.5)); y2=690; X2=X; X2+=tex(c,'Incluido, ',X2,y2+(1-z2)*40,76,300,NEG,k*z2,-.04); z3=sal(P(t,a(1571)-.1,.5)); tex(c,'gratis',X2,y2+(1-z3)*40,76,700,NEG,k*z3,-.04); z4=mu(t-a(1571)-.02,2,.55); 
    if z4>0: X3=X2+anc('gratis',76,700,-.04)+28; c.save(); c.translate(X3+34,y2-26); c.scale(z4,z4); dorado(c,-34,-34,68,68,34,k*cl(z4)); ico(c,'check',-20,-20,40,NEG,k*cl(z4),2.6); c.restore()
V.E(t12,t13,'cla',gratis,None,True); V.llena(t13,.8)
# --- compartir la abundancia
t14=a(1605)-.18; t15=b(1623)+.2
def abun(c,t,r): frase(c,t,a(1599)-.1,t14+.1,'el valor de',[('compartir ',300),('la abundancia',700,AM)],y=962,tam=104)
V.nosub.append((a(1599)-.14,t14))
V.E(t14,t15,'foto',lambda c,t:clip(c,'V3',t,t14-.1,1,24,0,1.0,True,t15+.4),'D',True); V.llena(t15,.8)
V.sobre_=[resp,abun]
V.pases=[pase(c1['a'],c1['b'],'',[[('¿De quién es',300)],[('el cliente?',700)]],'tres'),pase(c2['a'],c2['b']+.35,'',[[('¿Qué ',300),('conseguimos?',700)]],'tres')]; V.nosub.append((c2['a'],b(1514)+.1))
if __name__=='__main__':
    m=sys.argv[1]
    if m=='foto': __import__('vid').foto(V,float(sys.argv[2]),sys.argv[3])
    elif m=='hoja': hojas(V,[float(x) for x in sys.argv[3].split(',')],sys.argv[2],int(sys.argv[4]) if len(sys.argv)>4 else 4)
    elif m=='corre': corre(V,float(sys.argv[2]),float(sys.argv[3]),sys.argv[4],int(sys.argv[5]) if len(sys.argv)>5 else 17,int(sys.argv[6]) if len(sys.argv)>6 else 1)
