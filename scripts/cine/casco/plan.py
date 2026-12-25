# plan.py : qué dice Alex, en qué segundo y cómo se lee. De aquí salen los textos y la mezcla.
import json
D=json.load(open('voz/voz.json')); TM=.25
D['club']=dict(dur=.83,pal=[['El',.02],['Club',.07],['del',.21],['Constructor',.31]]); D['dentro']=dict(dur=.60,pal=[['Te',.03],['veo',.15],['dentro.',.29]])
VOZ=[('caido',.42),('peon',2.74),('banitos',4.28),('sonvida',6.95),('separados',16.62+TM),('odio',19.32+TM),('idea',21.24+TM),('unidos',26.52+TM),('club',29.92+TM),('invito',31.55+TM),('dentro',34.52+TM)]
G=dict(VOZ); w=lambda k,i,j,cl=():[[p,round(G[k]+t,3),int(n in cl)] for n,(p,t) in enumerate(D[k]['pal'])][i:j]
s=lambda W,z,**k:dict(a=W[0][1]-.07,z=z,w=W,**k)
S=[s(w('caido',0,5,(3,4)),2.52,fs=126,y=872),s(w('peon',0,3,(2,)),4.02),s(w('banitos',0,5,(4,)),6.55),
 s(w('sonvida',0,6,(4,5)),G['sonvida']+1.45),s(w('sonvida',6,9,(7,8)),9.55),
 s(w('separados',0,4,(3,)),G['separados']+1.07),s(w('separados',4,6,(5,)),19.30),s(w('odio',0,5,(4,)),21.20),
 s(w('idea',0,3),G['idea']+1.18),s(w('idea',3,7,(6,)),G['idea']+2.17),s(w('idea',7,10),24.85),
 s(w('unidos',0,3,(2,)),G['unidos']+.93),s(w('unidos',3,7,(6,)),29.35),s(w('invito',0,4,(2,3)),33.75,y=848,fs=72),s(w('dentro',0,3,(0,1,2)),99,y=848,fs=72)]
P=dict(s=S,al=[1.92,3.86],g=[dict(t='Una.',a=11.17,z=11.96,x=985,y=590,fs=330),dict(t='Y dos.',a=12.36,z=14.9,x=1640,y=424,fs=152,k=1)],ti=[['Así',29.42,0],['empezó',29.54,0],['en',29.70,0],['Mallorca',29.78,1]],ma=w('club',0,4),cr=32.82)
if __name__=='__main__': json.dump(P,open('letra.json','w'),ensure_ascii=False); print([(round(x['a'],2),round(x['z'],2),' '.join(q[0] for q in x['w'])) for x in S]); print(P['ma'])
