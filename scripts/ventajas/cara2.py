# cara2.py v : dónde está la cabeza de Alex en cada momento, sacado de los puntos de la cara → s/{v}_cara.json
import sys,json,numpy as np
v=sys.argv[1]; sys.argv=['x',v,'0','1']
import persona2 as p
L=np.load(f'a/{p.n}_lab.npz'); P,pts=L['P'],L['pts']; ok=~np.isnan(P[:,0,0]); x=(np.nanmin(P[:,:,0],1)+np.nanmax(P[:,:,0],1))/2; y=P[:,10,1]-.22*(P[:,152,1]-P[:,10,1]); X=lambda t:float(np.interp(t,pts[ok],x[ok])); Y=lambda t:float(np.interp(t,pts[ok],y[ok])); O=[]
for t in np.arange(0,p.D['dur'],.2):
    q=p.plan(float(t)); s=[(q[1],1)] if q[0]=='s' else [(q[1],1-q[3]),(q[2],q[3])]; O.append((round(float(t),2),round(sum(X(a+p.lag(a))*w for a,w in s),1),round(sum(Y(a+p.lag(a))*w for a,w in s),1)))
json.dump(O,open(f's/{v}_cara.json','w')); O=np.array(O); print(v,len(O),'x',np.percentile(O[:,1],(1,10,50,90,99)).round(),'y0',np.percentile(O[:,2],(2,98)).round())
