# plan.py : qué dice Alex (voz v4), en qué segundo y cómo se lee. La voz va entera: solo se mueven los silencios entre frases. De aquí salen los textos y la mezcla.
import json
# cada frase: trozo de la toma (de silencio a silencio) y segundo de la película en que cae su comienzo
TOMA=[('caido',.18,2.30,.24),('peon',2.44,4.90,2.44),('banitos',4.96,7.50,4.69),('sonvida',7.53,11.00,7.34),('una',11.28,12.60,11.10),('dos',13.16,14.40,12.32),('separados',15.00,18.60,16.15),('odio',18.78,22.00,19.62),
 ('idea',22.32,25.70,22.40),('juntamos',25.84,27.60,25.40),('unidos',28.02,31.00,27.30),('nacio',31.14,34.00,30.12),('oficio',34.26,35.36,33.10),('invito',35.40,36.44,34.18),('gratis',36.48,37.46,35.18),('web',37.48,40.10,36.18)]
P0='Me .32|he .44|caído .56|*dos 1.04|*veces. 1.28||Soy 2.64|*Alex. 2.88|Empecé 3.60|de 3.92|*peón. 4.08||Después, 5.312|reformas 6.0|de 6.44|*bañitos… 6.56||hasta 7.68|hacer 8.0|casas 8.24|de 8.56|*alto 8.64|*standing 9.08|en 9.32|*Son 9.44|*Vida. 9.64||Una. 11.44||Y 13.349|dos. 13.44||Hemos 15.12|estado 15.56|siempre 15.84|*separados, 16.24|como 17.04|*competencia. 17.36||Esa 19.008|palabra… 19.2|yo 20.24|la 20.40|*odio. 20.56||Hasta 22.469|que 22.72|una 22.88|*idea 23.12|empezó 23.36|a 23.707|darme 23.76|*vueltas 24.08|en 24.44|la 24.56|cabeza. 24.64||¿Y 25.973|si 26.08|nos 26.24|*juntamos? 26.40||Si 28.16|estamos 28.32|*unidos, 28.64|nos 29.20|cambian 29.40|las 29.68|*papeletas. 29.80||Así 31.472|nació 31.60|El 32.16|Club 32.40|del 32.64|Constructor. 32.80||¿Eres 34.40|del 34.64|oficio? 34.80||*Te 35.52|*invito. 35.68||Entra 36.688|gratis. 37.12||el 37.60|club 37.84|del 38.0|constructor 38.48|punto 38.88|org 39.36'
W={}
for (k,a,b,t),fr in zip(TOMA,P0.split('||')): W[k]=[[p.rsplit(' ',1)[0].lstrip('*'),round(float(p.rsplit(' ',1)[1])-a+t,3),int(p[0]=='*')] for p in fr.split('|')]
w=lambda k,i=0,j=None:W[k][i:j]; s=lambda q,z,**o:dict(a=q[0][1]-.07,z=z,w=q,**o)
S=[s(w('caido'),2.36,fs=126,y=872),s(w('peon'),4.50),s(w('banitos'),7.10),s(w('sonvida',0,6),W['sonvida'][6][1]-.07),s(w('sonvida',6),10.05),
 s(w('separados',0,4),W['separados'][4][1]-.07),s(w('separados',4),19.45),s(w('odio'),21.95),s(w('idea',0,4),W['idea'][4][1]-.07),s(w('idea',4,8),W['idea'][8][1]-.07),s(w('idea',8),25.36),s(w('juntamos'),26.95,fs=104,y=884),
 s(w('unidos',0,3),W['unidos'][3][1]-.07),s(w('unidos',3),30.02)]
CT=dict(a=32.98,q=w('oficio')+w('invito'),h=w('gratis'),u=36.18)
P=dict(s=S,al=[2.58,4.44],re=15.05,g=[dict(t='Una.',a=W['una'][0][1]-.10,z=11.90,x=985,y=590,fs=330),dict(t='Y dos.',a=W['dos'][0][1]-.07,z=14.6,x=1640,y=424,fs=152,k=1)],ti=w('nacio',0,2),ma=[[p.strip('.'),t,0] for p,t,_ in w('nacio',2)],tz=32.78,ct=CT)
if __name__=='__main__': json.dump(P,open('letra.json','w'),ensure_ascii=False); print([(round(x['a'],2),round(x['z'],2),' '.join(q[0] for q in x['w'])) for x in S]); print(P['g']); print(P['ti'],P['ma']); print(CT)
