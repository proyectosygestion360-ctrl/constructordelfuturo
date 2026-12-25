# voz.py : las frases de Alex, cortadas de su vídeo público de la web (alexv/voz_limpia.wav) y pegadas sin muletillas. Imprime cuánto dura cada una y dónde cae cada palabra
import sys,json; sys.path.insert(0,'../cine')
from son import *
A=lee('../alexv/voz_limpia.wav',1)
W=dict( # nombre: [(desde, hasta, palabras con su segundo)] · cortes en los valles de la voz
 peon=[(16.22,17.03,'Empecé 16.24|de 16.66|peón. 16.78')],
 banitos=[(18.71,19.55,'Después 18.74|empecé 19.16'),(19.99,21.06,'reformas 20.02|de 20.38|bañitos… 20.46')],
 sonvida=[(21.08,21.57,'hasta 21.11|hacer 21.34'),(21.94,22.33,'casas 21.97'),(22.485,23.58,'de 22.49|alto 22.55|standing 22.74|en 23.06|Son 23.14|Vida. 23.33')],
 caido=[(11.31,12.40,'Me 11.35|he 11.43|caído 11.53|dos 11.74|veces. 11.89')],
 separados=[(28.265,30.28,'Hemos 28.27|estado 28.46|siempre 28.68|separados, 28.98|como 29.40|competencia. 29.62')],
 odio=[(44.36,45.33,'Esa 44.40|palabra 44.54|yo 44.82|la 44.92|odio. 45.02')],
 idea=[(54.18,54.65,'Cuando 54.21'),(54.72,55.41,'esta 54.80|idea 55.00'),(55.46,55.93,'empezó 55.50'),(56.585,57.72,'a 56.60|darme 56.67|vueltas 56.86|en 57.10|la 57.18|cabeza… 57.28')],
 unidos=[(34.17,35.10,'Si 34.22|estamos 34.32|unidos… 34.58'),(36.04,37.36,'nos 36.08|cambian 36.26|las 36.72|papeletas. 36.86')],
 invito=[(63.61,64.43,'Así 63.64|que 63.82|te 63.92|invito. 64.00')],
 juntandonos=[(50.53,50.88,'¿Cómo? 50.55'),(50.97,51.70,'Juntándonos. 51.02')])
def niv(a,b): x=A[int(a*SR):int(b*SR)]; return round(db(x),0)
P={}
for n,T in W.items():
    o=np.zeros((0,1)); pal=[]
    for i,(a,b,t) in enumerate(T):
        y=fund(A[int(a*SR):int(b*SR)].copy(),.012,.03); t0=len(o)/SR+(.03 if i else 0)
        if i: o=np.r_[o,np.zeros((int(.03*SR),1))]
        o=np.r_[o,y]; pal+=[(w.split()[0],round(t0+float(w.split()[1])-a,3)) for w in t.split('|')]
        print(n,a,b,'bordes',niv(a-.06,a-.01),niv(a,a+.04),'|',niv(b-.04,b),niv(b+.01,b+.06))
    guarda(f'voz/{n}.wav',np.repeat(o,2,1)/np.abs(o).max()*.8); P[n]=dict(dur=round(len(o)/SR,3),pal=pal)
json.dump(P,open('voz/voz.json','w'),ensure_ascii=False,indent=0); print({n:p['dur'] for n,p in P.items()})
