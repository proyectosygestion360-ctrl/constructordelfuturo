# e_n.py : «Para nuevos empresarios de la construcción»
from vid import *; from pie import *
import os; NOMBRE=os.environ.get('NOMBRE','Alex')
V=Video('n'); a,b=V.a,V.b
V.ap=dict(f='osc',col='neg',cual=11,ico='handshake',emb=1,tit=[[('El Club',300)],[('del Constructor',700)]],pie='Una invitación para ti, constructor',tam=100)
def _tile(i): return None
V.ci=dict(l1=[('Únete ',300),('gratis',700,AM),(' al Club del Constructor',300)],l2='Firma el decálogo y entra',l3='Mallorca')
V.chip_t='Para nuevos empresarios'; V.chips=[(6.6,10.0),(18.9,21.4),(65.3,69.2)]
V.negrita(1,3,(8,8),13,23,27,(33,37),44,50,57,62,(72,74),(76,78),(84,89),93,96,106,108,(117,119),(153,155),165,167,169,180,185,197,204,207,(247,247),252,258,268,273,278,285,286,291,297)
# --- gancho: el emblema partido en dos se junta
def h1(c,t):
    x=560; q=a(170); j=es(P(t,q+.12,.62)); s=le(190+10*math.sin(t*5),0,j); k=1-cl(P(t,2.62,.25)); br=P(t,q+.70,.55)
    z=sal(P(t,0,.4)); mitades(c,x,372,300+16*math.sin(math.pi*cl(br*1.2)),s,k*z,1-br if 0<br<1 else 0)
    u=1-es(P(t,q-.14,.24)); X=x-(anc('Hasta ahora, ',70,300,-.03)+anc('competencia',70,700,-.03))/2
    X+=tex(c,'Hasta ahora, ',X,700+(1-u)*-26,70,300,BLA,u*sal(P(t,.02,.4)),-.03); tex(c,'competencia',X,700+(1-u)*-26,70,700,GRC,u*sal(P(t,a(162)-.05,.35)),-.03)
    for n,(s_,w,co,i) in enumerate([('¿Y si nos ',300,BLA,170),('uniésemos?',700,AM,174)]):
        an=anc('¿Y si nos ',96,300,-.04)+anc('uniésemos?',96,700,-.04); X=x-an/2+(0 if n==0 else anc('¿Y si nos ',96,300,-.04)); p=sal(P(t,q+.06+.42*n,.42)); tex(c,s_,X,718+(1-p)*50,96,w,co,p*k,-.04)
V.modos=[(0,'DG')]; V.E(0,2.9,'osc',h1,None,False)
V.llena(V.tit['b']-.6,.6)
# --- dura poco
def reloj(c,t,r):
    k=io(t,a(9),b(16)+.5,.5,.35)
    if k<=0: return
    w=292; x=W-44-w+(1-k)*40; c.saveLayerAlpha(R(x-40,0,w+90,190),int(255*k)); sombra(c,x,40,w,76,38,34,12,.4); negro(c,x,40,w,76,38); c.drawCircle(x+38,78,19,pin(BLA,.16,Style=skia.Paint.kStroke_Style,StrokeWidth=5)); p=skia.Path(); p.addArc(R(x+19,59,38,38),-90,360*es(P(t,a(9)+.1,1.3))); c.drawPath(p,pin(AM,1,Style=skia.Paint.kStroke_Style,StrokeWidth=5,StrokeCap=skia.Paint.kRound_Cap)); n=tex(c,'Dura ',x+74,88,28,400,BLA,.9,-.01); tex(c,'un minuto',x+74+n,88,28,700,BLA,1,-.01); c.restore()
# --- quién es
def nombre(c,t,r):
    k=io(t,a(23)-.05,a(31+1)-.35,.5,.35)
    if k<=0 or r[2]<1500: return
    x=112-(1-k)*50; c.saveLayerAlpha(None,int(255*k)); n=tex(c,NOMBRE,x,800,86,600,BLA,1,-.035,'l',30); c.drawRRect(rr(x+4,824,(n-8)*es(P(t,a(23)+.1,.7)),6,3),pin(AM)); tex(c,'Fundador de El Club del Constructor',x+4,872,34,400,BLA,.92,-.01,'l',20); c.restore()
V.sobre_=[reloj,nombre]; V.nosub.append((a(22)-.05,a(32)-.1))
t1=a(32)-.3; t2=a(48)-.05
def anios(c,t):
    p=es(P(t,a(33)-.1,1.0)); numero(c,t,t1,t2+.4,'MÁS DE',int(round(32*p)),'años',[('en el sector de la ',300),('construcción',700)],osc=False)
    k=io(t,t1+.3,t2+.4)
    for j in range(32):
        z=sal(P(t,a(33)-.05+j*.032,.3)); c.drawRRect(rr(116+j*27.5,682-34*z,7,34*z,3.5),pin(AM if j<32 else NEG,k*z))
V.E(t1,t2,'cla',anios,'D',False); V.llena(t2,.75)
# --- los tres dolores: acordeón de fotos
t3=a(68)-.25; t4=b(89)+.05; Q=[a(72)-.12,a(76)-.12,a(84)-.12]; FO=[('exceso','Exceso','de trabajo',.42,.55),('vacio','Falta','de trabajo',.36,.5),('cascos','Falta de','mano de obra',.40,.6)]
def dolores(c,t):
    X0,Y0,AN,AL,G=110,116,1066,770,20; ab=[0,0,0]
    f=[es(P(t,q,.6)) for q in Q]; ab=[f[0]*(1-f[1]),f[1]*(1-f[2]),f[2]]; s=sum(ab); ab=[u if s>0 else 0 for u in ab]; mn=190; tot=AN-2*G; ext=tot-3*mn; nor=[(ab[j]/s*min(1,s)+(1-min(1,s))/3) if s>0 else 1/3 for j in range(3)]; x=X0; k=1-es(P(t,t4-.1,.4))
    for j,(n,l1,l2,fx,fy) in enumerate(FO):
        w=mn+ext*nor[j]; z=mu(t-t3-.12-j*.09,1.7,.75); al=cl(z)*k; y=Y0+(1-z)*120
        if al>0:
            sombra(c,x,y,w,AL,44,60,26,.4*al); i=img(f'img/{n}.png'); c.save(); c.clipRRect(rr(x,y,w,AL,44),skia.ClipOp.kIntersect,True); zz=1.06+.05*P(t,t3,7); hh=AL*zz; ww=hh*i.width()/i.height(); act=nor[j]; cx=x+w/2-(fx-.5)*ww*1.0; pon(c,i,cx-ww/2,y-(hh-AL)*fy,ww,hh,0,al); c.drawRect(R(x,y,w,AL),skia.Paint(Shader=lin(0,y+AL*.4,0,y+AL,[rgb(0xFF000000,0),rgb(0xFF000000,.8*al)]))); c.drawRect(R(x,y,w,AL),pin(0xFF000000,.48*(1-cl(act*1.6))*al)); la=cl((act-.5)*3)*al
            if la>0: tex(c,l1,x+38,y+AL-104,62,700,AM,la,-.03); tex(c,l2,x+38,y+AL-40,62,300,BLA,la,-.03)
            c.restore(); c.drawRRect(rr(x+1,y+1,w-2,AL-2,43),pin(BLA,.14*al,Style=skia.Paint.kStroke_Style,StrokeWidth=2))
        x+=w+G
    etiqueta(c,'Imágenes recreadas',.9*io(t,t3+.5,t4),110+22,Y0+22)
V.E(t3,t4,'osc',dolores,'D',True); V.llena(t4-.05,.8)
# --- he creado el club
t5=a(113)-.3; t6=b(119)+.35
def club(c,t):
    k=1-es(P(t,t6-.1,.4)); q=a(115); j=es(P(t,t5+.25,.75)); br=P(t,t5+1.0,.6); mitades(c,630,400,330,le(260,0,j),k*cl(P(t,t5+.1,.4)),1-br if 0<br<1 else 0)
    an=anc('El Club del ',84,300,-.035)+anc('Constructor',84,700,-.035); X=630-an/2
    for s_,w,i,co in (('El Club del ',300,116,BLA),('Constructor',700,119,AM)): p=sal(P(t,a(i)-.08,.45)); X+=tex(c,s_,X,720+(1-p)*50,84,w,co,p*k,-.035)
V.E(t5,t6,'osc',club,'D',False)
# --- 32 ventajas
c2=V.cap[1]; t7=c2['b']-.12; t8=b(135)+.25
def treinta(c,t):
    k=io(t,t7,t8+.35,.5,.35); q=a(128)-.1; n=int(round(32*es(P(t,q,.95)))); numero(c,t,t7,t8+.35,'DE MOMENTO',n,'ventajas',None,y=420,tam=280,osc=False)
    for i in range(32):
        x=112+(i%8)*122; y=500+(i//8)*108; z=mu(t-t7-.25-(i%8+i//8)*.035,1.9,.68); on=P(t,q+i*.028,.25)
        if z<=0: continue
        e=(.6+.4*z); w=88*e; caja(c,x+44-w/2,y+44-w/2,w,w,26*e,mez(0xFFFFFF,0xF8BC28,sal(on)),k*cl(z)); ico(c,V.ICOS[i],x+44-20*e,y+44-20*e,40*e,NEG,k*cl(z)*(.35+.65*on),1.7)
V.E(t7,t8,'cla',treinta,'D',True)
# --- ir al revés: flechas a contracorriente
t9=a(145)-.35; t10=b(169)+.15
def reves(c,t):
    k=io(t,t9,t10+.35,.5,.35); q=a(153)-.05; FX=[(j,i) for i in range(6) for j in range(7)]
    for n,(j,i) in enumerate(FX):
        sg=1 if i%2 else -1; d=math.hypot(j-3,i-2.6); gi=es(P(t,q+.0+(d*.16 if (j,i)!=(3,3) else 0),.55)); vel=le(-1,1,gi); fl=(t*46*(vel if (j,i)==(3,3) or gi>.01 else -1))
        x=150+j*150; y=186+i*118; dx=26*math.sin(t*2.2+j*.7+i)*.4; ang=180*(1-gi); pr=(j,i)==(3,3); z=mu(t-t9-.1-d*.04,1.8,.7)
        if z<=0: continue
        co=mez(0x5B5B62,0xF6B51E,gi); c.save(); c.translate(x+dx*(1 if gi>.5 else -1),y); c.rotate(ang); c.scale(z,z); ico(c,'arrow',-34,-34,68,co if not pr else mez(0xA0A0A8,0xFFCB3C,gi),k*(.55+.45*gi),2.1); c.restore()
V.E(t9,t10,'osc',reves,'D',True)
# --- la plataforma: decálogo → ventajas → socios
t11=a(175)-.3; t12=a(205)-.12
def plataforma(c,t):
    x,y,w,h=100,96,1256,800; e1=es(P(t,a(181)-.25,.6)); e2=es(P(t,a(193)-.25,.6)); sa=es(P(t,t12-.22,.55)); k=1-cl(sa*1.5-.4); ent_=mu(t-t11-.08,1.35,.8); x+=sa*760
    sc1=le(0,360,es(P(t,a(179),1.5))); sc2=le(330,900,es(P(t,a(181)+.2,2.6))); sc3=le(60,640,es(P(t,a(193)+.1,2.4)))
    for pag,sc,off in (('ui_d/larga_decalogo.png',sc1,-e1),('ui_d/larga_razones.png',sc2,1-e1-e2),('ui_d/larga_socios.png',sc3,1-e2)):
        if abs(off)<.999: ventana(c,x,y+off*0+(1-ent_)*500,w,h,pag,sc,k*(1-abs(off)**1.6),1-.10*abs(off),0,off*-46)
    for j,(tx,q0,q1) in enumerate((('Decálogo',a(180)-.05,a(181)-.3),('Ventajas',a(185)-.05,a(193)-.3),('Empresas dentro',a(197)-.05,t12))):
        z=io(t,q0,q1,.45,.3)
        if z>0: n=anc(tx,40,700,-.02)+76; c.save(); c.translate(0,(1-z)*30); sombra(c,x+w-n+34,y+h-62,n,84,42,44,18,.34*z,0x5A3D00); dorado(c,x+w-n+34,y+h-62,n,84,42,z); tex(c,tx,x+w-n+72,y+h-6,40,700,NEG,z,-.02); c.restore()
    q=a(204)-.05
    etiqueta(c,'Datos de ejemplo',.0,0)
V.E(t11,t12,'cla',plataforma,'d',True)
# --- gratis
t13=a(238)-.2
def gratis(c,t):
    k=1-es(P(t,t13-.12,.35)); z=mu(t-t12-.06,1.6,.70); q=P(t,t12,1.8); ui(c,'ui_c','plan_gratis',132+(1-z)*-200,46,356,cl(z)*k,1,4*(1-z),-14+10*q,0)
    p=sal(P(t,a(207)-.12,.45)); X=640; n=tex(c,'0 €',X-10,540+(1-p)*80,330,200,NEG,p*k,-.06); p=sal(P(t,a(207)+.05,.45)); X+=tex(c,'Participar es ',X,650+(1-p)*40,58,300,NEG,p*k,-.03); tex(c,'gratis',X,650+(1-p)*40,58,700,NEG,p*k,-.03)
V.E(t12,t13,'cla',gratis,None,True)
# --- los vídeos de dentro
t14=a(259)-.15; VD=[('t/m_v1_60.jpg','Ventaja 1','Equilibrar la carga de trabajo'),('t/m_v1_380.jpg','Ventaja 1 · Parte 2','Cómo funciona'),('t/m_hi_60.jpg','Ventaja','Historias para aprender'),('t/m_hi_300.jpg','Ventaja 1 · Parte 3','Qué ganas')]
def videos(c,t):
    k=1-es(P(t,t14-.05,.4)); pos=le(1.55,4.4,su(P(t,t13,t14-t13+.3)))
    for j,(f,s1,s2) in sorted(enumerate(VD+VD),key=lambda q:-abs(q[0]-pos)):
        d=j-pos; z=mu(t-t13-.05-abs(j-2)*.07,1.6,.75)
        if z<=0 or abs(d)>2.6: continue
        e=1-.13*min(2,abs(d)); w,h=440*e,700*e; x=590+d*350-w/2; y=480-h/2+(1-z)*240; al=k*cl(z)*(1-.32*min(1,abs(d))); c.save(); giro(c,x+w/2,y+h/2,0,-18*max(-1,min(1,d)),0,1); sombra(c,x,y,w,h,46,70,30,.45*al); i=img(f); pon(c,i,x,y,w,h,46,al,cubre(i,w,h,1.06,.52,.35)); c.save(); c.clipRRect(rr(x,y,w,h,46),skia.ClipOp.kIntersect,True); c.drawRect(R(x,y,w,h),skia.Paint(Shader=lin(0,y+h*.45,0,y+h,[rgb(0xFF08080A,0),rgb(0xFF08080A,.92*al)]))); c.restore()
        c.drawRRect(rr(x+1,y+1,w-2,h-2,45),pin(BLA,.18*al,Style=skia.Paint.kStroke_Style,StrokeWidth=2)); n=anc(s1,22,600,0)+36; negro(c,x+24,y+24,n,44,22,al*.94); tex(c,s1,x+42,y+53,22,600,AM,al,0); L=s2.split(' '); m=[' '.join(L[:3]),' '.join(L[3:])] if len(s2)>20 else [s2]
        for u,l in enumerate(m): tex(c,l,x+30,y+h-34-(len(m)-1-u)*40,36*e**.5,600,BLA,al,-.025)
        pu=1+.05*math.sin(t*4)*(abs(d)<.5); dorado(c,x+w/2-44*pu,y+h/2-44*pu,88*pu,88*pu,44*pu,al); p=skia.Path(); p.moveTo(x+w/2-12,y+h/2-19); p.lineTo(x+w/2+21,y+h/2); p.lineTo(x+w/2-12,y+h/2+19); p.close(); c.drawPath(p,pin(NEG,al)); c.restore()
V.E(t13,t14,'osc',videos,'D',True,.1)
# --- lo grande que podemos ser
t15=a(279)-.12
def grande(c,t): clip(c,'V5',t,t14-.1,1,24,0,1.0,True,t15+.4)
V.E(t14,t15,'foto',grande,None,True); V.llena(t15,.85)
V.pases=[pase(V.cap[0]['a'],V.cap[0]['b'],'',[[('Lo que nos ',300),('pasa',700)],[('a todos',300)]],'une'),pase(c2['a'],c2['b'],'',[[('¿Y qué ',300),('ganas',700)],[('dentro?',300)]],'une')]
if __name__=='__main__':
    m=sys.argv[1]
    if m=='foto': __import__('vid').foto(V,float(sys.argv[2]),sys.argv[3])
    elif m=='hoja': hojas(V,[float(x) for x in sys.argv[3].split(',')],sys.argv[2],int(sys.argv[4]) if len(sys.argv)>4 else 4)
    elif m=='corre': corre(V,float(sys.argv[2]),float(sys.argv[3]),sys.argv[4],int(sys.argv[5]) if len(sys.argv)>5 else 17,int(sys.argv[6]) if len(sys.argv)>6 else 1)
