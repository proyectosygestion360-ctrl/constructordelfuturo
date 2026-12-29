# pie.py : piezas animadas que se repiten (números, ventana de la plataforma, fotos, planos, fichas, personas, bloques…)
from mot import *
EMB='/home/user/constructordelfuturo/img/emblema.png'
MED={}
for d in ('ui_e','ui_b','ui_c'):
    try: MED.update({(d,k):v for k,v in json.load(open(f'{AQUI}/{d}/medidas.json')).items()})
    except Exception: pass
ESC={'ui_e':3,'ui_b':2.5,'ui_c':2.5}
def io(t,a,b,e=.55,s=.35): return sal(P(t,a,e))*(1-es(P(t,b-s,s)))
def ui(c,d,n,x,y,an,a=1.,e=1.,rx=0,ry=0,rz=0): # pieza de la plataforma: x,y,an = caja visible (sin el margen de la sombra)
    if a<=.003: return
    i=img(f'{d}/{n}.png'); m=MED[(d,n)]; k=an/m[2]; al=m[3]*k; c.save()
    if e!=1 or rx or ry or rz: giro(c,x+an/2,y+al/2,rx,ry,rz,e)
    pon(c,i,x-m[0]*k,y-m[1]*k,i.width()/ESC[d]*k,i.height()/ESC[d]*k,0,a); c.restore(); return al
def alto(d,n,an): m=MED[(d,n)]; return an*m[3]/m[2]
def foto(c,n,t,a,b,al=1.,z0=1.12,z1=1.0,fx=.5,fy=.5,marca=True,osc=.9): # imagen a sangre con empuje lento
    i=img(f'img/{n}.png'); p=P(t,a,b-a); pon(c,i,0,0,W,H,0,al,cubre(i,W,H,le(z0,z1,p),fx,fy),None,SM); velo(c,al*osc)
    if marca: etiqueta(c,'Imagen recreada',al*io(t,a+.3,b))
def velo(c,a):
    if a<=0: return
    c.drawPaint(skia.Paint(Dither=True,Shader=lin(0,H*.45,0,H,[rgb(0xFF08080A,0),rgb(0xFF08080A,.5*a),rgb(0xFF060608,.9*a)],[0,.5,1]))); c.drawPaint(skia.Paint(Dither=True,Shader=lin(W*.52,0,W,0,[rgb(0xFF08080A,0),rgb(0xFF08080A,.42*a)])))
def etiqueta(c,s,a,x=None,y=44):
    if a<=.01: return
    n=anc(s,20,500,.0)+40; x=W-44-n if x is None else x; c.save(); c.clipRRect(rr(x,y,n,42,21),skia.ClipOp.kIntersect,True); c.drawPaint(pin(0xFF0E0E10,.42*a)); c.restore(); tex(c,s,x+20,y+28,20,500,BLA,.86*a,0)
_CL={}
def clip(c,n,t,a,al=1.,fps=24,ini=0,vel=1.,marca=True,b=None):
    if n not in _CL: # si hay versión fluida del plano (cuadros intermedios), se usa
        X=sorted(__import__('glob').glob(f'{AQUI}/clip/{n}x/*.jpg')); y=len(__import__('glob').glob(f'{AQUI}/clip/{n}/*.jpg')); ok=f'{AQUI}/clip/{n}x/ok'; m=(int(open(ok).read().strip() or round(len(X)/y)) if os.path.exists(ok) else 1); _CL[n]=(m,int(os.path.basename(X[-1])[:-4]) if m>1 else y)
    m,N=_CL[n]; k=min(N,max(1,int((t-a)*fps*m*vel+ini*fps*m)+1)); f=f'{AQUI}/clip/{n}x/{k:05d}.jpg' if m>1 else f'{AQUI}/clip/{n}/{k:04d}.jpg'
    i=skia.Image.open(f); pon(c,i,0,0,W,H,0,al); velo(c,al*.9)
    if marca: etiqueta(c,'Escena recreada',al*(io(t,a+.3,b) if b else 1))
def numero(c,t,a,b,eti,num,suf='',l1=None,x=112,y=520,tam=300,osc=True,cn=None,peso=200,partes=None,suft=62): # etiqueta + cifra fina + frase con la palabra clave en negrita
    k=io(t,a,b); T1=BLA if osc else NEG; T2=GRC if osc else GRI; dy=(1-sal(P(t,a,.6)))*46-(es(P(t,b-.35,.35)))*30
    tex(c,eti,x+4,y-tam*.82+dy,23,600,T2,k,.09); n=tex(c,str(num),x-tam*.02,y+dy,tam,peso,cn or (AM if osc else NEG),k,-.05)
    if suf: tex(c,suf,x+n+26,y+dy,suft,300,T1,k,-.03)
    if l1:
        X=x
        for s,w in l1: X+=tex(c,s,X,y+tam*.27+dy*1.2,50,w,T1,k*sal(P(t,a+.18,.5)),-.025)
    return n
def ventana(c,x,y,w,h,pag,scroll,a=1.,e=1.,rx=0,ry=0,url='elclubdelconstructor.org',esc=1.6,osc=False): # la plataforma dentro de una ventana
    if a<=.003: return
    i=img(pag); c.save()
    if e!=1 or rx or ry: giro(c,x+w/2,y+h/2,rx,ry,0,e)
    lay=c.saveLayerAlpha(None,int(255*cl(a))) if a<1 else None
    sombra(c,x,y,w,h,34,110,54,.34 if not osc else .55,0x2A2415 if not osc else 0); c.save(); c.clipRRect(rr(x,y,w,h,34),skia.ClipOp.kIntersect,True); c.drawPaint(pin(0xFFF6F6F8)); k=w/i.width(); vh=(h-54)/k; sy=cl(scroll*esc,0,max(0,i.height()-vh)); pon(c,i,x,y+54,w,h-54,0,1,(0,sy,i.width(),vh)); c.drawRect(R(x,y,w,54),pin(0xFFFFFFFF,.96)); c.drawRect(R(x,y+53,w,1),pin(NEG,.08))
    for j in range(3): c.drawCircle(x+32+j*24,y+27,6.5,pin(NEG,.13))
    n=anc(url,20,500,0)+70; caja(c,x+w/2-n/2,y+10,n,34,17,0xFFF0F0F3); ico(c,'lock',x+w/2-n/2+14,y+17,19,GRI,1,1.8); tex(c,url,x+w/2-n/2+42,y+34,20,500,0xFF3C3C42,1,0); n=anc('Ejemplo',17,500,0)+26; caja(c,x+w-n-22,y+13,n,28,14,0xFFF0F0F3); tex(c,'Ejemplo',x+w-n-9,y+33,17,500,GRI,1,0); c.restore()
    c.drawRRect(rr(x+1,y+1,w-2,h-2,33),pin(BLA,.7,Style=skia.Paint.kStroke_Style,StrokeWidth=2))
    if lay is not None: c.restore()
    c.restore()
def raton(c,x,y,a=1.,pul=0.,osc=False): # cursor con pulsación
    if a<=0: return
    if 0<pul<1: c.drawCircle(x+2,y+2,10+46*sal(pul),pin(AM,.55*(1-pul),Style=skia.Paint.kStroke_Style,StrokeWidth=6*(1-pul)+1)); c.drawCircle(x+2,y+2,8+22*pul,pin(AM,.28*(1-pul)))
    e=1.65*(1-.14*math.sin(math.pi*cl(pul*1.6))); p=skia.Path(); p.moveTo(0,0); p.lineTo(0,17.2); p.lineTo(4.1,13.6); p.lineTo(6.9,20); p.lineTo(9.9,18.7); p.lineTo(7.1,12.4); p.lineTo(12.6,12.1); p.close(); c.save(); c.translate(x,y); c.scale(e,e)
    c.save(); c.translate(1,2.2); c.drawPath(p,skia.Paint(AntiAlias=True,Color=skia.Color(0,0,0,int(110*a)),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,2.4))); c.restore()
    c.drawPath(p,pin(BLA,a,Style=skia.Paint.kStroke_Style,StrokeWidth=2.4,StrokeJoin=skia.Paint.kRound_Join)); c.drawPath(p,pin(0xFF111113,a)); c.restore()
def emblema(c,cx,cy,h,a=1.): e=img(EMB); w=h*e.width()/e.height(); pon(c,e,cx-w/2,cy-h/2,w,h,0,a)
def mitades(c,cx,cy,h,sep,a=1.,brillo=0.): # el emblema partido en dos que se junta
    e=img(EMB); w=h*e.width()/e.height()
    for sg in(-1,1):
        c.save(); c.translate(sg*sep,-sg*sep*.10); p=skia.Path(); s=w*.13; 
        if sg<0: p.addPoly([skia.Point(cx-w,cy-h),skia.Point(cx+s,cy-h),skia.Point(cx-s,cy+h),skia.Point(cx-w,cy+h)],True)
        else: p.addPoly([skia.Point(cx+s,cy-h),skia.Point(cx+w,cy-h),skia.Point(cx+w,cy+h),skia.Point(cx-s,cy+h)],True)
        c.clipPath(p,skia.ClipOp.kIntersect,True); pon(c,e,cx-w/2,cy-h/2,w,h,0,a); c.restore()
    if brillo>0: c.drawCircle(cx,cy,h*(.5+1.1*sal(1-brillo)),skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=10*brillo+1,Color=rgb(AM,.7*brillo)))
def persona(c,x,y,h,col,a=1.): # figurita de persona
    c.drawCircle(x,y-h*.72,h*.2,pin(col,a)); p=skia.Path(); r=h*.33; p.addRoundRect(R(x-r,y-h*.46,2*r,h*.5),[r,r,r,r,h*.09,h*.09,h*.09,h*.09]); c.drawPath(p,pin(col,a))
def bloque(c,x,y,w,h,a=1.,tono=0,ico_=None): # bloque de trabajo (ladrillo amarillo)
    if a<=0: return
    sombra(c,x,y,w,h,h*.3,18,8,.22*a,0x5A3D00); dorado(c,x,y,w,h,h*.3,a)
    if ico_: ico(c,ico_,x+w/2-h*.3,y+h*.2,h*.6,NEG,a*.8,1.9)
def frase(c,t,a,b,arriba,linea,x=112,y=980,tam=96,cols=None): # frase grande abajo a la izquierda, como en la bienvenida
    k=io(t,a,b,.5,.3); tex(c,arriba,x+2,y-tam*1.16+(1-sal(P(t,a,.5)))*26,38,400,BLA,k*.95,-.015,'l',20); X=x
    for j,(s,w,*q) in enumerate(linea): z=sal(P(t,a+.12+.09*j,.5)); X+=tex(c,s,X,y+(1-z)*44,tam,w,q[0] if q else BLA,z*k,-.04,'l',34)
def pild(c,x,y,ic,s_,al,z,osc=True,tam=36): # píldora con icono (muelle z)
    if z<=0: return 0
    if tam>50: e0=tam/44.; c.save(); c.translate(x,y); c.scale(e0,e0); n=pild(c,0,0,ic,s_,al,z,osc,44); c.restore(); return n*e0
    n=anc(s_,tam,600,-.02)+104; c.save(); c.translate(x+n/2,y+38); e=.7+.3*z; c.scale(e,e); c.translate(-x-n/2,-y-38); a_=al*cl(z*1.5); sombra(c,x,y,n,76,38,44,16,.32*a_); (negro if osc else dorado)(c,x,y,n,76,38,a_); ico(c,ic,x+26,y+20,36,AM if osc else NEG,a_,2); tex(c,s_,x+76,y+50,tam,600,BLA if osc else NEG,a_,-.02); c.restore(); return n
def burbuja(c,t,q,L,x,y,mia,al=1.,tam=46,av=None,osc=True,mx=720): # L = [(texto, momento, negrita)] ; devuelve alto
    z=mu(t-q,2.0,.62); esp=tam*.27; li=[[]]; w_=0
    for s_,i,neg in L:
        n=anc(s_,tam,700 if neg else 400,-.02)
        if li[-1] and w_+n>mx: li.append([]); w_=0
        li[-1].append((s_,i,neg,n)); w_+=n+esp
    W_=max(sum(n[3] for n in l)+esp*(len(l)-1) for l in li)+76; H_=len(li)*tam*1.25+54
    if z<=0: return H_
    X=x-W_ if mia else x; c.save(); c.translate(x,y+H_); e=.6+.4*z; c.scale(e,e); c.translate(-x,-y-H_); aa=al*cl(z*1.6); sombra(c,X,y,W_,H_,44,46,18,.24*aa)
    if mia: dorado(c,X,y,W_,H_,44,aa,False)
    else: caja(c,X,y,W_,H_,44,0xFF2C2D33 if osc else BLA,aa,BLA if osc else None,.08)
    col=NEG if mia or not osc else BLA
    for f,l in enumerate(li):
        xx=X+38
        for s_,i,neg,n in l: p=sal((t-i)/.28); tex(c,s_,xx,y+27+tam*.98+f*tam*1.25+(1-p)*14,tam,700 if neg else 400,col,aa*p,-.02); xx+=n+esp
    c.restore()
    if av: zz=mu(t-q+.05,2,.7); aX=x+20 if mia else x-104; caja(c,aX,y+H_-84,84*max(zz,.01),84*max(zz,.01),28,0xFF3A3F3E if osc else 0xFF24252A,al*cl(zz)); tex(c,av,aX+42,y+H_-28,38,600,BLA,al*cl(zz),0,'c')
    return H_
def puntos(c,t,x,y,al=1.,osc=True): # «escribiendo…»
    caja(c,x,y,170,92,44,0xFF2C2D33 if osc else BLA,al)
    for j in range(3): u=.5+.5*math.sin(t*9-j*.9); c.drawCircle(x+52+j*33,y+46-6*u,9,pin(BLA if osc else NEG,al*(.35+.5*u)))
def nodo(c,x,y,lado,ic,z,al=1.,oro=False,osc=True): # ficha cuadrada con icono
    if z<=0: return
    w=lado*z; r=w*.31; sombra(c,x-w/2,y-w/2,w,w,r,60,24,(.45 if osc else .20)*al*cl(z),0 if osc else 0x4A3A12)
    (dorado(c,x-w/2,y-w/2,w,w,r,al*cl(z)) if oro else caja(c,x-w/2,y-w/2,w,w,r,0xFF26272C if osc else BLA,al*cl(z),BLA if osc else None,.14)); ico(c,ic,x-w*.25,y-w*.25,w*.5,NEG if oro else (BLA if osc else 0xFFB98200),al*cl(z),1.6)
def traza(c,g,f,col,al,gr,punt=None): # trozo de un camino, de 0 a f
    if f<=0 or al<=0: return None
    me=skia.PathMeasure(g,False); d=skia.Path(); me.getSegment(0,me.getLength()*cl(f),d,True); p=pin(col,al,Style=skia.Paint.kStroke_Style,StrokeWidth=gr,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join)
    if punt: p.setPathEffect(skia.DashPathEffect.Make(list(punt),0))
    c.drawPath(d,p)
def en(g,f): # punto del camino a la fracción f
    me=skia.PathMeasure(g,False); q=me.getPosTan(me.getLength()*cl(f)); p=q[0] if isinstance(q,(tuple,list)) else q
    return (p.x(),p.y()) if callable(getattr(p,'x',None)) else (p.fX,p.fY)
def sello(c,cx,cy,s_,z,al=1.,ic='check',ang=-7,tam=52,oro=True): # sello que cae y se queda
    if z<=0: return
    n=anc(s_,tam,700,-.03)+tam*2.5; h=tam*1.85; c.save(); c.translate(cx,cy); c.rotate(ang*min(1,z)); e=1.8-.8*min(1.12,z); c.scale(e,e); a_=al*cl(z*2); sombra(c,-n/2,-h/2,n,h,h/2,44,18,.34*a_); (dorado if oro else negro)(c,-n/2,-h/2,n,h,h/2,a_); co=NEG if oro else AM; ico(c,ic,-n/2+tam*.6,-tam*.45,tam*.9,co,a_,2.4); tex(c,s_,-n/2+tam*1.75,tam*.34,tam,700,NEG if oro else BLA,a_,-.03); c.restore()

# --- cámara sobre una foto: el punto (ix,iy) de la imagen cae en (px,py) de la pantalla con aumento z; devuelve también cómo pasar de imagen a pantalla
def cam(i,z,ix,iy,px,py):
    iw,ih=i.width(),i.height(); k=max(W/iw,H/ih)*z; sw,sh=W/k,H/k; sx=cl(ix*iw-px/k,0,iw-sw); sy=cl(iy*ih-py/k,0,ih-sh); return (sx,sy,sw,sh),lambda u,v:((u*iw-sx)*k,(v*ih-sy)*k)
def claves(t,L): # L=[(momento, z,ix,iy)] con paso suave de una a otra
    v=L[0][1:]
    for q,*w in L[1:]: p=su(P(t,q,1.1)); v=[le(x,y,p) for x,y in zip(v,w)]
    return v
def tortilla(c,t,q,x,y,w,h,A,B,k=1.,dur=.95,salto=170,r=54,caras=None): # la tarjeta da la vuelta en el aire
    f=P(t,q,dur); g=180*su(f); s_=math.sin(math.pi*f); u=t-q-dur; reb=math.sin(u*16)*math.exp(-u*7)*9 if u>0 else 0; c.save(); giro(c,x+w/2,y+h/2,g if g<=90 else g-180,0,-5*s_,1+.05*s_,1500,0,-salto*s_+reb); sombra(c,x,y,w,h,r,90+60*s_,40+90*s_,.5*(1-.5*s_)*k); n=B if g>90 else A
    if callable(n): n(c,x,y,w,h,k)
    else: i=img(n); pon(c,i,x,y,w,h,r,k,cubre(i,w,h,1.03,.3,.5))
    c.drawRRect(rr(x+1.5,y+1.5,w-3,h-3,r-1.5),pin(BLA,.35*k,Style=skia.Paint.kStroke_Style,StrokeWidth=3)); c.restore(); return g
_PO=None
def polvo(c,t,q0,q1,al=1.,col=(222,210,190),n=54,fx=.10,fy=.92): # polvo que se levanta
    global _PO
    k=al*es(P(t,q0,.9))*(1-es(P(t,q1,1.3)))
    if k<=.01: return
    if _PO is None:
        y,x=np.mgrid[-1:1:128j,-1:1:128j]; d=np.clip(1-np.sqrt(x*x+y*y),0,1); o=np.empty((128,128,4),np.uint8); o[...,:3]=col; o[...,3]=(d*d*(3-2*d)*255); _PO=skia.Image.fromarray(o,skia.kRGBA_8888_ColorType,skia.kUnpremul_AlphaType)
    c.drawPaint(skia.Paint(Shader=lin(0,H,W*.35,0,[skia.Color(*col,int(150*k)),skia.Color(*col,int(40*k)),skia.Color(*col,0)],[0,.6,1])))
    for j in range(n):
        v=.10+.16*ruido(j); f=(t*v+ruido(j+31))%1; X=W*(fx+f*(.25+.75*ruido(j+7))); Y=H*(fy-f*(.2+.75*ruido(j+17)))+30*math.sin(t*1.3+j); r_=(60+260*f)*(.6+.8*ruido(j+3)); a_=k*.42*math.sin(math.pi*f); p=skia.Paint(); p.setAlphaf(cl(a_)); c.drawImageRect(_PO,R(X-r_,Y-r_,2*r_,2*r_),SM,p)
    for j in range(70): f=(t*(.12+.2*ruido(j+50))+ruido(j+90))%1; X=W*ruido(j+60)+80*math.sin(t*.7+j); Y=H*(1-f); c.drawCircle(X,Y,1.2+2.6*ruido(j+70),pin(0xFFFFF6E4,k*.8*math.sin(math.pi*f)))
