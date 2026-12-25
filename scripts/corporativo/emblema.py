# contornos de las 4 barras del emblema, suavizados, en coordenadas -0.5..0.5 (y hacia arriba)
import cv2, numpy as np, json
from PIL import Image
im=np.asarray(Image.open('REPO/img/emblema.png').convert('RGBA')); a=im[...,3]; a=cv2.resize(a,(2048,2048),interpolation=cv2.INTER_CUBIC); a=cv2.GaussianBlur(a,(0,0),2)
cs,_=cv2.findContours((a>127).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cs=[c for c in cs if cv2.contourArea(c)>2000]; r=[]
for c in sorted(cs,key=lambda c:-cv2.contourArea(c)):
    p=cv2.approxPolyDP(c,1.3,True)[:,0,:].astype(float); r.append([[x/2048-.5,.5-y/2048] for x,y in p]); print(len(p),cv2.contourArea(c),p.min(0),p.max(0))
json.dump(r,open('emblema.json','w'))
