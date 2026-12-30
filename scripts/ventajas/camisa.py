# camisa.py gesto : (después de afina.py) deja la camisa limpia: sin micro, con los hombros enteros y sin el filo oscuro del fondo → mini/A_{gesto}.png
import sys,cv2,numpy as np
g=sys.argv[1]; T_=cv2.imread(f'mini/A_{g}.png',-1); C0=640; Q=T_[C0:]; I=Q[...,:3].astype(np.float32); a=Q[...,3].astype(np.float32)/255; H,W=a.shape
def G(x,s):
    if s<12: return cv2.GaussianBlur(x,(0,0),s)
    q=cv2.resize(x.astype(np.float32),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(q,(0,0),s/4),(x.shape[1],x.shape[0]),interpolation=cv2.INTER_LINEAR)
yy,xx=np.mgrid[0:H,0:W]; EL=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
# por gesto: dónde empieza la camisa, la línea del hombro izquierdo punto a punto y lo que tapaba el micro
D={'sonrisa':(745,[(376,748),(352,761),(329,773),(303,789),(281,797),(262,808),(241,821),(221,834),(201,851),(181,869),(168,883),(156,899),(147,914),(139,934),(130,957),(120,980),(110,1006),(101,1036),(95,1060),(91,1080)],[(128,936),(136,886),(180,862),(226,864),(266,888),(446,1080),(196,1080),(206,1006),(196,984),(160,966)]),
   'reojo':(712,[(402,757),(380,768),(362,777),(340,789),(318,800),(302,809),(280,827),(260,846),(240,863),(225,880),(211,899),(200,918),(191,938),(181,960),(171,981),(162,1002),(153,1026),(145,1050),(136,1080)],[(176,906),(196,880),(230,848),(266,858),(306,902),(448,1080),(222,1080),(210,1000),(196,954),(178,944)]),
   'asombro':(690,[(372,801),(357,819),(343,839),(330,861),(318,883),(306,906),(295,929),(285,953),(275,981),(266,1011),(258,1046),(252,1084)],[(256,905),(306,915),(436,1080),(236,1080)])}[g]
y0,L,Z=D; y0-=C0; L=[(x,y-C0) for x,y in L]; Z=[(x,y-C0) for x,y in Z]
M=np.zeros((H,W),np.uint8); cv2.fillPoly(M,[np.array(Z,np.int32)],255); M=M>0; k=8; x1=L[0][0]; m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(np.array(L+[(x1,H+40)],np.float32)*(1<<k)).astype(np.int32)],255,cv2.LINE_AA,k); izq=(xx<=x1)&(yy>L[0][1])
# brillo de la tela de al lado: lo que sea bastante más oscuro y llegue desde fuera es fondo pegado
l=G(I.mean(2),1.); den=(cv2.erode((a>.97).astype(np.uint8),np.ones((61,61)))*(l>165)*(~M)).astype(np.float32); loc=G(l*den,40)/np.maximum(G(den,40),1e-4); loc=np.where(G(den,40)>.003,loc,225)
osc=((a<.5)|((l<loc*.86)&(cv2.erode((a>.5).astype(np.uint8),np.ones((111,111)))==0)))&(yy>y0); osc=np.pad(osc,1,constant_values=False); osc[1:-1,0]=osc[1:-1,-1]=True; _,E=cv2.connectedComponents(osc.astype(np.uint8),connectivity=4); fuera=(E==E[H-4,0])[1:-1,1:-1]|(E==E[H-4,-1])[1:-1,1:-1]
S=((a>.5)&~fuera).astype(np.uint8); S=np.where(izq,(m>127).astype(np.uint8),S); S=np.pad(S,60,mode='edge'); S=cv2.morphologyEx(cv2.morphologyEx(S,cv2.MORPH_OPEN,EL(17)),cv2.MORPH_CLOSE,EL(75))[60:-60,60:-60]
s=(G(S.astype(np.float32),5)>.5).astype(np.float32); s=np.where(izq,m/255.,G(s,1.1)); s=G(s.astype(np.float32),.7); v=((yy-y0)/45.).clip(0,1); A=a*(1-v)+s*v
# tela nueva donde estaba el micro o el fondo: sale de la tela limpia de alrededor
malo=(M|((l<loc*.88)&(cv2.erode((A>.5).astype(np.uint8),np.ones((41,41)))==0))|((A>.02)&(a<.98)))&(yy>y0+6); malo=cv2.dilate(malo.astype(np.uint8),EL(9))>0; malo&=(yy>y0+6)
bueno=(a>.98)&~malo&(l>loc*.86)&(yy>y0-30); est=I.copy(); hecho=bueno.copy(); q=bueno.astype(np.float32)
for r in (3,6,12,24,48,96,160): B=G(I*q[...,None],r); b=G(q,r); ok=(~hecho)&(b>.02); est[ok]=(B/np.maximum(b,1e-4)[...,None])[ok]; hecho|=ok
for _ in range(80): t=G(est,5); est[malo]=t[malo]
rn=np.random.default_rng(3); n=G(rn.normal(0,1,(H,W)).astype(np.float32),26); est+=(n/n.std()*2.4+G(rn.normal(0,1,(H,W)).astype(np.float32),.8)*2.)[...,None]; w=np.maximum(G(malo.astype(np.float32),3.),malo*1.)[...,None]; I=I*(1-w)+est*w
T_[C0:]=np.dstack([I.clip(0,255),A.clip(0,1)*255]).astype(np.uint8); cv2.imwrite(f'mini/A_{g}.png',T_)
