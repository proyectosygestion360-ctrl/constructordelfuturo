# mapa.py : siluetas de Baleares, Mallorca, España y vecinos a partir de Natural Earth (dominio público) → mapa/mapas.json (polígonos en km, y hacia abajo)
import json,math
D=json.load(open('mapa/pk/package/countries-10m.json')); T=D['transform']; S,O=T['scale'],T['translate']; A=[]
for a in D['arcs']:
    x=y=0; q=[]
    for dx,dy in a: x+=dx; y+=dy; q.append((x*S[0]+O[0],y*S[1]+O[1]))
    A.append(q)
def anillo(r):
    o=[]
    for i in r: p=A[i] if i>=0 else A[~i][::-1]; o+=p if not o else p[1:]
    return o
P={}
for g in D['objects']['countries']['geometries']:
    n=g['properties']['name']
    if n in('Spain','Portugal','France','Andorra'):
        P[n]=[anillo(p[0]) for p in ([g['arcs']] if g['type']=='Polygon' else g['arcs'])]
def km(lon,lat,lat0=40.): return (lon*111.32*math.cos(math.radians(lat0)),-lat*110.57)
def area(p): return abs(sum(p[i][0]*p[i-1][1]-p[i-1][0]*p[i][1] for i in range(len(p))))/2
def caja(p): xs=[q[0] for q in p]; ys=[q[1] for q in p]; return min(xs),min(ys),max(xs),max(ys)
E=P['Spain']; bal=[p for p in E if caja(p)[0]>1.1 and 38.5<caja(p)[1]<40.2 and area(p)>1e-4]; pen=max(E,key=area)
o=dict(baleares=[[km(*q,39.5) for q in p] for p in sorted(bal,key=area,reverse=True)],peninsula=[km(*q) for q in pen],baleares40=[[km(*q) for q in p] for p in sorted(bal,key=area,reverse=True)],portugal=[km(*q) for q in max(P['Portugal'],key=area)],francia=[km(*q) for q in max(P['France'],key=area)])
C=dict(Palma=(2.65,39.57),Barcelona=(2.17,41.39),Valencia=(-.376,39.47),Madrid=(-3.70,40.42),Salamanca=(-5.66,40.97),Sevilla=(-5.98,37.39),Malaga=(-4.42,36.72),Bilbao=(-2.93,43.26),Zaragoza=(-.88,41.65),Alicante=(-.49,38.35),Murcia=(-1.13,37.99),Coruna=(-8.41,43.36),Valladolid=(-4.72,41.65),Granada=(-3.60,37.18),Oviedo=(-5.85,43.36),Caceres=(-6.37,39.47),Ibiza=(1.43,38.91),Mahon=(4.26,39.89))
o['ciudades40']={k:km(*v) for k,v in C.items()}
M=dict(Palma=(2.65,39.57),Manacor=(3.21,39.57),Inca=(2.91,39.72),Alcudia=(3.12,39.85),Soller=(2.715,39.767),Llucmajor=(2.89,39.49),Calvia=(2.50,39.57),Felanitx=(3.148,39.47),Santanyi=(3.127,39.355),Arta=(3.35,39.695),Pollenca=(3.016,39.877),Andratx=(2.42,39.575),Campos=(3.018,39.43),Sineu=(3.01,39.644))
o['pueblos']={k:km(*v,39.5) for k,v in M.items()}
json.dump(o,open('mapa/mapas.json','w')); print({k:(len(v) if not isinstance(v,dict) else len(v)) for k,v in o.items()},[len(p) for p in o['baleares']],[round(area(p)) for p in o['baleares']])
