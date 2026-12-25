# hoja.py clip salida t0 t1 n cols ancho : hoja de fotogramas con el segundo escrito
import cv2,sys,numpy as np
f,s,a,b,n,c,w=sys.argv[1:8]; a,b,n,c,w=float(a),float(b),int(n),int(c),int(w); v=cv2.VideoCapture(f); fps=v.get(5); T=[]
while True:
    ok,im=v.read()
    if not ok: break
    T.append(im)
L=[]
for t in np.linspace(a,b,n):
    im=T[min(len(T)-1,int(round(t*fps)))]; im=cv2.resize(im,(w,int(w*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA); cv2.rectangle(im,(0,0),(78,30),(0,0,0),-1); cv2.putText(im,'%.2f'%t,(6,22),0,.62,(255,255,255),1,16); L.append(im)
while len(L)%c: L.append(np.zeros_like(L[0]))
cv2.imwrite(s,np.vstack([np.hstack(L[i:i+c]) for i in range(0,len(L),c)]),[1,90])
g=[cv2.resize(x,(90,160)).astype(np.float32) for x in T]; d=[np.abs(g[i]-g[i-1]).mean() for i in range(1,len(g))]; print('cortes',[round((i+1)/fps,2) for i,x in enumerate(d) if x>26])
