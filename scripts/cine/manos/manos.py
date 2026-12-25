# manos.py f0 f1 [carpeta] | hoja.jpg s1,s2,… : «Las manos» entera. Cinco oficios escriben una frase, la frase hace una casa y la casa acaba en un apretón de manos.
import sys,os,cv2,numpy as np
from relevo import relevo,FPS,OW,OH
from casa5 import casa,FIN,AB
from manos_fin import mano
B=os.path.dirname(os.path.abspath(__file__))+'/'
def grano(o,f): r=np.random.default_rng(f).normal(0,2.0,(OH,OW)).astype(np.float32); return o+cv2.GaussianBlur(r,(0,0),.6)[...,None]*1.4
def imagen(t): return relevo(t) if t<12.5 else casa(t) if t<AB+.70 else mano(t)
def cuadro(f):
    t=f/FPS; o=grano(imagen(t),f)
    if t>FIN-.5: o=o*1.
    p=f'{B}l_manos/{f:05d}.png'; L=cv2.imread(p,cv2.IMREAD_UNCHANGED) if os.path.exists(p) else None
    if L is not None and L[...,3].any(): a=L[...,3:].astype(np.float32)/255; o=o*(1-a)+L[...,:3].astype(np.float32)*a
    return np.clip(o,0,255).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1].endswith('.jpg'):
        L=[float(x) for x in sys.argv[2].split(',')]; R=[cv2.resize(cuadro(round(t*FPS)),(960,540),interpolation=cv2.INTER_AREA) for t in L]
        while len(R)%2: R.append(np.zeros_like(R[0]))
        cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[i:i+2]) for i in range(0,len(R),2)]),[1,90])
    else:
        C=sys.argv[3] if len(sys.argv)>3 else B+'b_manos'; os.makedirs(C,exist_ok=True)
        for f in range(int(sys.argv[1]),int(sys.argv[2])): cv2.imwrite(f'{C}/{f:05d}.jpg',cuadro(f),[1,95])
        print('listo',sys.argv[1:3])
