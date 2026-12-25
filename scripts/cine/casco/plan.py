# plan.py : qué dice Alex (su voz clonada, en v4), en qué segundo y cómo se lee. La voz va entera: solo se mueven los silencios entre frases. De aquí salen los textos y la mezcla.
import json
# cada frase: trozo de la toma (de silencio a silencio) y segundo de la película en que cae su comienzo
TOMA=[('caido',0.,1.90,.26),('peon',2.02,4.36,2.50),('banitos',4.46,6.84,4.71),('sonvida',6.85,9.90,7.32),('una',10.54,11.90,11.12),('dos',12.26,13.80,12.34),('separados',14.28,17.60,16.17),('odio',17.78,20.70,19.64),
 ('idea',21.06,24.60,22.40),('juntamos',24.70,26.50,25.42),('unidos',27.14,30.20,27.30),('nacio',30.32,33.30,30.14),('oficio',33.54,34.66,33.10),('invito',34.70,35.70,34.18),('gratis',35.76,36.76,35.18),('web',36.80,39.12,36.16)]
P0='Me .10|he .20|caído .32|*dos .84|*veces. 1.04||Soy 2.16|*Alex. 2.40|Empecé 3.12|de 3.52|*peón. 3.68||Después, 4.752|reformas 5.44|de 5.84|*bañitos… 5.92||hasta 6.96|hacer 7.28|casas 7.52|de 7.88|*alto 8.0|*standing 8.24|en 8.68|*Son 8.80|*Vida. 8.96||Una. 10.72||Y 12.40|dos. 12.48||Hemos 14.389|estado 14.64|siempre 14.96|*separados, 15.28|como 16.08|*competencia. 16.40||Esa 17.92|palabra… 18.16|yo 19.12|la 19.28|*odio. 19.44||Hasta 21.20|que 21.52|una 21.68|*idea 21.84|empezó 22.16|a 22.453|darme 22.52|*vueltas 22.84|en 23.24|la 23.32|cabeza. 23.44||¿Y 24.853|si 24.92|nos 25.04|*juntamos? 25.24||Si 27.30|estamos 27.44|*unidos, 27.76|nos 28.32|cambian 28.56|las 28.88|*papeletas. 29.0||Así 30.48|nació 30.72|El 31.28|Club 31.52|del 31.76|Constructor. 31.92||¿Eres 33.68|del 33.92|oficio? 34.08||*Te 34.853|*invito. 34.96||Entra 35.92|gratis. 36.52||el 36.96|club 37.2|del 37.36|constructor 37.84|punto 38.24|org 38.72'
W={}
for (k,a,b,t),fr in zip(TOMA,P0.split('||')): W[k]=[[p.rsplit(' ',1)[0].lstrip('*'),round(float(p.rsplit(' ',1)[1])-a+t,3),int(p[0]=='*')] for p in fr.split('|')]
w=lambda k,i=0,j=None:W[k][i:j]; s=lambda q,z,**o:dict(a=q[0][1]-.07,z=z,w=q,**o)
S=[s(w('caido'),2.36,fs=126,y=872),s(w('peon'),4.50),s(w('banitos'),7.10),s(w('sonvida',0,6),W['sonvida'][6][1]-.07),s(w('sonvida',6),10.05),
 s(w('separados',0,4),W['separados'][4][1]-.07),s(w('separados',4),19.45),s(w('odio'),21.95),s(w('idea',0,4),W['idea'][4][1]-.07),s(w('idea',4,8),W['idea'][8][1]-.07),s(w('idea',8),25.36),s(w('juntamos'),26.95,fs=104,y=884),
 s(w('unidos',0,3),W['unidos'][3][1]-.07),s(w('unidos',3),30.02)]
CT=dict(a=32.98,q=w('oficio')+w('invito'),h=w('gratis'),u=36.18)
P=dict(s=S,al=[2.58,4.44],re=15.05,g=[dict(t='Una.',a=W['una'][0][1]-.10,z=11.90,x=985,y=590,fs=330),dict(t='Y dos.',a=W['dos'][0][1]-.07,z=14.6,x=1640,y=424,fs=152,k=1)],ti=w('nacio',0,2),ma=[[p.strip('.'),t,0] for p,t,_ in w('nacio',2)],tz=32.78,ct=CT)
if __name__=='__main__': json.dump(P,open('letra.json','w'),ensure_ascii=False); print([(round(x['a'],2),round(x['z'],2),' '.join(q[0] for q in x['w'])) for x in S]); print(P['g']); print(P['ti'],P['ma']); print(CT)
