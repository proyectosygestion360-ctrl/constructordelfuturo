# prueba.sh anuncio segundos… : pinta unos fotogramas sueltos en pr/ y los junta
a=$1; shift; L=$(python3 -c "import sys;print(','.join(str(round(float(x)*24)) for x in sys.argv[1:]))" "$@"); mkdir -p pr_$a; node ad.cjs $a pr_$a 0 0 $L; ../b3d/bin/python - $a "$@" <<'P'
import cv2,sys,numpy as np
a=sys.argv[1]; L=[]
for t in sys.argv[2:]:
    im=cv2.imread(f'pr_{a}/{round(float(t)*24):05d}.jpg'); im=cv2.resize(im,(268,476),interpolation=cv2.INTER_AREA); cv2.putText(im,t,(8,24),0,.66,(0,0,255),2,16); L.append(im)
while len(L)%7: L.append(np.zeros_like(L[0]))
cv2.imwrite(f'z_q_{a}.jpg',np.vstack([np.hstack(L[i:i+7]) for i in range(0,len(L),7)]),[1,88])
P
