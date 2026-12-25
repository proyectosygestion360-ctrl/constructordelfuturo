# candados.py : la cartera con sus tres candados. Cada pregunta abre el suyo: el cuerpo baja, una pata queda suelta y la luz se va con él.
import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
G=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s); I0=cv2.imread('../port/img/5b.png').astype(np.float32)/255; H,W=I0.shape[:2]; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
BAJA=56
K=[dict(p=[(612,1398),(640,1396),(700,1398),(830,1405),(884,1408),(892,1417),(891,1440),(879,1676),(871,1684),(760,1684),(628,1678),(607,1674),(603,1666),(610,1420)],a=(612,1396),b=(890,1409),t=-.035,suelta=(642,694),c=(752,1541),n=(762,1462,0.)),
   dict(p=[(905,1411),(932,1410),(1060,1404),(1167,1401),(1175,1410),(1179,1669),(1172,1676),(948,1689),(913,1683),(907,1670),(900,1424)],a=(903,1411),b=(1174,1402),t=0.,suelta=(924,980),c=(1040,1544),n=(1060,1466,-1.)),
   dict(p=[(1177,1404),(1210,1402),(1422,1377),(1429,1386),(1451,1632),(1445,1641),(1236,1669),(1222,1666),(1206,1650),(1184,1500)],a=(1178,1405),b=(1426,1377),t=.105,suelta=(1200,1246),c=(1322,1522),n=(1332,1444,-6.))]
def mask(p,s=1.1): m=np.zeros((H*2,W*2),np.uint8); cv2.fillPoly(m,[np.int32(np.array(p)*2)],255,cv2.LINE_AA); return G(cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255,s)
def abre(I,k,h=BAJA,prot=None):
    q=K[k]; (xa,ya),(xb,yb)=q['a'],q['b']; m=mask(q['p'],.9); cuerpo=I.copy()
    y0=ya+(xx-xa)*(yb-ya)/(xb-xa)-7.; d=yy-y0; zona=((d>=0)&(d<h+22)&(xx>xa-14)&(xx<xb+14)).astype(np.float32)
    if prot is not None: zona=zona*(1-np.clip(prot*1.6,0,1))
    esp=cv2.remap(I,xx-2*q['t']*d,2*y0-yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)          # las patas siguen hacia abajo
    s0,s1=q['suelta']; cx=(s0+s1)/2+q['t']*d; r=(s1-s0)/2; fin=h-24                                       # la pata corta acaba en el aire
    cuero=cv2.remap(I,xx+(s1-s0)*1.28,2*y0-yy,cv2.INTER_LINEAR); punta=np.clip(fin-r*.34*(np.abs(xx-cx)/r)**2.2-d+.5,0,1); en=sm((r+9-np.abs(xx-cx))/9)
    esp=esp*(1-(en*(1-punta))[...,None])+cuero*.88*(en*(1-punta))[...,None]
    bor=en*np.exp(-((d-(fin-r*.34*(np.abs(xx-cx)/r)**2.2))/5.)**2)*punta; esp=esp*(1-.55*bor[...,None])                    # canto de la punta
    esp*=(1-.30*sm((d-h*.35)/(h*.65)))[...,None]                                                     # se oscurece junto al candado
    z=G(zona,.8)[...,None]; o=I*(1-z)+esp*z
    # lo que tapaba el cuerpo por los lados: cuero en sombra
    M=np.float32([[1,0,q['t']*h],[0,1,h]]); mv=lambda x:cv2.warpAffine(x,M,(W,H),flags=cv2.INTER_LINEAR); m2=mv(m); hue=np.clip(m-m2,0,1)*(1-zona)
    o=o*(1-hue[...,None])+np.float32([.012,.016,.030])*hue[...,None]*1.
    so=G(mv(m),16); o*=(1-.42*np.clip(so-m2,0,1))[...,None]
    return o*(1-m2[...,None])+mv(cuerpo)*m2[...,None],m2
F=ImageFont.truetype('it.ttf',118)
def graba(I,k,h):
    x,y,g=K[k]['n']; x+=K[k]['t']*h; y+=h; T=Image.new('L',(400,400),0); ImageDraw.Draw(T).text((200,200),str(k+1),font=F,fill=255,anchor='mm'); T=np.asarray(T.rotate(-g,resample=Image.BICUBIC),np.float32)/255
    T=cv2.resize(T,(200,200),interpolation=cv2.INTER_AREA); m=np.zeros((H,W),np.float32); X,Y=int(x)-100,int(y)-100; m[Y:Y+200,X:X+200]=T; m=G(m,.6)
    s=lambda dx,dy:cv2.warpAffine(m,np.float32([[1,0,dx],[0,1,dy]]),(W,H)); osc=np.clip(m-s(2.6,3.2)*.0,0,1); som=np.clip(m-s(3.,3.6),0,1); bri=np.clip(s(1.5,1.9)-m,0,1)
    return I*(1-.62*osc-.22*som)[...,None]+I*(bri*.85)[...,None]+bri[...,None]*np.float32([.02,.05,.07])
def luz(I,foco,amb=.17):
    a=np.zeros((H,W),np.float32)
    for k,f in foco:
        x,y=K[k]['c']; a=np.maximum(a,f*np.exp(-(np.maximum(0,np.hypot((xx-x)/1.0,(yy-y+20)/1.28)-120)/165)**2))
    g=I@np.float32([.114,.587,.299]); frio=(I*.55+g[...,None]*np.float32([.50,.44,.40])); l=(amb+(1-amb)*a)[...,None]; return (frio*(1-a[...,None])+I*np.float32([.93,1.0,1.07])*a[...,None])*l*1.10
def recorte(I,cx,y0,z): w,h=1080/z,1350/z; M=np.float32([[z,0,-(cx-w/2)*z],[0,z,-y0*z]]); o=cv2.warpAffine(I,M,(1080,1350),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE); return cv2.addWeighted(o,1.45,G(o,1.7),-.45,0)
def metal(k): # cadena y arcos de los candados: lo que pasa por delante del título
    h=cv2.cvtColor(I0,cv2.COLOR_BGR2HSV); gris=sm((.40-h[...,1])/.14)*sm((h[...,2]-.10)/.10); am=((h[...,0]>34)&(h[...,0]<56)&(h[...,1]>.62)&(h[...,2]>.30)).astype(np.float32); m=np.maximum(gris,am)
    q=(m>.35).astype(np.uint8); q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(13,13))); q=cv2.morphologyEx(q,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(5,5))); q[:1212,945:1104]=0; q[1130:1300,960:1130]=np.maximum(q[1130:1300,960:1130],(am>.5)[1130:1300,960:1130]); n,l,s,_=cv2.connectedComponentsWithStats(q); r=np.zeros_like(q)
    for i in range(1,n):
        if s[i,4]>2600: r[l==i]=1
    return G(r.astype(np.float32),1.0)
def sal(n,o,s): cv2.imwrite(n,np.clip(o*255+np.random.default_rng(s).normal(0,1.1,o.shape[:2])[...,None],0,255).astype(np.uint8))
if __name__=='__main__':
    A=I0.copy(); Q=[]
    mov=[]
    for k in range(3):
        A,m2=abre(A,k,prot=np.maximum.reduce(mov+[mask(K[j]['p'],.9) for j in range(k+1,3)]) if k or 1 else None); mov.append(m2); B=A
        for j in range(3): B=graba(B,j,BAJA if j<=k else 0)
        Q.append(B)
    for k in range(3): x,y=K[k]['c']; sal(f'r/a{k+2}.png',recorte(luz(Q[k],[(k,1.)]),x+4,782,1.18),k)
    mt=metal(0)
    for k in range(3):
        x,_=K[k]['c']; o=cv2.imread(f'r/a{k+2}.png'); m=recorte(np.repeat(mt[...,None],3,2),x+4,782,1.18)[...,0]; m=np.clip(m,0,1)*sm((np.arange(1350)[:,None]-438)/16)*(np.arange(1350)[:,None]<600); cv2.imwrite(f'r/fa{k+2}.png',np.dstack([o,(m*255).astype(np.uint8)]))
    sal('r/a5.png',recorte(luz(Q[2],[(0,.95),(1,1.),(2,.95)],.52),912+2,-114/(1080/1824*1.08)*-1*1.0+0,1080/1824*1.08),9)
    sal('r/abiertos.png',cv2.resize(Q[2][1130:1770,560:1480],(1380,960),interpolation=cv2.INTER_LANCZOS4),1)
