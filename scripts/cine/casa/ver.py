# ver.py carpeta salida ancho columnas segundos… : junta cuadros sueltos
import sys,cv2,numpy as np
d,o,w,c=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); L=[]
for t in sys.argv[5:]:
    im=cv2.imread(f'{d}/{round(float(t)*24):05d}.jpg')
    if im is None: im=np.zeros((1080,1920,3),np.uint8)
    im=cv2.resize(im,(w,round(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_AREA); cv2.putText(im,t,(8,24),0,.62,(0,0,0),4,16); cv2.putText(im,t,(8,24),0,.62,(255,255,255),1,16); L.append(im)
while len(L)%c: L.append(np.zeros_like(L[0]))
cv2.imwrite(o,np.vstack([np.hstack(L[i:i+c]) for i in range(0,len(L),c)]),[1,88])
