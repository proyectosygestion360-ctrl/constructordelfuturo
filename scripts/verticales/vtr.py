# vtr.py anuncio salida ancho : hoja con los fotogramas de cada transición (una fila por cambio)
import json,cv2,sys,numpy as np
a,s,w=sys.argv[1],sys.argv[2],int(sys.argv[3]); A=json.load(open(a+'.json')); F=[]; C=int(sys.argv[4]) if len(sys.argv)>4 else 10; sel=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else range(len(A['tr']))
for T in [A['tr'][i] for i in sel]:
    c=round(T['t']*24); n=T.get('n',12); a0=c-round(n*T.get('antes',.5))-1; ix=np.linspace(a0,a0+n+1,C).round().astype(int); L=[]
    for i in ix:
        im=cv2.imread(f"{A['b']}{i:05d}.jpg"); im=cv2.resize(im,(w,int(w*16/9)),interpolation=cv2.INTER_AREA); cv2.putText(im,str(i),(6,22),0,.6,(0,0,255),2,16); L.append(im)
    F.append(np.hstack(L))
cv2.imwrite(s,np.vstack(F),[1,86])
