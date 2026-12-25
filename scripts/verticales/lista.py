# lista.py anuncio segundo : fotogramas que hay que repintar (los de las transiciones y todo lo que venga después de ese segundo)
import json,sys
a,t=sys.argv[1],float(sys.argv[2]); A=json.load(open(a+'.json')); L=set(range(int(t*24),round(A['dur']*24)))
try: L|=set(json.load(open(a+'_tr.lst')))
except Exception: pass
print(','.join(map(str,sorted(L))))
