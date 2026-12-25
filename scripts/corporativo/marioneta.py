# Alex con vida: volumen (mapa de profundidad), giro de cabeza, respiración, parpadeo, cejas, mirada y boca. Todo a partir de la imagen fija.
import numpy as np, cv2, math
from PIL import Image
S='TRABAJO/alex/'
def lee(f): return np.asarray(Image.open(S+f).convert('RGBA')).astype(np.float32)/255.
def suave(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Alex:
    # e: escala respecto a la imagen base (820x1190); ox,oy: dónde cae el origen de la cabeza base
    def __init__(s,f,modo):
        im=lee(f); s.modo=modo; s.H,s.W=im.shape[:2]
        a=im[...,3:]; s.im=np.concatenate([im[...,:3]*a,a],2)  # premultiplicado
        if modo=='mano': s.k=1.; s.ox,s.oy=0.,0.
        else: s.k=119/166.; s.ox=276-290*s.k; s.oy=218-273*s.k
        yy,xx=np.mgrid[0:s.H,0:s.W].astype(np.float32); s.xx,s.yy=xx,yy
        s.u=(xx-s.ox)/s.k; s.v=(yy-s.oy)/s.k            # coordenadas de «cabeza base»
        s.prof(); s.pesos()
    def prof(s):
        u,v=s.u,s.v
        el=lambda cx,cy,rx,ry,h,p=.5: h*np.clip(1-((u-cx)/rx)**2-((v-cy)/ry)**2,0,1)**p
        g=lambda cx,cy,sx,sy,h: h*np.exp(-((u-cx)/sx)**2/2-((v-cy)/sy)**2/2)
        cab=el(372,290,205,300,150)+g(372,335,30,42,46)+g(372,480,70,60,26)+g(372,395,80,22,14)
        gaf=np.maximum(g(280,285,70,45,8),g(462,285,70,45,8)); cab=cab+gaf
        if s.modo=='casco': cab=np.maximum(cab,el(372,215,232,255,185)*(v<205))
        orej=np.maximum(el(170,315,40,75,40),el(585,315,40,75,40))
        tor=el(372,900,270,430,120,.45)*(v>470)
        s.Dcab=np.maximum(cab+70,orej+20)*suave(620,520,v)
        def tubo(p,q,r,h):
            p=np.array(p,float);q=np.array(q,float);d=q-p;L=d@d; t=np.clip(((u-p[0])*d[0]+(v-p[1])*d[1])/L,0,1)
            return h*np.sqrt(np.clip(1-((u-p[0]-t*d[0])**2+(v-p[1]-t*d[1])**2)/r**2,0,1))
        if s.modo=='mano':
            br=np.maximum.reduce([tubo((130,600),(80,860),85,70),tubo((75,880),(70,1120),75,75),tubo((680,600),(740,850),95,80),tubo((740,860),(640,1020),75,120)])
            cas=el(585,890,135,150,150)+60*(((u-585)/140)**2+((v-890)/155)**2<1)
            s.Dcue=np.maximum.reduce([tor,br,cas,tubo((620,980),(700,1020),60,215)])
        else:
            X=lambda x,y:((x-s.ox)/s.k,(y-s.oy)/s.k)
            br=np.maximum.reduce([tubo(X(150,480),X(95,600),80,90),tubo(X(90,590),X(75,500),70,130),tubo(X(70,480),X(10,410),60,180),tubo(X(530,470),X(600,600),90,80),tubo(X(600,620),X(500,730),70,110)])
            s.Dcue=np.maximum(tor,br)
        D=np.maximum(s.Dcab,s.Dcue)*s.k*(s.im[...,3]>.02)
        s.D=cv2.GaussianBlur(D.astype(np.float32),(0,0),7*s.k)
    def pesos(s):
        u,v=s.u,s.v
        # cabeza: todo lo de arriba; se apaga suave en barba/cuello. Fuera de la silueta no importa (transparente)
        borde=np.where(np.abs(u-372)<150,560+(1-((u-372)/150)**2)*10,500-(np.abs(u-372)-150)*.25)
        s.wc=suave(0,1,(borde+28-v)/62.).astype(np.float32)
        s.wc=cv2.GaussianBlur(s.wc,(0,0),9*s.k)
        s.wt=suave(1150,650,v).astype(np.float32)
    def ojo(s,cx): # máscara elíptica del ojo
        return cx
    def pose(s,giro=0.,cabeceo=0.,ladeo=0.,resp=0.,parp=0.,mirx=0.,miry=0.,ceja=0.,cejain=0.,boca=0.,cuerpo=0.,habla=0.):
        """giro/cabeceo/ladeo en grados; resp -1..1; parp 0..1; mir en px; ceja + arriba; cejain + preocupado/- enfadado; boca + sonríe/- serio"""
        u,v=s.u,s.v; k=s.k
        dx=np.zeros_like(u); dy=np.zeros_like(u)      # desplazamiento de la imagen en coord. base
        Dn=s.D/k
        r=math.radians
        # ladeo alrededor del cuello
        a=r(ladeo); px,py=372,545
        ru=(u-px);rv=(v-py)
        dx+=s.wc*(ru*(math.cos(a)-1)-rv*math.sin(a)); dy+=s.wc*(ru*math.sin(a)+rv*(math.cos(a)-1))
        # giro y cabeceo con la profundidad (paralaje real de la cara)
        dc=np.clip(s.Dcab,0,260)-95
        dx+=s.wc*dc*math.sin(r(giro)); dy+=s.wc*dc*math.sin(r(cabeceo))
        dx+=(1-s.wc)*s.wt*(np.clip(Dn,0,240)-60)*math.sin(r(cuerpo))
        # respiración: el pecho sube y se abre un poco
        w=np.exp(-((v-680)/190)**2)*(1-s.wc); dy-=w*resp*3.2; dx+=w*(u-372)*.0045*resp; dy-=s.wc*resp*2.2
        # cejas
        for cx,sg in((286,1),(455,-1)):
            g=np.exp(-((u-cx)/52)**2-((v-222)/20)**2); dy-=g*ceja
            gi=np.exp(-((u-(cx+sg*34))/26)**2-((v-224)/18)**2); dy-=gi*cejain
        # boca: comisuras
        for cx in(300,447):
            g=np.exp(-((u-cx)/34)**2-((v-424)/24)**2); dy-=g*boca
        # mandíbula al hablar
        if habla: g=np.exp(-((u-372)/110)**2)*suave(424,470,v)*suave(600,540,v); dy+=g*habla
        # mirada
        if mirx or miry:
            for cx in(289,456):
                g=np.clip(1.25-(((u-cx)/30)**2+((v-272)/20)**2),0,1); dx+=g*mirx; dy+=g*miry
        mapx=(s.xx-dx*k).astype(np.float32); mapy=(s.yy-dy*k).astype(np.float32)
        o=cv2.remap(s.im,mapx,mapy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
        if parp>0: o=s.parpado(o,parp,mapx,mapy)
        o=np.clip(o,0,1); al=o[...,3:]; rgb=np.where(al>1e-3,o[...,:3]/np.maximum(al,1e-3),0)
        return np.concatenate([np.clip(rgb,0,1),al],2)
    def parpado(s,o,p,mx,my):
        # párpado: piel del propio párpado estirada hacia abajo + línea de pestañas
        U=(mx-s.ox)/s.k; V=(my-s.oy)/s.k
        for cx,sg in((288,1),(457,-1)):
            t=(U-cx)/36.; dentro=np.abs(t)<1
            top=255.5+11*t*t+(3*t*sg); bot=289-13*t*t
            fin=top+(bot-top)*p
            m=dentro&(V>top-1.5)&(V<fin)
            # fuente: franja de piel del párpado superior (v 243..254)
            q=np.clip((V-top)/np.maximum(fin-top,1),0,1); sv=246+q*6.5
            sx=(U*s.k+s.ox).astype(np.float32); sy=(sv*s.k+s.oy).astype(np.float32)
            piel=cv2.remap(s.im,sx,sy,cv2.INTER_LINEAR)
            piel=cv2.GaussianBlur(piel,(0,0),1.6*s.k); sh=(1.0-.10*q+.05*np.sin(q*3.1))[...,None]
            f=np.clip(np.minimum((V-top+1.5)/2,(1-np.abs(t))*9),0,1)*m
            f=f[...,None]; o=o*(1-f)+np.concatenate([piel[...,:3]*sh,piel[...,3:]],2)*f
            lin=np.exp(-((V-fin)/2.1)**2)*np.clip((1-np.abs(t))*5,0,1)*(.85 if p>.15 else p*5)
            lin=lin[...,None]; col=np.array([.17,.09,.06,1.],np.float32); o=o*(1-lin)+col*lin
        return o
if __name__=='__main__':
    A=Alex('alex-avatar.webp','mano'); B=Alex('alex-senala.webp','casco')
    def bg(i,h=780):
        h0,w0=i.shape[:2]; g=np.array([.12,.12,.13]); r=i[...,:3]*i[...,3:]+g*(1-i[...,3:]); r=cv2.resize(r,(int(w0*h/h0),h),interpolation=cv2.INTER_AREA); return (np.clip(r,0,1)*255).astype(np.uint8)
    P=[dict(),dict(parp=1.),dict(parp=.5),dict(giro=7,ladeo=2),dict(giro=-7,ladeo=-2.5,ceja=5),dict(boca=-7,cejain=-5,ceja=-2,miry=3),dict(cabeceo=6,parp=.35,boca=-3),dict(mirx=6,giro=3)]
    f1=np.concatenate([bg(A.pose(**p)) for p in P[:4]],1); f2=np.concatenate([bg(A.pose(**p)) for p in P[4:]],1)
    Image.fromarray(np.concatenate([f1,f2],0)).save(S+'pruebaA.jpg',quality=88)
    f1=np.concatenate([bg(B.pose(**p),700) for p in P[:4]],1); Image.fromarray(f1).save(S+'pruebaB.jpg',quality=88)
    for n,X in(('A',A),('B',B)):
        d=X.D/X.D.max(); Image.fromarray((d*255).astype(np.uint8)).resize((X.W//2,X.H//2)).save(S+f'prof{n}.jpg')
        np.save(S+f'prof{n}.npy',X.D)
    print(A.D.max(),B.D.max())
