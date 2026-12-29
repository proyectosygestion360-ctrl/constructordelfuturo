# e_p2.py : Ventaja 1 · Parte 2 · Cómo funciona
from vid import *; from pie import *
V=Video('p2'); a,b=V.a,V.b
V.ap=dict(f='cla',col='ama',cual=0,num=1,tit=[[('Equilibrar la',300)],[('carga de trabajo',700)]],pie='Parte 2 de 3 · Cómo funciona',partes=(2,3),tam=106)
V.ci=dict(l1=[('Siguiente: ',300),('Qué ganas',700,AM)],l2='Ventaja 1 · Parte 3 de 3',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 1 · Parte 2 de 3'; V.chips=[(V.tit['b']+.3,V.tit['b']+5.4)]
V.negrita(551,(561,562),567,(569,571),(589,591),(594,596),606,613,622,628,634,649,(655,656),660,(673,674),677,681,(686,687),698,(716,718),778,(780,782),798,(805,806),810,(814,815),824,(827,829),(833,834),847,851,859,865,874,882,(892,893),906,908,913,968,974,976,981,1062,(1070,1074),1079,1085,989,(994,995),(996,998),1000,1009)
T0=V.tit['a']; MES='ENE FEB MAR ABR MAY JUN JUL AGO SEP OCT NOV DIC'.split()
def mes(c,x,y,w,h,j,f,al,osc=False): # hoja de un mes que se va llenando
    if al<=0: return
    sombra(c,x,y,w,h,24,26,10,.13*al,0x4A3A12); caja(c,x,y,w,h,24,BLA if not osc else 0xFF232429,al); tex(c,MES[j],x+18,y+30,19,700,NEG if not osc else BLA,al*.8,.04)
    for d in range(28):
        r_,co=divmod(d,7); u=cl(f*28-d); X=x+18+co*(w-36)/7; Y=y+44+r_*(h-58)/4; ww,hh=(w-36)/7-6,(h-58)/4-6; caja(c,X,Y,ww,hh,5,mez(0xE6E6EB if not osc else 0x34353B,0xF6B51E,sal(u)),al)
# --- gancho
def h1(c,t):
    k=1.; x0=880
    for j,(L,i) in enumerate((([('Lo siento mucho,',300)],724),([('no te puedo ni ',300),('presupuestar',700)],727))):
        X=x0; p=sal(P(t,a(i)-.1 if j else .02,.45))
        for n,(s_,w) in enumerate(L):
            if n: p=sal(P(t,a(731)-.1,.45))
            X+=tex(c,s_,X,170+j*84+(1-p)*46,74,w,NEG,k*p,-.04)
    q=a(732)-.1; f=es(P(t,q,b(737)-q-.25))*12; z=sal(P(t,a(733)-.1,.45)); X=x0-6; n=tex(c,'2027',X,490+(1-z)*60,230,200,NEG,k*z,-.055)
    for j in range(12):
        zz=mu(t-.55-j*.045,1.8,.72); r_,co=divmod(j,4)
        if zz>0: mes(c,x0+co*238,540+r_*158+(1-zz)*60,222,144,j,cl(f-j),k*cl(zz))
    z=mu(t-a(736)+.02,2.2,.5)
    if z>0: c.save(); c.translate(x0+n+215,424); c.rotate(-7*z); e=2.0-1.0*min(1.12,z); c.scale(e,e); sombra(c,-150,-56,300,112,56,50,20,.3*cl(z)*k); negro(c,-150,-56,300,112,56,k*cl(z)); tex(c,'A tope',0,22,62,700,AM,k*cl(z),-.03,'c'); c.restore()
V.modos=[(0,'IG')]; V.E(0,T0+.05,'cla',h1,None,False); V.llena(V.tit['b']-.6,.6)
# --- un compañero de mucho nivel: barras que crecen → 70 personas
t1=a(556)-.3; q70=a(568)-.15; t2=b(574)+.2
def nivel(c,t):
    k=io(t,t1,t2+.35,.5,.35); m=es(P(t,q70,.55))
    if m<1:
        u=k*(1-m)
        for j in range(8):
            z=mu(t-a(557)-j*.16,1.5,.75); h=(70+j*70)*max(z,0); x=130+j*122
            if z>0: sombra(c,x,850-h,96,h,26,24,8,.3*u); (dorado if j>4 else caja)(c,x,850-h,96,h,26,*( (u*cl(z),) if j>4 else (0xFF34353B,u*cl(z)) ))
        p=sal(P(t,a(560)-.1,.45)); X=130; X+=tex(c,'Un nivel ',X,250+(1-p)*40,78,300,BLA,u*p,-.035); tex(c,'muy alto',X,250+(1-p)*40,78,700,AM,u*p,-.035)
    if m>0:
        u=k*m; n=int(round(70*es(P(t,q70+.05,1.0)))); tex(c,'SU EQUIPO',116,196,24,600,GRC,u,.09); w_=tex(c,str(n),98,440,300,200,AM,u,-.055); tex(c,'personas',98+w_+26,400,70,300,BLA,u,-.03); tex(c,'o algo más',98+w_+26,450,40,300,GRC,u*sal(P(t,a(573)-.1,.4)),-.02)
        for j in range(70):
            fi,co=divmod(j,14); z=sal(P(t,q70+.1+(co+fi*1.4)*.045,.35)); persona(c,146+co*72,590+fi*70+(1-z)*20,62*(.6+.4*z),0xFFF2AE14 if j%3 else 0xFFFFD05A,u*z)
V.E(t1,t2,'osc',nivel,'D',True)
# --- la agenda del 2027, llena: lo que llega rebota
t3=b(596)+.35
def agenda(c,t):
    k=io(t,t2,t3+.35,.5,.35); q=a(588)-.15; f=es(P(t,q,b(591)-q+.1)); z=mu(t-t2-.05,1.6,.75); x,y,w,h=110,392,1046,190; qn=a(592)-.1; hit=P(t,qn+.42,.25); tb=6*math.sin(hit*math.pi*3)*(1-hit) if 0<hit<1 else 0
    tex(c,'SU AGENDA',118,250,24,600,GRC,k,.09); tex(c,'2027',100,366,0.1,200,BLA,0); c.save(); c.translate(-tb,(1-z)*160); sombra(c,x,y,w,h,95,70,30,.5*k); negro(c,x,y,w,h,95,k*cl(z)); fw=(w-36)*f
    if fw>20:
        c.save(); c.clipRRect(rr(x+18,y+18,w-36,h-36,77),skia.ClipOp.kIntersect,True); dorado(c,x+18-90,y+18,fw+90,h-36,77,k)
        for j in range(12): 
            X=x+18+(j+.5)*(w-36)/12; tex(c,MES[j].capitalize(),X,y+h/2+9,24,600,NEG,k*cl(f*12-j-.4),-.01,'c')
            if j: c.drawRect(R(x+18+j*(w-36)/12-1,y+h-46,2,16),pin(NEG,.35*k*cl(f*12-j)))
        c.restore()
    pc=int(round(100*f)); c.restore()
    p=sal(P(t,a(591)-.05,.4)); X=118; X+=tex(c,'Lleno. ',X,700+(1-p)*36,64,700,BLA,k*p,-.03); p=sal(P(t,qn-.0,.4)); tex(c,'No le cabe nada más.',X,700+(1-p)*36,64,300,BLA,k*p,-.03)
    # el bloque que intenta entrar
    u=t-qn
    if u>0:
        if u<.42: X=760; Y=le(-120,330,ent(u/.42)*.6+.4*(u/.42)**2); ro=-8
        else: v=u-.42; X=760-v*420; Y=330-760*v+1500*v*v; ro=-8-v*260
        c.save(); c.translate(X+110,Y+32); c.rotate(ro); bloque(c,-110,-32,220,64,k*(1-P(u,1.25,.3)),0,'home'); c.restore()
V.E(t2,t3,'osc',agenda,None,False); V.llena(t3-.05,.8)
# --- obras que llegan… y las rechaza
t4=a(643)-.3; t5=b(668)+.12
def rechaza(c,t):
    k=io(t,t4,t5+.35,.5,.35); q1,q2,q3=t4+.22,a(651)-.15,a(660)-.1; X0=830
    for j,(n,ti,q,q3_) in enumerate((('reforma','Reforma importante',q1,q3+.42),('chalet','Chalet importante',q2,q3))):
        z=mu(t-q,1.35,.72)
        if z<=0: continue
        s_=ent(P(t,q3_+.22 if j else b(668)-.42,.55)); w,h=760,640; x=X0+60+(26 if j else -14); y=128+(1-z)*760+(18 if j==0 else 0); ro=(3.5 if j==0 else -4.5)*min(1,z)+s_*24; c.save(); c.translate(x+w/2+s_*1500,y+h/2+s_*240); c.rotate(ro); c.translate(-x-w/2,-y-h/2); al=k*cl(z*1.5); sombra(c,x,y,w,h,50,80,34,.5*al); i=img(f'img/{n}.png'); pon(c,i,x,y,w,h,50,al,cubre(i,w,h,1.05,.5 if j==0 else .3,.5)); c.save(); c.clipRRect(rr(x,y,w,h,50),skia.ClipOp.kIntersect,True); c.drawRect(R(x,y,w,h),skia.Paint(Shader=lin(0,y+h*.5,0,y+h,[rgb(0xFF000000,0),rgb(0xFF000000,.82*al)]))); c.restore(); c.drawRRect(rr(x+1,y+1,w-2,h-2,49),pin(BLA,.2*al,Style=skia.Paint.kStroke_Style,StrokeWidth=2)); n1=anc('Piden presupuesto',24,600,-.01)+72; caja(c,x+30,y+30,n1,50,25,BLA,.95*al); ico(c,'mail',x+46,y+43,25,NEG,al,2); tex(c,'Piden presupuesto',x+82,y+64,24,600,NEG,al,-.01); A_,B_=ti.split(' '); X=x+36; X+=tex(c,A_+' ',X,y+h-42,56,700,BLA,al,-.03); tex(c,B_,X,y+h-42,56,300,BLA,al,-.03)
        r_=mu(t-q3_,2.4,.5)
        if r_>0: c.save(); c.translate(x+w/2,y+h/2-30); c.rotate(-9); e=1.7-.7*min(1.1,r_); c.scale(e,e); negro(c,-225,-62,450,124,62,.96*cl(r_*2)); ico(c,'x',-190,-28,56,AM,cl(r_*2),2.6); tex(c,'Rechazado',-116,24,66,700,BLA,cl(r_*2),-.03); c.restore()
        c.restore()
    etiqueta(c,'Imágenes recreadas',io(t,q1+.3,q3+.4))
V.E(t4,t5,'osc',rechaza,'I',True)
# --- crecer de más: dos caídas
t6=b(691)+.12
def caidas(c,t):
    k=io(t,t5,t6+.35,.5,.35); q=a(672)-.1; qe=a(686)-.35; x0,x1,yb=820,1790,800
    p=skia.Path(); p.moveTo(x0,yb-20); p.cubicTo(x0+170,yb-40,x0+250,yb-290,x0+352,yb-486); p.cubicTo(x0+378,yb-410,x0+386,yb-150,x0+420,yb-70); p.cubicTo(x0+560,yb-60,x0+660,yb-290,x0+766,yb-452); p.cubicTo(x0+792,yb-370,x0+802,yb-120,x0+836,yb-52); p.cubicTo(x0+890,yb-40,x0+930,yb-70,x1-10,yb-104)
    me=skia.PathMeasure(p,False); Ln=me.getLength(); A_=.285; f=A_*es(P(t,q,b(677)-q+.2))+(1-A_)*su(P(t,qe,b(691)-qe+.35)) if t>q else 0
    for j in range(5): c.drawRect(R(x0,yb-j*150,x1-x0,1.5),pin(NEG,.08*k))
    d=skia.Path(); me.getSegment(0,Ln*f,d,True); g=skia.Path(d); po=me.getPosTan(Ln*f); pt=po[0] if isinstance(po,(tuple,list)) and hasattr(po[0],'x') else None
    xy=(pt.x(),pt.y()) if pt is not None and callable(getattr(pt,'x',None)) else ((pt.fX,pt.fY) if pt is not None else (x0,yb))
    if f>0:
        g.lineTo(xy[0],yb); g.lineTo(x0,yb); g.close(); c.drawPath(g,skia.Paint(AntiAlias=True,Alphaf=k,Shader=lin(0,yb-560,0,yb,[rgb(AM,.34),rgb(AM,0)]))); c.drawPath(d,pin(0xFFE9A20C,k,Style=skia.Paint.kStroke_Style,StrokeWidth=11,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join)); sombra(c,xy[0]-22,xy[1]-22,44,44,22,26,8,.35*k,0x5A3D00); c.drawCircle(*xy,22,pin(NEG,k)); c.drawCircle(*xy,9,pin(AM,k))
    for j,(xx,fr_) in enumerate(((x0+424,.49),(x0+840,.90))):
        z=mu(t-(qe+(b(691)-qe+.35)*(.30 if j==0 else .74)),2.2,.52)
        if z>0: c.save(); c.translate(xx,yb-70-96); c.scale(max(z,.01),max(z,.01)); sombra(c,-44,-44,88,88,44,30,12,.25*k); negro(c,-44,-44,88,88,44,k*cl(z)); tex(c,str(j+1),0,18,50,700,AM,k*cl(z),0,'c'); c.restore()
    z=sal(P(t,a(673)-.1,.45)); fu=1-es(P(t,qe-.1,.35)); X=x0; X+=tex(c,'Crecer ',X,206+(1-z)*40,82,300,NEG,k*z*fu,-.04); tex(c,'más y más',X,206+(1-z)*40,82,700,NEG,k*z*fu,-.04)
    z=sal(P(t,a(685)-.1,.45)); X=x0; X+=tex(c,'Me he caído ',X,206+(1-z)*40,82,300,NEG,k*z,-.04); tex(c,'dos veces',X,206+(1-z)*40,82,700,NEG,k*z,-.04)
V.E(t5,t6,'cla',caidas,None,True); V.llena(t6,.8)
# --- ¿y qué haces con eso? (mensajes)
t7=a(750)-.25; c1=V.cap[0]
def burbuja(c,t,q,L,x,y,mia,al=1.,tam=46,av=None,osc=True): # L = [(texto, momento)] ; devuelve alto
    z=mu(t-q,2.0,.62); an=anc('',1); pal=L; esp=tam*.27; li=[[]]; w_=0; mx=720
    for s_,i,neg in pal:
        n=anc(s_,tam,700 if neg else 400,-.02)
        if li[-1] and w_+n>mx: li.append([]); w_=0
        li[-1].append((s_,i,neg,n)); w_+=n+esp
    W_=max(sum(n[3] for n in l)+esp*(len(l)-1) for l in li)+76; H_=len(li)*tam*1.25+54
    if z<=0: return H_
    X=x-W_ if mia else x; c.save(); ox=x if mia else x; c.translate(ox,y+H_); e=.6+.4*z; c.scale(e,e); c.translate(-ox,-y-H_); aa=al*cl(z*1.6); sombra(c,X,y,W_,H_,44,46,18,.24*aa)
    if mia: dorado(c,X,y,W_,H_,44,aa,False)
    else: caja(c,X,y,W_,H_,44,0xFF2C2D33 if osc else BLA,aa,BLA if osc else None,.08)
    col=NEG if mia or not osc else BLA
    for f,l in enumerate(li):
        xx=X+38
        for s_,i,neg,n in l: p=sal((t-i)/.28); tex(c,s_,xx,y+27+tam*.98+f*tam*1.25+(1-p)*14,tam,700 if neg else 400,col,aa*p,-.02); xx+=n+esp
    c.restore()
    if av: zz=mu(t-q+.05,2,.7); aX=x+20 if mia else x-104; caja(c,aX,y+H_-84,84*max(zz,.01),84*max(zz,.01),28,0xFF3A3F3E if osc else 0xFF24252A,al*cl(zz)); tex(c,av,aX+42,y+H_-28,38,600,BLA,al*cl(zz),0,'c')
    return H_
def W_(i,j,neg=(),qu={}): return [(qu.get(n,__import__('re').sub('[«»"]|--','',V.pal[V.i[n]]['w'])),a(n)-.07,n in neg) for n in range(i,j+1)]
def habla(c,t):
    k=io(t,t7,c1['a']+.4,.45,.3); tex(c,'Un compañero',232,176,34,600,BLA,k*sal(P(t,t7+.1,.5)),-.02); z=mu(t-t7-.05,1.9,.65); caja(c,116,124,84*max(z,.01),84*max(z,.01),28,0xFF3A3F3E,k*cl(z)); tex(c,'C',158,180,40,600,BLA,k*cl(z),0,'c'); c.drawRect(R(116,240,1040,1.5),pin(BLA,.1*k))
    burbuja(c,t,a(754)-.12,W_(754,759,(756,757),{759:'eso?'}),1146,300,True,k); burbuja(c,t,a(761)-.12,W_(761,762,(762,)),116,470,False,k); burbuja(c,t,a(763)-.12,W_(763,772,(766,768,769)),116,606,False,k)
V.E(t7,c1['a']+.12,'osc',habla,'D',False)
# --- la idea: el emblema se levanta barra a barra
t8=c1['b']-.12; t9=a(795)-.12
def idea(c,t):
    k=io(t,t8,t9+.35,.4,.35); cx,cy,h=630,370,360; e=img(EMB); w=h*e.width()/e.height(); f=su(P(t,a(776)-.1,b(787)-a(776)+.1))
    for j in range(12): # trama de fondo como un plano
        pass
    c.saveLayerAlpha(None,int(60*k)); pon(c,e,cx-w/2,cy-h/2,w,h,0,.35); c.restore(); p=skia.Path(); m=w*.36; yy=cy+h/2-(h+m*2)*f; p.addPoly([skia.Point(cx-w,yy+m),skia.Point(cx+w,yy-m),skia.Point(cx+w,cy+h),skia.Point(cx-w,cy+h)],True); c.save(); c.clipPath(p,skia.ClipOp.kIntersect,True); pon(c,e,cx-w/2,cy-h/2,w,h,0,k); c.restore()
    if 0<f<1: c.save(); g=skia.Path(); g.moveTo(cx-w*.62,yy+m*.62); g.lineTo(cx+w*.62,yy-m*.62); c.drawPath(g,pin(AM2,.85*k,Style=skia.Paint.kStroke_Style,StrokeWidth=4,StrokeCap=skia.Paint.kRound_Cap)); c.restore()
    X=630-(anc('El Club del ',84,300,-.035)+anc('Constructor',84,700,-.035))/2
    for s_,w0,i,co in (('El Club del ',300,780,BLA),('Constructor',700,782,AM)): q=sal(P(t,a(i)-.08,.45)); X+=tex(c,s_,X,700+(1-q)*50,84,w0,co,q*k,-.035)
V.E(t8,t9,'osc',idea,None,True)
# --- el chalet que no puedes presupuestar
t10=a(820)-.2
def pild(c,x,y,ic,s_,al,z,osc=True,tam=36):
    if z<=0: return 0
    n=anc(s_,tam,600,-.02)+104; c.save(); c.translate(x+n/2,y+38); e=.7+.3*z; c.scale(e,e); c.translate(-x-n/2,-y-38); a_=al*cl(z*1.5); sombra(c,x,y,n,76,38,44,16,.32*a_); (negro if osc else dorado)(c,x,y,n,76,38,a_); ico(c,ic,x+26,y+20,36,AM if osc else NEG,a_,2); tex(c,s_,x+76,y+50,tam,600,BLA if osc else NEG,a_,-.02); c.restore(); return n
def chalet(c,t):
    foto(c,'chalet',t,t9,t10+.5,1,1.02,1.14,.25,.55); k=1-es(P(t,t10-.05,.3)); tex(c,'Te llega de',112,150,40,400,BLA,k*sal(P(t,a(801)-.1,.5)),-.02,'l',20); n=pild(c,110,182,'user','Un cliente final',k,mu(t-a(803)+.05,1.9,.62)); pild(c,110+max(n,404)+20,182,'edit','Un arquitecto',k,mu(t-a(808)+.05,1.9,.62)); p=es(P(t,a(812)-.1,.5)); c.drawPaint(pin(0xFF08080A,.34*p*k)); z=mu(t-a(813)+.05,2,.55)
    if z>0: pild(c,110,284,'x','No lo puedes presupuestar',k,z)
V.E(t9,t10,'foto',chalet,'D',True)
# --- lo que le dices al cliente
t11=a(852)-.2
def cliente(c,t):
    k=io(t,t10,t11+.4,.45,.35); z=mu(t-t10-.05,1.9,.65); caja(c,116,96,84*max(z,.01),84*max(z,.01),28,0xFF24252A,k*cl(z)); ico(c,'user',136,116,44,AM,k*cl(z),1.9); tex(c,'Tu cliente',228,150,34,600,NEG,k*sal(P(t,t10+.1,.5)),-.02); y=206
    y+=burbuja(c,t,a(820)-.12,W_(821,829,(827,828,829),{821:'No'}),1156,y,True,k,42,None,False)+20; y+=burbuja(c,t,a(830)-.12,W_(830,839,(833,834)),1156,y,True,k,42,None,False)+44
    q1,q2,q3=a(840)-.1,a(845)-.1,a(850)-.0; pu=P(t,q3,.6); sel=es(P(t,q3+.08,.3))
    for j,(s_,s2,ic,q) in enumerate((('Esperar','un año','clock',q1),('Empezar','ya','bolt',q2))):
        zz=mu(t-q,1.7,.66); x=116+j*534
        if zz<=0: continue
        w,h=506,150; al=k*cl(zz*1.4)*(1-.55*sel*(j==0)); Y=y+(1-zz)*120; e=(1+.05*sel*(j==1))*(1-.05*math.sin(math.pi*cl(pu*1.7))*(j==1)); c.save(); c.translate(x+w/2,Y+h/2); c.scale(e,e); c.translate(-x-w/2,-Y-h/2); sombra(c,x,Y,w,h,46,50,20,.2*al,0x4A3A12); caja(c,x,Y,w,h,46,BLA,al)
        if j==1 and sel>0: dorado(c,x,Y,w,h,46,al*sel)
        (caja(c,x+26,Y+33,84,84,28,0xFFF1F1F4,al*(1-sel*(j==1)))); ico(c,ic,x+48,Y+55,40,NEG,al,2); X=x+136; X+=tex(c,s_+' ',X,Y+91,46,300,NEG,al,-.03); tex(c,s2,X,Y+91,46,700,NEG,al,-.03); c.restore()
    m=es(P(t,q2+.25,q3-q2-.2)); raton(c,le(1240,936,m),le(980,y+92,m),k*P(t,q2+.1,.3),pu)
V.E(t10,t11,'cla',cliente,None,False)
# --- un club de constructores de nuestro nivel
c2=V.cap[1]
def socios(c,t):
    k=1-es(P(t,c2['a']-.1,.3)); z=mu(t-t11-.05,1.3,.8); x,y,w,h=96,92,1262,806; ventana(c,x,y+(1-z)*560,w,h,'ui_d/larga_socios.png',le(150,1080,su(P(t,t11+.4,c2['a']-t11))),k*cl(z*1.4),1,5*(1-z),0)
    for j,(s_,ic,i) in enumerate((('De nuestro nivel','users',865),('Las cosas bien hechas','thumb',873),('El cliente, satisfecho','shield',880))): pild(c,1000-j*36-(0 if j!=1 else 60),610+j*92,ic,s_,k,mu(t-a(i)+.05,1.9,.6),False,34)
V.E(t11,c2['a']+.12,'cla',socios,'d',True)
# --- pasar la obra en la web: formulario real
t12=c2['b']-.12; t13=a(962)-.1
def formulario(c,t):
    k=io(t,t12,t13+.3,.35,.25); z=mu(t-t12-.02,1.4,.78); x,y,w,h=96,92,1262,806; an=940; X0=x+(w-an)/2; Y0=y+54+30; m=MED[('ui_b','form_0')]; esc_=an/m[2]; q1=a(905)-.02; q2=a(907)-.05; q3=b(913)-.05; bj=su(P(t,q2+.95,.75)); pu1=P(t,q1,.6); pu3=P(t,q3,.6); baja=bj*(m[3]*esc_-(h-54-60)); lleno=t>q2+.9; c.save(); c.translate(0,(1-z)*600); al=k*cl(z*1.5)
    sombra(c,x,y,w,h,34,110,54,.34*al,0x2A2415); c.save(); c.clipRRect(rr(x,y,w,h,34),skia.ClipOp.kIntersect,True); c.drawPaint(skia.Paint(Alphaf=al,Shader=lin(x,y,x+w,y+h,[0xFFE9ECF4,0xFFF6F6F8,0xFFFBF3DC],[0,.55,1]))); yy0=Y0-baja; ui(c,'ui_b','form_0' if t<q1+.05 else 'form_2' if lleno else 'form_1',X0,yy0,an,al)
    if q2<t<q2+.95: # se escribe el título
        n=max(2,min(28,2*int(1+14*P(t,q2,.85)))); i=img(f'ui_b/tit_{n:02d}.png'); mt=MED[('ui_b',f'tit_{n:02d}')]; ex=(404-377)*esc_; ey=(440-260)*esc_; ke=esc_; pon(c,i,X0+ex-mt[0]*ke,yy0+ey-mt[1]*ke,i.width()/2.5*ke,i.height()/2.5*ke,0,al); nx=anc('Chalet unifamiliar de 180 m²'[:n],16*ke,400,0)
        if int(t*5)%2==0: c.drawRect(R(X0+ex+18*ke+nx+3,yy0+ey+15*ke,2.5,22*ke),pin(NEG,al))
    c.drawRect(R(x,y,w,54),pin(0xFFFFFFFF,.97*al)); c.drawRect(R(x,y+53,w,1),pin(NEG,.08*al))
    for j in range(3): c.drawCircle(x+32+j*24,y+27,6.5,pin(NEG,.13*al))
    ur='elclubdelconstructor.org'; n=anc(ur,20,500,0)+70; caja(c,x+w/2-n/2,y+10,n,34,17,0xFFF0F0F3,al); ico(c,'lock',x+w/2-n/2+14,y+17,19,GRI,al,1.8); tex(c,ur,x+w/2-n/2+42,y+34,20,500,0xFF3C3C42,al,0); c.restore(); c.drawRRect(rr(x+1,y+1,w-2,h-2,33),pin(BLA,.7*al,Style=skia.Paint.kStroke_Style,StrokeWidth=2))
    P1=(X0+(404-377+150)*esc_,Y0+(318-260+40)*esc_); P2=(X0+(404-377+300)*esc_,Y0+(440-260+34)*esc_); P3=(X0+(921-377+95)*esc_,Y0+(1165-260+34)*esc_-(m[3]*esc_-(h-54-60))); e0=es(P(t,t12+.35,q1-t12-.4)); e1=es(P(t,q1+.15,.4)); e2=es(P(t,q2+1.05,q3-q2-1.15)); X=le(1240,P1[0],e0); Y=le(860,P1[1],e0); X=le(X,P2[0],e1); Y=le(Y,P2[1],e1); X=le(X,P3[0],e2); Y=le(Y,P3[1],e2); raton(c,X,Y,k*P(t,t12+.2,.3),pu3 if t>=q3 else pu1); c.restore()
V.E(t12,t13,'cla',formulario,'d',True,.1)
# --- la obra sale volando a los socios
t14=b(981)+.22
def avisa(c,t):
    k=io(t,t13,t14+.35,.4,.35); z=mu(t-t13-.02,1.4,.66); w=le(760,610,z); cx,cy=632,436; ui(c,'ui_e','t_chalet',cx-w/2,cy-alto('ui_e','t_chalet',w)/2,w,k*cl(z*1.5),.6+.4*z); q=a(966)-.1; AVS=[(196,150,'M'),(620,110,'O'),(1060,150,'A'),(1170,470,'P'),(1040,790,'R'),(600,812,'E'),(200,776,'J'),(110,450,'T')]
    for u in range(3):
        o=P(t,q+u*.5,1.3)
        if 0<o<1: ww=470+o*760; hh=260+o*640; c.drawRRect(rr(cx-ww/2,cy-hh/2,ww,hh,60+o*120),pin(AM,.5*(1-o)**1.5*k,Style=skia.Paint.kStroke_Style,StrokeWidth=5*(1-o)+1))
    for j,(x,y,s_) in enumerate(AVS):
        zz=mu(t-q-.05-j*.05,1.9,.64); on=es(P(t,a(974)-.35+j*.09,.35)); 
        if zz<=0: continue
        d=104*zz*(1+.12*math.sin(math.pi*on)); sombra(c,x-d/2,y-d/2,d,d,d*.32,34,14,.22*k,0x4A3A12); negro(c,x-d/2,y-d/2,d,d,d*.32,k*cl(zz)); tex(c,s_,x,y+16*zz,44*zz,600,BLA,k*cl(zz),0,'c')
        if on>0: b_=mu(t-a(974)+.35-j*.09,2.4,.5); r_=21*b_; c.drawCircle(x+d*.40,y-d*.40,max(0,r_),pin(AM,k)); tex(c,'1',x+d*.40,y-d*.40+9*b_,26*max(b_,.05),700,NEG,k,0,'c')
    p=mu(t-a(973)+.1,1.9,.62)
    if p>0: n=anc('Nueva oportunidad',44,700,-.02)+110; c.save(); c.translate(cx,cy+196); e=.7+.3*p; c.scale(e,e); sombra(c,-n/2,0,n,92,46,44,18,.3*k*cl(p),0x5A3D00); dorado(c,-n/2,0,n,92,46,k*cl(p)); ico(c,'bell',-n/2+30,26,40,NEG,k*cl(p),2.1); tex(c,'Nueva oportunidad',-n/2+84,61,44,700,NEG,k*cl(p),-.02); c.restore()
V.E(t13,t14,'cla',avisa,None,True)
# --- una, dos, tres empresas
t15=b(1085)+.25
def tres(c,t):
    k=io(t,t14,t15+.35,.5,.35); cx,cy=1262,170; z=mu(t-t14-.15,1.8,.66); Q=[a(1070)-.12,a(1071)-.1,a(1072)-.1]; qp=a(1083)-.1
    for j,q in enumerate(Q):
        X=880+j*382; f=es(P(t,q+.12,.5))
        if f>0: g=skia.Path(); g.moveTo(cx,cy+70); g.cubicTo(cx,cy+190,X,cy+120,X,400); me=skia.PathMeasure(g,False); d=skia.Path(); me.getSegment(0,me.getLength()*f,d,True); c.drawPath(d,pin(AM,.85*k,Style=skia.Paint.kStroke_Style,StrokeWidth=4,StrokeCap=skia.Paint.kRound_Cap))
        zz=mu(t-q,1.6,.68)
        if zz>0:
            w=326; x=X-w/2; y=400+(1-zz)*240; ui(c,'ui_e',f'c_{j+1}',x,y,w,k*cl(zz*1.4),1,0,(1-zz)*20); pz=mu(t-qp-j*.12,1.9,.6)
            if pz>0: n=250; c.save(); c.translate(X,y+alto('ui_e',f'c_{j+1}',w)-6); c.rotate(-4+j*4); e=.6+.4*pz; c.scale(e,e); sombra(c,-n/2,-34,n,72,36,34,12,.4*k*cl(pz)); dorado(c,-n/2,-34,n,72,36,k*cl(pz)); ico(c,'doc',-n/2+20,-16,36,NEG,k*cl(pz),2); tex(c,'Presupuesto',-n/2+64,12,31,700,NEG,k*cl(pz),-.02); c.restore()
    if z>0: w=360*min(1,z); sombra(c,cx-w/2,cy-62,w,124,62,50,20,.45*k); caja(c,cx-w/2,cy-62,w,124,62,BLA,k*cl(z)); dorado(c,cx-w/2+18,cy-44,88,88,44,k*cl(z)); ico(c,'user',cx-w/2+42,cy-20,40,NEG,k*cl(z),2.1); tex(c,'Cliente',cx-w/2+130,cy+16,46,700,NEG,k*cl(z),-.02)
V.E(t14,t15,'osc',tres,'I',True)
# --- más de uno podrá: antes → después
def antes(c,t):
    fin=V.fin['a']+.2; m=su(P(t,a(1000)-.5,1.5)); i,j=img('img/chalet.png'),img('img/chalet_ok.png'); z=le(1.04,1.12,P(t,t15,fin-t15)); pon(c,i,0,0,W,H,0,1,cubre(i,W,H,z,.25,.55),None,SM); X=le(-80,W+80,m)
    if m>0:
        c.save(); p=skia.Path(); p.addPoly([skia.Point(-10,-10),skia.Point(X+90,-10),skia.Point(X-90,H+10),skia.Point(-10,H+10)],True); c.clipPath(p,skia.ClipOp.kIntersect,True); pon(c,j,0,0,W,H,0,1,cubre(j,W,H,z,.25,.55),None,SM); c.restore()
        if m<1: g=skia.Path(); g.moveTo(X+90,-10); g.lineTo(X-90,H+10); c.drawPath(g,skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=70,Color=rgb(AM,.35),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,30))); c.drawPath(g,pin(BLA,.95,Style=skia.Paint.kStroke_Style,StrokeWidth=5))
    velo(c,.85); etiqueta(c,'Imagen recreada',io(t,t15+.3,fin))
    for u in range(9): # cada vez más empresas
        q=a(991)-.1+u*.13; zz=mu(t-q,2,.6); on=es(P(t,a(996)-.1,.35)) if u==5 else 0; X=112+u*98
        if zz>0: d=80*zz*(1+.16*on); (dorado if on>.5 else negro)(c,X+40-d/2,110+40-d/2,d,d,d*.32,cl(zz)*(1-es(P(t,b(1002)+.2,.4)))); ico(c,'check' if on>.5 else 'user',X+40-20*zz,110+40-20*zz,40*zz,NEG if on>.5 else BLA,cl(zz)*(1-es(P(t,b(1002)+.2,.4))),2.2 if on>.5 else 1.8)
V.E(t15,V.fin['a'],'foto',antes,'D',True)
V.pases=[pase(c1['a'],c1['b'],'',[[('Entonces, ',300),('la idea',700)]],'der'),pase(c2['a'],c2['b'],'En la plataforma del club',[[('Así pasas ',300),('una obra',700)]],'der','neg')]
if __name__=='__main__':
    m=sys.argv[1]
    if m=='foto': __import__('vid').foto(V,float(sys.argv[2]),sys.argv[3])
    elif m=='hoja': hojas(V,[float(x) for x in sys.argv[3].split(',')],sys.argv[2],int(sys.argv[4]) if len(sys.argv)>4 else 4)
    elif m=='corre': corre(V,float(sys.argv[2]),float(sys.argv[3]),sys.argv[4],int(sys.argv[5]) if len(sys.argv)>5 else 17,int(sys.argv[6]) if len(sys.argv)>6 else 1)
