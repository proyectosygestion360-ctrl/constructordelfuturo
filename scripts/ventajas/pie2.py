# pie2.py : piezas nuevas de la segunda tanda (mapas de puntos, red, grifo, casa en isométrico, buscador, letrero, rueda, onda, chispas, cartas, documento…)
from pie import *
MAPAS=json.load(open(f'{AQUI}/mapa/mapas.json'))
TR=skia.Paint.kStroke_Style
def suelto(a,b): return lambda t:es(P(t,a,b-a))
# ---------------------------------------------------------------- mapas
class Mapa: # silueta(s) en km encajadas en una caja de pantalla
    def __init__(s,pols,x,y,w,h,ref=None):
        Q=[q for p in (ref or pols) for q in p]; x0,x1=min(q[0] for q in Q),max(q[0] for q in Q); y0,y1=min(q[1] for q in Q),max(q[1] for q in Q); k=min(w/(x1-x0),h/(y1-y0)); s.k=k; s.dx=x+(w-(x1-x0)*k)/2-x0*k; s.dy=y+(h-(y1-y0)*k)/2-y0*k; s.path=skia.Path()
        for p in pols:
            for i,q in enumerate(p): (s.path.moveTo if i==0 else s.path.lineTo)(*s.f(*q))
            s.path.close()
        s.cj=s.path.getBounds()
    def f(s,x,y): return x*s.k+s.dx,y*s.k+s.dy
    def puntos(s,n=None,paso=None): # rejilla de puntos dentro; si se da n, exactamente n
        def saca(d):
            b=s.cj; w,h=int(b.width()/1)+4,int(b.height()/1)+4; o=[]; j=0; y=b.top()+d/2
            while y<b.bottom():
                x=b.left()+(d/2 if j%2 else 0)
                while x<b.right():
                    if s.path.contains(x,y): o.append((x,y))
                    x+=d
                y+=d*.866; j+=1
            return o
        if n:
            a,b=1.,60.
            for _ in range(15):
                m=(a+b)/2
                if len(saca(m))>=n: a=m
                else: b=m
            o=saca(a); r=np.random.default_rng(4); q=np.sort(r.permutation(len(o))[:n]); return np.array(o)[q]
        return np.array(saca(paso))
def ptos(c,XY,d,col,a=1.): # muchos puntos de una vez
    if a<=.003 or len(XY)==0: return
    c.drawPoints(skia.Canvas.kPoints_PointMode,[skia.Point(float(x),float(y)) for x,y in XY],pin(col,a,Style=TR,StrokeWidth=d,StrokeCap=skia.Paint.kRound_Cap))
def halo(c,x,y,r,col=AM,a=.5):
    if a<=.003 or r<=0: return
    c.drawCircle(x,y,r,skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeRadial((x,y),r,[rgb(col,a),rgb(col,a*.35),rgb(col,0)],[0,.4,1])))
def arco(x0,y0,x1,y1,alt=.28): # camino curvo entre dos puntos
    g=skia.Path(); g.moveTo(x0,y0); d=math.hypot(x1-x0,y1-y0); mx,my=(x0+x1)/2,(y0+y1)/2-d*alt; g.quadTo(mx,my,x1,y1); return g
def aro(c,x,y,r,col,a,gr=4): 
    if a>.003 and r>0: c.drawCircle(x,y,r,pin(col,a,Style=TR,StrokeWidth=gr))
def pulso(c,x,y,p,r0=20,r1=90,col=AM,a=.6):
    if 0<p<1: aro(c,x,y,r0+(r1-r0)*sal(p),col,a*(1-p)**1.5,6*(1-p)+1)
# ---------------------------------------------------------------- tarjetas y letra
def tarj(c,x,y,w,h,r=34,a=1.,osc=False,col=None,som=.22): # tarjeta lisa premium
    if a<=.003: return
    sombra(c,x,y,w,h,r,70,28,(som if not osc else som*1.9)*a,0x4A3A12 if not osc else 0); caja(c,x,y,w,h,r,col or (BLA if not osc else 0xFF222328),a)
    c.drawRRect(rr(x+1,y+1,w-2,h-2,r-1),skia.Paint(AntiAlias=True,Style=TR,StrokeWidth=2,Shader=lin(0,y,0,y+h,[rgb(BLA,(.9 if not osc else .22)*a),rgb(BLA,(.2 if not osc else .05)*a)])))
def lineas(c,L,x,y,tam,t,col=BLA,k=1.,al='l',int_=1.08,ls=-.035,sub=60): # L=[ [(texto,peso,color?)…], …] con (momento) delante: (q,[...])
    for j,(q,l) in enumerate(L):
        p=sal(P(t,q,.5)); n=sum(anc(s_,tam,w,ls) for s_,w,*_ in l); X=x-(n/2 if al=='c' else n if al=='r' else 0)
        for s_,w,*q_ in l: X+=tex(c,s_,X,y+j*tam*int_+(1-p)*sub,tam,w,q_[0] if q_ else col,k*p,ls)
def cuenta(c,v,x,y,tam,w=200,col=AM,a=1.,mil=True,ls=-.05,al='l'):
    s=f'{int(round(v)):,}'.replace(',','.') if mil else str(int(round(v))); return tex(c,s,x,y,tam,w,col,a,ls,al)
def cor(c,x,y,w,h,r=0): c.save(); c.clipRRect(rr(x,y,w,h,r),skia.ClipOp.kIntersect,True)
def interruptor(c,x,y,w,on,a=1.,osc=False): # interruptor de estilo móvil
    h=w*.56; caja(c,x,y,w,h,h/2,mez(0xD6D7DD if not osc else 0x44464D,0xF6B51E,on),a); d=h-12; X=x+6+(w-h)*on; sombra(c,X,y+6,d,d,d/2,14,5,.25*a); caja(c,X,y+6,d,d,d/2,BLA,a)
def aspa(c,x,y,r,p,col=0xFFE5484D,a=1.,gr=9):
    for j,(a0,b0,a1,b1) in enumerate(((-1,-1,1,1),(1,-1,-1,1))):
        q=sal(cl(p*2-j)); 
        if q>0: c.drawLine(x+a0*r,y+b0*r,x+le(a0,a1,q)*r,y+le(b0,b1,q)*r,pin(col,a,Style=TR,StrokeWidth=gr,StrokeCap=skia.Paint.kRound_Cap))
def visto(c,x,y,r,p,col=NEG,a=1.,gr=8):
    if p<=0: return
    g=skia.Path(); g.moveTo(x-r*.9,y+r*.05); g.lineTo(x-r*.2,y+r*.72); g.lineTo(x+r,y-r*.7); traza(c,g,sal(p),col,a,gr)
def anillo(c,x,y,r,f,gr=26,a=1.,osc=False,col=None): # aro de progreso
    aro(c,x,y,r,BLA if osc else NEG,.09*a,gr)
    if f>0: p=skia.Path(); p.addArc(R(x-r,y-r,2*r,2*r),-90,359.9*cl(f)); c.drawPath(p,skia.Paint(AntiAlias=True,Alphaf=a,Style=TR,StrokeWidth=gr,StrokeCap=skia.Paint.kRound_Cap,Shader=lin(x-r,y-r,x+r,y+r,[col or 0xFFFFD04A,col or 0xFFEFA60A])))
# ---------------------------------------------------------------- grifo que gotea
def grifo(c,x,y,k=1.,a=1.,llave=0.): # la pared queda a la izquierda (x), la boca en (x+330k, y+190k)
    if a<=.003: return
    lay=c.saveLayerAlpha(None,int(255*cl(a))) if a<1 else None; c.save(); c.translate(x,y); c.scale(k,k); g=skia.Path(); g.moveTo(-20,0); g.lineTo(190,0); g.cubicTo(290,0,330,40,330,120); g.lineTo(330,168)
    S=lambda w,sh,**q:c.drawPath(g,skia.Paint(AntiAlias=True,Style=TR,StrokeWidth=w,StrokeCap=skia.Paint.kButt_Cap,StrokeJoin=skia.Paint.kRound_Join,**({'Shader':sh} if sh is not None else {}),**q))
    c.save(); c.translate(6,30); S(92,None,Color=skia.Color(0,0,0,90),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,18)); c.restore()
    # mando
    c.save(); c.translate(130,-44); caja(c,-22,-72,44,76,10,0xFF8E9098); c.drawRRect(rr(-22,-72,44,76,10),skia.Paint(AntiAlias=True,Shader=lin(-22,0,22,0,[0xFF5E6068,0xFFF1F2F5,0xFF8C8E96,0xFF4C4E55],[0,.35,.7,1]))); c.translate(0,-84); c.rotate(-16*llave); sombra(c,-104,-24,208,48,24,20,10,.4); c.drawRRect(rr(-104,-24,208,48,24),skia.Paint(AntiAlias=True,Shader=lin(0,-24,0,24,[0xFFFFD45C,0xFFF6B51E,0xFFC98500],[0,.5,1]))); c.drawRRect(rr(-96,-19,192,14,7),pin(BLA,.45)); c.restore()
    S(88,lin(0,-44,0,44,[0xFF56585F,0xFF2F3036])); S(80,skia.GradientShader.MakeLinear([(0,-40),(0,40)],[0xFFF8F9FB,0xFFC9CBD2,0xFF7E8088,0xFFB4B6BE],[0,.35,.75,1])) 
    c.drawRect(R(290,60,80,110),skia.Paint(AntiAlias=True,Shader=lin(290,0,370,0,[0xFF6A6C74,0xFFF4F5F8,0xFFA6A8B0,0xFF5C5E66],[0,.3,.65,1]))); g2=skia.Path(); g2.moveTo(-20,-22); g2.lineTo(190,-22); g2.cubicTo(278,-22,312,6,316,60); c.drawPath(g2,pin(BLA,.75,Style=TR,StrokeWidth=9,StrokeCap=skia.Paint.kRound_Cap))
    c.drawRRect(rr(282,160,96,30,9),skia.Paint(AntiAlias=True,Shader=lin(282,0,378,0,[0xFF4B4D54,0xFFD9DBE1,0xFF75777F,0xFF3C3E44],[0,.3,.65,1]))); c.drawRRect(rr(-58,-66,56,132,16),skia.Paint(AntiAlias=True,Shader=lin(0,-66,0,66,[0xFFE9EAEE,0xFF8D8F97,0xFF54565D],[0,.5,1]))); c.restore()
    if lay is not None: c.restore()
def gota(c,x,y,r,a=1.):
    if a<=0 or r<=0: return
    g=skia.Path(); g.moveTo(x,y-r*1.9); g.cubicTo(x+r*.5,y-r*1.0,x+r,y-r*.45,x+r,y+r*.1); g.arcTo(R(x-r,y-r*.9,2*r,2*r),0,180,False); g.cubicTo(x-r,y-r*.45,x-r*.5,y-r*1.0,x,y-r*1.9); g.close(); c.drawPath(g,skia.Paint(AntiAlias=True,Alphaf=a,Shader=lin(x-r,y-r,x+r,y+r,[0xFFE9F6FF,0xFF8CC7EE,0xFF3F8FC4],[0,.5,1]))); c.drawCircle(x-r*.35,y+r*.05,r*.22,pin(BLA,.85*a))
def goteo(c,t,L,x,y,suelo,k=1.,a=1.): # L=momentos en que se suelta cada gota
    for q in L:
        f=P(t,q-.55,.55)
        if 0<f<1: gota(c,x,y+16*k*f,13*k*sal(f),a)
        u=t-q
        if u>=0:
            Y=y+16*k+.5*2600*k*u*u; tc=math.sqrt(2*(suelo-y-16*k)/(2600*k))
            if u<tc: gota(c,x,Y,13*k,a)
            else:
                v=(u-tc)/.75
                if v<1:
                    for j in range(2): 
                        z=cl(v*1.25-j*.25); 
                        if 0<z<1: c.save(); c.translate(x,suelo); c.scale(1,.26); aro(c,0,0,(18+120*sal(z))*k,0xFF9AD0F2,a*.8*(1-z),7*(1-z)+1.5); c.restore()
                    for j in range(7): an=math.pi*(.12+.76*j/6); s_=v*.75; X=x+math.cos(an)*190*k*s_*(.6+.6*ruido(j+q)); Yy=suelo-(math.sin(an)*330*k*s_-1150*k*s_*s_); (c.drawCircle(X,Yy,4.5*k*(1-v),pin(0xFFB9E1F8,a*(1-v))) if Yy<suelo+4 else None)
# ---------------------------------------------------------------- red que crece (de uno a muchos)
def red_nodos(niv=(1,4,9,18,34),dr=(0,150,290,425,560),sem=5):
    r=np.random.default_rng(sem); N=[(0,0,0,-1)]; ini=[0]
    for l in range(1,len(niv)):
        a0=len(N); prev=range(ini[-1],a0)
        for j in range(niv[l]):
            an=2*math.pi*(j+.5*(l%2)+(r.random()-.5)*.5)/niv[l]-math.pi/2; d=dr[l]*(1+(r.random()-.5)*.13); x,y=math.cos(an)*d,math.sin(an)*d; p=min(prev,key=lambda i:(N[i][0]-x)**2+(N[i][1]-y)**2); N.append((x,y,l,p))
        ini.append(a0)
    return N
def red(c,t,N,q,cx,cy,k=1.,a=1.,osc=True,ic='user',z0=1.): # q[l]=momento en que nace cada nivel
    ap=lambda i:q[N[i][2]]+(i%7)*.035; pos=lambda i:(cx+N[i][0]*k,cy+N[i][1]*k)
    for i,(x,y,l,p) in enumerate(N):
        if p<0: continue
        f=es(P(t,ap(i)-.24,.4))
        if f>0: A,B=pos(p),pos(i); c.drawLine(*A,le(A[0],B[0],f),le(A[1],B[1],f),pin(AM if f<1 else (BLA if osc else NEG),a*(.75 if f<1 else .16),StrokeWidth=max(1.5,3*k),Style=TR))
    for i,(x,y,l,p) in enumerate(N):
        z=mu(t-ap(i),2.,.62)
        if z<=0: continue
        X,Y=pos(i); w=[150,96,72,54,40,30][l]*k*z*z0; br=math.exp(-max(0,t-ap(i))*2.2)
        if br>.03: halo(c,X,Y,w*1.7,AM,.45*br*a)
        if l==0: sombra(c,X-w/2,Y-w/2,w,w,w*.31,40,16,.4*a); dorado(c,X-w/2,Y-w/2,w,w,w*.31,a)
        else: caja(c,X-w/2,Y-w/2,w,w,w*.31,mez(0x2B2C32 if osc else 0xFFFFFF,0xF6B51E,br),a,BLA if osc else NEG,.14)
        if w>24: ico(c,ic if l else 'user',X-w*.27,Y-w*.27,w*.54,NEG if l==0 else (mez(0xFFFFFF if osc else 0xB98200,0x121214,br)),a*cl(z),1.8)
# ---------------------------------------------------------------- isométrico
class Iso:
    def __init__(s,x,y,k): s.x,s.y,s.k=x,y,k
    def p(s,a,b,z): return s.x+(a-b)*.8660*s.k, s.y+(a+b)*.5*s.k-z*s.k
def poli(c,P_,col,a=1.,borde=None,ba=.2,gr=1.5):
    g=skia.Path(); g.addPoly([skia.Point(*q) for q in P_],True); c.drawPath(g,pin(col,a))
    if borde is not None: c.drawPath(g,pin(borde,ba*a,Style=TR,StrokeWidth=gr,StrokeJoin=skia.Paint.kRound_Join))
def bloc(c,I,x,y,z,dx,dy,dz,col,a=1.,luz=(1.,.80,.62),borde=None): # caja en isométrico: techo, cara derecha (x+), cara izquierda (y+)
    if a<=0 or min(dx,dy,dz)<=0: return
    s=lambda f:mez(0x000000,col,f); p=I.p
    poli(c,[p(x,y,z+dz),p(x+dx,y,z+dz),p(x+dx,y+dy,z+dz),p(x,y+dy,z+dz)],s(luz[0]),a,borde); poli(c,[p(x+dx,y,z),p(x+dx,y+dy,z),p(x+dx,y+dy,z+dz),p(x+dx,y,z+dz)],s(luz[2]),a,borde); poli(c,[p(x,y+dy,z),p(x+dx,y+dy,z),p(x+dx,y+dy,z+dz),p(x,y+dy,z+dz)],s(luz[1]),a,borde)
def casa(c,I,t,q,vel=1.,mat='madera',a=1.,L=8.,A=6.,H=3.2): # casita que se levanta sola por piezas; devuelve cuánto lleva (0-1)
    M=dict(madera=(0xE0A45E,0xF1C98E),acero=(0xAEB4BE,0xDDE1E7),hormigon=(0x9A9A9C,0xB9B9BC),panel=(0xF3F1EA,0xFFFFFF))[mat]; T=lambda k,d=.4:sal(P((t-q)*vel,k,d)); cae=lambda z:(1-z)*2.2
    z=T(0,.5); bloc(c,I,-.5,-.5,-.35*z,L+1,A+1,.35*z,0xC9C6BE,a*z)
    if mat=='hormigon': # muros que suben por hiladas
        h=H*P((t-q)*vel,.4,6.); n=int(h/.4)
        for (x,y,dx,dy) in ((0,0,L,.4),(0,0,.4,A),(L-.4,0,.4,A),(0,A-.4,L,.4)):
            bloc(c,I,x,y,0,dx,dy,max(.01,h),M[0],a*cl(h*5),borde=0xFF000000)
        zz=T(6.6,.8)
        if zz>0: bloc(c,I,-.3,-.3,H+cae(zz),L+.6,A+.6,.35,M[1],a*zz)
        return cl(((t-q)*vel)/7.4)
    k=.5; paso=1.0; S=.18
    for lado in range(4): # montantes: fondo, izquierda (vistos por detrás primero), derecha, frente
        n=int((L if lado in(0,3) else A)/paso)+1
        for j in range(n):
            z=T(k+lado*.16+j*.05,.35)
            if z<=0: continue
            x,y=(j*paso,0) if lado==0 else (0,j*paso) if lado==1 else (L-S,j*paso) if lado==2 else (j*paso,A-S); bloc(c,I,min(x,L-S),min(y,A-S),0,S,S,H*z,M[0],a*cl(z*2))
    z=T(1.35,.35)
    if z>0:
        for (x,y,dx,dy) in ((0,0,L,S),(0,0,S,A),(L-S,0,S,A),(0,A-S,L,S)): bloc(c,I,x,y,H+cae(z),dx,dy,.2,M[1],a*z)
    # paneles de cerramiento
    for j,(x,y,dx,dy,q0) in enumerate(((0,A-S*.5,L*.36,.1,1.75),(L*.60,A-S*.5,L*.40,.1,1.95),(L-S*.5,0,.1,A*.42,2.1),(L-S*.5,A*.70,.1,A*.30,2.25))):
        z=T(q0,.45)
        if z>0: sx,sy=((0,(1-z)*3) if j<2 else ((1-z)*3,0)); bloc(c,I,x+sx,y+sy,0,dx,dy,H,0xF4F1E8,a*z)
    # tejado a dos aguas (paneles que bajan)
    z=T(2.5,.6)
    if z>0:
        p=I.p; h=cae(z); C=H+.2; o=.45; cu=C+1.9
        poli(c,[p(-o,-o,C+h),p(L+o,-o,C+h),p(L+o,A/2,cu+h),p(-o,A/2,cu+h)],mez(0x000000,0xE0A018,.72),a*z); poli(c,[p(L,0,C+h),p(L,A,C+h),p(L,A/2,cu+h)],0xE9E4D8,a*z)
        z2=T(2.75,.6)
        if z2>0: h=cae(z2); poli(c,[p(-o,A/2,cu+h),p(L+o,A/2,cu+h),p(L+o,A+o,C+h),p(-o,A+o,C+h)],0xF6B51E,a*z2); [c.drawLine(*p(-o+u*(L+2*o)/9,A/2,cu+h+.01),*p(-o+u*(L+2*o)/9,A+o,C+h+.01),pin(0xFF8A5C00,.28*a*z2,StrokeWidth=2)) for u in range(1,9)]
    return cl(((t-q)*vel)/3.35)
# ---------------------------------------------------------------- buscador
def buscador(c,t,x,y,w,txt,q,vel=.045,a=1.,h=104,osc=False,tam=44,borra=None): # txt se escribe desde q; borra=momento en que se borra
    n=int(cl((t-q)/vel,0,len(txt)))
    if borra is not None and t>borra: n=max(0,int(len(txt)*(1-(t-borra)/.22)))
    tarj(c,x,y,w,h,h/2,a,osc,som=.26); ico(c,'search',x+34,y+h/2-22,44,0xFF9A9AA4,a,2); X=x+100; X+=tex(c,txt[:n],X,y+h/2+tam*.34,tam,500,NEG if not osc else BLA,a,-.02)
    if (t*1.9)%1<.6 or 0<n<len(txt): caja(c,X+5,y+h/2-tam*.55,4,tam*1.1,2,AM,a)
    return n/max(1,len(txt))
# ---------------------------------------------------------------- letrero de estación (letras que giran)
_AB=' ABCDEFGHIJKLMNOPQRSTUVWXYZ'
def letrero(c,t,x,y,L,n,cw=84,ch=122,a=1.,ga=10,tam=88): # L=[(momento,'TEXTO')…]
    k=max((j for j,q in enumerate(L) if q[0]<=t),default=0); q,s_=L[k]; ant=L[k-1][1] if k else ' '*n; s_=s_.ljust(n)[:n]; ant=ant.ljust(n)[:n]
    for j in range(n):
        X=x+j*(cw+ga); pasos=5+j%3+j//2; dur=.052; u=(t-q-j*.028)/dur; m=int(u); f=u-m
        if u<0: A=B=ant[j]; f=0
        elif m>=pasos or k==0 and False: A=B=s_[j]; f=0
        else:
            g=lambda m_: ant[j] if m_<=0 else s_[j] if m_>=pasos else _AB[int(ruido(j*13+m_*7+k*31)*26)+1]; A,B=g(m),g(m+1)
        sombra(c,X,y,cw,ch,16,26,10,.5*a); caja(c,X,y,cw,ch,16,0xFF1B1C20,a)
        def cara_(s2,arr,ey=1.,luz=0.):
            c.save(); c.clipRect(R(X,y+(0 if arr else ch/2),cw,ch/2)); c.translate(0,y+ch/2); c.scale(1,ey); c.translate(0,-y-ch/2); caja(c,X,y,cw,ch,16,mez(0x24252A if arr else 0x1E1F23,0xFFFFFF,luz),a); tex(c,s2,X+cw/2,y+ch/2+tam*.355,tam,700,BLA,a,0,'c'); c.restore()
        cara_(B,True); cara_(A,False)
        if f>0:
            if f<.5: cara_(A,True,math.cos(f*math.pi),.10*f)
            else: cara_(B,False,-math.cos(f*math.pi),.12*(1-f))
        else: cara_(A,True)
        c.drawRect(R(X,y+ch/2-1.5,cw,3),pin(0xFF000000,.65*a))
# ---------------------------------------------------------------- onda de la voz real
_ENV={}
def nivel(v,t):
    if v not in _ENV:
        import soundfile as sf; x,sr=sf.read(f'{AQUI}/m/{v}_voz.wav'); h=int(sr/50); k=len(x)//h; e=np.sqrt((x[:k*h].reshape(k,h)**2).mean(1)); e=e/(np.percentile(e,97)+1e-9); _ENV[v]=np.clip(np.convolve(e,np.ones(3)/3,'same'),0,1.15)
    e=_ENV[v]; i=int(t*50); return float(e[i]) if 0<=i<len(e) else 0.
def onda(c,v,t,x,y,w,h,n=46,a=1.,col=AM,ret=.02): # barras que siguen a la voz, la más nueva a la derecha
    p=w/n
    for j in range(n):
        e=nivel(v,t-(n-1-j)*.035-ret); H=max(6,h*(.06+.94*min(1,e)**1.1)*(.72+.28*math.sin(j*1.7+t*3))); caja(c,x+j*p+p*.2,y-H/2,p*.6,H,p*.3,col,a*(.35+.65*(j/n)**.7))
# ---------------------------------------------------------------- chispas de radial
def chispas(c,t,q0,q1,x,y,ang=-150,ab=34,n=150,vel=1500,a=1.,g=1500,suelo=None):
    for j in range(n):
        vd=.35+.55*ruido(j*3.1); per=vd+.02; nac=q0+ruido(j*7.7)*per; k=int((t-nac)/per); u=(t-nac)-k*per; b=nac+k*per
        if t<nac or b>q1 or u<0 or u>vd: continue
        s_=j*31.7+k*9.1; an=math.radians(ang+(ruido(s_)-.5)*2*ab); v=vel*(.35+.9*ruido(s_+1)); vx,vy=math.cos(an)*v,math.sin(an)*v; f=lambda u_:(x+vx*u_*(1-.35*u_),y+vy*u_*(1-.35*u_)+.5*g*u_*u_)
        A,B=f(max(0,u-.028)),f(u); al=a*(1-u/vd)**.8
        if suelo and B[1]>suelo: continue
        c.drawLine(*A,*B,pin(mez(0xFFF6D8,0xFF9A1E,cl(u/vd*1.3)),al,StrokeWidth=2.2+2.4*ruido(s_+2),Style=TR,StrokeCap=skia.Paint.kRound_Cap))
    if q0<=t<=q1+.15: f=cl((t-q0)*8)*(1-cl((t-q1)*7)); halo(c,x,y,210+40*math.sin(t*70),0xFFFFB02E,.8*f*a); halo(c,x,y,60,0xFFFFFFFF,.95*f*a)
# ---------------------------------------------------------------- cartas
def carta(c,x,y,w,titu,a=1.,rx=0,ry=0,rz=0,e=1.,rojo=False,sub='Notificación'):
    if a<=.003: return
    h=w*.62; c.save(); giro(c,x+w/2,y+h/2,rx,ry,rz,e,2200); sombra(c,x,y,w,h,w*.05,60,26,.34*a); c.drawRRect(rr(x,y,w,h,w*.05),skia.Paint(AntiAlias=True,Alphaf=a,Shader=lin(x,y,x+w*.4,y+h,[0xFFFFFFFF,0xFFEDEBE6])))
    g=skia.Path(); g.moveTo(x+w*.03,y+h*.05); g.lineTo(x+w/2,y+h*.50); g.lineTo(x+w*.97,y+h*.05); c.drawPath(g,pin(NEG,.13*a,Style=TR,StrokeWidth=w*.007,StrokeJoin=skia.Paint.kRound_Join)); caja(c,x+w*.06,y+h*.60,w*.05,h*.24,w*.012,AM if not rojo else 0xFFE5484D,a); tex(c,titu,x+w*.14,y+h*.735,w*.082,700,NEG,a,-.03); tex(c,sub,x+w*.14,y+h*.845,w*.048,400,GRI,a,0); caja(c,x+w*.80,y+h*.58,w*.13,h*.27,w*.02,0xFFE6E3DB,a); c.restore()
# ---------------------------------------------------------------- móvil con lo que sea dentro
def movil(c,x,y,h,dentro,a=1.,rx=0,ry=0,rz=0,e=1.,som=.55):
    if a<=.003: return
    w=h*.487; r=h*.088; b=h*.0145; c.save(); giro(c,x+w/2,y+h/2,rx,ry,rz,e,2100); sombra(c,x,y,w,h,r,h*.13,h*.055,som*a); c.drawRRect(rr(x,y,w,h,r),skia.Paint(AntiAlias=True,Alphaf=a,Shader=lin(x,y,x+w,y+h,[0xFF3A3B40,0xFF0C0C0E,0xFF26272B],[0,.5,1]))); c.drawRRect(rr(x+1.5,y+1.5,w-3,h-3,r-1.5),pin(BLA,.28*a,Style=TR,StrokeWidth=2.5))
    c.save(); c.clipRRect(rr(x+b,y+b,w-2*b,h-2*b,r-b),skia.ClipOp.kIntersect,True); c.drawPaint(pin(0xFF0B0B0D,a)); dentro(c,x+b,y+b,w-2*b,h-2*b,a); c.restore(); caja(c,x+w/2-h*.052,y+h*.026,h*.104,h*.030,h*.015,0xFF000000,a); c.restore()
_AN={}
def anuncio(n): # contenido para el móvil: fotogramas de un anuncio nuestro en anu/{n}/%04d.jpg (25 por segundo)
    def f(tt):
        def d(c,x,y,w,h,a):
            if n not in _AN: _AN[n]=len(__import__('glob').glob(f'{AQUI}/anu/{n}/*.jpg'))
            i=skia.Image.open(f'{AQUI}/anu/{n}/{int(max(0,tt)*25)%max(1,_AN[n])+1:04d}.jpg'); pon(c,i,x,y,w,h,0,a,cubre(i,w,h))
        return d
    return f
def foto_en(c,n,x,y,w,h,r,a=1.,z=1.,fx=.5,fy=.5): # foto dentro de una tarjeta redondeada
    i=img(n if n.startswith('/') or '/' in n else f'img/{n}.png'); sombra(c,x,y,w,h,r,60,26,.30*a); pon(c,i,x,y,w,h,r,a,cubre(i,w,h,z,fx,fy)); c.drawRRect(rr(x+1.5,y+1.5,w-3,h-3,r-1.5),pin(BLA,.30*a,Style=TR,StrokeWidth=3))
def ficha(c,t,q,x,y,w,h,ic,s1,s2=None,a=1.,osc=False,act=0.,tam=44,dy=60,dx=0): # tarjeta con icono y dos líneas que entra con muelle
    z=mu(t-q,1.7,.68)
    if z<=0: return 0
    X=x+(1-z)*dx; Y=y+(1-z)*dy; aa=a*cl(z*1.4); tarj(c,X,Y,w,h,h*.30,aa,osc); m=h*.17; l=h-2*m
    (dorado if act>.5 else negro)(c,X+m,Y+m,l,l,l*.31,aa) if not osc or act>.5 else caja(c,X+m,Y+m,l,l,l*.31,0xFF34353C,aa); ico(c,ic,X+m+l*.24,Y+m+l*.24,l*.52,NEG if act>.5 else AM,aa,1.9); co=BLA if osc else NEG
    if s2: tex(c,s1,X+m*2+l,Y+h*.46,tam,700,co,aa,-.03); tex(c,s2,X+m*2+l,Y+h*.46+tam*.86,tam*.62,400,GRC if osc else GRI,aa,-.015)
    else: tex(c,s1,X+m*2+l,Y+h/2+tam*.34,tam,600,co,aa,-.03)
    return z
def main(V):
    import sys; m=sys.argv[1]
    from vid import foto as F,hojas,corre
    if m=='foto': F(V,float(sys.argv[2]),sys.argv[3])
    elif m=='hoja': hojas(V,[float(x) for x in sys.argv[3].split(',')],sys.argv[2],int(sys.argv[4]) if len(sys.argv)>4 else 4)
    elif m=='corre': corre(V,float(sys.argv[2]),float(sys.argv[3]),sys.argv[4],int(sys.argv[5]) if len(sys.argv)>5 else 17,int(sys.argv[6]) if len(sys.argv)>6 else 1)
# ---------------------------------------------------------------- iconos que faltaban (mismo trazo que los de la web)
ICO.update(mic='<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/>',balanza='<path d="M12 4v16"/><path d="M7.5 20h9"/><path d="M5 7h14"/><path d="M5 7l-3 6.2a3.3 3.3 0 0 0 6 0z"/><path d="M19 7l-3 6.2a3.3 3.3 0 0 0 6 0z"/>',heart='<path d="M12 20s-7.5-4.6-7.5-10a4.1 4.1 0 0 1 7.5-2.4a4.1 4.1 0 0 1 7.5 2.4c0 5.4-7.5 10-7.5 10z"/>',folder='<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-14a2 2 0 0 1-2-2z"/>',sube='<path d="M4 16.5l5.5-5.5l4 4l6.5-7.5"/><path d="M14.5 7.5h5.5v5.5"/>',casco='<path d="M10 10.5v-5.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5.5"/><path d="M14 6.2a6.2 6.2 0 0 1 6 6.2v2.6"/><path d="M4 15v-2.6a6.200 6.200 0 0 1 6-6.200"/><path d="M3 15h18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-18a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z"/>',gorro='<path d="M2.5 9.5l9.5-4.5l9.5 4.5l-9.5 4.5z"/><path d="M6.5 11.8v4.4c0 1.4 2.6 2.6 5.5 2.6s5.5-1.2 5.5-2.6v-4.4"/>',grifo='<path d="M3 11h9a5 5 0 0 1 5 5v2"/><path d="M8 11v-4"/><path d="M5 6h6"/>',cara='<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.6 4.6 0 0 0 7 0"/><path d="M9 9.5v.2"/><path d="M15 9.5v.2"/>',mano='<path d="M8 11v-5a1.5 1.5 0 0 1 3 0v4"/><path d="M11 10v-5.5a1.5 1.5 0 0 1 3 0v5.500"/><path d="M14 10.500v-4a1.500 1.500 0 0 1 3 0v7.500a6 6 0 0 1-6 6h-.5a6 6 0 0 1-5-2.700l-2.300-3.600a1.500 1.500 0 0 1 2.400-1.700l2.400 2.500"/>')
def reloj_aguja(c,x,y,r,v,a=1.,osc=True,gr=None): # medidor de pierdes / ganas, v de -1 a 1
    gr=gr or r*.15; q=R(x-r,y-r,2*r,2*r)
    for a0,an,co in ((180,82,0xFFE5484D),(278,82,0xFFF6B51E)): p=skia.Path(); p.addArc(q,a0,an); on=(v<-.08) if co==0xFFE5484D else (v>.08); c.drawPath(p,pin(co,a*(.95 if on else .34),Style=TR,StrokeWidth=gr,StrokeCap=skia.Paint.kRound_Cap))
    an=math.radians(-90+v*78); X,Y=x+math.cos(an)*r*.74,y+math.sin(an)*r*.74; c.drawLine(x,y,X,Y,skia.Paint(AntiAlias=True,Color=rgb(0xFF000000,.35*a),StrokeWidth=r*.07,StrokeCap=skia.Paint.kRound_Cap,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,8))); c.drawLine(x,y,X,Y,pin(BLA if osc else NEG,a,StrokeWidth=r*.055,Style=TR,StrokeCap=skia.Paint.kRound_Cap)); c.drawCircle(x,y,r*.10,pin(BLA if osc else NEG,a)); c.drawCircle(x,y,r*.045,pin(AM,a))

def foto_lado(c,n,t,a,b,ix=.5,iy=.5,py=520,ancho=1190,z0=1.0,z1=1.06,al=1.,osc=.85,marca=True): # foto vertical a la izquierda; el resto se rellena con su espejo (queda detrás de Alex)
    i=img(f'img/{n}.png'); z=le(z0,z1,P(t,a,b-a)); k=ancho/i.width()*z; h=i.height()*k; y=cl(py-iy*h,H-h,0); x=ancho/2-ix*i.width()*k; x=cl(x,ancho-i.width()*k,0); pon(c,i,x,y,i.width()*k,h,0,al,None,None,SM); x2=x+i.width()*k
    c.save(); c.translate(2*x2,0); c.scale(-1,1); pon(c,i,x,y,i.width()*k,h,0,al,None,None,SM); c.restore(); velo(c,al*osc)
    if marca: etiqueta(c,'Imagen recreada',al*io(t,a+.3,b))
    return lambda u,v:(x+u*i.width()*k,y+v*h)
def emblema3(c,cx,cy,h,ry,k=1.,prof=26,brillo=0.,rx=0): # emblema con grosor, girado
    e=img(EMB); w=h*e.width()/e.height(); s_=math.sin(math.radians(ry)); u=math.sin(math.radians(rx)); osc=skia.ColorFilters.Blend(rgb(0xFF8A5600),skia.BlendMode.kModulate)
    c.save(); p=skia.Paint(AntiAlias=True,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,h*.10)); p.setColor(skia.Color(0,0,0,int(110*k))); c.drawOval(R(cx-w*.52,cy+h*.52,w*1.04,h*.12),p); c.restore()
    for j in range(prof,-1,-1):
        c.save(); giro(c,cx,cy,rx,ry,0,1,2000,-s_*j*1.5,-u*j*1.5+j*.18); q=skia.Paint(AntiAlias=True); q.setAlphaf(k)
        if j: q.setColorFilter(osc)
        c.drawImageRect(e,R(0,0,e.width(),e.height()),R(cx-w/2,cy-h/2,w,h),SM,q)
        if j==0 and 0<brillo<1:
            c.saveLayer(R(cx-w/2,cy-h/2,w,h)); c.drawImageRect(e,R(0,0,e.width(),e.height()),R(cx-w/2,cy-h/2,w,h),SM); X=cx-w*.9+w*1.8*brillo; m=skia.Paint(BlendMode=skia.BlendMode.kSrcIn,Shader=skia.GradientShader.MakeLinear([(X-w*.16,cy-h*.1),(X+w*.16,cy+h*.1)],[rgb(BLA,0),rgb(BLA,.85*k),rgb(BLA,0)],[0,.5,1])); c.drawRect(R(cx-w/2,cy-h/2,w,h),m); c.restore()
        c.restore()
