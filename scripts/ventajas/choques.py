import sys,importlib
sys.argv,VV=[sys.argv[0]],sys.argv[1:]
for v in VV:
    m=importlib.import_module('e_'+v); V=next(x for x in vars(m).values() if type(x).__name__=='Video'); T,F=V.tit,V.fin
    print(v,'título',round(T['a']-.3,2),'→',round(T['b']+.2,2),'| cámaras cerca:',[(round(q[0],2),q[1],q[2] if len(q)>2 else .8) for q in V.modos if T['a']-1.2<q[0]<T['b']+1.2],'| escenas:',[(round(e['a'],2),round(e['b'],2),e['f']) for e in V.esc if T['a']-1<e['b'] and e['a']<T['b']+1.2],'| cierre',round(F['a']-.1,2),[(round(q[0],2),q[1]) for q in V.modos if q[0]>F['a']-1.2],flush=True)
