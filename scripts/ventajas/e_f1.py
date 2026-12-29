# e_f1.py : Ventaja 29 · Crece mucho más allá de tu territorio actual
from vid import *; from pie2 import *
V=Video('f1'); a,b=V.a,V.b; T0,T1=V.tit['a'],V.tit['b']
V.ap=dict(f='osc',col='neg',cual=28,num=29,ent='diag',ico='pin',tit=[[('Crece mucho',300)],[('más allá',700,)],[('de tu territorio',300)]],tam=100,tn=a(1)-.15,tl=[a(2)-.12,a(4)-.1,a(6)-.1])
V.ci=dict(l1=[('Crece ',300),('más allá',700,AM)],l2='Ventaja 29 de 32',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 29'; V.chips=[(T1+.4,T1+7)]
V.negrita(13,(22,23),27,31,33,38,49,(54,54),(61,63),(142,143),(156,162),168,(171,172),177,183,186,190,193,197,202,(213,214),(224,225),(248,251),(252,253),258,265,(270,271),275,334,340,345,(351,353),377,382,386)
V.corte|={54,63,143,190,255,340,348,382}
C40=MAPAS['ciudades40']; PEN=MAPAS['peninsula']; BAL=MAPAS['baleares40']
class Zona(Mapa): # mapa con escala y sitio a medida
    def __init__(s,k,ref,x,y,pols): s.k=k; s.dx=x-ref[0]*k; s.dy=y-ref[1]*k; Mapa.__init__.__globals__; s.path=skia.Path(); [s._p(p) for p in pols]; s.cj=s.path.getBounds()
    def _p(s,p):
        for i,q in enumerate(p): (s.path.moveTo if i==0 else s.path.lineTo)(*s.f(*q))
        s.path.close()
# ------------------------------------------------ gancho: el dinero cruza el mar y Alex no se mueve
G=Zona(2.42,C40['Barcelona'],420,150,[PEN]+BAL); GP=G.puntos(paso=17); GP=GP[(GP[:,0]>-40)&(GP[:,1]<1100)&(GP[:,1]>-30)&(GP[:,0]<1180)]
def h1(c,t):
    B=G.f(*C40['Barcelona']); P_=G.f(*C40['Palma']); q2=a(304)-.1; en_=sal(P(t,-.4,.9)); z_=1.10-.06*P(t,0,4.2); c.save(); giro(c,520,560,18,-7+4*P(t,0,4.2),0,z_,2400)
    d=np.hypot(GP[:,0]-B[0],GP[:,1]-B[1]); ola=(t*620)%1500; m=np.abs(d-ola)<70; ptos(c,GP[~m],7.5,BLA,.30*en_); ptos(c,GP[m],8.5,AM,.75*en_)
    g=arco(*B,*P_,.34); traza(c,g,cl(.15+P(t,0,.7)),AM,.9,5,(2,14)); 
    for j in range(5): # billetes que viajan
        f=(t*.52+j*.2)%1; X,Y=en(g,su(f)); k=math.sin(math.pi*f)**.5; w=74; c.save(); c.translate(X,Y); c.rotate(-12+24*f); sombra(c,-w/2,-25,w,50,13,20,14,.45*k); dorado(c,-w/2,-25,w,50,13,k); c.drawCircle(0,0,13,pin(NEG,.85*k,Style=TR,StrokeWidth=3)); tex(c,'€',0,8,21,800 if False else 700,NEG,k,0,'c'); c.restore()
    for (X,Y),n,ic,q in ((B,'Barcelona','home',-.2),(P_,'Yo, en Mallorca','user',.0)):
        z=mu(t-q,1.7,.6); halo(c,X,Y,120,AM,.45*z); pulso(c,X,Y,(t*.9+.3)%1,30,110); w=96*max(z,.01); (dorado if ic=='user' else caja)(c,X-w/2,Y-w/2,w,w,w*.31,*( (1,) if ic=='user' else (BLA,1))); ico(c,ic,X-w*.26,Y-w*.26,w*.52,NEG,1,2); tex(c,n,X+66,Y+(-28 if ic=='home' else 16),38,600,BLA,cl(z),-.02,'l',14)
    if t>q2: # Alex no se mueve: el pin se clava
        u=t-q2; r_=90+16*math.exp(-u*5)*math.sin(u*22); aro(c,P_[0],P_[1],r_,AM,cl(u*5)*.9,6)
    c.restore(); c.drawRect(R(0,640,W,440),skia.Paint(Dither=True,Shader=lin(0,640,0,1080,[rgb(0xFF101114,0),rgb(0xFF101114,.80)])))
    k1=1-es(P(t,q2-.05,.28)); tex(c,'Yo recibiré',112,842+(1-sal(P(t,-.2,.5)))*30,44,400,BLA,k1,-.02,'l',20); X=110
    for s_,w,i,co in (('ingresos ',300,286,BLA),('de Barcelona',700,288,AM)): p=sal(P(t,a(i)-.22,.42)); X+=tex(c,s_,X,948+(1-p)*46-(1-k1)*40,100,w,co,k1*p,-.045,'l',30)
    X=110; tex(c,'Y ojo:',112,842+(1-sal(P(t,q2,.4)))*30,44,400,BLA,sal(P(t,q2,.4)),-.02,'l',20)
    for s_,w,i,co in (('No tengo ',300,306,BLA),('que ir',700,308,AM)): p=sal(P(t,a(i)-.14,.42)); X+=tex(c,s_,X,948+(1-p)*46,100,w,co,p,-.045,'l',30)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(T1-.6,.6)
# ------------------------------------------------ toda España se enciende
E_=Mapa([PEN]+BAL,40,90,1130,800); EP=E_.puntos(paso=14.5); PM=E_.f(*C40['Palma']); DP=np.hypot(EP[:,0]-PM[0],EP[:,1]-PM[1]); CI=['Barcelona','Valencia','Madrid','Zaragoza','Sevilla','Bilbao','Malaga','Coruna','Salamanca','Murcia','Caceres']
t1=a(14)-.25; t2=b(38)+.18
def espana(c,t):
    k=io(t,t1,t2+.35,.6,.35); q=a(18)-.1; r=(t-q)*620; c.save(); giro(c,600,520,16-6*P(t,t1,6),5-7*P(t,t1,6),0,1.0+.03*P(t,t1,7),2600)
    on=DP<r; br=np.abs(DP-r)<60; ptos(c,EP[~on],6,BLA,.20*k); ptos(c,EP[on&~br],6.6,AM,.55*k); ptos(c,EP[br],9,0xFFFFE7A6,k); q2=a(25)-.1
    for j,n in enumerate(CI):
        X,Y=E_.f(*C40[n]); d=math.hypot(X-PM[0],Y-PM[1]); g=arco(*PM,X,Y,.2); u=es(P(t,q2+j*.11,.6)); traza(c,g,u,AM,.85*k,3.5); z=mu(t-q2-.42-j*.11,2,.6)
        if u>=1: f=(t*.6+j*.17)%1; c.drawCircle(*en(g,f),5,pin(BLA,.9*k*math.sin(math.pi*f)))
        if z>0: w=62*z; halo(c,X,Y,60,AM,.35*k); caja(c,X-w/2,Y-w/2,w,w,w*.31,0xFF26272C,k,BLA,.25); ico(c,'user',X-w*.27,Y-w*.27,w*.54,BLA,k*cl(z),2)
    z=mu(t-t1-.15,1.7,.6); w=104*max(.01,z); halo(c,*PM,150,AM,.5*k); negro(c,PM[0]-w/2,PM[1]-w/2,w,w,w*.3,k); emblema(c,PM[0],PM[1],60*z,k); c.restore()
V.E(t1,t2,'osc',espana,'D',True); V.llena(t2,.8)
# ------------------------------------------------ su empresa: solo reformas; y se abre otra igual en Barcelona
c1=V.cap[0]; t3=c1['b']-.12; t4=b(162)+.02; t6=a(173)-.12
def cartel(c,t,q,x,y,w,ciudad,gira=None,k=1.,tam=.15): # letrero de tienda colgado de dos cuerdas, que se balancea
    z=mu(t-q,1.25,.42)
    if z<=0: return
    h=w*.60; ang=9*math.exp(-(t-q)*1.5)*math.sin((t-q)*6.2)+1.1*math.sin(t*1.7+x); dy=(1-min(1.1,z))*-640; c.save(); c.translate(x+w/2,y-90+dy); c.rotate(ang); c.translate(-w/2,90)
    for s_ in(.2,.8): c.drawLine(w*s_,0,w*.5,-90-w*.1,pin(NEG,.35*k,StrokeWidth=3.5,Style=TR))
    f=0 if gira is None else P(t,gira,.55); g=180*su(f); giro(c,w/2,h/2,g if g<=90 else g-180,0,0,1,1500); ab=gira is not None and g>90; sombra(c,0,0,w,h,w*.09,46,20,.30*k,0x4A3A12)
    (dorado if ab else negro)(c,0,0,w,h,w*.09,k); co=NEG if ab else BLA; tex(c,ciudad,w/2,h*.36,w*.088,500,co,k*.85,-.01,'c'); s_='Abierto' if ab else 'Cerrado'; tex(c,s_,w/2,h*.73,w*.225 if ab else w*.20,700 if ab else 300,co,k,-.045,'c'); [c.drawCircle(w*u,h*.10,w*.013,pin(co,.4*k)) for u in(.2,.8)]; c.restore()
def empresa(c,t):
    k=io(t,t3,t4+.35,.4,.3); q=a(141)-.25; m=es(P(t,q,.7)); z=mu(t-t3-.12,1.4,.7); w=le(720,470,m); x=le(240,96,m); y=le(190,330,m); h=w*.80
    if z>0:
        Y=y+(1-z)*160; tarj(c,x,Y,w,h,46,k*cl(z)); foto_en(c,'reforma',x+16,Y+16,w-32,h*.62,34,k*cl(z),1.1+.05*P(t,t3,5),.5,.6); tex(c,'Mi empresa',x+34,Y+h*.79,w*.075,700,NEG,k*cl(z),-.035); p=sal(P(t,a(61)-.1,.45)); X=x+34; tex(c,'Solo hago reformas',X,Y+h*.90,w*.054,400,GRI,k*p,-.02)
        zz=mu(t-a(61)+.05,2,.55); dorado(c,x+w-w*.20,Y+h*.70,w*.14*max(.01,zz),w*.14*max(.01,zz),w*.045,k*cl(zz)); ico(c,'hammer',x+w-w*.20+w*.035,Y+h*.70+w*.035,w*.07,NEG,k*cl(zz),2)
    if m>0: g=arco(x+w+10,y+h*.35,690,430,.25); traza(c,g,m,0xFFD9A019,k,5,(2,14)); cartel(c,t,q+.25,660,330,470,'Barcelona',a(143)-.12,k)
V.E(t3,t4,'cla',empresa,'D',True)
CIU=[('Valencia',96,250),('Madrid',430,250),('Sevilla',764,250),('Bilbao',96,620),('Málaga',430,620),('Zaragoza',764,620)]
def abre(c,t):
    k=io(t,t4,t6+.35,.4,.3); q=t4-.02
    for j,(n,x,y) in enumerate(CIU): cartel(c,t,q+j*.09,x+20,y-20,290,n,q+.62+j*.10,k)
V.E(t4,t6,'cla',abre,None,True,d=.6); V.llena(t6-.1,.7)
# ------------------------------------------------ el sistema se copia a cada delegación
t7=a(180)-.25; t8=b(202)+.10; MOD=[('megaphone','Ventas'),('hammer','Obra'),('users','Equipo'),('shield','Calidad')]
def sistema(c,t):
    k=io(t,t7,t8+.35,.5,.35); q0,q1,q2,q3=a(183)-.35,a(186)-.3,a(191)-.15,a(200)-.15; X0,Y0=140,170
    for j in range(3): # delegaciones
        z=mu(t-q0-j*.16,1.7,.66); x,y=760,150+j*262
        if z<=0: continue
        w,h=330,220; X=x+(1-z)*220; tarj(c,X,y,w,h,40,k*cl(z),True); tex(c,('Barcelona','Valencia','Madrid')[j],X+30,y+58,34,700,BLA,k*cl(z),-.025); pz=mu(t-q1-j*.14,2,.6); caja(c,X+w-84,y+22,56,56,18,0xFF3A3B42,k*cl(pz)); ico(c,'user',X+w-84+13,y+35,30,AM,k*cl(pz),2)
        for u in range(4):
            v=es(P(t,q2+.10+j*.22+u*.10,.62)); sx,sy=X0+34+(u%2)*210,Y0+160+(u//2)*190; ex,ey=X+30+u*70,y+112; 
            if v<=0: continue
            xx,yy=le(sx,ex,v),le(sy,ey,v)-math.sin(math.pi*v)*90; w_=le(176,58,v); ok=cl((t-q3-j*.12-u*.05)*5); dorado(c,xx,yy,w_,w_,w_*.31,k); ico(c,MOD[u][0] if ok<.5 else 'check',xx+w_*.25,yy+w_*.25,w_*.5,NEG,k,2)
    z=mu(t-t7-.12,1.5,.7); tarj(c,X0-20,Y0-10,480,590,54,k*cl(z),True); tex(c,'Mi sistema',X0+34,Y0+92,58,700,BLA,k*cl(z),-.04); tex(c,'La forma de trabajar',X0+34,Y0+134,28,400,GRC,k*cl(z),-.01)
    for u,(ic,n) in enumerate(MOD):
        zz=mu(t-t7-.35-u*.08,1.9,.65); x,y=X0+34+(u%2)*210,Y0+160+(u//2)*190; w=176*max(.01,zz); nac=math.exp(-max(0,t-q2)*1.2)*cl((t-q2)*6); caja(c,x+88-w/2,y+88-w/2,w,w,w*.31,mez(0x34353C,0xF6B51E,nac),k*cl(zz),BLA,.12); ico(c,ic,x+88-32,y+40,64,mez(0xF6B51E,0x121214,nac),k*cl(zz),1.8); tex(c,n,x+88,y+146,27,600,mez(0xFFFFFF,0x121214,nac),k*cl(zz),-.01,'c')
    # la abundancia: el brillo pasa de uno a todos
    pulso(c,X0+220,Y0+285,P(t,a(190)-.4,1.0),200,520,AM,.7)
V.E(t7,t8,'osc',sistema,'D',True)
t9=V.cap[1]['a']+.1
def contento(c,t): foto(c,'orgulloso',t,t8,t9+.3,1,1.16,1.03,.06,.40)
V.E(t8,t9+.3,'foto',contento,None,True)
def ganan(c,t,r): frase(c,t,a(221)-.1,t9,'Y encima, aquí',[('ganamos ',300),('todos',700,AM)])
V.nosub.append((a(221)-.12,t9+.1))
# ------------------------------------------------ cualquier provincia: letrero de salidas
c2=V.cap[1]; t10=c2['b']-.12; t11=b(255)+.12
LET=[(t10-.8,'BARCELONA'),(a(250)-.12,'VALENCIA')]+[(a(252)+.12+j*.42,n) for j,n in enumerate(('SEVILLA','BILBAO','GRANADA'))]
def salidas(c,t):
    k=io(t,t10,t11+.35,.4,.3); c.save(); giro(c,600,500,0,10-6*P(t,t10,4),0,1,2400); sombra(c,72,210,1060,540,56,110,50,.55*k); caja(c,72,210,1060,540,56,0xFF101114,k,BLA,.12); ico(c,'pin',120,262,46,AM,k,2); tex(c,'Próxima apertura',184,300,38,500,GRC,k,-.01); letrero(c,t,112,356,LET,10,88,140,k,10,96)
    n=min(4,sum(1 for q,_ in LET if q<=t)-1)
    for j in range(5): on=j<=n; x=112+j*200; z=mu(t-LET[j][0]-.35,2.2,.6) if on else 0; caja(c,x,572,180,8,4,BLA,.10*k); (caja(c,x,572,180*cl(z),8,4,AM,k) if z>0 else None)
    tex(c,'El Club del Constructor',112,668,34,500,BLA,k*.9,-.02); tex(c,'toda España',112+anc('El Club del Constructor',34,500,-.02)+16,668,34,400,GRC,k,-.02); c.restore()
V.E(t10,t11,'osc',salidas,'D',True)
# ------------------------------------------------ copiar el sistema: un clic
t12=b(267)+.15; qc=a(265)-.02
def copiar(c,t):
    k=io(t,t11,t12+.35,.5,.35); f=P(t,qc+.08,.9); n=5
    for j in range(n,0,-1): # las copias salen en abanico
        u=es(P(t,qc+.06+j*.06,.7))
        if u<=0: continue
        c.save(); c.translate(150+300,300+330); c.rotate(u*j*6.2); c.translate(-450,-630); X,Y=150+u*j*46,300-u*j*20; tarj(c,X,Y,600,330,44,k*cl(u*3),False,mez(0xFFFFFF,0xF6B51E,.10+.12*j),.16); c.restore()
    z=mu(t-t11-.15,1.5,.7); Y=300+(1-z)*200; tarj(c,150,Y,600,330,44,k*cl(z)); negro(c,186,Y+36,84,84,27,k*cl(z)); ico(c,'layers',206,Y+56,44,AM,k*cl(z),2); tex(c,'Mi sistema de trabajo',290,Y+92,42,700,NEG,k*cl(z),-.03); [caja(c,186,Y+152+u*30,(470,380)[u],12,6,NEG,.10*k*cl(z)) for u in(0,1)]
    ok=t>qc+.05; pz=1-.08*math.sin(math.pi*P(t,qc-.02,.22)); w,h=250*pz,78*pz; bx,by=186+125,Y+262; (negro if not ok else dorado)(c,bx-w/2,by-h/2,w,h,39,k*cl(z)); tx='Copiar' if not ok else 'Copiado'; tex(c,tx,bx+22,by+13,36,600,BLA if not ok else NEG,k*cl(z),-.02,'c'); ico(c,'doc' if not ok else 'check',bx-88,by-18,36,AM if not ok else NEG,k*cl(z),2.2)
    m=es(P(t,t11+.5,qc-t11-.6)); raton(c,le(900,bx+30,m),le(860,by+8,m),k*(1-P(t,qc+.7,.3)),P(t,qc,.5))
V.E(t11,t12,'cla',copiar,None,True)
# ------------------------------------------------ crecer de forma natural: un árbol que brota
t13=b(275)+.18
def _arbol():
    r=np.random.default_rng(11); S=[]
    def rama(x,y,an,l,g,n):
        x2,y2=x+math.cos(an)*l,y+math.sin(an)*l; S.append((x,y,x2,y2,g,n))
        if n<6:
            for s_ in ((-1,1) if n else (-1,0,1)): rama(x2,y2,an+s_*(.30+.20*r.random())+(r.random()-.5)*.16,l*(.72+.10*r.random()),g*.68,n+1)
    rama(1290,885,-math.pi/2,185,30,0); return S
AR=_arbol()
def natural(c,t):
    k=io(t,t12,t13+.35,.4,.35); q=a(268)-.45; caja(c,980,885,620,8,4,NEG,.14*k)
    for x,y,x2,y2,g,n in AR:
        f=es(P(t,q+n*.17,.34)); vi=math.sin(t*1.4+x*.01)*n*n*.28
        if f>0: c.drawLine(x+vi*.8,y,le(x,x2,f)+vi,le(y,y2,f),pin(mez(0x2A2A2E,0x7A5A12,n/6),k,StrokeWidth=max(2.2,g*(.5+.5*f)),Style=TR,StrokeCap=skia.Paint.kRound_Cap))
    for j,(x,y,x2,y2,g,n) in enumerate(AR):
        if n<5: continue
        z=mu(t-q-.9-ruido(j)*.75,2,.6); vi=math.sin(t*1.4+x*.01)*n*n*.28
        if z>0: w=(17+18*ruido(j+3))*z; c.save(); c.translate(x2+vi,y2); c.rotate(ruido(j+9)*90+8*math.sin(t*1.8+j)); (dorado(c,-w/2,-w/2,w,w,w*.3,k,False) if ruido(j+5)<.72 else caja(c,-w/2,-w/2,w,w,w*.3,0xFF1C1C20,k)); c.restore()
V.E(t12,t13,'cla',natural,'I',True)
# ------------------------------------------------ un cliente fuera de tu zona y un compañero que sí está
t14=b(353)+.15; F_=Mapa([PEN]+BAL,790,50,1060,770); FP=F_.puntos(paso=14.5); PF=F_.f(*C40['Palma']); SV=F_.f(*C40['Sevilla'])
def fuera(c,t):
    k=io(t,t13,t14+.35,.5,.35); q1,q2,q3,q4=a(333)-.15,a(338)-.1,a(345)-.15,a(351)-.1; ptos(c,FP,6,BLA,.20*k)
    z=mu(t-t13-.15,1.6,.7); w=92*max(.01,z); r=150*es(P(t,q2-.2,.6)); c.drawCircle(*PF,r,pin(AM,.10*k)); 
    if r>2: p=pin(AM,.8*k,Style=TR,StrokeWidth=4); p.setPathEffect(skia.DashPathEffect.Make([14,12],t*30)); c.drawCircle(*PF,r,p)
    dorado(c,PF[0]-w/2,PF[1]-w/2,w,w,w*.31,k); ico(c,'user',PF[0]-24*z,PF[1]-24*z,48*z,NEG,k,2); tex(c,'Mi zona',PF[0],PF[1]+118 if r<=2 else PF[1]+r+44,34,600,BLA,k*cl((t-q2)*4),-.02,'c')
    z=mu(t-q1,1.6,.55); X,Y=SV[0]+20,SV[1]-10
    if z>0: pulso(c,X,Y,(t*.8)%1,40,140,BLA,.5*k); w=100*z; halo(c,X,Y,120,0xFFFFFFFF,.25*k); caja(c,X-w/2,Y-w/2,w,w,w*.31,BLA,k*cl(z)); ico(c,'home',X-26*z,Y-26*z,52*z,NEG,k*cl(z),2); n=anc('Cliente nuevo',34,700,-.02); tex(c,'Cliente nuevo',X-n/2,Y-76,34,700,BLA,k*cl(z),-.02,'l',14)
    z=mu(t-q3,1.7,.6); X2,Y2=X+150,Y+118
    if z>0: u=es(P(t,q3+.1,.6)); g=arco(*PF,X2,Y2,-.22); traza(c,g,u,AM,k,5); c.drawLine(X2,Y2,le(X2,X+20,es(P(t,q3+.6,.4))),le(Y2,Y+30,es(P(t,q3+.6,.4))),pin(AM,k,StrokeWidth=5,Style=TR)); w=100*z; dorado(c,X2-w/2,Y2-w/2,w,w,w*.31,k*cl(z)); ico(c,'users',X2-26*z,Y2-26*z,52*z,NEG,k*cl(z),2); tex(c,'Compañero del club',X2+68,Y2+12,32,600,BLA,k*cl(z),-.02,'l',14)
    if t>q4: sello(c,X+70,Y-190,'Obra en marcha',mu(t-q4,2,.55),k,'check',-5,44)
V.E(t13,t14,'osc',fuera,None,True); V.llena(t14,.8)
def grande(c,t,r): frase(c,t,a(388)-.1,V.fin['a']+.1,'Con compañeros en toda España, para',[('hacerte más ',300),('grande',700,AM)])
V.nosub.append((a(388)-.12,V.dur)); V.sobre_=[ganan,grande]
V.pases=[pase(c1['a'],c1['b'],'',[[('Un ejemplo ',300),('real',700)]],'der'),pase(c2['a'],c2['b'],'',[[('En cualquier ',300),('provincia',700)]],'der','neg')]
if __name__=='__main__': main(V)
