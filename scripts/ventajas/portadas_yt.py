# portadas_yt.py [1 2 3] : portadas de YouTube con el estilo que pidió Ger: Alex recortado y protagonista, titular enorme con la palabra clave marcada, tarjetas de cristal y flechas a mano. Todo con lo nuestro
import skia,math,sys,random
from mot import *; from pie import *
F=skia.ImageFilters
def desenf(c,ruta,s=0,z=1.,fx=.5,fy=.5,a=1.,viv=1.,luz=1.): # viv: color más vivo · luz: más claro
    i=img(ruta) if not ruta.startswith('mini') else skia.Image.open(ruta); pon(c,i,-60,-60,W+120,H+120,0,a,cubre(i,W+120,H+120,z,fx,fy),F.ColorFilter(skia.ColorFilters.Matrix(satu(viv,luz)),F.Blur(s,s,skia.TileMode.kClamp) if s else None) if (viv!=1. or luz!=1. or s) else None)
def satu(v,l): a,b,g_=.213*(1-v),.715*(1-v),.072*(1-v); return [l*(a+v),l*b,l*g_,0,0,l*a,l*(b+v),l*g_,0,0,l*a,l*b,l*(g_+v),0,0,0,0,0,1,0]
def capa(c,cols,pos=None,p0=(0,0),p1=(0,H)): c.drawRect(R(0,0,W,H),skia.Paint(Dither=True,Shader=skia.GradientShader.MakeLinear([p0,p1],cols,pos)))
def halo(c,x,y,r,col,a): c.drawRect(R(0,0,W,H),skia.Paint(Dither=True,Shader=skia.GradientShader.MakeRadial((x,y),r,[rgb(col,a),rgb(col,a*.45),rgb(col,0)],[0,.45,1])))
def vineta(c,a=.55): c.drawRect(R(0,0,W,H),skia.Paint(Dither=True,Shader=skia.GradientShader.MakeRadial((W/2,H*.52),W*.66,[rgb(0xFF000000,0),rgb(0xFF000000,0),rgb(0xFF000000,a)],[0,.52,1])))
def alex(c,g,cx,arriba,e,x0,top,luz=AM,al=.55):
    i=skia.Image.open(f'mini/A_{g}.png'); m=skia.Matrix(); m.setScale(e,e); m.postTranslate(x0-cx*e,top-arriba*e)
    for f,a in ((F.DropShadowOnly(0,26,46,46,skia.Color(0,0,0,170)),1.),(F.DropShadowOnly(0,0,20,20,rgb(luz,al)),1.),(F.DropShadowOnly(0,0,5,5,rgb(0xFFFFF1C9,al*.9)),1.)): c.save(); c.concat(m); c.drawImage(i,0,0,SC,skia.Paint(ImageFilter=f)); c.restore()
    c.save(); c.concat(m); c.drawImage(i,0,0,SC,skia.Paint(AntiAlias=True)); c.restore()
def cristal(s,x,y,w,h,r,rot=0.,a=.80,col=BLA,som=.42): # tarjeta de cristal: lo de detrás, desenfocado, y encima un velo blanco
    c=s.getCanvas(); f=s.makeImageSnapshot(); c.save(); c.translate(x+w/2,y+h/2); c.rotate(rot); c.translate(-w/2,-h/2); sombra(c,0,0,w,h,r,70,26,som)
    c.save(); c.clipRRect(rr(0,0,w,h,r),skia.ClipOp.kIntersect,True); c.save(); c.translate(w/2,h/2); c.rotate(-rot); c.translate(-(x+w/2),-(y+h/2)); c.drawImage(f,0,0,SM,skia.Paint(ImageFilter=F.Blur(26,26,skia.TileMode.kClamp))); c.restore()
    c.drawRect(R(0,0,w,h),skia.Paint(Shader=lin(0,0,0,h,[rgb(col,min(1,a+.08)),rgb(col,a)]))); c.restore(); c.drawRRect(rr(1.5,1.5,w-3,h-3,r-1.5),skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=3,Shader=lin(0,0,0,h,[skia.Color(255,255,255,235),skia.Color(255,255,255,70)]))); return c # queda girado: hay que cerrar con c.restore()
def titular(c,trozos,y,tam,cx=W/2,hueco=.24,rot=-1.6): # (texto, marcado): la palabra clave va en negro sobre amarillo, como con rotulador
    P_=[(t,m,anc(t,tam,800,-.036)) for t,m in trozos]; g=tam*hueco; pad=tam*.17; tot=sum(w+(2*pad if m else 0) for _,m,w in P_)+g*(len(P_)-1); x=cx-tot/2
    for t,m,w in P_:
        if m:
            hh=tam*(1.13 if any(q in t for q in 'pyqgj') else 1.02); yy=y-tam*.83; c.save(); c.translate(x+pad+w/2,yy+hh/2); c.rotate(rot); c.translate(-(x+pad+w/2),-(yy+hh/2)); sombra(c,x,yy,w+2*pad,hh,tam*.13,50,18,.45); dorado(c,x,yy,w+2*pad,hh,tam*.13); tex(c,t,x+pad,y,tam,800,NEG,1,-.036); c.restore(); x+=w+2*pad+g
        else:
            b=skia.TextBlob; p=skia.Paint(AntiAlias=True,Color=skia.Color(0,0,0,150),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,tam*.085)); from mot import _blob; bl=_blob(t,round(tam,2),800,-.036); c.drawTextBlob(bl,x,y+tam*.05,p); c.drawTextBlob(bl,x,y+tam*.02,skia.Paint(AntiAlias=True,Color=skia.Color(0,0,0,110),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,tam*.02))); tex(c,t,x,y,tam,800,BLA,1,-.036); x+=w+g
def flecha(c,pts,g=17,col=BLA,sem=1,punta=62): # flecha a mano: trazo que engorda y adelgaza, con las puntas redondas
    rn=random.Random(sem); (x0,y0),(x1,y1),(x2,y2),(x3,y3)=pts; N=150; Q=[]; f1,f2=rn.random()*6,rn.random()*6
    for k in range(N+1):
        u=k/N; v=1-u; Q.append((v**3*x0+3*v*v*u*x1+3*v*u*u*x2+u**3*x3+math.sin(u*9+f1)*2.4,v**3*y0+3*v*v*u*y1+3*v*u*u*y2+u**3*y3+math.sin(u*7+f2)*2.4,g*(.42+.10*math.sin(u*11+f1)+.12*u)*(.55+.45*min(1,u*5))))
    an=math.atan2(Q[-1][1]-Q[-9][1],Q[-1][0]-Q[-9][0]); T=[]
    for d in (2.55,-2.62):
        for k in range(46): u=k/45; T.append((Q[-1][0]+math.cos(an+d)*punta*u,Q[-1][1]+math.sin(an+d)*punta*u,g*(.56-.16*u)))
    for cc,dy,b in ((skia.Color(0,0,0,150),9,8),(rgb(col),0,0)):
        p=skia.Paint(AntiAlias=True,Color=cc); 
        if b: p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,b))
        t=skia.Path()
        for x,y,r in Q+T: t.addCircle(x,y+dy,r)
        t.setFillType(skia.PathFillType.kWinding); c.drawPath(t,p)
def tesela(c,x,y,s,rot=0.,foto=None,src=None,col=BLA,dib=None): # como el icono de una app
    c.save(); c.translate(x+s/2,y+s/2); c.rotate(rot); c.translate(-s/2,-s/2); r=s*.235; sombra(c,0,0,s,s,r,60,24,.55); caja(c,0,0,s,s,r,col) if col is not None else dorado(c,0,0,s,s,r)
    if foto: i=img(foto); pon(c,i,0,0,s,s,r,1,src or cubre(i,s,s),None,SC)
    c.drawRRect(rr(0,0,s,s,r),skia.Paint(AntiAlias=True,Shader=lin(0,0,0,s,[skia.Color(255,255,255,70),skia.Color(255,255,255,0),skia.Color(0,0,0,40)],[0,.35,1]))); c.drawRRect(rr(2.5,2.5,s-5,s-5,r-2.5),skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=5,Color=skia.Color(255,255,255,215)))
    if dib: dib(c,s)
    c.restore()
def tic(c,x,y,r,col=AM,tr=NEG): sombra(c,x-r,y-r,2*r,2*r,r,20,6,.3); c.drawCircle(x,y,r,pin(col)); p=skia.Path(); p.moveTo(x-r*.42,y+r*.03); p.lineTo(x-r*.10,y+r*.34); p.lineTo(x+r*.44,y-r*.30); c.drawPath(p,pin(tr,1,Style=skia.Paint.kStroke_Style,StrokeWidth=r*.24,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join))
def cursor(c,x,y,e=1.):
    p=skia.Path(); [p.lineTo(a*e+x,b*e+y) if k else p.moveTo(a*e+x,b*e+y) for k,(a,b) in enumerate(((0,0),(0,74),(18,58),(30,86),(44,80),(32,53),(56,52)))]; p.close(); c.drawPath(p,skia.Paint(AntiAlias=True,Color=skia.Color(0,0,0,140),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,9))); c.drawPath(p,pin(BLA,1,Style=skia.Paint.kStroke_Style,StrokeWidth=12*e,StrokeJoin=skia.Paint.kRound_Join)); c.drawPath(p,pin(NEG)); 
def torre(c,bx,by,N,dy,e=1.):
    for j in range(N):
        f=j/N; ox=math.sin(f*2.3)*40+(ruido(j)-.5)*24; y=by-j*dy; rot=-32+(ruido(j+40)-.5)*13; c.save(); giro(c,bx+ox,y,61,0,rot,e,2600)
        if j==0: sombra(c,bx+ox-150,y-190,300,380,24,120,40,.6)
        ult=j==N-1; col=0xFFF7B51E if (j%8==7 and not ult) else mez(0xD9D9DE,0xFFFFFF,ruido(j+9)); c.drawRRect(rr(bx+ox-150,y-190+9,300,380,22),pin(0xFF6E6E74 if j%8!=7 or ult else 0xFFB57F08)); c.drawRRect(rr(bx+ox-150,y-190,300,380,22),pin(BLA if ult else col))
        if ult: [caja(c,bx+ox-118,y-150+u*40,[150,236,206][u],14,7,NEG,.16) for u in range(3)]; caja(c,bx+ox-126,y+14,252,104,52,AM); tex(c,'Aceptado',bx+ox,y+83,54,800,NEG,1,-.035,'c')
        c.restore()
import os; FONDO3=os.environ.get('F3','img/chalet_ok.png')
def m1(s): # no doy abasto
    c=s.getCanvas(); desenf(c,'mini/fondo_ofi.png',5,1.12,.5,.30); capa(c,[rgb(0xFF0E0906,.58),rgb(0xFF0E0906,.10),rgb(0xFF0A0705,.55)],[0,.42,1]); halo(c,985,600,820,0xFFFFB53A,.30); vineta(c,.62)
    titular(c,[('No doy',0),('abasto',1)],238,250); alex(c,'reojo',699,124,1.0,1004,268,AM,.34)
    torre(c,322,1160,35,22.5,1.12); bX,bY=604,566; sombra(c,bX-90,bY-90,180,180,90,50,18,.55); dorado(c,bX-90,bY-90,180,180,90); tex(c,'40',bX,bY+42,120,800,NEG,1,-.04,'c')
    for k,(t,su,x,y,g) in enumerate((('Reforma de baño','Presupuesto aceptado',1322,350,2.4),('Chalet nuevo','Presupuesto aceptado',1342,526,-1.8),('Reforma integral','Presupuesto aceptado',1316,702,1.6))):
        w,h=540,158; cristal(s,x,y,w,h,42,g,.86); tic(c,78,78,45); tex(c,t,144,73,46,800,NEG,1,-.03); tex(c,su,144,121,34,600,0xFF4A4A52,1,-.015); c.restore()
    x,y,w,h=1372,888,452,108; sombra(c,x,y,w,h,54,60,20,.55); dorado(c,x,y,w,h,54); [c.drawCircle(x+64+math.cos(k*math.pi/4)*23,y+54+math.sin(k*math.pi/4)*23,5.6,pin(NEG,.25+.75*k/7)) for k in range(8)]; tex(c,'15 obras a la vez',x+108,y+69,41,800,NEG,1,-.03)
def m2(s): # 2027 a tope: la obra que no te cabe, pásala
    c=s.getCanvas(); desenf(c,'img/gris.png',20,1.1,.6,.4); capa(c,[rgb(0xFF0C0C0E,.90),rgb(0xFF0C0C0E,.80),rgb(0xFF08080A,.96)],[0,.5,1]); halo(c,960,430,800,0xFFFFD39A,.34); vineta(c,.75); grano(c,3,.06)
    alex(c,'asombro',820,111,1.10,960,36,AM,.42); z=236
    for f,sr,x,y,g in (('img/chalet.png',None,86,34,-5),('img/reforma.png',None,166,297,4),('img/banera.png',(110,300,1236,1236),66,564,-4)): tesela(c,x,y,z,g,f,sr)
    E_=img(EMB); tesela(c,1602,34,z,5,'img/voz.png',(560,60,1000,1000)); tesela(c,1522,297,z,-4,None,None,NEG,lambda c,q: pon(c,E_,q*.19,q*.19,q*.62,q*.62)); tesela(c,1642,562,z,4,'img/gris.png',(330,60,860,860))
    for p,g,col,se in ((((346,168),(450,160),(520,250),(640,286)),17,BLA,3),(((424,432),(500,456),(560,452),(640,432)),17,BLA,5),(((330,676),(444,680),(520,634),(626,600)),17,BLA,8),(((1284,290),(1400,262),(1450,176),(1580,166)),17,AM2,4),(((1290,436),(1370,460),(1420,454),(1500,430)),17,AM2,6),(((1300,600),(1400,634),(1480,684),(1606,684)),17,AM2,9)): flecha(c,p,g,col,se,58)
    capa(c,[rgb(0xFF08080A,0),rgb(0xFF08080A,.45),rgb(0xFF060608,.90)],[0,.5,1],(0,700),(0,H)); titular(c,[('2027',0),('a tope',1)],986,242,944)
def m3(s): # pásala y cobra
    c=s.getCanvas(); desenf(c,FONDO3,9,1.0,.5,.0,1.,1.45,1.06); capa(c,[rgb(0xFF1A120A,.52),rgb(0xFF1A120A,.06),rgb(0xFF120C06,.22)],[0,.42,1]); halo(c,960,620,700,0xFFFFE3A0,.20); vineta(c,.40)
    titular(c,[('Pásala',0),('y cobra',1)],238,250); alex(c,'sonrisa',697,118,.905,950,296,0xFFFFF0C8,.45)
    x,y,w,h=62,372,520,352; c.save(); c.translate(x+w/2,y+h/2); c.rotate(-5); c.translate(-w/2,-h/2); sombra(c,-14,-14,w+28,h+28,46,80,30,.5); caja(c,-14,-14,w+28,h+28,46,BLA); i=img('img/contenedor.png'); pon(c,i,0,0,w,h,34,1,(120,190,1500,1015),None,SC)
    for q in (((90,70),(w-90,h-74)),((w-96,64),(88,h-66))): p=skia.Path(); p.moveTo(*q[0]); p.quadTo(w/2+14,h/2-16,*q[1]); c.drawPath(p,skia.Paint(AntiAlias=True,Color=skia.Color(0,0,0,130),Style=skia.Paint.kStroke_Style,StrokeWidth=36,StrokeCap=skia.Paint.kRound_Cap,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,9))); c.drawPath(p,pin(0xFFE5383B,1,Style=skia.Paint.kStroke_Style,StrokeWidth=32,StrokeCap=skia.Paint.kRound_Cap))
    c.restore()
    w,h=592,470; cristal(s,1282,372,w,h,48,2.0,.90)
    for k,(n,t,su) in enumerate((('user','El cliente','tiene su obra'),('hammer','El compañero','tiene trabajo'),('euro','Tú','te llevas tu parte'))):
        yy=24+k*142; m=k==2; dorado(c,20,yy,w-40,138,36) if m else None; caja(c,42,yy+23,92,92,28,NEG if m else 0xFFECECF0); ico(c,n,63,yy+44,50,AM if m else NEG,1,2.2); tex(c,t,158,yy+65,46,800,NEG,1,-.03); tex(c,su,158,yy+108,32,600,NEG if m else 0xFF4A4A52,1,-.015); tic(c,w-76,yy+69,33,NEG if m else AM,AM if m else NEG)
    c.restore(); cursor(c,1764,822,1.1)
    a_=skia.Image.open('../alex/alex-senala.webp'); e=.60; ww,hh=a_.width()*e,a_.height()*e; c.save(); c.translate(60+ww,650); c.scale(-1,1); c.drawImageRect(a_,R(0,0,a_.width(),a_.height()),R(0,0,ww,hh),SC,skia.Paint(ImageFilter=F.DropShadow(0,16,22,22,skia.Color(0,0,0,150)))); c.restore()
if __name__=='__main__':
    for k in [int(x) for x in sys.argv[1:]] or [1,2,3]: s=skia.Surface(W,H); [m1,m2,m3][k-1](s); s.makeImageSnapshot().save(f'mini/n{k}.png',skia.kPNG)
