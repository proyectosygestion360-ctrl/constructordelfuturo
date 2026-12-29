# e_h.py : Historias para aprender
from vid import *; from pie import *
import re,soundfile as sf
V=Video('h'); a,b=V.a,V.b
V.ap=dict(f='cla',col='neg',cual=21,ico='chat',tit=[[('Historias',700)],[('para aprender',300)]],pie='Para contarlas entre todos',tam=128)
V.ci=dict(l1=[('¿Y tu ',300),('historia',700,AM),('?',300)],l2='Cuéntala en la comunidad del club',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja · Historias para aprender'; V.chips=[(7.9,13.6)]
V.negrita((6,9),(12,14),(25,26),31,37,(41,43),45,47,54,(60,60),65,(67,69),75,(77,80),87,97,106,(112,113),(251,254),258,260,287,(290,296),502,(506,509),(514,516),(521,523),(526,530),535,(541,544),(548,549),558,559,580,582,585,592,596,(608,609),(615,616),620,(631,632),(636,638),(640,641),(650,651),(653,655),(663,664),669,682,(692,694),(695,697),(699,702),(708,710),(716,718),(720,722),(724,726),(730,732),736,(745,746),752,(760,761),(883,884),(890,891),(892,894),(925,926),930,(938,938),(943,945),(948,952),(776,776),(1002,1003),(1006,1008),1017,1023,(1027,1028),(819,821),823,(826,827),(831,834),(840,842),(849,850),1055,1058,(1070,1074),(1078,1079),(1083,1084),1089,1093,(1099,1101),(1118,1120),(1124,1126),1185,(1192,1195),1200,1201,(1205,1206),1229,1233,(1249,1250),1261,1267,(1270,1271),(1274,1275),1315,1322,1329,(169,170),(178,179),(182,183),186,191,(200,201),208,212,214,1408,(1410,1411),1414,(1416,1421),1425,(1429,1430),1435,(1446,1447))
T0=V.tit['a']
def W_(i,j,neg=(),qu={}): return [(qu.get(n,re.sub('[«»"]|--','',V.pal[V.i[n]]['w'])),a(n)-.07,n in neg) for n in range(i,j+1) if n in V.i]
def zona(f): # la misma escena con Alex a la izquierda
    def g(c,t): c.save(); c.translate(634,0); f(c,t); c.restore()
    return g
def linea(c,t,L,x,y,tam,k=1.,ls=-.04): # [(texto,peso,color,palabra)]
    for s_,w,co,i in L: z=sal(P(t,a(i)-.1,.42)); x+=tex(c,s_,x,y+(1-z)*tam*.5,tam,w,co,k*z,ls)
# --- gancho: de la zona oscura a la vuelta a la tortilla
def h1(c,t):
    k=1.; q=a(1145)-.1; luz=es(P(t,q+.38,.4)); 
    if luz>0: fondo(c,t,'cla',luz)
    co=mez(0xFFFFFF,0x121214,luz); x,y,w,h=104,86,950,610; o=es(P(t,a(1133)-.2,.5))*(1-luz)
    def mala(c,x,y,w,h,k): i=img('img/ducha_mal.png'); pon(c,i,x,y,w,h,54,k,cubre(i,w,h,1.30-.1*P(t,0,3),.22,.62)); c.drawRRect(rr(x,y,w,h,54),pin(0xFF050507,.62*o*k))
    z=mu(t+.15,1.4,.75); c.save(); c.translate(0,(1-z)*70); tortilla(c,t,q,x,y,w,h,mala,'img/ducha_ok.png',k,.82,90); c.restore()
    etiqueta(c,'Imágenes recreadas',.8*k*sal(P(t,.3,.4)),x+22,y+22)
    q1,q2=a(1138)-.12,a(1143)-.12; u=k*(1-es(P(t,q1-.2,.18))); linea(c,t,[('He estado en la ',300,BLA,1130),('zona oscura',700,AM,1134)],112,850,78,u); u=k*(1-es(P(t,q2-.2,.18))); linea(c,t,[('Eso lo he hecho ',300,BLA,1138),('mal',700,AM,1142)],112,850,104,u); linea(c,t,[('Pero le he dado ',300,co,1143),('la vuelta',700,AM if luz<.5 else 0xFFD08F00,1147)],112,850,88,k)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(V.tit['b']-.6,.6)
# --- con clientes, con obras, con personal
t1=a(39)-.3; t2=a(55)-.25
def mano(c,t):
    k=io(t,t1,t2+.4,.5,.35); L=[(2,'users','Con ','personal',a(54)-.2,6,352),(0,'user','Con ','clientes',a(45)-.2,-6,-352),(1,'crane','Con ','obras',a(47)-.2,0,0)]
    for col,ic,s1,s2,q,g,dx in L:
        z0=mu(t-t1-.12-col*.09,1.5,.7); z=mu(t-q,1.6,.62)
        if z0<=0: continue
        w,h=344,560; x=640+dx-w/2; y=150+abs(g)*3+(1-z0)*520+math.sin(t*1.6+dx)*5; c.save(); c.translate(x+w/2,y+h); c.rotate(g*z0*.8); giro(c,0,-h/2,0,(1-z)*-22 if z<1 else 0,0,.94+.06*z); c.translate(-x-w/2,-y-h); al=k*cl(z0*1.5); sombra(c,x,y,w,h,52,80,34,.5*al)
        if col==1: dorado(c,x,y,w,h,52,al)
        elif col==0: caja(c,x,y,w,h,52,BLA,al)
        else: c.drawRRect(rr(x,y,w,h,52),skia.Paint(AntiAlias=True,Alphaf=al,Shader=lin(x,y,x+w,y+h,[0xFF34353B,0xFF18181B]))); c.drawRRect(rr(x+1,y+1,w-2,h-2,51),pin(BLA,.16*al,Style=skia.Paint.kStroke_Style,StrokeWidth=2))
        tn=BLA if col==2 else NEG; ac=AM if col==2 else NEG if col==1 else 0xFFD08F00; ico(c,ic,x+w/2-86,y+86,172,ac,al*(.35+.65*cl(z)),1.15)
        for u in range(3): caja(c,x+40,y+316+u*26,[264,220,150][u]*(.3+.7*sal(P(t,t1+.4+u*.1+col*.1,.5))),11,5.5,tn,.13*al)
        n=anc(s1,46,300,-.03)+anc(s2,46,700,-.03); X=x+40; X+=tex(c,s1,X,y+h-56+(1-cl(z))*20,46,300,tn,al*cl(z),-.03); tex(c,s2,X,y+h-56+(1-cl(z))*20,46,700,tn,al*cl(z),-.03); c.restore()
V.E(t1,t2,'osc',mano,'D',True)
# --- la comunidad, donde se cuentan
t3=a(85)-.2
def comun(c,t):
    k=1-es(P(t,t3-.05,.4)); z=mu(t-t2-.08,1.3,.8); x,y,w,h=100,92,1256,806; ventana(c,x,y+(1-z)*560,w,h,'ui_d/larga_comunidad.png',le(0,760,su(P(t,t2+1.0,6.4))),k*cl(z*1.4),1,4*(1-z),0)
    for j in range(16): # ánimos que suben desde las publicaciones
        q=a(67)+j*.33; f=P(t,q,2.1)
        if not 0<f<1: continue
        X=x+300+ruido(j)*780+34*math.sin(t*2.4+j); Y=y+h-90-f*520; r_=34*mu(t-q,2.2,.6)*(1-.2*f); al=k*(1-f**3); (dorado if j%3 else negro)(c,X-r_,Y-r_,2*r_,2*r_,r_,al); ico(c,['thumb','chat','thumb','handshake'][j%4],X-r_*.55,Y-r_*.55,r_*1.1,NEG if j%3 else AM,al,2)
V.E(t2,t3,'cla',comun,'d',True); V.llena(t3,.8)
def malcli(c,t,r): frase(c,t,a(250)-.06,V.cap[0]['a']+.1,'',[('Quedar ',300),('mal',700,AM),(' con un cliente',300)],y=962,tam=112)
c1,c2,c3,c4=V.cap; V.nosub.append((a(250)-.1,c1['a']+.2))
# --- bañera por plato de ducha
t4=c1['b']-.14; t5=a(500)-.25
def antes(c,t):
    m=su(P(t,a(293)-.35,1.5)); i,j=img('img/banera.png'),img('img/ducha_ok.png'); z=le(1.02,1.09,P(t,t4,t5-t4+.5)); pon(c,i,0,0,W,H,0,1,cubre(i,W,H,z,.3,.5)); X=le(-70,W+70,m)
    if m>0: c.save(); c.clipRect(R(0,0,max(0,X),H)); pon(c,j,0,0,W,H,0,1,cubre(j,W,H,z,.3,.5)); c.restore()
    velo(c,.9)
    if 0<m<1: c.drawRect(R(X-3,0,6,H),pin(BLA,.95)); sombra(c,X-46,430,92,92,46,34,12,.45); caja(c,X-46,430,92,92,46,BLA); ico(c,'swap',X-24,452,48,NEG,1,2.2)
    etiqueta(c,'Imagen recreada',io(t,t4+.4,t5)); pild(c,110,104,'swap','Bañera por plato de ducha',io(t,t4,t5+.2),mu(t-a(290)+.1,1.9,.6))
V.E(t4,t5,'foto',antes,'D',True)
# --- una semana de retraso y el desborde
t6=a(524)-.2
@zona
def retraso(c,t):
    k=io(t,t5,t6+.35,.5,.35); q=a(505)-.1; z=mu(t-t5-.1,1.5,.75); x,y,w,h=110,92,1066,228; sombra(c,x,y+(1-z)*200,w,h,56,70,28,.18*k,0x4A3A12); caja(c,x,y+(1-z)*200,w,h,56,BLA,k*cl(z)); n=0
    for j,d in enumerate('LMXJVSD'):
        on=es(P(t,q+j*.15,.32)); n+=on; X=x+38+j*143.5; Y=y+48+(1-z)*200; e=1+.10*math.sin(math.pi*on); s_=130*e; caja(c,X+65-s_/2,Y+65-s_/2,s_,s_,40*e,mez(0xF0F0F4,0xF8B81F,on),k*cl(z)); tex(c,d,X+65,Y+(82 if on<.02 else 60),52 if on<.02 else 34,600,NEG,k*cl(z)*(1-.35*on),0,'c'); p=skia.Path(); r_=17*on; cx,cy=X+65,Y+92; p.moveTo(cx-r_,cy-r_); p.lineTo(cx+r_,cy+r_); p.moveTo(cx+r_,cy-r_); p.lineTo(cx-r_,cy+r_); c.drawPath(p,pin(NEG,k*cl(on*2),Style=skia.Paint.kStroke_Style,StrokeWidth=7,StrokeCap=skia.Paint.kRound_Cap)) if on>.02 else None
    p=sal(P(t,q-.1,.5)); n_=tex(c,f'+{int(round(n))}',98,640+(1-p)*50,300,200,NEG,k*p,-.06); tex(c,'días',122,724+(1-p)*40,60,300,NEG,k*p,-.03); tex(c,'de retraso',122+anc('días ',60,300,-.03)+8,724+(1-p)*40,60,700,NEG,k*p,-.03)
    qd=a(514)-.35; al=k; yb=868
    for j in range(20): # lo que ya había: se amontona
        co=j%4; f=j//4; q_=qd+j*.068; u=P(t,q_,.42)
        if u<=0: continue
        X=600+co*146+(ruido(j)-.5)*22; Y=yb-(f+1)*70; Yy=Y-(1-ent(u))*760; v=t-q_-.42; Yy-=abs(math.sin(v*12))*14*math.exp(-v*9) if v>0 else 0; g=(ruido(j+5)-.5)*9; c.save(); c.translate(X+66,Yy+30); c.rotate(g+(1-u)*24*(ruido(j+2)-.5)); bloque(c,-66,-30,132,60,al,0,['home','drop','brick','tiles','roller','window','pool','bolt'][j%8]); c.restore()
    sello(c,886,700,'No podía cubrirla',mu(t-a(522)+.12,2.3,.52),k,'x',-5,54,False)
V.E(t5,t6,'cla',retraso,'I',True)
# --- a punto de perder el cliente
t7=a(532)-.22; V.llena(t6,.7)
def perder(c,t,r): frase(c,t,a(524)-.1,t7+.1,'Estuve a punto de',[('perder ',300),('el cliente',700,AM)],y=962,tam=112)
V.nosub.append((a(524)-.12,t7))
# --- la llamada
t8=a(565)-.2
def llamada(c,t):
    foto(c,'gris',t,t7,t8+.4,1,1.30,1.38,.05,.0); k=1-es(P(t,t8-.1,.35)); z=mu(t-t7-.12,1.7,.62); x,y,w,h=110,96,690,150; al=k*cl(z*1.5); c.save(); c.translate(x+w/2,y+h/2); e=.55+.45*z; c.scale(e,e); c.translate(-x-w/2,-y-h/2); sombra(c,x,y,w,h,75,60,24,.5*al); negro(c,x,y,w,h,75,al*.97); caja(c,x+22,y+22,106,106,53,0xFF3A3F3E,al); tex(c,'C',x+75,y+94,52,600,BLA,al,0,'c'); tex(c,'Un compañero',x+154,y+68,42,700,BLA,al,-.025); L=t<a(538)-.05; dd='.'*(1+int(t*3)%3); tex(c,'Llamando'+dd if L else 'En otra obra, en otro sitio',x+154,y+112,30,400,GRC,al,-.01)
    X,Y=x+w-75,y+75
    if L:
        for u in range(2): o=(t*1.1+u*.5)%1; c.drawCircle(X,Y,53+46*o,pin(AM,.55*(1-o)*al,Style=skia.Paint.kStroke_Style,StrokeWidth=5*(1-o)+1))
    c.save(); c.translate(X,Y); c.rotate(math.sin(t*34)*9*(1 if L and (t*1.1)%1<.5 else 0)); dorado(c,-53,-53,106,106,53,al); ico(c,'phone',-27,-27,54,NEG,al,2); c.restore(); c.restore()
    X=110
    for ic,s_,i in (('layers','Obra gris',548),('brick','Ladrillo',558),('box','Bloque',559)): X+=max(pild(c,X,806,ic,s_,k,mu(t-a(i)+.1,1.9,.6)),1)+18 if t>a(i)-.1 else 0
V.E(t7,t8,'foto',llamada,'D',True)
# --- casa limpia: rápida, ordenada, impecable… y el polvo
t9=a(630)-.2
def limpia(c,t):
    foto(c,'limpia',t,t8,t9+.4,1,1.02,1.12,.35,.6); k=1-es(P(t,t9-.1,.35)); polvo(c,t,a(606)-.1,a(612)+.4,1.); velo(c,.35)
    for j,(s_,i) in enumerate((('Rápida',580),('Ordenada',582),('Impecable',585))):
        z=mu(t-a(i)+.18,1.8,.6); 
        if z>0: x,y=110,96+j*104; n=anc(s_,50,700,-.03)+150; al=k*cl(z*1.5); c.save(); c.translate(x,y+43); c.scale(.7+.3*z,.7+.3*z); c.translate(-x,-y-43); sombra(c,x,y,n,88,44,44,16,.4*al); negro(c,x,y,n,88,44,al); dorado(c,x+12,y+12,64,64,32,al); p=skia.Path(); p.moveTo(x+30,y+45); p.lineTo(x+40,y+56); p.lineTo(x+59,y+33); traza(c,p,es(P(t,a(i)+.05,.35)),NEG,al,7); tex(c,s_,x+98,y+62,50,700,BLA,al,-.03); c.restore()
V.E(t8,t9,'foto',limpia,'D',True)
# --- en dos días
def dos(c,t):
    fin=c2['a']+.1; k=1-es(P(t,fin-.15,.2)); q=a(631)-.12; numero(c,t,t9,fin+.6,'SE PUEDE HACER EN',2,'días',None,y=470,tam=420,osc=False,suft=96); z=sal(P(t,a(639)-.1,.45)); X=600; X+=tex(c,'si sabes ',X,470+(1-z)*36,64,300,NEG,k*z,-.03); tex(c,'hacerlo',X,470+(1-z)*36,64,700,NEG,k*z,-.03)
    for j in range(2):
        z=mu(t-q-.1-j*.14,1.7,.66); f=es(P(t,a(634)-.1+j*.55,.55)); x=112+j*540; y=560+(1-z)*220
        if z>0: w,h=516,240; sombra(c,x,y,w,h,56,60,24,.2*k,0x4A3A12); caja(c,x,y,w,h,56,BLA,k*cl(z)); c.save(); c.clipRRect(rr(x,y,w,h,56),skia.ClipOp.kIntersect,True); c.drawRect(R(x,y,w*f,h),skia.Paint(Alphaf=k,Shader=lin(0,y,0,y+h,[0xFFFFD04A,0xFFEFA60A]))); c.restore(); tex(c,'Día',x+44,y+76,40,500,NEG,k*cl(z),-.02); tex(c,str(j+1),x+42,y+200,130,300,NEG,k*cl(z),-.04); zz=mu(t-a(634)-.35-j*.55,2.2,.5); ico(c,'check',x+w-140,y+74,92*max(zz,.01),NEG,k*cl(zz),2.2) if zz>0 else None
V.E(t9,c2['a']+.12,'cla',dos,None,True)
# --- «sí, lo sé hacer»
V.llena(c2['b']-.7,.5); t10=a(646)-.2; t11=a(678)-.25
def dijo(c,t):
    k=io(t,t10,t11+.35,.45,.3); z=mu(t-t10-.05,1.9,.65); caja(c,116,120,92*max(z,.01),92*max(z,.01),30,0xFF3A3F3E,k*cl(z)); tex(c,'C',162,184,44,600,BLA,k*cl(z),0,'c'); zz=k*sal(P(t,t10+.1,.5)); tex(c,'El compañero',236,164,38,600,BLA,zz,-.02); tex(c,'La persona que envié',236,202,26,400,GRC,zz,-.01); c.drawRect(R(116,246,1040,1.5),pin(BLA,.12*k)); q=a(650)-.15
    q0=a(647)+.1; puntos(c,t,116,300,k*cl(mu(t-q0,2,.62)),True) if q0<t<q else None
    du=es(P(t,a(663)-.1,.7)); c.save(); c.translate(116,300); c.rotate(-2.2*du); c.translate(-116,-300); burbuja(c,t,q,[('Sí,',a(651)-.1,True),('sé',a(653)-.1,False),('hacerlo.',a(655)-.15,True)],116,300,False,k*(1-.45*du),92,None,True,900); c.restore()
    z=sal(P(t,a(661)-.1,.45)); tex(c,'Lo dijo más por',118,640+(1-z)*30,44,400,GRC,k*z,-.02); linea(c,t,[('querer ',300,BLA,668),('complacerme',700,AM,669)],112,744,112,k)
V.E(t10,t11,'osc',dijo,'D',True)
# --- el resultado: la cámara va señalando lo que está mal
t12=a(738)-.25
def desastre(c,t):
    i=img('img/ducha_mal.png'); z,ix,iy,py=claves(t,[(0,1.04,.33,.5,540),(a(691)-.3,1.62,.36,.45,470),(a(715)-.35,1.66,.345,.905,668),(a(734)-.35,1.04,.33,.5,540)]); z*=1+.02*P(t,t11,12); w,h=W*z,H*z; x=cl(620-ix*w,W-w,0); y=cl(py-iy*h,H-h-300,0); pr=lambda u,v:(x+u*w,y+v*h); c.drawPaint(pin(0xFF060608)); pon(c,i,x,y,w,h); velo(c,.75); yb=y+h
    if yb<H+2: c.drawRect(R(0,yb-330,W,H-yb+332),skia.Paint(Shader=lin(0,yb-330,0,yb-20,[rgb(0xFF060608,0),rgb(0xFF060608,1)])))
    etiqueta(c,'Imagen recreada',io(t,t11+.3,t12)); k1=io(t,a(693)-.1,a(715)-.25,.4,.3)
    if k1>0: # baldosas torcidas y rota, enmarcadas a mano
        for j,(u,v,an,al_) in enumerate(((.2905,.192,.110,.142),(.2165,.232,.072,.106),(.3985,.456,.104,.140))):
            X,Y=pr(u,v); g=skia.Path(); g.addRRect(rr(X-6,Y-6,an*w+12,al_*h+12,26)); traza(c,g,es(P(t,a(694)-.1+j*.20,.6)),AM2,k1,8)
        q=a(699)-.1; pild(c,110,800,'tiles','Baldosas mal puestas',k1*(1-es(P(t,q-.05,.18))),mu(t-a(694)+.1,1.9,.6)); pild(c,110,800,'tiles','Era de gran formato',k1,mu(t-q,1.9,.6))
    k2=io(t,a(716)-.1,a(734)-.3,.4,.3)
    if k2>0: # el nivel que no centra y las fugas
        q=a(724)-.35; zz=mu(t-q,1.6,.6); inc=5.5*(1+.12*math.sin(t*6)*math.exp(-(t-q)*1.2)) if t>q else 0; ff=es(P(t,q+.1,.6))
        if ff>0: X0,Y0=pr(.150,.9075); X1,_=pr(.549,.9075); g=skia.Path(); g.moveTo(X0,Y0); g.lineTo(X1,Y0); traza(c,g,ff,BLA,.9*k2,5,(2,14)); g=skia.Path(); g.moveTo(*pr(.150,.9035)); g.lineTo(*pr(.40,.899)); g.lineTo(*pr(.549,.882)); traza(c,g,ff,AM2,k2,8)
        if zz>0: cx,cy=560,226; c.save(); c.translate(cx,cy+(1-zz)*-200); c.rotate(inc*zz); al=k2*cl(zz); sombra(c,-380,-44,760,88,44,60,24,.5*al); dorado(c,-380,-44,760,88,44,al); caja(c,-130,-29,260,58,29,0xFFE9F58A,al); c.drawRRect(rr(-130,-29,260,58,29),skia.Paint(AntiAlias=True,Alphaf=al,Shader=lin(0,-29,0,29,[0xFFE9F58A,0xFFB6CF3A,0xFFD9EE6E],[0,.6,1]))); bx=-78+6*math.sin(t*5)*math.exp(-(t-q)); caja(c,bx-38,-20,76,40,20,0xFFFBFFE0,.95*al); [c.drawRect(R(s*48-1.5,-29,3,58),pin(NEG,.75*al)) for s in(-1,1)]; c.restore()
        pild(c,110,336,'x','Sin nivel',k2,mu(t-a(726)+.12,1.9,.6)); n_=anc('Sin nivel',36,600,-.02)+122; pild(c,110+n_,336,'drop','Fugas de agua',k2,mu(t-a(730)+.12,1.9,.6))
        qf=a(730)-.1; FX,FY=pr(.515,.925)
        if t>qf:
            for j in range(5): o=((t-qf)*.7+j*.2)%1 if t-qf>j*.28 else 0; c.drawOval(R(FX-30-190*o,FY-9-46*o,60+380*o,18+92*o),pin(0xFFDDEBFF,.8*(1-o)*k2*cl((t-qf)*2),Style=skia.Paint.kStroke_Style,StrokeWidth=4*(1-o)+1)) if o>0 else None
            for j in range(3): o=((t-qf)*1.5+j*.33)%1; Y=FY-190+190*o*o; c.save(); c.translate(FX+(j-1)*46,Y); p=skia.Path(); p.moveTo(0,-20); p.cubicTo(4,-8,11,-2,11,6); p.cubicTo(11,13,6,17,0,17); p.cubicTo(-6,17,-11,13,-11,6); p.cubicTo(-11,-2,-4,-8,0,-20); c.drawPath(p,pin(0xFFE6F1FF,.95*k2*math.sin(math.pi*min(1,o*1.05)))); c.restore()
V.E(t11,t12,'foto',desastre,None,True)
# --- el cliente, a los cuatro días
t13=a(880)-.25
def enfado(c,t):
    i=img('img/enfadado.png'); z=1.05+.07*P(t,t12,6); s_,_=cam(i,z,.30,.5,560,520); pon(c,i,0,0,W,H,0,1,s_); velo(c,.85); etiqueta(c,'Escena recreada',io(t,t12+.4,t13)); q=a(748)-.1; k=io(t,t12+.3,t13+.2,.45,.35); n=2+int(round(2*es(P(t,a(751)-.05,.4)))); z=mu(t-a(744)+.15,1.8,.62)
    if z>0:
        x,y,w,h=770,104,390,250; al=k*cl(z*1.4); e=.7+.3*z+.05*math.sin(math.pi*P(t,a(751)-.05,.4)); c.save(); c.translate(x+w/2,y+h/2); c.scale(e,e); c.translate(-x-w/2,-y-h/2); sombra(c,x,y,w,h,56,60,24,.5*al); (dorado if n>=4 else negro)(c,x,y,w,h,56,al); tn=NEG if n>=4 else BLA; w_=tex(c,str(n),x+40,y+198,210,200,tn,al,-.05); tex(c,'días',x+58+w_,y+198,64,600,tn,al,-.03); c.restore()
V.E(t12,t13,'foto',enfado,None,True)
# --- la finca: seis viviendas, todos se conocen
t14=a(957)-.42
def finca(c,t):
    foto(c,'vecinos',t,t13,t14+.4,1,1.03,1.14,.32,.6); k=1-es(P(t,t14-.1,.35)); q=a(890)-.15; q2=a(892)-.05; q3=a(926)-.1; X=lambda j:166+j*180
    for j in range(5): f=es(P(t,q2+j*.09,.4)); c.drawLine(X(j)+58,162,le(X(j)+58,X(j+1)-58,f),162,pin(AM,k*cl(f*4),StrokeWidth=6,Style=skia.Paint.kStroke_Style,StrokeCap=skia.Paint.kRound_Cap)) if f>0 else None
    for j in range(6):
        z=mu(t-q-j*.10,1.9,.6); on=es(P(t,q3+.05+j*.08,.3)); nodo(c,X(j),162,112,'home',z,k,on>.5) if z>0 else None
        if z>0 and on>0: r_=20*mu(t-q3-.1-j*.08,2.3,.5); c.drawCircle(X(j)+46,116,max(0,r_),pin(BLA,k)); ico(c,'eye',X(j)+46-r_*.62,116-r_*.62,max(.1,r_*1.24),NEG,k,2.2)
V.E(t13,t14,'foto',finca,None,True)
# --- no te voy a recomendar
def norec(c,t):
    k=io(t,t14,c3['a']+.35,.45,.3); z=mu(t-t14-.02,1.9,.65); caja(c,116,120,92*max(z,.01),92*max(z,.01),30,0xFF3A3F3E,k*cl(z)); ico(c,'user',138,142,48,AM,k*cl(z),1.9); tex(c,'El cliente',236,180,40,600,BLA,k*sal(P(t,t14+.05,.4)),-.02); c.drawRect(R(116,246,1040,1.5),pin(BLA,.12*k)); h=burbuja(c,t,a(957)-.14,W_(957,963,(960,962,963)),116,292,False,k,60,None,True,900); burbuja(c,t,a(964)-.12,W_(964,972,(968,969,970,971,972)),116,292+h+26,False,k,78,None,True,960)
V.E(t14,c3['a']+.12,'osc',norec,None,False)
# --- culpa mía → la norma del decálogo
V.llena(c3['b']-.7,.5); t15=a(795)-.22; t16=a(982)-.2
def culpa(c,t,r): frase(c,t,a(787)-.08,t15+.1,'Perdóname, es todo',[('culpa ',300),('mía',700,AM)],y=962,tam=128)
V.nosub.append((a(787)-.1,t15))
def norma(c,t):
    k=io(t,t15,t16+.35,.45,.3); z=mu(t-t15-.05,1.5,.7); x,y,w,h=110,176,1066,520; al=k*cl(z*1.4); c.save(); giro(c,x+w/2,y+h/2,(1-z)*38,0,0,1); sombra(c,x,y,w,h,60,100,46,.24*al,0x4A3A12); caja(c,x,y,w,h,60,BLA,al); negro(c,x+44,y+44,92,92,30,al); emblema(c,x+90,y+90,50,al); tex(c,'Decálogo del ',x+162,y+106,46,300,NEG,al,-.03); tex(c,'Constructor',x+162+anc('Decálogo del ',46,300,-.03),y+106,46,700,NEG,al,-.03); c.drawRect(R(x+44,y+170,w-88,1.5),pin(NEG,.1*al)); f=es(P(t,a(798)-.1,.7)); caja(c,x+190,y+252,(anc('Somos honestos,',58,700,-.03)+16)*f,46,12,AM,.45*al); tex(c,'01',x+44,y+290,96,300,0xFFB98200,al,-.04); tex(c,'Somos honestos,',x+198,y+290,58,700,NEG,al,-.03); tex(c,'incluso cuando nos cuesta dinero.',x+198,y+360,52,300,NEG,al,-.03); tex(c,'Y reconocemos nuestros errores.',x+198,y+432,36,400,GRI,al*sal(P(t,a(800)-.1,.4)),-.02); c.restore()
V.E(t15,t16,'cla',norma,'D',True); V.llena(t16,.8)
t17=a(813)-.2
def cambio(c,t,r): frase(c,t,a(1024)-.06,t17+.1,'Tranquilo, que esto',[('te lo ',300),('cambio',700,AM)],y=962,tam=124)
V.nosub.append((a(1024)-.1,t17))
# --- desde cero
t18=a(828)-.2; t19=a(1051)-.22
GO=[a(818)-.05,a(820)+.12,a(823)-.02,a(826)+.05]
def picar(c,t):
    s_=sum(math.exp(-(t-q)*10)*math.sin((t-q)*70)*10 for q in GO if t>q); i=img('img/picar.png'); src,pr=cam(i,1.06+.08*P(t,t17,4)+.012*sum(math.exp(-(t-q)*9) for q in GO if t>q),.36,.5,640+s_,520+s_*.6); pon(c,i,0,0,W,H,0,1,src); X0,Y0=pr(.40,.52)
    for g,q in enumerate(GO):
        u=t-q
        if 0<u<1.1:
            for j in range(16): v=300+520*ruido(j+g*20); an=math.radians(-150+170*ruido(j+g*20+7)); x=X0+math.cos(an)*v*u; y=Y0+math.sin(an)*v*u+900*u*u; w=6+22*ruido(j+g*20+3); c.save(); c.translate(x,y); c.rotate(400*u*(ruido(j)-.5)+j*30); c.drawPath(skia.Path().addPoly([skia.Point(-w,-w*.5),skia.Point(w*.8,-w*.7),skia.Point(w,w*.5),skia.Point(-w*.6,w*.7)],True),pin([0xFFC9C6C0,0xFFA9A6A0,0xFFE3E0DA][j%3],1-P(u,.7,.4))); c.restore()
    polvo(c,t,GO[0],t18-.4,.7); velo(c,1.); etiqueta(c,'Imagen recreada',io(t,t17+.3,t18)); pild(c,110,104,'back','Desde cero',io(t,t17,t18+.2),mu(t-a(823)+.15,1.9,.6))
V.E(t17,t18,'foto',picar,'D',True)
def bien(c,t): clip(c,'H4',t,t18-.1,1,24,0,.74,True,t19+.3); pild(c,110,104,'users','Con gente que conozco',io(t,t18,a(843)+.1),mu(t-a(834)+.3,1.9,.6)); frase(c,t,a(843)-.08,t19+.15,'Al final, hecho',[('en ',300),('dos días',700,AM)],y=952,tam=124)
V.E(t18,t19,'foto',bien,None,True); V.nosub.append((a(843)-.12,t19))
# --- perfecto
t20=a(1067)-.22
def perfecto(c,t):
    i=img('img/ducha_ok.png'); src,_=cam(i,1.12-.08*P(t,t19,3),.33,.5,640,520); pon(c,i,0,0,W,H,0,1,src); f=P(t,t19+.35,1.2); bx=le(-400,W+400,su(f)); c.save(); c.drawPaint(skia.Paint(BlendMode=skia.BlendMode.kSoftLight,Shader=lin(bx-260,0,bx+260,200,[rgb(BLA,0),rgb(BLA,.85),rgb(BLA,0)]))) if 0<f<1 else None; c.restore(); velo(c,.65); etiqueta(c,'Imagen recreada',io(t,t19+.3,t20)); sello(c,330,170,'Perfecto',mu(t-a(1058)+.12,2.2,.5),io(t,t19,t20+.2),'check',-5,60)
V.E(t19,t20,'foto',perfecto,None,True)
# --- la vuelta a la tortilla: y ahora lo enseña orgulloso
t21=a(1085)-.16
def vuelta(c,t):
    k=io(t,t20,99999,.5,.35); q=a(1071)-.25; G=es(P(t,a(1077)-.3,.85)); x,y,w,h=(le(p,r_,G) for p,r_ in zip((104,120,960,640),(0,0,W,H))); r_=le(54,0,G); i=img('img/orgulloso.png'); zz=1.03+.07*P(t,a(1077)-.3,4)*G
    def mala(c,x,y,w,h,k): j=img('img/ducha_mal.png'); pon(c,j,x,y,w,h,54,k,cubre(j,w,h,1.03,.3,.5)); c.drawRRect(rr(x,y,w,h,54),pin(0xFF050507,.30*k))
    def buena(c,x,y,w,h,k): pon(c,i,x,y,w,h,r_,k,cubre(i,w,h,zz,.12,.5))
    if G<=0: tortilla(c,t,q,x,y,w,h,mala,buena,k,1.0,170)
    else: buena(c,x,y,w,h,1); velo(c,G)
    etiqueta(c,'Imágenes recreadas',.85*io(t,t20+.2,t21)); z=mu(t-a(1084)+.45,1.9,.58); pild(c,110,104,'thumb','Ahora sí me va a recomendar',io(t,t20,t21+.2),z,False,42)
V.E(t20,t21,'osc',vuelta,None,True)
# --- la confianza cae… y vuelve más arriba
t22=b(1126)+.2
def confianza(c,t):
    k=io(t,t21,t22+.35,.5,.35); x0,x1,yb=116,1170,850; q1=a(1089)-.15; q2=a(1116)-.1; q3=b(1126)
    p=skia.Path(); p.moveTo(x0,470); p.cubicTo(x0+120,470,x0+190,460,x0+280,470); L1=skia.PathMeasure(p,False).getLength(); p.cubicTo(x0+350,480,x0+350,780,x0+450,790); L2=skia.PathMeasure(p,False).getLength(); p.cubicTo(x0+540,798,x0+600,800,x0+660,770); L3=skia.PathMeasure(p,False).getLength(); p.cubicTo(x0+780,700,x0+820,330,x1-20,214); LT=skia.PathMeasure(p,False).getLength()
    f=(L1*es(P(t,t21+.15,q1-t21-.1))+(L2-L1)*es(P(t,q1,.7))+(L3-L2)*P(t,q1+.7,max(.2,q2-q1-.7))+(LT-L3)*su(P(t,q2,q3-q2)))/LT
    for j in range(5): c.drawRect(R(x0,yb-j*160,x1-x0,1.5),pin(NEG,.08*k))
    c.drawLine(x0,470,x1,470,pin(NEG,.30*k,StrokeWidth=3,Style=skia.Paint.kStroke_Style,PathEffect=skia.DashPathEffect.Make([4,12],0))); z=sal(P(t,t21+.1,.5)); tex(c,'La confianza ',x0,150+(1-z)*40,72,300,NEG,k*z,-.035); tex(c,'del cliente',x0+anc('La confianza ',72,300,-.035),150+(1-z)*40,72,700,NEG,k*z,-.035)
    if f>0:
        X,Y=en(p,f); d=skia.Path(); me=skia.PathMeasure(p,False); me.getSegment(0,LT*f,d,True); g=skia.Path(d); g.lineTo(X,yb); g.lineTo(x0,yb); g.close(); c.drawPath(g,skia.Paint(AntiAlias=True,Alphaf=k,Shader=lin(0,200,0,yb,[rgb(AM,.42),rgb(AM,0)]))); traza(c,p,f,0xFFE9A20C,k,12); sombra(c,X-26,Y-26,52,52,26,28,10,.35*k,0x5A3D00); c.drawCircle(X,Y,26,pin(NEG,k)); c.drawCircle(X,Y,11,pin(AM,k))
    pild(c,x0+330,604,'x','El fallo',k,mu(t-a(1089)-.15,1.9,.6)) if t>a(1089) else None; pild(c,560,206,'arrow','Con más fuerza',k,mu(t-a(1125)+.1,1.9,.6),False,40)
V.E(t21,t22,'cla',confianza,None,True); V.llena(t22,.8)
# --- nos equivocamos, rectificamos, lo hacemos bien
t23=a(1198)-.42
@zona
def pasos(c,t):
    k=io(t,t23,c4['a']+.4,.45,.3); L=[('x','Nos ','equivocamos',a(1200)-.18),('swap','Y ','rectificamos',a(1201)-.12),('check','Lo hemos ','hecho bien',a(1205)-.25)]
    for j,(ic,s1,s2,q) in enumerate(L):
        z0=mu(t-t23-.05-j*.07,1.6,.72); f=es(P(t,q,.5)); y=110+j*262
        if z0<=0: continue
        w,h=1066,232; x=110+(1-z0)*500; g=-180*(1-f); g=g if g>-90 else g+180; act=f>.5; c.save(); giro(c,x+w/2,y+h/2,g,0,0,1,2000); al=k*cl(z0); sombra(c,x,y,w,h,64,60,24,.45*al)
        if act and j==2: dorado(c,x,y,w,h,64,al)
        elif act: caja(c,x,y,w,h,64,BLA,al)
        else: caja(c,x,y,w,h,64,0xFF26272C,al,BLA,.12)
        if act: (negro if j==2 else dorado)(c,x+42,y+46,140,140,46,al); ico(c,ic,x+74,y+78,76,AM if j==2 else NEG,al,2.1); X=x+226; X+=tex(c,s1,X,y+140,70,300,NEG,al,-.035); tex(c,s2,X,y+140,70,700,NEG,al,-.035)
        else: caja(c,x+42,y+46,140,140,46,0xFF34353B,al); caja(c,x+226,y+84,420,22,11,BLA,.12*al); caja(c,x+226,y+126,280,22,11,BLA,.08*al)
        c.restore()
V.E(t23,c4['a']+.12,'osc',pasos,'I',True)
# --- la lección
V.llena(c4['b']-.7,.5); t24=a(1254)-.2; t25=a(1268)-.22
def deca(c,t):
    k=1-es(P(t,t25-.05,.35)); z=mu(t-t24-.05,1.35,.8); x,y,w,h=100,92,1256,806; ventana(c,x,y+(1-z)*560,w,h,'ui_d/larga_decalogo.png',le(0,330,su(P(t,t24+.6,2.6))),k*cl(z*1.4),1,4*(1-z),0)
V.E(t24,t25,'cla',deca,'d',True); V.llena(t25,.75)
t26=a(1315)-.2
def dinero(c,t,r): frase(c,t,a(1268)-.05,t26+.1,'Vamos a trabajar bien, aunque nos',[('cueste ',300),('dinero',700,AM)],y=962,tam=124)
V.nosub.append((a(1268)-.1,t26))
# --- cientos de historias
t27=a(163)-.2; ICH=['home','drop','tiles','crane','roof','pool','window','brick','roller','bolt','plank','key']
def cientos(c,t):
    k=io(t,t26,t27+.4,.5,.35); c.save(); giro(c,640,500,24,-16,7,1.05,1900); w,h,g=330,226,26; p=es(P(t,t26,1.2))
    for co in range(5):
        v=(70+24*(co%2))*(t-t26)*(1 if co%2 else -1)
        for f in range(-3,7):
            j=(co*7+f*3)%12; x=-190+co*(w+g); y=f*(h+g)+v+(-120 if co%2 else 0)+(1-p)*(500+co*90); oro=(co*3+f)%7==2
            if y>1250 or y<-420: continue
            al=k*p; (dorado(c,x,y,w,h,36,al) if oro else caja(c,x,y,w,h,36,0xFF2A2B31,al,BLA,.12)); T=NEG if oro else BLA; caja(c,x+24,y+24,62,62,20,T,(.14 if oro else .10)*al); ico(c,ICH[j],x+38,y+38,34,NEG if oro else AM,al,2); caja(c,x+104,y+34,120+40*ruido(j),14,7,T,.5*al); caja(c,x+104,y+60,80+30*ruido(j+3),10,5,T,.22*al)
            for u in range(3): caja(c,x+24,y+112+u*24,(w-48)*[1,.9,.55][u],11,5.5,T,.2*al)
    c.restore(); c.drawPaint(skia.Paint(Shader=lin(0,H*.6,0,H,[rgb(0xFF111114,0),rgb(0xFF111114,.94)]))); c.drawPaint(skia.Paint(Shader=lin(0,0,0,260,[rgb(0xFF111114,.75),rgb(0xFF111114,0)])))
V.E(t26,t27,'osc',cientos,'D',True)
# --- lo cuentas con tu voz
x_,sr_=sf.read(f'{AQUI}/m/h_voz.wav'); x_=x_ if x_.ndim==1 else x_.mean(1); _n=int(sr_/50); ENV=np.sqrt(np.convolve(x_[:len(x_)//_n*_n].reshape(-1,_n).__pow__(2).mean(1),np.ones(3)/3,'same')); ENV/=np.percentile(ENV,97); t28=a(180)-.2
def onda(c,t,x,y,w,alto_,al,col=BLA,n=54): # la voz de verdad, en barras
    for j in range(n):
        u=t-(n-1-j)*.034; e=float(ENV[int(cl(u*50,0,len(ENV)-1))]) if u>0 else 0; h=10+alto_*cl(e)**.8; X=x+j*w/n; caja(c,X,y-h/2,w/n*.56,h,w/n*.28,col if j<n-9 else AM,al*(.45+.55*j/n))
def voz(c,t):
    foto(c,'voz',t,t27,t28+.4,1,1.02,1.12,.08,.5); k=1-es(P(t,t28-.1,.35)); z=mu(t-t27-.2,1.7,.66); x,y,w,h=110,738,1040,130; al=k*cl(z); c.save(); c.translate(0,(1-z)*180); sombra(c,x,y,w,h,65,50,20,.45*al); negro(c,x,y,w,h,65,al*.94); e=1+.09*cl(float(ENV[int(cl(t*50,0,len(ENV)-1))])); dorado(c,x+65-46*e,y+65-46*e,92*e,92*e,46*e,al); caja(c,x+54,y+38,22,38,11,NEG,al); g=skia.Path(); g.addArc(R(x+45,y+44,40,44),0,180); c.drawPath(g,pin(NEG,al,Style=skia.Paint.kStroke_Style,StrokeWidth=5,StrokeCap=skia.Paint.kRound_Cap)); c.drawLine(x+65,y+90,x+65,y+98,pin(NEG,al,StrokeWidth=5,Style=skia.Paint.kStroke_Style,StrokeCap=skia.Paint.kRound_Cap)); onda(c,t,x+146,y+65,w-196,74,al); c.restore()
V.E(t27,t28,'foto',voz,None,True)
# --- y sale escrito y ordenado
t29=a(1409)-.16; q_or=a(200)-.3; q_le=a(208)-.15; q_gu=a(212)-.12; q_la=a(214)-.12
@zona
def texto(c,t):
    k=io(t,t28,t29+.35,.5,.3); z=mu(t-t28-.05,1.45,.74); m=es(P(t,q_la+.34,.7)); x,y,w,h=110,92+(1-z)*400,1066,le(790,372,m); al=k*cl(z*1.4); dy=-34*m
    if m>0: # las demás historias de la comunidad
        for j in range(2):
            Y=486+j*222+(1-es(P(t,q_la+.42+j*.10,.7)))*620; hh=200; caja(c,x,Y,w,hh,48,BLA,.80*al); caja(c,x+38,Y+36,76,76,26,0xFF3A3F3E,al*.9); ico(c,['crane','drop'][j],x+57,Y+55,38,AM,al,2); caja(c,x+138,Y+48,[300,360][j],20,10,NEG,.55*al); caja(c,x+138,Y+80,170,13,6.5,NEG,.18*al); [caja(c,x+38,Y+132+u*28,(w-76)*[.94,.62][u],14,7,NEG,.16*al) for u in range(2)]
    sombra(c,x,y,w,h,60,100,44,.22*al,0x4A3A12); caja(c,x,y,w,h,60,BLA,al); c.drawRRect(rr(x+2,y+2,w-4,h-4,58),pin(AM,al*es(P(t,q_la+.7,.4)),Style=skia.Paint.kStroke_Style,StrokeWidth=5)); c.save(); c.clipRRect(rr(x,y,w,h,60),skia.ClipOp.kIntersect,True); caja(c,x+44,y+42,88,88,30,0xFF24252A,al); tex(c,'TÚ',x+88,y+98,32,600,BLA,al,0,'c'); tex(c,'Tu historia',x+154,y+98,44,700,NEG,al,-.03)
    o=es(P(t,q_or,.8)); zi=mu(t-a(186)+.12,1.9,.58)
    if zi>0: n=212; X=x+w-44-n; c.save(); c.translate(X+n/2,y+86); c.scale(max(zi,.01),max(zi,.01)); c.translate(-X-n/2,-y-86); negro(c,X,y+48,n,76,38,al); c.save(); c.translate(X+44,y+86); c.rotate(t*70 if o<1 else 0); ico(c,'spark',-19,-19,38,AM,al,2); c.restore(); tex(c,'Con IA' if o>=1 else 'La IA',X+78,y+99,36,600,BLA,al,-.02); c.restore()
    c.drawRect(R(x+44,y+160,w-88,1.5),pin(NEG,.09*al))
    F=[(0,0,560,40,1),(0,88,930,20,0),(0,130,978,20,0),(0,172,860,20,0),(0,232,960,20,0),(0,274,900,20,0),(0,316,520,20,0)]
    for f,(fx,fy,an,al_,ti) in enumerate(F):
        X=0; mm=0
        while X<an-30:
            pw=min(an-X,(60+110*ruido(f*9+mm))*(1.5 if ti else 1)); s=f*9+mm; ap=sal(P(t,t28+.35+ruido(s)*1.3,.4)); dx=(ruido(s+1)-.5)*760; dy_=(ruido(s+2)-.5)*420; gx=(ruido(s+3)-.5)*70; oo=es(P(t,q_or+f*.05+mm*.02,.6)); cx0=x+w/2+dx+14*math.sin(t*1.8+s); cy0=y+440+dy_+10*math.cos(t*1.5+s); cx1=x+52+X+pw/2; cy1=y+216+fy+al_/2; PX,PY=le(cx0,cx1,oo),le(cy0,cy1,oo); c.save(); c.translate(PX,PY); c.rotate(gx*(1-oo)); lee=cl(1-abs((t-q_le)*3.4-f*.42)*1.4) if t>q_le else 0; co=mez(mez(0xF6B51E,0x2A2A30,oo) if not ti else mez(0xF6B51E,0x121214,oo),0xF6B51E,lee); hh=le(24,al_,oo); caja(c,-pw/2,-hh/2,pw,hh,hh/2,co,al*ap*(1 if ti else le(.95,.30+.65*lee,oo))); c.restore(); X+=pw+14; mm+=1
    zb=mu(t-q_le+.1,1.8,.65); pu=P(t,q_la,.55); zt=mu(t-q_gu,2.1,.55); fu=1-es(P(t,q_la+.3,.25)); yb=y+790
    if zb>0 and fu>0: n=330; bx,by=x+w-44-n,yb-130; e=(.7+.3*zb)*(1-.06*math.sin(math.pi*cl(pu*1.7))); aa=al*cl(zb)*fu; c.save(); c.translate(bx+n/2,by+45); c.scale(e,e); c.translate(-bx-n/2,-by-45); sombra(c,bx,by,n,90,45,40,14,.35*aa,0x7A5200); dorado(c,bx,by,n,90,45,aa); tex(c,'Publicar',bx+46,by+59,42,700,NEG,aa,-.02); caja(c,bx+n-78,by+13,64,64,24,NEG,.14*aa); ico(c,'arrow',bx+n-64,by+27,36,NEG,aa,2.2); c.restore()
    if zt>0 and fu>0: r_=45*zt; dorado(c,x+88-r_,yb-85-r_,2*r_,2*r_,r_,al*fu); ico(c,'thumb',x+88-24*zt,yb-85-24*zt,48*zt,NEG,al*fu,2); tex(c,'Me gusta',x+152,yb-71,40,600,NEG,al*cl(zt)*fu,-.02)
    c.restore(); m_=es(P(t,q_gu-.1,.55)); raton(c,le(x+w-90,x+w-210,m_),le(yb+90,yb-78,m_),al*P(t,q_gu-.15,.2)*(1-es(P(t,q_la+.35,.25))),pu); sello(c,x+w-250,y+h-14,'Publicada',mu(t-q_la-.85,2.2,.52),al,'check',-3,50)
    for j in range(9):
        q=q_la+1.05+j*.2; f=P(t,q,1.5)
        if 0<f<1: X=x+140+ruido(j)*560+22*math.sin(t*2.6+j); Y=y+h-10-f*330; r_=32*mu(t-q,2.2,.6); a_=al*(1-f**3); dorado(c,X-r_,Y-r_,2*r_,2*r_,r_,a_); ico(c,['thumb','chat','thumb'][j%3],X-r_*.55,Y-r_*.55,r_*1.1,NEG,a_,2)
V.E(t28,t29,'cla',texto,'I',True); V.llena(t29,.8)
# --- lo negativo tiene un lado positivo
t30=a(1416)-.3; t31=b(1435)+.18
def signo(c,t):
    k=io(t,t30,t31+.35,.5,.35); q0=a(1417)-.1; q=a(1428)-.35; x,y,w,h=330,120,620,560; luz=es(P(t,q+.45,.4))
    def men(c,x,y,w,h,k): c.drawRRect(rr(x,y,w,h,110),skia.Paint(AntiAlias=True,Alphaf=k,Shader=lin(x,y,x+w,y+h,[0xFF3A3B42,0xFF17171A]))); caja(c,x+w/2-130,y+h/2-26,260,52,26,BLA,k)
    def mas(c,x,y,w,h,k): dorado(c,x,y,w,h,110,k); caja(c,x+w/2-130,y+h/2-26,260,52,26,NEG,k); caja(c,x+w/2-26,y+h/2-130,52,260,26,NEG,k)
    if luz>0:
        for u in range(3): o=P(t,q+.75+u*.16,1.0); c.drawRRect(rr(x-o*120,y-o*120,w+240*o,h+240*o,110+o*90),pin(AM,.55*(1-o)**1.6*k,Style=skia.Paint.kStroke_Style,StrokeWidth=8*(1-o)+1)) if 0<o<1 else None
    ent_=es(P(t,t30,.6))
    if t<q: g=(1-ent_)*-160; c.save(); giro(c,x+w/2,y+h/2,g,0,0,.8+.2*ent_,1500); sombra(c,x,y,w,h,110,90,40,.5*k); men(c,x,y,w,h,k); c.restore()
    else: tortilla(c,t,q,x,y,w,h,men,mas,k,1.0,150,110)
    u1=k*(1-es(P(t,q+.3,.25))); z=sal(P(t,a(1422)-.1,.45)); X=640-(anc('Algo ',84,300,-.035)+anc('negativo',84,700,-.035))/2; X+=tex(c,'Algo ',X,812+(1-z)*40,84,300,BLA,u1*z,-.035); tex(c,'negativo',X,812+(1-z)*40,84,700,BLA,u1*z,-.035); z=sal(P(t,a(1429)-.05,.45)); X=640-(anc('Un lado ',84,300,-.035)+anc('positivo',84,700,-.035))/2; X+=tex(c,'Un lado ',X,812+(1-z)*40,84,300,BLA,k*z,-.035); tex(c,'positivo',X,812+(1-z)*40,84,700,AM,k*z,-.035)
V.E(t30,t31,'osc',signo,'D',True); V.llena(t31,.8)
V.sobre_=[malcli,perder,culpa,cambio,dinero]
V.pases=[pase(c1['a'],c1['b'],'',[[('La ',300),('historia',700)]],'vuelta'),pase(c2['a'],c2['b'],'',[[('El ',300),('desastre',700)]],'vuelta','neg'),pase(c3['a'],c3['b'],'',[[('Darle ',300),('la vuelta',700)]],'vuelta'),pase(c4['a'],c4['b'],'',[[('La ',300),('lección',700)]],'vuelta','neg')]
if __name__=='__main__':
    m=sys.argv[1]
    if m=='foto': __import__('vid').foto(V,float(sys.argv[2]),sys.argv[3])
    elif m=='hoja': hojas(V,[float(x) for x in sys.argv[3].split(',')],sys.argv[2],int(sys.argv[4]) if len(sys.argv)>4 else 4)
    elif m=='corre': corre(V,float(sys.argv[2]),float(sys.argv[3]),sys.argv[4],int(sys.argv[5]) if len(sys.argv)>5 else 17,int(sys.argv[6]) if len(sys.argv)>6 else 1)
