# portadas_yt.py : portadas de YouTube (1280×720) de la Ventaja 1. Mismo motor que los vídeos, con la letra mucho más grande para que se lean en un móvil
import skia,math,sys
from mot import *; from pie import *; from e_p2 import mes
def alex(c,f,x,y,w,h,r,cx,cy,an,osc=True): # tarjeta de Alex: an = cuántos puntos de ancho de la grabación entran (menos = más cerca)
    i=skia.Image.open(f); sw=an; sh=sw*h/w; sx=max(0,min(1616-sw,cx-sw/2)); sy=max(0,min(1076-sh,cy-sh*.47)); sombra(c,x,y,w,h,r,90,36,.5 if osc else .30,0 if osc else 0x3A3320); pon(c,i,x,y,w,h,r,1,(sx,sy,sw,sh),None,SC); c.drawRRect(rr(x+1,y+1,w-2,h-2,r-1),pin(BLA,.2,Style=skia.Paint.kStroke_Style,StrokeWidth=3))
def pill(c,x,y,n,osc=True): # «Ventaja 1 · 1/3»
    s='Ventaja 1'; w=anc(s,50,700,-.02)+50; sombra(c,x,y,w+140,88,44,30,10,.28); caja(c,x,y,w+140,88,44,BLA if osc else NEG,1); tex(c,s,x+38,y+61,50,700,NEG if osc else BLA,1,-.02); dorado(c,x+w+8,y+8,124,72,36,1); tex(c,f'{n}/3',x+w+70,y+60,46,700,NEG,1,-.02,'c')
def m1(c):
    fondo(c,6.,'osc'); N=40; bx,by=898,1066; dy=20.6
    for j in range(N): # la torre de 40 presupuestos
        f=j/N; ox=math.sin(f*2.3)*40+(ruido(j)-.5)*24; y=by-j*dy; rot=-32+(ruido(j+40)-.5)*13; c.save(); giro(c,bx+ox,y,61,0,rot,1.0,2600)
        if j==0: sombra(c,bx+ox-150,y-190,300,380,24,120,40,.6)
        ult=j==N-1; col=0xFFF7B51E if (j%8==7 and not ult) else mez(0xD9D9DE,0xFFFFFF,ruido(j+9)); c.drawRRect(rr(bx+ox-150,y-190+9,300,380,22),pin(0xFF6E6E74 if j%8!=7 or ult else 0xFFB57F08)); c.drawRRect(rr(bx+ox-150,y-190,300,380,22),pin(BLA if ult else col))
        if ult: [caja(c,bx+ox-118,y-150+u*40,[150,236,206][u],14,7,NEG,.16) for u in range(3)]; caja(c,bx+ox-126,y+14,252,104,52,AM); tex(c,'Aceptado',bx+ox,y+83,54,800,NEG,1,-.035,'c')
        c.restore()
    alex(c,'mini/a_p1_3.36.png',1140,40,740,1000,66,824,500,640); pill(c,84,76,1)
    bX,bY=1040,110; sombra(c,bX-84,bY-84,168,168,84,50,18,.45); dorado(c,bX-84,bY-84,168,168,84); tex(c,'40',bX,bY+39,112,800,NEG,1,-.045,'c') # el aviso, como en el móvil: 40
    tex(c,'No doy',80,600,196,300,BLA,1,-.045); tex(c,'abasto',76,786,198,800,AM,1,-.04)
def m2(c):
    fondo(c,3.,'cla'); alex(c,'mini/a_p2_10.0.png',40,40,740,1000,66,800,480,640,False); x0=842; pill(c,x0,44,2,False)
    for j in range(12): r_,co=divmod(j,4); mes(c,x0+co*262,490+r_*186,244,170,j,1.,1.)
    tex(c,'2027',x0-12,440,372,700,NEG,1,-.06)
    c.save(); c.translate(1640,398); c.rotate(-7); sombra(c,-236,-86,472,172,86,60,24,.4); negro(c,-236,-86,472,172,86); tex(c,'A tope',0,47,130,800,AM,1,-.04,'c'); c.restore()
def m3(c):
    i=img('img/contenedor.png'); pon(c,i,0,0,W,H,0,1,cubre(i,W,H,1.30,.0,.80),None,SM)
    c.drawRect(R(0,0,W,H),skia.Paint(Dither=True,Shader=lin(0,H*.50,0,H,[rgb(0xFF000000,0),rgb(0xFF08080A,.80),rgb(0xFF060608,.95)],[0,.42,1]))); c.drawRect(R(0,0,W,H),skia.Paint(Dither=True,Shader=lin(0,0,0,260,[rgb(0xFF000000,.42),rgb(0xFF000000,0)])))
    alex(c,'mini/a_p3_22.0.png',1140,40,740,1000,66,792,520,640); pill(c,84,60,3); tex(c,'Imagen recreada',900,112,24,600,BLA,.8,0)
    tex(c,'¿A la',80,780,164,300,BLA,1,-.045); tex(c,'basura?',74,1006,232,800,AM,1,-.04)
for k,f in ((1,m1),(2,m2),(3,m3)):
    s=skia.Surface(W,H); f(s.getCanvas()); s.makeImageSnapshot().save(f'mini/m{k}.png',skia.kPNG)
