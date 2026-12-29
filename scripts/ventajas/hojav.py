# hojav.py v salida n [ini fin] : hoja de fotos de las escenas (sin pintar el vídeo), con n momentos repartidos
import sys,importlib,numpy as np
v,o,n=sys.argv[1],sys.argv[2],int(sys.argv[3]); r=[float(x) for x in sys.argv[4:]]; sys.argv=[sys.argv[0]]
m=importlib.import_module('e_'+v); V=next(x for x in vars(m).values() if type(x).__name__=='Video'); a,b=r if r else (0,V.dur)
from vid import hojas
hojas(V,[a+(k+.5)*(b-a)/n for k in range(n)],o,6,.25)
