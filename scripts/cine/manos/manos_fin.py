# manos_fin.py : las dos manos. Llegan despacio, chocan en la palmada (18,75) y luego suben para dejar sitio a la marca.
import cv2,numpy as np
from relevo import cuadro,OW,OH,FPS,nitido
from scipy.interpolate import PchipInterpolator as Pch
sua=lambda x:(lambda x:x*x*x*(x*(6*x-15)+10))(float(min(1.,max(0.,x))))
RE=Pch([17.0,17.2,18.2,18.75,18.75+3/24,18.75+27/24,22.6,25.5,31],[0,.0,17.5,27.0,30.0,54.0,96,112,118.5]) # segundo de la película → cuadro del plano
def mano(t):
    s=float(RE(t)); I=cuadro('H6',s); q=t-18.75; z=1.02+.02*sua((t-17.2)/1.5)+(.030*np.exp(-q*5.5) if q>0 else 0)+.012*min(1,max(0,q)/3); sube=sua((t-21.75)/1.05); z*=1-.055*sube; ty=-292*sube; qx=4.5*np.exp(-q*9)*np.sin(q*70) if q>0 else 0; e=1.5*z
    M=np.float32([[e,0,OW/2-640*e+qx],[0,e,OH/2-360*e+ty]]); o=nitido(cv2.warpAffine(I,M,(OW,OH),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT_101)); y1=OH/2+360*e+ty; Y=np.arange(OH,dtype=np.float32)[:,None,None]
    b=np.clip((Y-(y1-300*sube-40*(1-sube)-(1-sube)*900*0))/(330 if sube>0 else 1e6),0,1)*sube; b=b*b*(3-2*b); o=o*(1-b)+np.float32((9,12,15))*b
    v=1-.30*sua((t-18.9)/.5)*np.clip((Y-760)/260,0,1)*(1-sube); return np.clip(o*1.04*v,0,255)
