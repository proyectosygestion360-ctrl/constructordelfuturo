# junta.py salida ancho img1 img2 … : pone varias imágenes una al lado de otra para mirarlas
import cv2,sys,numpy as np
w=int(sys.argv[2]); L=[]
for f in sys.argv[3:]:
    im=cv2.imread(f); im=cv2.resize(im,(w,int(w*im.shape[0]/im.shape[1])),interpolation=cv2.INTER_AREA); L.append(im)
h=min(i.shape[0] for i in L); cv2.imwrite(sys.argv[1],np.hstack([i[:h] for i in L]),[1,90])
