# afina.py gesto foto : del recorte profesional a la portada: borde un pelín hacia dentro, sin color del fondo pegado al pelo, y luz de estudio (menos rojo, más contraste y nitidez) → mini/A_{gesto}.png
import sys,cv2,numpy as np
g,f=sys.argv[1:3]; Q=cv2.imread(f'mini/hf/r_{g}.png',-1); al=Q[...,3].astype(np.float32)/255; I=cv2.imread(f).astype(np.float32); G=lambda x,s:cv2.GaussianBlur(x,(0,0),s); H,W=al.shape
al=((G(al,.8)-.20)/.72).clip(0,1); k,l,s,_=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8)); al*=cv2.dilate((l==1+int(np.argmax(s[1:,4]))).astype(np.uint8),np.ones((9,9)))
GAF={'reojo':([(465.6,348.5),(487,342.6),(509,335.9),(524,332),(524,425),(490,423),(483.6,407),(481,388),(479.5,369.6),(474,362),(465.6,357.8)],[(436,318),(506,318),(509,330),(508.5,336),(487,342.5),(465.4,348.4),(436,356)]),'asombro':([(628.6,345.4),(658.6,339),(674,335.4),(674,400),(648,400),(643.8,381),(640.6,368),(637,361),(628.6,356.8)],[(604,318),(650,318),(655,337),(658,339),(628.4,345.2),(604,350)])}.get(g)
pm=lambda P: G(cv2.fillPoly(np.zeros((H,W),np.uint8),[np.round(np.array(P)*256).astype(np.int32)],255,cv2.LINE_AA,8).astype(np.float32)/255,.6) if P else np.zeros((H,W),np.float32)
gaf,no=(pm(GAF[0]),pm(GAF[1])) if GAF else (pm(None),pm(None)); al=np.maximum(al*(1-no),gaf)
seg=cv2.erode((al>.97).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)))>0; est=I.copy(); hecho=seg.copy(); q=seg.astype(np.float32)
for r in (3,6,12,24,48): a=G(I*q[...,None],r); b=G(q,r); ok=(~hecho)&(b>.03); est[ok]=(a/np.maximum(b,1e-4)[...,None])[ok]; hecho|=ok
w=(1-G(seg.astype(np.float32),3.)).clip(0,1)[...,None]; cru=I.mean(2,keepdims=True)/np.maximum(est.mean(2,keepdims=True),8); piel=((190-est.mean(2,keepdims=True))/25.).clip(0,1); w=w*(1-piel*(1-((cru-.50)/.30).clip(0,1))); lum=cru.clip(.55,1.25); w=w*(1-gaf[...,None]); X=I*(1-w)+est*(lum*.6+.4)*w
L=cv2.cvtColor((X/255).clip(0,1).astype(np.float32),cv2.COLOR_BGR2LAB); L[...,1]*=.78; L[...,2]=L[...,2]*.95+1.5; l=L[...,0]/100; l=l+.07*np.sin(np.pi*l)*(1-l)*1.6-.03*(1-l)**3; L[...,0]=(l*100).clip(0,100); X=cv2.cvtColor(L,cv2.COLOR_LAB2BGR)*255; X=X+(X-G(X,1.5))*.6+(X-G(X,18))*.12
cv2.imwrite(f'mini/A_{g}.png',np.dstack([X.clip(0,255),al*255]).astype(np.uint8)); ys,xs=np.where(al>.6); print(g,'arriba',ys.min(),'centro',int(np.median(xs[ys<ys.min()+120])))
