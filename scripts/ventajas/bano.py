# bano.py : el baño del ejemplo, en isométrico y a medida real (2,50 × 1,60 × 2,45 m → 4 m² de suelo y 20 m² de paredes)
from pie2 import *
A_,B_,H_=2.5,1.6,2.45; VE=0xFF2FCB8B; VEO=0xFF0F9E69
def _cara(c,L,col,a=1.,bor=None,ba=.25,gr=1.5): poli(c,L,col,a,bor,ba,gr)
def _brillo(c,I,caja_,k): # contorno que se enciende al nacer una pieza
    if k<=.01: return
    x,y,z,dx,dy,dz=caja_; p=I.p; g=skia.Path(); g.addPoly([skia.Point(*q) for q in (p(x,y,z+dz),p(x+dx,y,z+dz),p(x+dx,y,z),p(x+dx,y+dy,z),p(x,y+dy,z),p(x,y+dy,z+dz))],True)
    c.drawPath(g,pin(VE,.9*k,Style=TR,StrokeWidth=5,StrokeJoin=skia.Paint.kRound_Join,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,7))); c.drawPath(g,pin(0xFFD6FFEC,k,Style=TR,StrokeWidth=3,StrokeJoin=skia.Paint.kRound_Join))
def _sue(c,I,x,y,dx,dy,a): # sombra de contacto en el suelo
    g=skia.Path(); g.addPoly([skia.Point(*q) for q in (I.p(x-.04,y-.04,0),I.p(x+dx+.10,y-.04,0),I.p(x+dx+.10,y+dy+.12,0),I.p(x-.04,y+dy+.12,0))],True); c.drawPath(g,pin(NEG,.30*a,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,I.k*.05)))
def _ov(I,x0,y0,x1,y1,z,n=2.6,m=40): # hueco redondeado (superelipse) tumbado en el plano
    cx,cy,rx,ry=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2; f=lambda v:math.copysign(abs(v)**(2/n),v); return [I.p(cx+rx*f(math.cos(2*math.pi*u/m)),cy+ry*f(math.sin(2*math.pi*u/m)),z) for u in range(m)]
def cuenco(c,I,x,y,z,dx,dy,pr,mar,col,a,n=5.): # hueco con fondo dentro de una pieza
    p=I.p; x0,y0,x1,y1=x+mar,y+mar,x+dx-mar,y+dy-mar; s=lambda f:mez(0x000000,col,f); g=skia.Path(); P_=_ov(I,x0,y0,x1,y1,z,n); g.addPoly([skia.Point(*q) for q in P_],True)
    c.save(); c.clipPath(g,skia.ClipOp.kIntersect,True); poli(c,P_,s(.70),a); poli(c,[p(x0,y0,z),p(x1,y0,z),p(x1,y0,z-pr),p(x0,y0,z-pr)],s(.66),a); poli(c,[p(x0,y0,z),p(x0,y1,z),p(x0,y1,z-pr),p(x0,y0,z-pr)],s(.80),a); poli(c,_ov(I,x0+.01,y0+.01,x1-.01,y1-.01,z-pr,n),s(.92),a); c.restore(); c.drawPath(g,pin(NEG,.18*a,Style=TR,StrokeWidth=2))
def bano(c,t,I,q,a=1.,osc=True):
    """q: momentos → caja(aparece el cuarto), banera, mampara, espejo, bide, inodoro, lavabo, nuevo, plato, medida, ali0, ali1, sue0, sue1, techo, tumbar, pladur, focos, ventana, extractor"""
    G=lambda n:q.get(n,1e9); ap=lambda n,d=.5:sal(P(t,G(n),d)); br=lambda n:(1-P(t,G(n)+.25,.9))*(t>=G(n)); p=I.p; k=ap('caja',.7)*a
    if k<=0: return
    nu=su(P(t,G('nuevo'),.9)); viejo=1-nu; PA,PB=mez(0xE4D2B0,0xF4F5F7,nu),mez(0xD6C19A,0xE6E8EC,nu); S0=mez(0xB08B62,0xC9CCD2,nu); pl=su(P(t,G('plato')-.1,.7)); luz=ap('focos',.45)
    # losa, suelo y paredes
    bloc(c,I,-.12,-.12,-.16,A_+.12,B_+.12,.16,0x8D8F96 if osc else 0xC9CBD2,k); z=H_*es(P(t,G('caja')+.1,.8))
    poli(c,[p(0,0,0),p(A_,0,0),p(A_,B_,0),p(0,B_,0)],S0,k)
    if z>0:
        poli(c,[p(-.12,-.12,z),p(A_,-.12,z),p(A_,0,z),p(0,0,z),p(0,B_,z),p(-.12,B_,z)],mez(0xBFC1C7,0xFFFFFF,.25),k); poli(c,[p(A_,-.12,0),p(A_,0,0),p(A_,0,z),p(A_,-.12,z)],0x9A9CA3,k); poli(c,[p(-.12,B_,0),p(0,B_,0),p(0,B_,z),p(-.12,B_,z)],0xACAEB5,k)
        poli(c,[p(0,0,0),p(A_,0,0),p(A_,0,z),p(0,0,z)],PB,k); poli(c,[p(0,0,0),p(0,B_,0),p(0,B_,z),p(0,0,z)],PA,k)
        if viejo>.01 and z>H_*.98: # azulejo viejo, pequeño
            for j in range(1,17): c.drawLine(*p(A_*j/17,0,0),*p(A_*j/17,0,z),pin(0xFF8A6A3C,.26*k*viejo,StrokeWidth=1.2,Style=TR))
            for j in range(1,11): c.drawLine(*p(0,B_*j/11,0),*p(0,B_*j/11,z),pin(0xFF8A6A3C,.26*k*viejo,StrokeWidth=1.2,Style=TR))
            for j in range(1,17): Z=z*j/17; c.drawLine(*p(0,0,Z),*p(A_,0,Z),pin(0xFF8A6A3C,.26*k*viejo,StrokeWidth=1.2,Style=TR)); c.drawLine(*p(0,0,Z),*p(0,B_,Z),pin(0xFF8A6A3C,.26*k*viejo,StrokeWidth=1.2,Style=TR))
            for j in range(1,6): c.drawLine(*p(A_*j/6,0,0),*p(A_*j/6,B_,0),pin(0xFF6E4E2A,.3*k*viejo,StrokeWidth=1.4,Style=TR))
            for j in range(1,4): c.drawLine(*p(0,B_*j/4,0),*p(A_,B_*j/4,0),pin(0xFF6E4E2A,.3*k*viejo,StrokeWidth=1.4,Style=TR))
    # alicatado nuevo, pieza a pieza (paredes)
    if t>G('ali0'):
        T=[]; n1,n2,m=5,3,7
        for f in range(m):
            for j in range(n1): T.append((0,j,f))
            for j in range(n2): T.append((1,j,f))
        d=(G('ali1')-G('ali0'))/len(T)
        for u,(w,j,f) in enumerate(T):
            e=sal(P(t,G('ali0')+u*d,.28)); 
            if e<=0: continue
            L=A_/n1 if w==0 else B_/n2; h=H_/m; g=.018; u0,u1=j*L+g,(j+1)*L-g; z0,z1=f*h+g,(f+1)*h-g; sep=(1-e)*.35; tono=mez(0xDDE3EA,0xFFFFFF,.35+.5*ruido(u*3.7)) if w==0 else mez(0xE9EDF2,0xFFFFFF,.35+.6*ruido(u*3.7)); Q=[p(u0,sep,z0),p(u1,sep,z0),p(u1,sep,z1),p(u0,sep,z1)] if w==0 else [p(sep,u0,z0),p(sep,u1,z0),p(sep,u1,z1),p(sep,u0,z1)]
            poli(c,Q,mez(tono&0xFFFFFF,0x8FF0C6,.75*(1-P(t,G('ali0')+u*d+.1,.45))),k*e,0xFF8E96A2,.35,1.2)
    if t>G('sue0'):
        n1,n2=5,3; d=(G('sue1')-G('sue0'))/15
        for u in range(15):
            f,j=divmod(u,n1); e=sal(P(t,G('sue0')+u*d,.28)); 
            if e<=0: continue
            L1,L2=A_/n1,B_/n2; g=.016; x0,x1,y0,y1=j*L1+g,(j+1)*L1-g,f*L2+g,(f+1)*L2-g; Z=(1-e)*.5; poli(c,[p(x0,y0,Z),p(x1,y0,Z),p(x1,y1,Z),p(x0,y1,Z)],mez(mez(0xA9AFB9,0xC6CBD3,ruido(u*2.3)),0x5FE0AC,.75*(1-P(t,G('sue0')+u*d+.1,.45))),k*e,0xFF6E7682,.35,1.2)
    # ventana (se dibuja en punteado: «¿y las ventanas?»)
    v=ap('ventana',.6)
    if v>0:
        for w_,col,an,al in ((0,VE,10,.35),(1,0xFFD6FFEC,3.4,1.)):
            g=skia.Path(); g.addPoly([skia.Point(*q_) for q_ in (p(0,.35,1.25),p(0,1.25,1.25),p(0,1.25,2.1),p(0,.35,2.1))],True); 
            if w_==0: c.drawPath(g,pin(VE,.18*k*v))
            traza(c,g,v,col,al*k*(.7+.3*math.sin(t*7)),an,(12,10) if w_ else None)
        c.drawLine(*p(0,.8,1.25),*p(0,.8,2.1),pin(0xFFD6FFEC,k*v,StrokeWidth=3,Style=TR))
    # bañera vieja → plato de ducha
    e=ap('banera',.55)
    if e>0 and pl<1:
        h=.56*e*(1-pl); al=k*(1-cl((pl-.55)*2.4)); _sue(c,I,.03,.05,.70,1.5,al*e); bloc(c,I,.03,.05,0,.70,1.50,max(.01,h),mez(0xEFE3CB,0xFFFFFF,nu),al,borde=0xFF8A7A5C); cuenco(c,I,.03,.05,h,.70,1.50,.40*e,.075,mez(0xF6EEDD,0xFFFFFF,nu),al); _brillo(c,I,(.03,.05,0,.70,1.50,h),br('banera')*al)
        x,y=p(.10,.10,h+.02); c.drawLine(x,y,x,y-I.k*.16*e,pin(0xFFB9BCC4,al,StrokeWidth=I.k*.035,Style=TR,StrokeCap=skia.Paint.kRound_Cap))
    if pl>0:
        al=k*cl(pl*2); bloc(c,I,.02,.03,0,.76,1.54,.07*pl,0xFFFFFF,al,borde=0xFF9AA2AE); cuenco(c,I,.02,.03,.07*pl,.76,1.54,.035,.05,0xF2F5F8,al); x,y=p(.40,.80,.045); c.save(); c.translate(x,y); c.scale(1,.55); c.drawCircle(0,0,I.k*.055,pin(0xFFB4BAC4,al)); c.restore(); _brillo(c,I,(.02,.03,0,.76,1.54,.08),br('plato')*al)
        # ducha: barra y rociador
        x0,y0=p(.03,.42,1.0); x1,y1=p(.03,.42,2.05); xr,yr=p(.34,.42,2.05); g=skia.Path(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.lineTo(xr,yr); traza(c,g,pl,0xFFFFFFFF,al,I.k*.05); traza(c,g,pl,0xFFA3A9B4,al,I.k*.032); c.save(); c.translate(xr,yr); c.scale(1,.5); c.drawCircle(0,0,I.k*.12*pl,pin(0xFF8E95A1,al)); c.restore()
    # mampara
    e=ap('mampara',.6)
    if e>0:
        z0=le(.56,.07,pl); y1=le(.80,1.10,pl); X=le(.71,.76,pl); zt=2.0; ys=.05+(1-e)*.9
        Q=[p(X,ys,z0),p(X,ys+y1,z0),p(X,ys+y1,zt),p(X,ys,zt)]; poli(c,Q,0xA9D8EE,.34*k*e,0xFFFFFFFF,.9,3); g=skia.Path(); g.moveTo(*p(X,ys+y1*.25,zt-.15)); g.lineTo(*p(X,ys+y1*.72,z0+.5)); c.drawPath(g,pin(BLA,.5*k*e,Style=TR,StrokeWidth=5,StrokeCap=skia.Paint.kRound_Cap)); (poli(c,Q,0x8FF0C6,.55*k*br('mampara')) if br('mampara')>0 else None)
    # espejo
    e=ap('espejo',.55)
    if e>0:
        x0,x1,z0,z1=1.78,2.38,1.18,1.92; m=(1-e)*.3; c.save(); bloc(c,I,x0-.03,0,z0-.03+m,x1-x0+.06,.035,z1-z0+.06,mez(0x9C7A4C,0xFFFFFF,nu),k*e); Q=[p(x0,.036,z0+m),p(x1,.036,z0+m),p(x1,.036,z1+m),p(x0,.036,z1+m)]; g=skia.Path(); g.addPoly([skia.Point(*q_) for q_ in Q],True); xa,ya=Q[3]; xb,yb=Q[1]; c.drawPath(g,skia.Paint(AntiAlias=True,Alphaf=k*e,Shader=lin(xa,ya,xb,yb,[0xFFEAF6FC,0xFFA8CBDD,0xFFD6ECF6],[0,.55,1]))); (c.drawPath(g,pin(0xFFD6FFEC,k*br('espejo'),Style=TR,StrokeWidth=5)) if br('espejo')>0 else None); c.restore()
    # inodoro, bidé y lavabo (van hacia dentro desde la pared del fondo)
    def pieza(n,x,w,tanque):
        e=ap(n,.5)
        if e<=0: return
        col=mez(0xF1E7D3,0xFFFFFF,nu); re=1+.0*nu; h=.40*e; al=k*cl(e*2); _sue(c,I,x,.02,w,.56,al)
        if tanque: bloc(c,I,x,.0,0,w,.17,.82*e,col,al,borde=0xFF8A8470)
        bloc(c,I,x+.02,.17 if tanque else .05,0,w-.04,.42 if tanque else .50,h,col,al,borde=0xFF8A8470); cuenco(c,I,x+.02,.17 if tanque else .05,h,w-.04,.42 if tanque else .50,.16*e,.045,col,al,2.3); _brillo(c,I,(x,.0,0,w,.6,.82*e if tanque else h),br(n)*al)
        if not tanque: X,Y=p(x+w/2,.09,h); c.drawLine(X,Y,X,Y-I.k*.10*e,pin(0xFFA3A9B4,al,StrokeWidth=I.k*.034,Style=TR,StrokeCap=skia.Paint.kRound_Cap))
    pieza('inodoro',.92,.36,True); pieza('bide',1.40,.34,False)
    e=ap('lavabo',.5)
    if e>0:
        col=mez(0xF1E7D3,0xFFFFFF,nu); al=k*cl(e*2); mu_=mez(0xB08B62,0xD9B98A,nu); _sue(c,I,1.84,.02,.58,.44,al*.8); bloc(c,I,1.86,0,.18*nu,.54,.42,.60*e-.18*nu+.0,mu_,al,borde=0xFF6E5434); bloc(c,I,1.82,0,.60*e,.62,.47,.13*e,col,al,borde=0xFF8A8470); cuenco(c,I,1.82,0,.73*e,.62,.47,.10*e,.06,col,al,3.2); X,Y=p(2.13,.08,.73*e); c.drawLine(X,Y,X,Y-I.k*.13*e,pin(0xFFA3A9B4,al,StrokeWidth=I.k*.036,Style=TR,StrokeCap=skia.Paint.kRound_Cap)); _brillo(c,I,(1.82,0,0,.62,.47,.73*e),br('lavabo')*al)
    # una pasada de luz al hacerlo todo nuevo
    f=P(t,G('nuevo')-.05,1.0)
    if 0<f<1:
        X=I.x-B_*.9*I.k+(A_+B_)*.9*I.k*es(f); c.save(); g=skia.Path(); g.addPoly([skia.Point(*q_) for q_ in (p(-.12,B_,-.16),p(-.12,B_,H_),p(-.12,-.12,H_),p(A_,-.12,H_),p(A_,0,-.16),p(A_,B_,-.16))],True); c.clipPath(g,skia.ClipOp.kIntersect,True); c.rotate(14,X,I.y); c.drawRect(R(X-90,I.y-H_*I.k-160,180,(H_+4)*I.k),skia.Paint(Shader=lin(X-90,0,X+90,0,[rgb(BLA,0),rgb(0xFFD6FFEC,.75*k*math.sin(math.pi*f)),rgb(BLA,0)]))); c.restore()
    # cota: «de esta medida»
    e=ap('medida',.6)*(1-es(P(t,G('ali0')-.1,.4)))
    if e>0:
        X0,Y0=p(.78,.05,.10); X1,Y1=p(.78,1.55,.10); ox,oy=26,30; X=le(X0,X1,e); Y=le(Y0,Y1,e); c.drawLine(X0+ox,Y0+oy,X+ox,Y+oy,pin(VE,k,StrokeWidth=5,Style=TR,StrokeCap=skia.Paint.kRound_Cap)); [c.drawLine(u+ox-9,v+oy-13,u+ox+9,v+oy+13,pin(VE,k,StrokeWidth=5,Style=TR,StrokeCap=skia.Paint.kRound_Cap)) for u,v in ((X0,Y0),(X,Y))]; c.save(); c.translate((X0+X1)/2+ox+30,(Y0+Y1)/2+oy+36); c.rotate(-30); tex(c,'1,50 m',0,0,34,700,BLA if osc else NEG,k*cl(e*2-1),-.02,'c'); c.restore()
    # falso techo viejo: cae a trozos; pladur nuevo: entra y se queda, con sus focos
    e=ap('techo',.55); Z=H_+.50
    if e>0:
        n1,n2=5,3; u=t-G('tumbar')
        for j in range(n1*n2):
            f,i_=divmod(j,n1); x,y=i_*A_/n1,f*B_/n2; tq=ruido(j*5.1)*.34; w=max(0,u-tq); caida=.5*9*w*w if u>tq else 0; zz=Z+(1-e)*.8-caida; al=k*e*(1-cl((caida-.9)/1.2)); 
            if al<=0: continue
            c.save(); X,Y=p(x+A_/n1/2,y+B_/n2/2,zz); c.translate(X,Y); c.rotate((ruido(j)-.5)*150*w); c.translate(-X,-Y); poli(c,[p(x+.01,y+.01,zz),p(x+A_/n1-.01,y+.01,zz),p(x+A_/n1-.01,y+B_/n2-.01,zz),p(x+.01,y+B_/n2-.01,zz)],mez(0xE9DFC8,0xFFFFFF,.2),.80*al,0xFF8A7A5C,.7,2); c.restore()
    e=ap('pladur',.7)
    if e>0:
        ox=(1-e)*2.2; Q=lambda z_:[p(ox,0,z_),p(A_+ox,0,z_),p(A_+ox,B_,z_),p(ox,B_,z_)]
        if luz>0:
            for j in range(6):
                f,i_=divmod(j,3); l=sal(P(t,G('focos')+j*.09,.3))
                if l<=0: continue
                x,y=(i_+.5)*A_/3,(f+.5)*B_/2; X,Y=p(x,y,Z); X2,Y2=p(x,y,.0); w=I.k*.36; g=skia.Path(); g.addPoly([skia.Point(X-I.k*.05,Y),skia.Point(X+I.k*.05,Y),skia.Point(X2+w,Y2),skia.Point(X2-w,Y2)],True); c.drawPath(g,skia.Paint(AntiAlias=True,Shader=lin(0,Y,0,Y2,[rgb(0xFFFFF0B8,.42*k*l),rgb(0xFFFFE28A,.05*k*l)])))
        poli(c,Q(Z+.05),0xFFFFFF,.50*k*e,0xFFFFFFFF,1.,3); poli(c,[p(ox,B_,Z),p(A_+ox,B_,Z),p(A_+ox,B_,Z+.05),p(ox,B_,Z+.05)],0xE3E6EB,.9*k*e); poli(c,[p(A_+ox,0,Z),p(A_+ox,B_,Z),p(A_+ox,B_,Z+.05),p(A_+ox,0,Z+.05)],0xC9CDD5,.9*k*e); (_cara(c,Q(Z+.05),0x8FF0C6,.6*k*br('pladur')) if br('pladur')>0 else None)
        for j in range(6): # focos: hueco en gris, encendido en luz
            f,i_=divmod(j,3); x,y=(i_+.5)*A_/3,(f+.5)*B_/2; l=sal(P(t,G('focos')+j*.09,.3)); X,Y=p(x,y,Z+.05); 
            if t>G('focos')-.4: vv=sal(P(t,G('focos')-.35+j*.04,.3)); c.save(); c.translate(X,Y); c.scale(1,.55); (halo(c,0,0,I.k*.34,0xFFFFE28A,.95*k*l) if l>0 else None); c.drawCircle(0,0,I.k*.075*vv,pin(mez(0x8E95A1,0xFFF6CF,l),k*vv)); c.restore()
        ex=ap('extractor',.5)
        if ex>0:
            X,Y=p(A_-.36,B_*.5,Z+.05); an=t*420; r=I.k*.20*ex; c.save(); c.translate(X,Y); c.scale(1,.56); halo(c,0,0,r*2.4,VE,.6*k*ex); c.drawCircle(0,0,r,pin(0xFF2B2E35,k*ex)); c.rotate(an)
            for j in range(4): c.rotate(90); c.drawOval(R(r*.10,-r*.22,r*.78,r*.44),pin(0xFFE4E8EE,k*ex))
            c.restore(); aro(c,X,Y,r*1.02,VE,k*ex*.0,3)
            for j in range(16): # el vapor sube y se va
                f=(t*.55+ruido(j))%1; xx,yy=p(.4+ruido(j+3)*.9,.4+ruido(j+9)*.8,.5); g=skia.Path(); g.moveTo(xx,yy); g.quadTo(xx+20*math.sin(j),Y+90,X,Y+8); x_,y_=en(g,su(f)); c.drawCircle(x_,y_,(26-18*f)*(I.k/146),pin(BLA,.20*k*ex*math.sin(math.pi*f),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,7)))
def orbe(c,x,y,r,t,v=0.,a=1.,osc=True): # BASIS: un punto de luz verde que late con la voz
    if a<=.003 or r<=0: return
    e=1+.10*math.sin(t*2.4)+.42*v; halo(c,x,y,r*3.3*e,VE,.50*a); 
    for j in range(2): f=(t*.7+j*.5)%1; aro(c,x,y,r*(1.05+1.0*f),VE,.34*a*(1-f)*(.3+v),4*(1-f)+1)
    c.drawCircle(x,y,r*(1+.10*v),skia.Paint(AntiAlias=True,Alphaf=a,Shader=skia.GradientShader.MakeRadial((x-r*.3,y-r*.35),r*1.5,[0xFFD8FFEE,0xFF5FE8B4,0xFF18B57A,0xFF0B7E54],[0,.28,.72,1]))); c.drawOval(R(x-r*.52,y-r*.72,r*.72,r*.38),pin(BLA,.50*a))
