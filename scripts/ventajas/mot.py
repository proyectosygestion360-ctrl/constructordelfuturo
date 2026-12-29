# mot.py : motor de animación (Skia). Letras con sus ajustes, sombras, degradados vivos, tarjetas y curvas de movimiento
import skia,uharfbuzz as hb,numpy as np,math,json,os,functools
W,H=1920,1080; AM=0xFFF6B51E; AM2=0xFFFFC93C; NEG=0xFF121214; BLA=0xFFFFFFFF; GRI=0xFF6E6E76; GRC=0xFFA3A3AC
AQUI=os.path.dirname(os.path.abspath(__file__))
def rgb(h,a=1.): return skia.Color((h>>16)&255,(h>>8)&255,h&255,int(max(0,min(1,a))*((h>>24)&255 if h>0xFFFFFF else 255)))
def mez(a,b,p):
    p=max(0,min(1,p)); f=lambda s:int(((a>>s)&255)+(((b>>s)&255)-((a>>s)&255))*p); return 0xFF000000|(f(16)<<16)|(f(8)<<8)|f(0)
# --- curvas
cl=lambda x,a=0.,b=1.:a if x<a else b if x>b else x
P=lambda t,a,d:cl((t-a)/d) if d>0 else float(t>=a)
def sal(p): p=cl(p); return 1-(1-p)**4           # sale rápido y se posa
def ent(p): p=cl(p); return p**3
def es(p): p=cl(p); return 4*p**3 if p<.5 else 1-(-2*p+2)**3/2
def su(p): p=cl(p); return p*p*p*(p*(6*p-15)+10)  # muy suave
def mu(t,f=2.1,z=.62): # muelle: 0→1 con un pelín de rebote
    if t<=0: return 0.
    w=2*math.pi*f; wd=w*math.sqrt(1-z*z); return 1-math.exp(-z*w*t)*(math.cos(wd*t)+z*w/wd*math.sin(wd*t))
le=lambda a,b,p:a+(b-a)*p
def ruido(k): x=math.sin(k*127.1+311.7)*43758.5453; return x-math.floor(x)
# --- letras
_T={};_HB={}
def cara(w):
    if w not in _T:
        f=f'{AQUI}/tt/it{w}.ttf'; _T[w]=skia.Typeface.MakeFromFile(f); _HB[w]=hb.Font(hb.Face(hb.Blob.from_file_path(f)))
    return _T[w],_HB[w]
@functools.lru_cache(20000)
def _forma(s,w):
    b=hb.Buffer(); b.add_str(s); b.guess_segment_properties(); hb.shape(_HB[w] if w in _HB else cara(w)[1],b,{'kern':True,'liga':False}); u=cara(w)[1].face.upem
    x=0;g=[];pos=[]
    for i,p in zip(b.glyph_infos,b.glyph_positions): g.append(i.codepoint); pos.append((x+p.x_offset)/u); x+=p.x_advance
    return tuple(g),tuple(pos),x/u
def anc(s,tam,w=500,ls=-.02):
    if not s: return 0
    g,p,x=_forma(s,w); return x*tam+ls*tam*max(0,len(g)-1)
@functools.lru_cache(6000)
def _blob(s,tam,w,ls):
    g,p,x=_forma(s,w); f=skia.Font(cara(w)[0],tam); f.setSubpixel(True); f.setEdging(skia.Font.Edging.kAntiAlias); f.setHinting(skia.FontHinting.kNone)
    b=skia.TextBlobBuilder(); b.allocRunPosH(f,list(g),[q*tam+ls*tam*i for i,q in enumerate(p)],0); return b.make()
def tex(c,s,x,y,tam,w=500,col=BLA,a=1.,ls=-.02,al='l',sombra=0,shader=None):
    if a<=.003 or not s: return 0
    n=anc(s,tam,w,ls); x=x-(n if al=='r' else n/2 if al=='c' else 0); b=_blob(s,round(tam,2),w,ls)
    if sombra: c.drawTextBlob(b,x,y+sombra*.12,skia.Paint(AntiAlias=True,Color=skia.Color(0,0,0,int(a*150)),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,sombra*.35)))
    p=skia.Paint(AntiAlias=True,Color=rgb(col,a))
    if shader is not None: p.setShader(shader); p.setAlphaf(a)
    c.drawTextBlob(b,x,y,p); return n
# --- formas
R=skia.Rect.MakeXYWH
def rr(x,y,w,h,r): r=min(r,w/2,h/2); return skia.RRect.MakeRectXY(R(x,y,w,h),r,r)
def pin(col=BLA,a=1.,**k): return skia.Paint(AntiAlias=True,Color=rgb(col,a),**k)
def sombra(c,x,y,w,h,r,b=40,dy=24,a=.28,col=0):
    if a<=.004: return
    c.drawRRect(rr(x,y+dy,w,h,r),skia.Paint(AntiAlias=True,Color=skia.Color((col>>16)&255,(col>>8)&255,col&255,int(255*cl(a))),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,b*.5)))
def caja(c,x,y,w,h,r,col=BLA,a=1.,borde=None,ba=1.,bw=1.5): 
    c.drawRRect(rr(x,y,w,h,r),pin(col,a))
    if borde is not None: c.drawRRect(rr(x+bw/2,y+bw/2,w-bw,h-bw,r-bw/2),pin(borde,ba*a,Style=skia.Paint.kStroke_Style,StrokeWidth=bw))
def lin(x0,y0,x1,y1,cols,pos=None): return skia.GradientShader.MakeLinear([(x0,y0),(x1,y1)],cols,pos)
def dorado(c,x,y,w,h,r,a=1.,brillo=True): # píldora amarilla de la plataforma
    p=skia.Paint(AntiAlias=True,Shader=lin(0,y,0,y+h,[0xFFFFD04A,0xFFF8B81F,0xFFEFA60A],[0,.5,1])); p.setAlphaf(a); c.drawRRect(rr(x,y,w,h,r),p)
    if brillo: c.drawRRect(rr(x+1.5,y+1.5,w-3,h-3,r-1.5),skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=2,Shader=lin(0,y,0,y+h,[skia.Color(255,255,255,int(150*a)),skia.Color(255,255,255,0)])))
def negro(c,x,y,w,h,r,a=1.):
    p=skia.Paint(AntiAlias=True,Shader=lin(0,y,0,y+h,[0xFF26262A,0xFF131315])); p.setAlphaf(a); c.drawRRect(rr(x,y,w,h,r),p); c.drawRRect(rr(x+.75,y+.75,w-1.5,h-1.5,r-.75),skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=1.5,Shader=lin(0,y,0,y+h,[skia.Color(255,255,255,int(46*a)),skia.Color(255,255,255,int(8*a))])))
# --- imágenes
_I={}
SM=skia.SamplingOptions(skia.FilterMode.kLinear,skia.MipmapMode.kLinear); SC=skia.SamplingOptions(skia.CubicResampler.Mitchell())
def img(n):
    if n not in _I:
        f=n if n.startswith('/') else f'{AQUI}/{n}'; i=skia.Image.open(f); i=i.makeRasterImage() if hasattr(i,'makeRasterImage') else i; _I[n]=i.withDefaultMipmaps() if hasattr(i,'withDefaultMipmaps') else i
    return _I[n]
def pon(c,i,x,y,w,h,r=0,a=1.,src=None,filtro=None,suave=SM):
    if a<=.003: return
    p=skia.Paint(AntiAlias=True); p.setAlphaf(cl(a))
    if filtro is not None: p.setImageFilter(filtro)
    s=src or R(0,0,i.width(),i.height()); s=s if isinstance(s,skia.Rect) else R(*s)
    if r: c.save(); c.clipRRect(rr(x,y,w,h,r),skia.ClipOp.kIntersect,True)
    c.drawImageRect(i,s,R(x,y,w,h),suave,p,skia.Canvas.SrcRectConstraint.kFast_SrcRectConstraint)
    if r: c.restore()
def cubre(i,w,h,z=1.,fx=.5,fy=.5): # recorte de la imagen para llenar w×h
    iw,ih=i.width(),i.height(); k=max(w/iw,h/ih)*z; sw,sh=w/k,h/k; return ((iw-sw)*fx,(ih-sh)*fy,sw,sh)
# --- fondos vivos (se calculan en pequeño y se amplían con un pelín de grano para que no hagan escalones)
import cv2; cv2.setNumThreads(1)
_yy,_xx=np.mgrid[0:135,0:240].astype(np.float32); _nz=(np.random.default_rng(3).random((H+16,W+16,1),np.float32)-.5)*2.2; _FC={}
def _bl(z,x,y,r,col,a):
    k=np.sqrt((_xx-x)**2+(_yy-y)**2)/r; k=np.clip(1-k,0,1); k=(k*k*(3-2*k)*a)[...,None]; z+= (np.array([(col>>16)&255,(col>>8)&255,col&255],np.float32)-z)*k
def _fondo(t,tipo):
    s=math.sin; k=math.cos; z=np.empty((135,240,3),np.float32)
    if tipo=='osc': z[:]=(16,17,20); _bl(z,52+16*s(t*.33),16+10*k(t*.27),190,0x3E3B37,.95); _bl(z,212+14*k(t*.29),124+9*s(t*.37),150,0x18222F,.95); _bl(z,118+44*s(t*.21+1),150+8*k(t*.31),95,0x6A4E0E,.42)
    elif tipo=='cla': z[:]=(241,241,245); _bl(z,14+12*s(t*.3),80+14*k(t*.26),170,0xDFE4F0,.95); _bl(z,222+12*k(t*.31),6+10*s(t*.35),180,0xFFECB0,.98); _bl(z,128+26*s(t*.23),156,120,0xFFFFFF,.8)
    else: z[:]=(246,181,30); _bl(z,46+18*s(t*.4),8,190,0xFFDB6C,.95); _bl(z,214,134+10*k(t*.4),160,0xE59500,.9)
    q=cv2.resize(z,(W,H),interpolation=cv2.INTER_LINEAR); ox,oy=int(ruido(t)*15),int(ruido(t+5)*15); q+=_nz[oy:oy+H,ox:ox+W]; o=np.empty((H,W,4),np.uint8); o[...,:3]=np.clip(q,0,255); o[...,3]=255; return skia.Image.fromarray(o,skia.kRGBA_8888_ColorType)
def fondo(c,t,tipo='osc',a=1.,paso=12):
    k=(tipo,int(t*paso))
    if k not in _FC:
        if len(_FC)>5: _FC.pop(next(iter(_FC)))
        _FC[k]=_fondo(k[1]/paso,tipo)
    p=skia.Paint(); p.setAlphaf(cl(a)); c.drawImage(_FC[k],0,0,skia.SamplingOptions(),p)
_G=None
def grano(c,k,a=.05):
    global _G
    if _G is None: n=np.random.default_rng(7).normal(128,38,(512,512)).clip(0,255).astype(np.uint8); m=np.dstack([n,n,n,np.full_like(n,255)]); _G=skia.Image.fromarray(m.copy(),skia.kRGBA_8888_ColorType)
    dx,dy=int(ruido(k)*512),int(ruido(k+9.1)*512); p=skia.Paint(BlendMode=skia.BlendMode.kSoftLight,Shader=_G.makeShader(skia.TileMode.kRepeat,skia.TileMode.kRepeat,skia.SamplingOptions(),skia.Matrix.Translate(dx,dy))); p.setAlphaf(a); c.drawPaint(p)
# --- giros en perspectiva alrededor de un punto
def giro(c,cx,cy,rx=0,ry=0,rz=0,e=1.,d=1700,tx=0,ty=0):
    a,b,g=map(math.radians,(rx,ry,rz)); S,C=math.sin,math.cos; T=lambda x,y:np.array([[1,0,0,x],[0,1,0,y],[0,0,1,0],[0,0,0,1.]])
    X=np.array([[1,0,0,0],[0,C(a),-S(a),0],[0,S(a),C(a),0],[0,0,0,1.]]); Y=np.array([[C(b),0,S(b),0],[0,1,0,0],[-S(b),0,C(b),0],[0,0,0,1.]]); Z=np.array([[C(g),-S(g),0,0],[S(g),C(g),0,0],[0,0,1,0],[0,0,0,1.]])
    Q=np.eye(4); Q[3,2]=-1/d; m=T(cx+tx,cy+ty)@Q@X@Y@Z@np.diag([e,e,e,1.])@T(-cx,-cy); m=m[np.ix_((0,1,3),(0,1,3))]; c.concat(skia.Matrix.MakeAll(*[float(v) for v in m.ravel()]))
# --- iconos de la plataforma (trazos de 24×24)
def _iconos():
    import re; s=open('/home/user/constructordelfuturo/js/ui.js',encoding='utf8').read(); s=s[s.index('const P = {'):s.index('export function icon')]; return dict(re.findall(r"^\s*(\w+): '(.*?)',?$",s,re.M))
ICO=_iconos()
def _svg(d):
    from fontTools.svgLib.path.parser import parse_path
    from fontTools.pens.basePen import BasePen
    p=skia.Path()
    class L(BasePen):
        def _moveTo(s,q): p.moveTo(*q)
        def _lineTo(s,q): p.lineTo(*q)
        def _curveToOne(s,a,b,e): p.cubicTo(*a,*b,*e)
        def _qCurveToOne(s,a,b): p.quadTo(*a,*b)
        def _closePath(s): p.close()
        def _endPath(s): pass
    parse_path(d,L(None)); return p
@functools.lru_cache(300)
def _ico(n):
    import re; L=[]
    for t,at in re.findall(r'<(\w+)\s([^>]*?)/?>',ICO[n]):
        k=dict(re.findall(r'([\w-]+)="([^"]*)"',at)); g=lambda q,d=0.:float(k.get(q,d)); p=skia.Path()
        if t=='path': p=_svg(k['d'])
        elif t=='rect': p.addRRect(rr(g('x'),g('y'),g('width'),g('height'),g('rx')))
        elif t=='circle': p.addCircle(g('cx'),g('cy'),g('r'))
        L.append((p,k.get('fill')=='currentColor'))
    return L
def ico(c,n,x,y,tam,col=BLA,a=1.,gr=1.8):
    if a<=.003: return
    c.save(); c.translate(x,y); c.scale(tam/24,tam/24)
    for p,l in _ico(n): c.drawPath(p,pin(col,a) if l else pin(col,a,Style=skia.Paint.kStroke_Style,StrokeWidth=gr,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join))
    c.restore()
