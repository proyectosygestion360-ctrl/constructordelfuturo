# e_c1.py : Ventaja 6 · Parte 1 · Una gran marca que nos genere clientes a todos
from vid import *; from pie2 import *
V=Video('c1'); a,b=V.a,V.b; T0,T1=V.tit['a'],V.tit['b']; ROJ=0xFFE5484D
V.ap=dict(f='cla',col='neg',cual=5,num=6,ent='lluvia',ico='flag',tit=[[('Una ',300),('gran marca',700)],[('que nos genere',300)],[('clientes a todos',700)]],pie='Parte 1 · La marca y el reparto',tam=92,tn=a(6)-.15,tl=[a(7)-.1,a(10)-.1,a(13)-.1])
V.ci=dict(l1=[('Una marca ',300),('de todos',700,AM)],l2='Ventaja 6 · Parte 1',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 6 · Parte 1'; V.chips=[(T1+.4,T1+7)]
V.negrita(21,24,47,(51,52),60,65,69,73,77,81,83,86,369,378,386,389,(392,394),403,(406,407),(410,411),(584,587),590,(439,440),444,452,(466,467),473,477,488,490,502,(506,508),522,530,534,(663,665),(674,675),685,690,(693,694),750,753,(754,757),760,763,766,769,774,783,789,939,(941,942),946,955,983,(987,989),993,1025,(1034,1036),1040,1041,1044,842,849,853,860,(864,865),867,870,(873,876),879,(826,828),(831,833)); V.corte|={52,60,65,69,73,77,81,371,378,386,394,407,411,440,452,473,485,490,508,525,530,667,679,690,753,757,763,769,774,944,955,985,989,1026,1031,1036,849,857,861,865,867,872,828}
MAL=Mapa([MAPAS['baleares'][0]],70,30,1010,760); MP=MAL.puntos(paso=15); CEN=MAL.f(*MAPAS['pueblos']['Sineu']); PU=[MAL.f(*v) for k_,v in MAPAS['pueblos'].items() if k_!='Sineu']; ICT=['drop','home','bolt','roller','tiles','hammer','window','pool','roof','brick','key','crane','plank']
# ------------------------------------------------ gancho: todo el trabajo de la isla, hacia el mismo sitio
def h1(c,t):
    c.save(); giro(c,580,430,16-4*t/3,-6+4*t/3,0,1.02+.012*t,2400); d=np.hypot(MP[:,0]-CEN[0],MP[:,1]-CEN[1]); ola=900-(t*760)%1000; m=np.abs(d-ola)<46; ptos(c,MP[~m],7,BLA,.30); ptos(c,MP[m],8.5,AM,.9)
    for j,(x,y) in enumerate(PU):
        g=arco(x,y,*CEN,.24 if j%2 else -.24); traza(c,g,1,AM,.22,3); 
        for u in range(2):
            f=(t*.62+j*.077+u*.5+.2)%1; X,Y=en(g,su(f)); al=min(1,f*7)*min(1,(1-f)*6); w=54*(1-.35*f); sombra(c,X-w/2,Y-w/2,w,w,w*.3,16,6,.4*al); (dorado if (j+u)%3 else negro)(c,X-w/2,Y-w/2,w,w,w*.31,al); ico(c,ICT[(j+u*5)%13],X-w*.26,Y-w*.26,w*.52,NEG if (j+u)%3 else AM,al,2.1)
        c.drawCircle(x,y,6,pin(BLA,.8))
    pu=1+.05*math.sin(t*9); w=176*pu; halo(c,*CEN,290,AM,.55); negro(c,CEN[0]-w/2,CEN[1]-w/2,w,w,w*.3); emblema(c,*CEN,102*pu); c.restore()
    c.drawRect(R(0,620,W,460),skia.Paint(Dither=True,Shader=lin(0,620,0,1080,[rgb(0xFF101114,0),rgb(0xFF101114,.86)])))
    for j,(L) in enumerate(([('Todo ',300,810,BLA),('el trabajo',700,812,AM)],[('de Mallorca',300,817,BLA)])):
        X=110
        for s_,w,i,co in L: p=sal(P(t,(-.15 if s_=='Todo ' else .10) if j==0 else a(816)-.25,.42)); X+=tex(c,s_,X,(860,972)[j]+(1-p)*50,118,w,co,p,-.05,'l',26)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(T1-.6,.6)
# ------------------------------------------------ el emblema se hace marca
t1=a(38)-.25; t2=b(52)+.18
def marca(c,t):
    k=io(t,t1,t2+.35,.55,.35); q=a(47)-.3; qf=a(51)-.1; f=es(P(t,q,.9)); cx,cy=590,450; te=9*math.exp(-max(0,t-qf)*5)*math.sin((t-qf)*52)*(t>qf); halo(c,cx,cy,620,AM,(.12+.26*f)*k)
    for u in range(3): pulso(c,cx,cy,P(t,qf+u*.16,1.0),170,640,AM,.85*k)
    for j in range(26): # destellos que se juntan para formarla
        v=P(t,t1+.1+ruido(j)*.5,.9); an=ruido(j+4)*6.28; r=(1-es(v))*560; X,Y=cx+math.cos(an)*r,cy+math.sin(an)*r; (c.drawCircle(X,Y,4+5*ruido(j+8),pin(AM,k*(1-v)*.9)) if 0<v<1 else None)
    z=mu(t-t1-.35,1.3,.7); emblema3(c,cx+te,cy,330*max(.01,z)*(1+.10*math.exp(-max(0,t-qf)*4)*(t>qf)),-34+30*f+7*math.sin(t*1.2),k*cl(z*1.5),int(8+22*f),P(t,q+.2,.9),6)
    p=sal(P(t,a(47)-.05,.5)); n=anc('El Club del Constructor',50,600,-.03); tex(c,'El Club del Constructor',cx,cy+330+(1-p)*30,50,600,BLA,k*p,-.03,'c')
V.E(t1,t2,'osc',marca,'D',True)
# ------------------------------------------------ y luego, el de cada sitio
t3=b(86)+.12; CI=[('Mallorca',60),('Ibiza',65),('Menorca',69),('Barcelona',73),('Madrid',77),('Salamanca',81)]; MAS=['Valencia','Sevilla','Bilbao','Zaragoza','Málaga','Granada','Murcia','Alicante','Vigo','Gijón','Burgos','Toledo','Cádiz','León','Lugo','Huesca','Cáceres','Girona']
def placa(c,x,y,w,n,k=1.,oro=False):
    h=w*.60; sombra(c,x,y,w,h,w*.09,w*.12,w*.05,.30*k,0x4A3A12); (dorado if oro else negro)(c,x,y,w,h,w*.09,k); emblema(c,x+w*.15,y+w*.16,w*.13,k) if not oro else (caja(c,x+w*.07,y+w*.08,w*.16,w*.16,w*.05,NEG,k),emblema(c,x+w*.15,y+w*.16,w*.10,k)); tex(c,'El Club del Constructor',x+w*.27,y+w*.182,w*.052,500,BLA if not oro else NEG,k*.9,-.015); tam=min(w*.17,w*.17*(w*.84)/max(1,anc(n,w*.17,700,-.045))); tex(c,n,x+w*.075,y+h-w*.10,tam,700,AM if not oro else NEG,k,-.045)
def sitios(c,t):
    k=io(t,t2,t3+.3,.5,.3); q=[a(i)-.26 for _,i in CI]; q[0]=t2+.1; qg=a(82)-.15; g=es(P(t,qg,1.0)); w=700
    act=sum(es(P(t,x,.55)) for x in q[1:])
    if g<1:
        for j,(n,i) in enumerate(CI):
            z=mu(t-q[j],1.4,.68); d=act-j
            if z<=0: continue
            pr=max(0,d); e=.86**pr; X=240-pr*14; Y=260-pr*74; al=k*cl(z*2)*(1-g)*cl(4.2-pr); c.save(); c.translate(X+w/2+(1-min(1,z))*900,Y+w*.3); c.scale(e*(1-.4*g),e*(1-.4*g)); c.rotate((1-min(1,z))*14); placa(c,-w/2,-w*.3,w,n,al,j==0 and act<.5); c.restore()
    if g>0:
        L=[n for n,_ in CI]+MAS; ww=236
        for j,n in enumerate(L):
            f,co=divmod(j,4); x,y=84+co*(ww+18),92+f*(ww*.60+16); zz=mu(t-qg-.12-(co+f)*.05,1.7,.68)
            if y>860 or zz<=0: continue
            e=.7+.3*zz; c.save(); c.translate(x+ww/2,y+ww*.3); c.scale(e,e); placa(c,-ww/2,-ww*.3,ww,n,k*cl(zz),(j*7)%5==0); c.restore()
V.E(t2,t3,'cla',sitios,None,True)
# ------------------------------------------------ que nos busquen
c1=V.cap[0]; t4=c1['b']-.12; t5=b(590)+.16; BU=[(a(372)-.25,'reforma en Palma','user','Una persona','limpia',.5,.4,a(376)-.1),(a(379)-.1,'hacerme una casa','home','Una familia','chalet',.3,.5,a(383)-.1),(a(387)-.1,'empresa de confianza','medir','Un arquitecto','pensar',.25,.5,a(390)-.1),(a(401)-.05,'reforma urgente hotel','key','Un hotelero','chalet_ok',.4,.5,a(404)-.1)]
def buscan(c,t):
    k=io(t,t4,t5+.35,.4,.35); n=max((j for j,q in enumerate(BU) if t>=q[0]),default=-1); qr=a(584)-.35; r=es(P(t,qr,.7)); x,y,w,h=84,232,1010,650
    zc=sal(P(t,t4+.05,.5)); m=1-r
    if n<0: caja(c,x,y,w,h,54,NEG,.05*k*zc)
    if m>0 and n>=0:
        for j in (n-1,n):
            if j<0: continue
            q,_,ic,s_,fo,fx,fy,_e=BU[j]; p=es(P(t,q-.05,.6)) if j==n else 1; off=0 if j==n else es(P(t,BU[n][0]-.05,.6)); cor(c,x,y,w,h*le(1,.55,r),54); al=k*m; c.save(); c.translate((1-p)*w-off*w*.35,0); i=img(f'img/{fo}.png'); pon(c,i,x,y,w,h,0,al,cubre(i,w,h,1.16-.08*P(t,q,5),fx,fy)); c.drawRect(R(x,y,w,h),skia.Paint(Shader=lin(0,y+h*.45,0,y+h,[rgb(0xFF000000,0),rgb(0xFF000000,.66*al)]))); c.restore(); c.restore()
            if j==n: z=mu(t-q-.25,1.8,.62)*m; X=x+36; Y=y+h-118; (pild(c,X,Y,ic,s_,k*m,z,False,42) if z>.01 else None)
        c.drawRRect(rr(x+1.5,y+1.5,w-3,h-3,52),pin(BLA,.4*k*m,Style=TR,StrokeWidth=3)); etiqueta(c,'Imágenes recreadas',.0)
    if r>0: # el primero de la lista
        for j in range(3): Y=y+250+j*136; caja(c,x,Y,w,116,34,BLA,.75*k*r); caja(c,x+34,Y+34,48,48,16,NEG,.08*k*r); [caja(c,x+112,Y+36+u*28,(420,560)[u]-j*50,14,7,NEG,.10*k*r) for u in(0,1)]
        z=mu(t-qr-.05,1.6,.62); e=.86+.14*z; g=1+.02*math.sin(t*5); c.save(); c.translate(x+w/2,y+110); c.scale(e*g,e*g); c.translate(-x-w/2,-y-110); halo(c,x+w/2,y+110,620,AM,.28*k*r); sombra(c,x,y,w,220,50,80,32,.30*k*r,0x4A3A12); caja(c,x,y,w,220,50,BLA,k*r); c.drawRRect(rr(x+3,y+3,w-6,214,47),pin(AM,k*r,Style=TR,StrokeWidth=7)); negro(c,x+38,y+38,144,144,46,k*r); emblema(c,x+110,y+110,84,k*r); tex(c,'El Club del Constructor',x+216,y+100,58,700,NEG,k*r,-.045); tex(c,'elclubdelconstructor.org',x+218,y+152,34,500,0xFF9A6B00,k*r,-.015); u=96; dorado(c,x+w-u-36,y+62,u,u,30,k*r); tex(c,'1',x+w-36-u/2,y+62+70,62,700,NEG,k*r,-.03,'c'); c.restore()
    q,s_=(BU[n][7]-.10,BU[n][1]) if n>=0 else (1e9,'')
    sig=BU[n+1][0] if n+1<len(BU) else None; z=mu(t-t4-.05,1.6,.72); buscador(c,t,x,92-(1-z)*120,w,s_,q+.10,.040,k*cl(z),108,False,46,sig-.22 if sig else None)
V.E(t4,t5,'cla',buscan,'D',True)
# ------------------------------------------------ mensajes que no paran de entrar
c2=V.cap[1]; t6=c2['a']+.1; ME=['Necesito un baño nuevo','¿Hacéis tejados?','Quiero una cocina','Busco presupuesto','Reforma de un piso','Se me ha roto la ducha','¿Cuándo podéis venir?','Casa nueva en Inca','Pintar un local','Cambiar ventanas']
def mensajes(c,t):
    k=io(t,t5,t6+.3,.5,.25); esc=1.; d=max(0,t-t5-1.4)*84
    for j,s_ in enumerate(ME+ME):
        q=t5+.10+j*.19; y=130+j*104-d-max(0,j-6)*0; x=90 if j%2==0 else 420+60*(j%3)
        if y<-100 or y>930: continue
        z=mu(t-q,1.8,.62)
        if z<=0: continue
        n=anc(s_,38,600,-.02)+122; aa=k*cl(z*1.5)*cl((900-y)/70)*cl((y+60)/60); e=.7+.3*z; c.save(); c.translate(x,y+42); c.scale(e,e); c.translate(-x,-y-42); sombra(c,x,y,n,84,38,34,14,.35*aa); caja(c,x,y,n,84,38,BLA if j%3 else 0xFFFFE9AE,aa); cc=[0xF6B51E,0x3A6FD8,0x3FA35B,0xE0708A,0x8A63D2][j%5]; c.drawCircle(x+46,y+42,27,pin(0xFF000000|cc,aa)); ico(c,'user',x+31,y+27,30,BLA,aa,2.2); tex(c,s_,x+88,y+55,38,600,NEG,aa,-.02); c.restore()
V.E(t5,t6+.2,'osc',mensajes,None,True)
# ------------------------------------------------ una cosa muy bonita
V.llena(c2['b']-.7,.5)
def eco(c,t,r): frase(c,t,a(464)-.05,b(467)+.35,'Una cosa muy bonita:',[('economía ',300),('colaborativa',700,AM)],tam=112)
V.nosub.append((a(463)-.1,b(467)+.4))
# ------------------------------------------------ una parte de la cuota, para todos
t7=a(469)-.25; t8=b(508)+.2
def cuota(c,t):
    k=io(t,t7,t8+.35,.5,.35); q1,q2,q3,q4=a(475)-.1,a(488)-.45,a(502)-.25,a(505)-.15; z=mu(t-t7-.1,1.5,.7); x,y,w,h=100,120+(1-z)*140,980,190; tarj(c,x,y,w,h,54,k*cl(z),som=.22); tex(c,'Tu suscripción',x+44,y+72,40,700,NEG,k*cl(z),-.03); f=es(P(t,q1,.6)); bw=w-88; caja(c,x+44,y+104,bw*(1-.24*f)-8*f,50,25,NEG,.92*k*cl(z)); m=es(P(t,q2,.8)); px,pw=x+44+bw*.76,bw*.24; X=le(px,590-pw/2,m); Y=le(y+104,470,m)-90*math.sin(math.pi*m); 
    if f>0: dorado(c,X+12*f*(1-m),Y+8*f*(1-m),pw,50,25,k*cl(f*3)*(1-cl((m-.75)*4)))
    if f>.4 and m<.4: tex(c,'Una parte',px+pw/2,y+72,36,700,0xFFB07A00,k*cl((f-.4)*3)*(1-m*2.5),-.02,'c')
    z=mu(t-q2-.45,1.7,.58)
    if z>0: u=190*z; [pulso(c,590,470,((t-q2)*.7+v/3)%1,110,340,0xFFE0A018,.7*k) for v in range(3)]; dorado(c,590-u/2,470-u/2,u,u,u*.31,k*cl(z)); ico(c,'megaphone',590-u*.27,470-u*.27,u*.54,NEG,k*cl(z),1.6)
    for j in range(10): # todos los socios: los que pagan y los que no
        zz=mu(t-t7-.5-j*.05,1.9,.66); X=136+j*101; Y=740; paga=j%2==0; on=es(P(t,(q3 if paga else q4)+j*.03,.4)); u=88*zz
        if zz<=0: continue
        if on>0: g=skia.Path(); g.moveTo(590,560); g.quadTo((590+X)/2,640,X,Y-50); traza(c,g,on,0xFFE0A018,.75*k,4)
        (dorado(c,X-u/2,Y-u/2,u,u,u*.31,k*cl(zz)) if on>.5 else caja(c,X-u/2,Y-u/2,u,u,u*.31,0xFF26262A if paga else 0xFFD3D4DA,k*cl(zz))); ico(c,'user',X-u*.27,Y-u*.27,u*.54,NEG if on>.5 else (AM if paga else 0xFF8C8D95),k*cl(zz),2)
    p=sal(P(t,q3,.45)); tex(c,'Para todos',590,866+(1-p)*24,52,700,NEG,k*p,-.04,'c')
V.E(t7,t8,'cla',cuota,'D',True)
# ------------------------------------------------ del montón a la fila
t9=b(534)+.14
def orden(c,t):
    k=io(t,t8,t9+.35,.5,.35); q1,q2=a(527)-.1,a(531)-.1; f=lambda j:es(P(t,q1+j*.035,.75)); 
    for j in range(12):
        z=mu(t-t8-.05-j*.04,1.8,.62); x0,y0,r0=150+880*ruido(j*1.7),150+600*ruido(j*2.9+3),(ruido(j)-.5)*70; g=f(j); fi,co=divmod(j,6); X=le(x0,136+co*181,g); Y=le(y0,360+fi*190,g); u=(132+18*math.sin(t*5+j)*(1-g)*.2)*z
        if z<=0: continue
        c.save(); c.translate(X,Y); c.rotate(r0*(1-g)+ (1-g)*6*math.sin(t*3+j)); sombra(c,-u/2,-u/2,u,u,u*.31,30,12,.4*k); (dorado if g>.6 else caja)(c,-u/2,-u/2,u,u,u*.31,*((k*cl(z),) if g>.6 else (0xFF33343A,k*cl(z),BLA,.14))); ico(c,ICT[j],-u*.27,-u*.27,u*.54,NEG if g>.6 else BLA,k*cl(z),1.8); c.restore()
        on=es(P(t,q2+j*.045,.35)); (c.drawCircle(X+u*.40,Y-u*.40,22*on,pin(BLA,k*on)),tex(c,str(j+1),X+u*.40,Y-u*.40+10,28,700,NEG,k*on,-.02,'c')) if on>0 else None
V.E(t8,t9,'osc',orden,None,True)
# ------------------------------------------------ a uno, el que se dedica a eso
t10=b(696)+.14
def auno(c,t):
    k=io(t,t9,t10+.35,.5,.35); q0,q1,q2,q3=a(662)-.3,a(674)-.35,a(685)-.25,a(693)-.1; z=mu(t-q0,1.5,.68); w=470; X0=590; hh=alto('ui_e','t_bano',w); y0=84
    if z>0: ui(c,'ui_e','t_bano',X0-w/2,y0+(1-z)*-260,w,k*cl(z*1.5))
    tod=es(P(t,q1,.45))*(1-es(P(t,q2-.25,.35))); uno_=es(P(t,q2,.6)); G=[(136+co*182,560+f*196,ICT[(f*6+co*5+3)%13]) for f in(0,1) for co in range(6)]; E_=8; G[E_]=(G[E_][0],G[E_][1],'drop')
    for j,(x,y,ic) in enumerate(G):
        if ic=='drop' and j!=E_: ic='key'
        g=skia.Path(); g.moveTo(X0,y0+hh+6); g.cubicTo(X0,y0+hh+110,x,y-190,x,y-72)
        if tod>0: traza(c,g,tod,0xFF9A9AA2,.55*k*tod,3.5,(3,12))
        if j==E_ and uno_>0: traza(c,g,uno_,0xFFE0A018,k,8)
    for j,(x,y,ic) in enumerate(G):
        zz=mu(t-t9-.25-j*.035,1.8,.68); on=uno_ if j==E_ else 0; 
        if ic=='drop' and j!=E_: ic='key'
        u=128*zz*(1+.22*on); al=k*cl(zz)*(1 if j==E_ else 1-.62*uno_); 
        if zz<=0: continue
        sombra(c,x-u/2,y-u/2,u,u,u*.31,34,14,.18*al,0x4A3A12); (dorado(c,x-u/2,y-u/2,u,u,u*.31,al) if on>.5 else caja(c,x-u/2,y-u/2,u,u,u*.31,BLA,al,NEG,.06)); ico(c,ic,x-u*.27,y-u*.27,u*.54,NEG if on>.5 else 0xFF6E6E76,al,1.8)
        if tod>.5: aspa(c,x+44,y-44,13,P(t,q1+.45+j*.03,.3),ROJ,k*tod*(0 if j==E_ and uno_>0 else 1),7)
    z=mu(t-q3,2.1,.52)
    if z>0: x,y,_=G[E_]; sello(c,x+30,y+118,'El mejor en baños',z,k,'star',-4,38,False)
V.E(t9,t10,'cla',auno,None,True)
# ------------------------------------------------ la rueda: uno para cada uno… y vuelta a empezar
c3=V.cap[2]; t11=c3['a']+.1; _AN=np.arange(1000)/1000*2*np.pi-np.pi/2; _RI=np.array([210,240,270,300,330]*200); _N1=np.arange(1000)
def rueda(c,t):
    k=io(t,t10,t11+.3,.5,.25); cx,cy=590,470; q1=a(752)-.10; qm=a(760)-.30; qc=a(763)-.15; qf=b(774); qs=a(787)-.30; m=es(P(t,qm,.7)); s8=es(P(t,qs,.75)); gi=(t-t10)*.10; paso=(b(757)-q1+.1)/10
    if m<1: # diez socios, diez trabajos
        al=k*(1-m); aro(c,cx,cy,300,BLA,.14*al,4); g=int(cl((t-q1)/paso,0,10)); n_=mu(t-t10-.05,1.6,.7); u0=170*max(.01,n_); negro(c,cx-u0/2,cy-u0/2,u0,u0,u0*.31,al); emblema(c,cx,cy,96*n_,al)
        for j in range(10):
            an=j/10*2*math.pi-math.pi/2+gi; x,y=cx+math.cos(an)*300,cy+math.sin(an)*300; z=mu(t-t10-.10-j*.045,1.9,.64); f=es(P(t,q1+j*paso,.42)); on=f>=.95; u=104*z*(1+.16*math.exp(-max(0,t-q1-j*paso-.40)*6)*on)
            if z<=0: continue
            if 0<f<1: X,Y=le(cx,x,f),le(cy,y,f); w=60; dorado(c,X-w/2,Y-w/2,w,w,19,al); ico(c,ICT[j],X-16,Y-16,32,NEG,al,2.2)
            (dorado if on else caja)(c,x-u/2,y-u/2,u,u,u*.31,*((al*cl(z),) if on else (0xFF2B2C32,al*cl(z),BLA,.16))); ico(c,'user',x-u*.27,y-u*.27,u*.54,NEG if on else BLA,al*cl(z),1.9); (pulso(c,x,y,P(t,q1+j*paso+.38,.5),50,96,AM,al) if on else None)
    if m>0: # mil socios: la luz da la vuelta
        e=.2+.8*m; av=le(0,.10,P(t,qc-.1,.9)) if t<qc+.8 else .10+.90*su(P(t,qc+.8,qf-qc-.75)); vu=max(0,t-qf)*.55; an=_AN+gi*1.5; rx=_RI*1.10*e; X=np.cos(an)*rx; Y=np.sin(an)*rx
        if s8>0: # la rueda se hace infinito
            th=_N1/1000*2*np.pi+t*.9; de=1+np.cos(th)**2*0+np.sin(th)**2; an8=(_RI-270)/60*26; X8=430*np.cos(th)/de*1.08; Y8=430*np.sin(th)*np.cos(th)/de*1.25; nx,ny=-np.sin(2*th),np.cos(th); no=np.hypot(nx,ny)+1e-6; X8=X8+an8*nx/no; Y8=Y8+an8*ny/no; X=X+(X8-X)*s8; Y=Y+(Y8-Y)*s8
        P2=np.stack([cx+X,cy+Y],1); pos=_N1/1000; 
        if t<qf: on=pos<av; br=np.abs(pos-av)<.018
        else: br=np.abs((pos-vu)%1)<.05; on=np.ones(1000,bool)
        ptos(c,P2[~on&~br],8*e,BLA,.26*k*m); ptos(c,P2[on&~br],9*e,AM,.92*k*m); ptos(c,P2[br],13*e,0xFFFFF0C4,k*m)
        al=k*m*(1-s8); u0=190; negro(c,cx-u0/2,cy-u0/2,u0,u0,u0*.31,al); (emblema(c,cx,cy,106,al))
        lab='1.000 socios' if t<qc+.2 else '100 trabajos' if t<qf-.6 else 'Y vuelta a empezar'; q_=qm if t<qc+.2 else qc+.2 if t<qf-.6 else qf-.6; p=sal(P(t,q_+.05,.4)); tex(c,lab,cx,874+(1-p)*24,46,700,BLA,k*p*(1-s8),-.03,'c')
V.E(t10,t11+.2,'osc',rueda,'D',True)
# ------------------------------------------------ con números: 1.500 al lado de 170.000 (áreas a escala)
t12=c3['b']-.12; t13=b(993)+.2
def numeros(c,t):
    k=io(t,t12,t13+.35,.4,.35); q1,q2=a(939)-.3,a(989)-.35; m=su(P(t,q2,.9)); L0=640; l0=L0*math.sqrt(1500/170000.); s_=le(4.6,1.,m); l=l0*s_; bx,by=le(590-l/2,110,m),le(330,860-l,m); z=mu(t-t12-.12,1.6,.62)
    if m>0: L=L0*s_*.0+L0*(.2+.8*m); X,Y=1078-L,866-L; halo(c,X+L/2,Y+L/2,620,AM,.20*k*m); sombra(c,X,Y,L,L,64,90,34,.45*k*m); dorado(c,X,Y,L,L,64,k*cl(m*3)); v=170000*es(P(t,q2+.15,.9)); tex(c,f'{int(v/1000)*1000:,}'.replace(',','.')+' €',X+L/2,Y+L*.52,112,700,NEG,k*cl((m-.5)*3),-.05,'c'); tex(c,'una reforma aceptada',X+L/2,Y+L*.64,44,400,NEG,k*cl((m-.6)*3)*.85,-.02,'c')
    if z>0: caja(c,bx,by,l*z,l*z,l*.18,BLA,k*cl(z)); (ico(c,'megaphone' if t<q1 else 'euro',bx+l*.24,by+l*.24,l*.52,NEG,k*cl(z)*(1-m)*abs(1-2*cl((t-q1+.12)/.24)) if abs(t-q1)<.12 else k*cl(z)*(1-m),1.8) if m<1 else None)
    n1='1.000 – 1.500 €'; p=sal(P(t,q1+.05,.45)); tex(c,n1,le(590,bx+l/2,m) if m<1 else bx+l/2,le(690,by-66,m)+(1-p)*30,le(84,40,m),700,BLA,k*p,-.045,'c' if m<.5 else 'c') if m<.02 else tex(c,'1.500 €',110,by-62,46,700,BLA,k*m,-.04)
    tex(c,'al mes, en anuncios',590 if m<.02 else 110,(752 if m<.02 else by-24)+(1-p)*30,40 if m<.02 else 30,400,GRC,k*p*(1 if m<.02 else m),-.015,'c' if m<.02 else 'l')
    if m>0: tex(c,'Áreas a escala',110,866+44,22,400,GRC,k*m,.0)
V.E(t12,t13,'osc',numeros,'D',True)
# ------------------------------------------------ entre todos: la suma de las cuotas
t14=b(1040)+.12
def bote(c,t):
    k=io(t,t13,t14+.35,.5,.35); q0,q1=a(1024)-.2,a(1027)-.05; f=es(P(t,q1,a(1040)-q1+.05)); v=le(1200,10000,f); x,y,w,h=300,360,580,500; z=mu(t-t13-.1,1.5,.7)
    s_=f'{int(round(v/100)*100):,}'.replace(',','.')+' €'; tex(c,s_,590,250,190,200,NEG,k*sal(P(t,q0,.45)),-.055,'c'); tex(c,'al mes, entre todos' if f>.02 else 'al mes, uno solo',590,316,40,400,GRI,k*sal(P(t,q0+.1,.45)),-.015,'c')
    aa=k*cl(z); caja(c,x,y,w,h,64,BLA,.60*aa); lv=le(.12,.90,f); cor(c,x,y,w,h,64); Y=y+h*(1-lv); c.drawRect(R(x,Y+10,w,h),skia.Paint(Alphaf=aa*.35,Shader=lin(0,Y,0,y+h,[0xFFFFD04A,0xFFEFA60A]))); 
    for j in range(66): # monedas
        q=q1+(j/66)*(a(1040)-q1)-.35 if j>7 else -9; u=(t-q)/.45; fi,co=divmod(j,9); X=x+40+co*62+(31 if fi%2 else 0)*.6; Yf=y+h-44-fi*62
        if u<=0: continue
        Yy=le(y-160,Yf,min(1,u*u)); c.drawCircle(X,Yy+3,27,pin(0xFFB57F08,aa)); c.drawCircle(X,Yy,27,pin(0xFFF7BB2A,aa)); c.drawCircle(X,Yy,19,pin(0xFFFFE08A,.8*aa,Style=TR,StrokeWidth=3)); ico(c,'user' if j%2 else 'euro',X-12,Yy-12,24,NEG,aa*.85,2.4)
    c.restore(); c.drawRRect(rr(x+3,y+3,w-6,h-6,61),pin(NEG,.16*aa,Style=TR,StrokeWidth=6)); caja(c,x+26,y+36,16,h*.55,8,BLA,.75*aa)
V.E(t13,t14,'cla',bote,None,True); V.llena(a(1040)+.38,.6)
def quepasa(c,t,r): frase(c,t,a(1041)-.05,b(1044)+.45,'',[('¿Qué va a ',300),('pasar?',700,AM)],tam=140)
V.nosub.append((a(1041)-.1,b(1044)+.5))
# ------------------------------------------------ antes de que acabe 2027
t15=a(844)-.2; t16=a(858)-.25; t17=b(879)+.15; MES='E F M A M J J A S O N D'.split()
def anyo(c,t):
    k=io(t,t15,t16+.35,.5,.35); f=P(t,t15+.2,t16-t15-.2); tex(c,'2027',590,520,430,200,BLA,k*sal(P(t,t15,.6)),-.06,'c'); 
    for j,m in enumerate(MES): x=110+j*82; on=f*12>j; z=mu(t-t15-.1-j*.03,1.9,.7); u=66*z; (dorado(c,x+33-u/2,640,u,u,21,k*cl(z)) if on else caja(c,x+33-u/2,640,u,u,21,BLA,.10*k*cl(z))); tex(c,m,x+33,683,30,700,NEG if on else GRC,k*cl(z),0,'c')
V.E(t15,t16,'osc',anyo,'D',True)
def referencia(c,t):
    k=io(t,t16,t17+.35,.5,.35); q=a(866)-.45; m=es(P(t,q,.9)); foto(c,'chalet_ok',t,t16,t17+.4,k,1.05,1.16,.30,.5,m<.3); c.drawPaint(pin(0xFF0B0B0D,.45*m*k)); z=mu(t-q,1.25,.76)
    if z>0: ventana(c,70,118+(1-z)*800,1060,716,'ui_f/reformas.png',0,k*cl(z*1.5),1,3,-7+4*P(t,q,6),osc=True)
    qq=a(878)-.2; mr=es(P(t,qq-.9,.8)); raton(c,le(1000,70+1060*.80,mr),le(940,118+54+662*.895,mr),k*cl((t-qq+1.)*4),P(t,qq,.5))
V.E(t16,t17,'foto',referencia,None,True); V.llena(t17-.05,.75)
def fin_(c,t,r): frase(c,t,a(825)-.1,V.fin['a']+.1,'Estar dentro del club',[('es una ',300),('ventaja',700,AM)],tam=128)
V.nosub.append((a(823)-.1,V.dur)); V.sobre_=[eco,quepasa,fin_]
V.pases=[pase(c1['a'],c1['b'],'',[[('Que nos ',300),('busquen',700)]],'radial'),pase(c2['a'],c2['b'],'',[[('¿Y cómo se ',300),('reparte?',700)]],'radial','neg'),pase(c3['a'],c3['b'],'',[[('Con ',300),('números',700)]],'radial')]
if __name__=='__main__': main(V)
