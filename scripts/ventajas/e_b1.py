# e_b1.py : Ventaja 4 · Parte 1 · Departamento jurídico
from vid import *; from pie2 import *
V=Video('b1'); a,b=V.a,V.b; T0,T1=V.tit['a'],V.tit['b']; ROJ=0xFFE5484D
V.ap=dict(f='osc',col='img/contrato.png',cual=3,num=4,ent='centro',ico='balanza',tit=[[('Departamento',300)],[('jurídico',700),(' y fiscal',300)]],pie='Parte 1 de 2 · Jurídico',partes=(1,2),tam=106,tn=a(7)-.12,tl=[a(15)-.12,a(16)-.1])
V.ci=dict(l1=[('Siguiente: ',300),('la parte fiscal',700,AM)],l2='Ventaja 4 · Parte 2 de 2',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 4 · Parte 1 de 2'; V.chips=[(T1+.4,T1+7.4)]
V.negrita(23,27,38,39,42,46,51,87,91,94,97,104,(111,113),119,126,(133,134),136,140,(149,150),155,157,166,168,173,177,190,202,(206,208),228); V.corte|={27,42,91,104,113,136,140,157,166,173,192,208}
# ------------------------------------------------ gancho: la factura que nadie paga
def factura(c,x,y,w,k=1.,sello_=0.,vence=0): 
    h=w*1.30; tarj(c,x,y,w,h,34,k,som=.40); tex(c,'Factura',x+w*.09,y+w*.17,w*.105,700,NEG,k,-.035); tex(c,'Reforma acabada',x+w*.09,y+w*.25,w*.05,400,GRI,k,-.01); caja(c,x+w*.72,y+w*.085,w*.19,w*.19,w*.06,NEG,k); ico(c,'hammer',x+w*.765,y+w*.13,w*.10,AM,k,2)
    for j,(l,r) in enumerate(((.42,.16),(.34,.20),(.46,.14),(.30,.18))): yy=y+w*(.40+j*.115); caja(c,x+w*.09,yy,w*l,w*.032,8,NEG,.13*k); caja(c,x+w*(.91-r),yy,w*r,w*.032,8,NEG,.13*k)
    caja(c,x+w*.09,y+w*.885,w*.82,2.5,1,NEG,.14*k); tex(c,'Pendiente',x+w*.09,y+w*1.03,w*.062,700,NEG,k,-.02); caja(c,x+w*.62,y+w*.965,w*.29,w*.09,w*.045,ROJ,.16*k); tex(c,'Sin cobrar',x+w*.765,y+w*1.028,w*.048,700,ROJ,k,-.01,'c')
    if sello_>0: 
        z=sello_; e=2.1-1.1*min(1.06,z); c.save(); c.translate(x+w*.5,y+w*.60); c.rotate(-13); c.scale(e,e); a_=k*cl(z*2.2); c.drawRRect(rr(-w*.40,-w*.115,w*.80,w*.23,w*.04),pin(0xFFFFFFFF,.72*a_)); c.drawRRect(rr(-w*.40,-w*.115,w*.80,w*.23,w*.04),pin(ROJ,a_,Style=TR,StrokeWidth=w*.018)); tex(c,'IMPAGADA',0,w*.052,w*.145,700,ROJ,a_,.0,'c'); c.restore()
def h1(c,t):
    q=a(212)+.02; tem=6*math.exp(-max(0,t-q-.12)*6)*math.sin((t-q)*46) if t>q+.12 else 0; c.save(); giro(c,330,520,6,13-5*t/2.7,-5,1.+.012*t); factura(c,92+tem,112,480,1.,mu(t-q,2.4,.62) if t>q else 0); c.restore()
    d=int(round(90*es(P(t,.05,2.0)))); x=640; tex(c,'DÍAS SIN COBRAR',x+6,300,24,600,GRC,sal(P(t,-.2,.4)),.08); cuenta(c,d,x-12,560,300,200,ROJ if d>59 else BLA,sal(P(t,-.3,.4)))
    for j,(s_,w,i,co) in enumerate((('Hablamos',300,210,BLA),('de impagos',700,212,AM))): p=sal(P(t,a(i)-.26,.4)); tex(c,s_,x,740+j*96+(1-p)*50,88,w,co,p,-.045,'l',18)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(T1-.6,.6)
# ------------------------------------------------ entre todos los abogados, los de nuestro sector y con nuestros valores
t1=a(28)-.3; t2=b(51)+.14
def filtro(c,t):
    k=io(t,t1,t2+.35,.55,.35); q0,q1,q2=t1+.1,a(42)-.15,a(46)-.15; S1={3,8,13,17,20,26,31,34}; S2={8,20,26}; f1,f2=es(P(t,q1,.55)),es(P(t,q2,.6)); c.save(); giro(c,590,520,0,6-5*P(t,t1,6),0,1)
    for j in range(35):
        f,co=divmod(j,7); x,y=104+co*138,250+f*122; z=mu(t-q0-(co+f)*.03,1.9,.7); on1,on2=j in S1,j in S2
        if z<=0: continue
        baja=(0 if on1 else .82*f1); 
        if on1 and not on2: baja=.82*f2
        w=104*z*(1-.18*baja); X,Y=x+52,y+52
        if on2: # los tres que quedan salen al frente
            n=sorted(S2).index(j); X,Y=le(X,250+n*330,f2),le(Y,560,f2); w=le(w,250,f2)
        if on2 and f2>0: continue
        br=f1 if on1 else 0; caja(c,X-w/2,Y-w/2,w,w,w*.31,mez(0x2B2C32,0xF6B51E,br*(1-(f2 if not on2 else 0))),k*(1-baja),BLA,.12); ico(c,'balanza',X-w*.26,Y-w*.26,w*.52,mez(0xFFFFFF,0x121214,br*(1-(f2 if not on2 else 0))),k*(1-baja)*.95,1.7)
    if f2>0:
        for n,j in enumerate(sorted(S2)):
            f,co=divmod(j,7); X,Y=le(104+co*138+52,246+n*336,f2),le(250+f*122+52,560,f2); w,h=le(104,300,f2),le(104,400,f2); halo(c,X,Y,w*1.1,AM,.25*k*f2); tarj(c,X-w/2,Y-h/2,w,h,le(32,46,f2),k,False); u=le(54,120,f2); dorado(c,X-u/2,Y-h/2+le(25,44,f2),u,u,u*.31,k); ico(c,'balanza',X-u*.27,Y-h/2+le(25,44,f2)+u*.23,u*.54,NEG,k,1.7)
            p=cl((f2-.6)*2.5); tex(c,'Abogado/a',X,Y+30,38,700,NEG,k*p,-.03,'c'); 
            for m,(ic,s_) in enumerate((('hammer','Construcción'),('heart','Tus valores'))): zz=mu(t-q2-.45-m*.12-n*.05,2,.6); n_=anc(s_,26,600,-.01)+62; (caja(c,X-n_/2,Y+66+m*58,n_,46,23,0xFFFFF1CC,k*cl(zz)),ico(c,ic,X-n_/2+14,Y+66+m*58+10,26,0xFF9A6B00,k*cl(zz),2.2),tex(c,s_,X-n_/2+48,Y+66+m*58+32,26,600,0xFF5E4200,k*cl(zz),-.01)) if zz>0 else None
    X=104
    for s_,q,ic in (('De nuestro sector',q1,'hammer'),('Con nuestros valores',q2,'heart')): z=mu(t-q+.1,1.9,.62); X+=(pild(c,X,126,ic,s_,k,z,False,34) if z>0 else 0)+18
    c.restore()
V.E(t1,t2,'osc',filtro,'D',True)
# ------------------------------------------------ invitar al tuyo
t3=b(104)+.15; qi=a(94)+.22
def invita(c,t):
    k=io(t,t2,t3+.35,.5,.35); m=es(P(t,a(101)-.25,.75)); z=mu(t-t2-.12,1.5,.7); w,h=560,300; X,Y=le(120,320,m),le(190,470,m)+(1-z)*120
    # la puerta del club
    zz=mu(t-t2-.35,1.4,.7); cx,cy=600,640; W_=le(280,820,m)
    if zz>0: r=W_*zz; Hh=le(280,560,m); sombra(c,cx-r/2,cy-Hh/2+(le(60,-40,m)),r,Hh,64,80,30,.25*k,0x4A3A12); negro(c,cx-r/2,cy-Hh/2+le(60,-40,m),r,Hh,64,k*cl(zz)); emblema(c,cx,cy+le(60,-240,m)*1.0+le(0,30,m),le(130,86,m),k*cl(zz)*(1 if m<1 else 1)); tex(c,'Dentro del club',cx,cy+le(60,-240,m)+le(0,30,m)+92,36,600,BLA,k*cl((m-.6)*3),-.02,'c')
    aa=k*cl(z); e=1+.03*math.sin(math.pi*P(t,qi,.4)); c.save(); c.translate(X+w/2,Y+h/2); c.scale(e,e); c.translate(-X-w/2,-Y-h/2); tarj(c,X,Y,w,h,48,aa); negro(c,X+34,Y+34,112,112,36,aa); ico(c,'balanza',X+34+27,Y+34+27,58,AM,aa,1.7); tex(c,'Tu abogado/a',X+172,Y+84,46,700,NEG,aa,-.035); tex(c,'De los de confianza',X+172,Y+126,30,400,GRI,aa,-.01)
    ok=t>qi+.06; pz=1-.07*math.sin(math.pi*P(t,qi-.02,.24)); bw,bh=(w-68)*pz,84*pz; bx,by=X+w/2,Y+224; (dorado if ok else negro)(c,bx-bw/2,by-bh/2,bw,bh,42,aa); tx='Invitado al club' if ok else 'Invitar al club'; n=anc(tx,38,600,-.02); tex(c,tx,bx-n/2+24,by+13,38,600,NEG if ok else BLA,aa,-.02); ico(c,'check' if ok else 'plus',bx-n/2-28,by-19,38,NEG if ok else AM,aa,2.4); c.restore()
    mr=es(P(t,t2+.55,qi-t2-.6)); raton(c,le(980,bx+90,mr),le(860,by+10,mr),k*(1-P(t,qi+.5,.3)),P(t,qi,.5))
V.E(t2,t3,'cla',invita,None,True)
# ------------------------------------------------ echar una mano
t4=b(113)+.14
def mano(c,t):
    i=img('img/nivelmanos.png'); p=P(t,t3,t4-t3+.4); z=le(1.20,1.06,sal(p)); src,f=cam(i,z,.58,.62,le(590,560,p),560); pon(c,i,0,0,W,H,0,1,src); velo(c,.85); etiqueta(c,'Imagen recreada',io(t,t3+.2,t4+.3))
V.E(t3,t4,'foto',mano,None,True); V.llena(t4-.05,.75)
# ------------------------------------------------ tú decides: el tuyo o el del club
c1=V.cap[0]; t5=c1['b']-.12; t6=b(150)+.15
def eliges(c,t):
    k=io(t,t5,t6+.35,.4,.35); q1,q2,q3=a(133)-.2,a(138)-.05,a(143)-.15; s2=es(P(t,q3,.6)); fuera=es(P(t,q2,.5)); w,h=452,560; y=176
    for j,(x,s1,sb) in enumerate(((104,'Tu abogado','El de siempre'),(608,'El del club','Conoce tu sector'))):
        z=mu(t-t5-.10-j*.10,1.5,.68)
        if z<=0: continue
        Y=y+(1-z)*200; aa=k*cl(z); sel=(1-s2)*cl((t-q1)*5) if j==0 else s2; al=aa*(1-.55*fuera if j==0 else 1)
        if j==0 and fuera>0: p=pin(NEG,.30*aa*fuera,Style=TR,StrokeWidth=3); p.setPathEffect(skia.DashPathEffect.Make([14,12],0)); c.drawRRect(rr(x,Y,w,h,54),p)
        tarj(c,x,Y-14*sel,w,h,54,al*(1-.75*fuera if j==0 else 1)); c.drawRRect(rr(x+3,Y-14*sel+3,w-6,h-6,51),pin(AM,sel*aa,Style=TR,StrokeWidth=7)); YY=Y-14*sel
        u=170; (dorado if j else negro)(c,x+w/2-u/2,YY+64,u,u,54,al); (ico(c,'balanza',x+w/2-46,YY+64+39,92,NEG if j else AM,al,1.5)); 
        if j==0 and fuera>0: aspa(c,x+w/2+u*.46,YY+64+u*.92,20,fuera,ROJ,aa,9)
        tex(c,s1,x+w/2,YY+308,50,700,NEG,al,-.04,'c'); tex(c,sb,x+w/2,YY+356,32,400,GRI,al,-.01,'c'); r_=26; cy=YY+452; aro(c,x+w/2,cy,r_,NEG,.25*al,4); (c.drawCircle(x+w/2,cy,r_*mu(sel*.5,2,.6) if False else r_*sel,pin(AM,aa)),visto(c,x+w/2,cy,11,sel,NEG,aa,5)) if sel>.02 else None
    z=mu(t-a(126)+.1,1.9,.6)
    if z>0: n=anc('Servicio de pago',30,600,-.01)+76; e=.7+.3*z; X,Y=608+w-n+18,y-34; c.save(); c.translate(X+n/2,Y+30); c.scale(e,e); c.translate(-X-n/2,-Y-30); sombra(c,X,Y,n,60,30,30,12,.3*k); caja(c,X,Y,n,60,30,NEG,k*cl(z)); ico(c,'euro',X+18,Y+15,30,AM,k*cl(z),2.2); tex(c,'Servicio de pago',X+56,Y+40,30,600,BLA,k*cl(z),-.01); c.restore()
V.E(t5,t6,'cla',eliges,'D',True)
# ------------------------------------------------ el carné: te presentas como socio
t7=b(173)+.14; VAL=[('truth','Honestidad'),('shield','Buen hacer'),('eye','Transparencia')]
def carne(c,t):
    k=io(t,t6,t7+.35,.5,.35); q=a(153)-.35; z=mu(t-q,1.15,.66); w,h=720,440; x,y=236,150; f=su(P(t,q,1.1)); g=-180*(1-f); br=es(P(t,a(168)-.25,.7)); halo(c,x+w/2,y+h/2,560,AM,(.14+.30*br)*k); c.save(); giro(c,x+w/2,y+h/2,8-5*f,g+10*math.sin(t*1.1),-4+2*f,.62+.38*z,1900,0,(1-z)*260); aa=k*cl(z*2); at=abs(g+10*math.sin(t*1.1))>90; sombra(c,x,y,w,h,50,110,60,.55*aa)
    c.drawRRect(rr(x,y,w,h,50),skia.Paint(AntiAlias=True,Alphaf=aa,Shader=lin(x,y,x+w,y+h,[0xFF35363C,0xFF161619,0xFF0D0D0F],[0,.5,1])))
    if at: emblema(c,x+w/2,y+h/2,170,aa*.9)
    else:
        emblema(c,x+90,y+92,74,aa); tex(c,'El Club del Constructor',x+148,y+102,34,600,BLA,aa,-.02); tex(c,'Socio',x+54,y+278,104,700,AM,aa,-.045); tex(c,'Mallorca',x+56,y+330,34,400,GRC,aa,-.01); caja(c,x+w-150,y+h-150,96,96,30,AM,aa); ico(c,'user',x+w-150+24,y+h-150+24,48,NEG,aa,2); [caja(c,x+54+j*34,y+h-62,24,12,6,BLA,.22*aa) for j in range(6)]
        sh=(t-q-1.0)/1.0
        if 0<sh<1: cor(c,x,y,w,h,50); X=x-200+(w+400)*es(sh); c.save(); c.rotate(16,x+w/2,y+h/2); c.drawRect(R(X-90,y-200,180,h+400),skia.Paint(Shader=lin(X-90,0,X+90,0,[rgb(BLA,0),rgb(BLA,.28),rgb(BLA,0)]))); c.restore(); c.restore()
    c.drawRRect(rr(x+1.5,y+1.5,w-3,h-3,48),skia.Paint(AntiAlias=True,Style=TR,StrokeWidth=3,Shader=lin(0,y,0,y+h,[rgb(AM,.75*aa),rgb(AM,.12*aa)]))); c.restore()
    z=mu(t-a(168)+.12,2,.5)
    if z>0: e=1+.06*math.sin((t-a(168))*9)*math.exp(-(t-a(168))*1.2); u=132*z*e; X,Y=x+w+6,y+20; sombra(c,X-u/2,Y-u/2,u,u,u*.32,44,16,.4*k); dorado(c,X-u/2,Y-u/2,u,u,u*.32,k*cl(z)); ico(c,'heart',X-u*.29,Y-u*.29,u*.58,NEG,k*cl(z),1.9)
    X=112
    for j,(ic,n) in enumerate(VAL): zz=mu(t-a(173)+.45-j*.11,1.9,.62); X+=(pild(c,X,700,ic,n,k,zz,True,36) if zz>0 else anc(n,36,600,-.02)+104)+20
V.E(t6,t7,'osc',carne,None,True); V.llena(t7-.05,.75)
# ------------------------------------------------ crecer… y un escudo alrededor
t8=a(182)-.15; t9=b(208)+.14; N1=red_nodos((1,5,11,20),(0,128,232,330),8)
ESC=skia.Path(); ESC.moveTo(600,74); ESC.cubicTo(740,170,890,196,1004,196); ESC.cubicTo(1018,520,900,790,600,926); ESC.cubicTo(300,790,182,520,196,196); ESC.cubicTo(310,196,460,170,600,74); ESC.close(); _m=skia.Matrix(); _m.setScale(.92,.92,600,30); ESC.transform(_m)
def escudo(c,t):
    k=io(t,t8,t9+.35,.5,.35); q1,q2,q3=a(190)-.55,a(202)-.25,a(203)-.05; red(c,t,N1,[t8+.12,t8+.85,q1,q1+.45],600,436,.85,k,True); f=es(P(t,q2,.95))
    if f>0:
        c.drawPath(ESC,skia.Paint(AntiAlias=True,Alphaf=k*f*.16,Shader=lin(0,74,0,926,[0xFFFFD04A,0xFFEFA60A]))); p=pin(AM,.5*k*f,Style=TR,StrokeWidth=26); p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,18)); c.drawPath(ESC,p) if f>=1 else None; traza(c,ESC,f,AM,k,9)
    for j in range(9): # lo que viene de fuera rebota
        q=q3+j*.17; u=(t-q)/.42
        if u<0: continue
        an=[-2.7,-.45,2.75,.35,-2.2,-.95,2.35,.8,-3.05][j]; R1=(396 if abs(math.cos(an))>.5 else 370); X1,Y1=600+math.cos(an)*R1,436+math.sin(an)*R1*.92; X0,Y0=600+math.cos(an)*980,436+math.sin(an)*980
        if u<1: X,Y=le(X0,X1,u*u),le(Y0,Y1,u*u); s_=.09; X2,Y2=le(X0,X1,max(0,u*u-s_)),le(Y0,Y1,max(0,u*u-s_)); c.drawLine(X2,Y2,X,Y,pin(ROJ,k,StrokeWidth=10,Style=TR,StrokeCap=skia.Paint.kRound_Cap)); halo(c,X,Y,40,ROJ,.6*k)
        else:
            v=(t-q-.42)/.6
            if v<1: pulso(c,X1,Y1,v,10,70,0xFFFFE2A0,.9*k); d=v*150; c.drawLine(X1+math.cos(an+.5)*d,Y1+math.sin(an+.5)*d+90*v*v,X1+math.cos(an+.5)*(d+34),Y1+math.sin(an+.5)*(d+34)+90*v*v+8,pin(ROJ,k*(1-v),StrokeWidth=8,Style=TR,StrokeCap=skia.Paint.kRound_Cap))
V.E(t8,t9,'osc',escudo,'D',True); V.llena(t9-.05,.75)
def fr(c,t,r): frase(c,t,a(225)-.1,V.fin['a']+.1,'Estarán',[('a nuestra ',300),('disposición',700,AM)])
V.sobre_=[fr]; V.nosub.append((a(225)-.12,V.dur))
V.pases=[pase(c1['a'],c1['b'],'',[[('Tú ',300),('decides',700)]],'une')]
if __name__=='__main__': main(V)
