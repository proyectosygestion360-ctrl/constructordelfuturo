# oficios.py : cada herramienta deja una palabra en su material. La letra es lo que no toca: la superficie vieja, con su relieve.
import cv2,numpy as np,os
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(2); B=os.path.dirname(os.path.abspath(__file__))+'/'; W,H=1280,720
FU='/home/user/constructordelfuturo/fonts/inter-tight-latin-wght.woff2'
# t: palabra · b: banda (x izq, x der, alto y bajo en cada lado) · x: sitio de la palabra · alto: parte de la banda que ocupa · rel: sombra del relieve (dx, dy, oscuridad) · rug: borde a mano
# ref: cuadro donde la superficie vieja se ve limpia y desde qué x · gan: cuánto más clara se ve la letra (material seco) · arr: usar solo la textura de arriba
O=dict(
 H1=dict(t='NADIE',b=(0,1280,(239,475),(178,539)),x=(296,1196),alto=.70,rel=(5,3,.60),rug=1.5,ref=(0,400),gan=1.,lim=(420,1280)),
 H2=dict(t='HACE', b=(0,1280,(245,496),(135,597)),x=(338,1210),alto=.68,rel=(1.6,1.1,.74),rug=.9,ref=(0,610),gan=1.0,arr=1),
 H3=dict(t='UNA',  b=(0,1280,(233,458),(233,458)),x=(372,918),alto=.75,rel=(1.3,.9,.76),rug=.5,ref=(0,640),gan=.94),
 H4=dict(t='CASA', b=(312,1096,(237,553),(220,578)),x=(345,1072),alto=.72,rel=(4,3,.52),rug=1.3,ref=(0,520),gan=1.75),
 H5=dict(t='SOLO', b=(0,1280,(277,480),(277,480)),x=(352,944),alto=.78,rel=(1.6,1.1,.72),rug=1.6,ref=(0,600),gan=1.0))
def fuente():
    p=B+'it.ttf'
    if not os.path.exists(p):
        from fontTools.ttLib import TTFont; from fontTools.varLib.instancer import instantiateVariableFont
        f=TTFont(FU); f.flavor=None; instantiateVariableFont(f,{'wght':900},inplace=True); f.save(p)
    return p
_c={}
def clip(k):
    if k not in _c:
        c=cv2.VideoCapture(f'{B}clip/{k}.mp4'); T=[]
        while True:
            ok,i=c.read()
            if not ok: break
            T.append(i)
        _c[k]=T
    return _c[k]
def borde(o,x): # alto y bajo de la banda en cada x
    a,z,(t0,b0),(t1,b1)=o['b']; u=np.clip((x-a)/(z-a),0,1); return t0+(t1-t0)*u,b0+(b1-b0)*u
def mascara(k):
    """la palabra, deformada para llenar la banda, con el borde irregular de lo hecho a mano"""
    o=O[k]; f=ImageFont.truetype(fuente(),600); l,t,r,b=f.getbbox(o['t']); im=Image.new('L',(r-l,b-t),0); ImageDraw.Draw(im).text((-l,-t),o['t'],255,font=f); im=np.array(im); h,w=im.shape
    x0,x1=o['x']; (ta,ba),(tb,bb)=borde(o,x0),borde(o,x1); g=(1-o['alto'])/2; q=np.float32([[x0,ta+(ba-ta)*g],[x1,tb+(bb-tb)*g],[x1,bb-(bb-tb)*g],[x0,ba-(ba-ta)*g]]); M=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),q); S=2; Q=np.diag([S,S,1.])@M
    m=cv2.warpPerspective(im,Q,(W*S,H*S),flags=cv2.INTER_AREA).astype(np.float32)/255; r=np.random.default_rng(int(k[1])); n=lambda s: cv2.resize(r.normal(size=(H*S//s+2,W*S//s+2)).astype(np.float32),(W*S,H*S),interpolation=cv2.INTER_CUBIC); X,Y=np.meshgrid(np.arange(W*S,dtype=np.float32),np.arange(H*S,dtype=np.float32)); a=o['rug']*S*.55
    return cv2.resize(cv2.remap(m,X+a*(n(18)+.6*n(7)),Y+a*(n(18)+.6*n(7)),cv2.INTER_LINEAR),(W,H),interpolation=cv2.INTER_AREA)
bl=lambda x,s: cv2.GaussianBlur(x,(0,0),s)
def baja(k,P):
    """la luz de la superficie vieja por debajo de la banda: se une lo de arriba con lo de abajo"""
    o=O[k]; X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); t,b=borde(o,X); L=bl(P.astype(np.float32),9); g=34
    A=cv2.remap(L,X,np.clip(np.minimum(Y,t-g),0,H-1).astype(np.float32),cv2.INTER_LINEAR); Z=cv2.remap(L,X,np.clip(np.maximum(Y,b+g),0,H-1).astype(np.float32),cv2.INTER_LINEAR); u=np.clip((Y-(t-g))/(b-t+2*g),0,1)[...,None]
    if o.get('arr'): u=u*0
    return bl(A*(1-u)+Z*u,14)
def detalle(k,P):
    """el grano de la superficie vieja: el de verdad (cuadro limpio) donde se ve, y el reflejo de arriba y abajo donde lo tapaba la mano"""
    o=O[k]; X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); t,b=borde(o,X); g=14; tri=lambda d,a: np.abs((d+a)%(2*a)-a); a=np.maximum(t-g,20); ya=t-g-np.clip(tri(Y-t+g,a),0,a-1); c=np.maximum(H-1-b-g,20); yb=b+g+np.clip(tri(b+g-Y,c),0,c-1); p=P.astype(np.float32); R=p/np.maximum(bl(p,16),4)
    A=cv2.remap(R,X,np.where(Y<t-g,Y,ya).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101); Z=cv2.remap(R,X,np.where(Y>b+g,Y,yb).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101); m=(t+b)/2; u=np.clip((Y-m)/60+.5,0,1)[...,None]; u=u*u*(3-2*u)
    if o.get('arr'): u=u*0
    D=A*(1-u)+Z*u; n,x0=o['ref']; f=clip(k)[n].astype(np.float32); V=f/np.maximum(bl(f,16),4); w=np.clip((X-x0)/70,0,1)[...,None]; return D*(1-w)+V*w
def limpia(k,P):
    """quita de la banda de acero las sombras verticales que dejó el cepillo"""
    if k!='H5': return P
    p=P.astype(np.float32); o=O[k]; t,b=borde(o,np.zeros(1)); t,b=int(t[0]),int(b[0]); L=bl(p,3); c=np.median(L[t+30:b-30],0); s=cv2.GaussianBlur(c[None],(0,0),7)[0]; y=s.mean(1); ref=np.maximum(cv2.GaussianBlur(cv2.dilate(y[None],np.ones((1,331),np.uint8)),(0,0),90)[0]*.965,1); g=np.clip(ref/np.maximum(y,1),1,2.2); neu=np.float32([.985,.99,1.0]); C=ref[:,None]*neu; G=np.clip(C/np.maximum(s,1),.8,2.3); G=G*np.clip((np.arange(W)-196)/30,0,1)[:,None]+(1-np.clip((np.arange(W)-196)/30,0,1)[:,None])
    br=np.clip((L.mean(2)-70)/45,0,1)*np.clip(1-(L.max(2)-L.min(2))/70,0,1); Y=np.arange(H,dtype=np.float32)[:,None]; m=np.clip((Y-t+6)/14,0,1)*np.clip((b+6-Y)/14,0,1); w=(bl(np.float32(br),4)*m)[...,None]; w=np.clip(w*1.5,0,1)
    o_=np.clip(p*(1-w)+p*G[None]*w,0,255); x0,x1,y0,y1,d=826,918,278,303,352   # una mota de óxido encima de la última O parecía una tilde («SOLÓ»): se tapa con acero de al lado
    a=np.zeros((H,W),np.float32); a[y0+3:y1,x0+10:x1-10]=1; a=cv2.GaussianBlur(a,(0,0),3)[...,None]; s_=np.roll(o_,d,1); k=o_[y0+26:y0+60,x0:x1].mean((0,1))/s_[y0+26:y0+60,x0:x1].mean((0,1)); return np.clip(o_*(1-a)+s_*k*a,0,255)
def lamina(k,P):
    """la pared terminada, con su palabra"""
    o=O[k]; m=mascara(k); T=np.clip(baja(k,P)*detalle(k,P)*o['gan'],0,255); P2=limpia(k,P); dx,dy,s=o['rel']; sh=lambda x,y: cv2.warpAffine(m,np.float32([[1,0,x],[0,1,y]]),(W,H)); som=np.clip(m-sh(dx,dy),0,1); som=np.maximum(som,bl(som,max(.8,dx*.5))*1.3); T=T*(1-np.clip(som,0,1)[...,None]*(1-s)*1.5)
    luz=np.clip(m-sh(-max(1.2,dx*.45),-max(1,dy*.45)),0,1); T=T+np.clip(luz,0,1)[...,None]*(255-T)*(.26 if dx>3 else .10); ca=np.clip(sh(-1.6,-1.2)-m,0,1)[...,None]; Q=P2.astype(np.float32); Q=Q*(1-ca*.10)
    return np.clip(Q*(1-m[...,None])+np.clip(T,0,255)*m[...,None],0,255),m
if __name__=='__main__':
    L=[]
    for k in O:
        P=cv2.imread(f'{B}plato_{k}.png'); R,m=lamina(k,P); cv2.imwrite(f'{B}lamina_{k}.png',R.astype(np.uint8)); np.save(f'{B}mas_{k}.npy',m.astype(np.float16)); L.append(R.astype(np.uint8))
    L.append(np.zeros_like(L[0])); cv2.imwrite(B+'t1.jpg',np.vstack([np.hstack(L[i:i+2]) for i in(0,2,4)]),[1,88])
