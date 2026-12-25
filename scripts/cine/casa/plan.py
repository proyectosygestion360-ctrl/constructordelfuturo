# plan.py : «Es para ti» · qué se dice, cuándo y dónde. De aquí salen los textos y la mezcla de sonido.
import json
P={ # segundo de cada palabra dentro de su archivo
 'alex':'¿Sí? .08 .36|¡Uf! 1.253 1.88|¡Estoy 2.08 2.56|hasta 2.64 2.8|el 2.88 2.96|cuello! 3.04 3.56|¡Nico! 4.57 5.06|¡Es 5.52 5.68|para 5.76 5.84|ti! 5.92 6.18|¿Para 6.952 7.2|mí? 7.24 7.54|¿Y 8.4 8.56|esta? 8.76 9.107|es 10.8 10.96|para 11.08 11.2|ti. 11.32 11.451|En 12.32 12.4|El 12.48 12.56|Club 12.64 12.72|del 12.8 12.88|Constructor, 12.96 13.64|los 13.76 13.92|constructores 14.12 14.48|de 14.56 14.6|Mallorca 14.64 15.04|nos 15.12 15.36|pasamos 15.48 15.84|el 15.92 16|trabajo. 16.04 16.76|Entra. 17.253 17.72|Es 18.057 18.08|gratis. 18.32 18.8',
 'nico':'¿Para .08 .32|mí? .4 .68|¡Eso 2 2.24|está 2.32 2.56|hecho! 2.64 3.16|¡Marga! 5.92 6.58|¡Es 7.093 7.2|para 7.28 7.44|ti! 7.52 8',
 'marga':'¡Voy! .16 .88|¡Y 2.16 2.24|se 2.32 2.48|hizo 2.56 2.8|la 2.88 2.96|luz! 3 3.46|¡Toni! 6.145 6.6|¡Es 7.12 7.28|para 7.4 7.52|ti! 7.6 8.08',
 'toni':'¿Otra? .08 .84|¡Buf! 1.04 1.6|¡Estoy 1.76 2.16|hasta 2.24 2.48|el 2.56 2.64|cuello! 2.68 3.28|Alex… 4.882 5.762|es 6.402 6.482|para 6.562 6.642|ti. 6.722 7.202',
 'toni2':'¿Otra? .18 .62|¡Buf! 1.07 1.5|¡No 1.83 1.92|me 1.94 2.18|cabe 2.23 2.5|ni 2.52 2.6|un 2.62 2.72|tablón! 2.77 3.25',
 'clienta':'¿Me .72 .8|hacéis .88 1.2|el 1.24 1.28|baño? 1.36 1.84|¿Y 3.12 3.2|la 3.28 3.36|luz? 3.44 3.8|¿Y 5.12 5.2|la 5.28 5.36|cocina? 5.48 6.16'}
P={k:[(w.split()[0],float(w.split()[1]),float(w.split()[2])) for w in v.split('|')] for k,v in P.items()}
# [voz, desde, hasta, segundo de la película]
VOZ=[('alex',.04,.44,.82),('clienta',.69,1.92,1.20),('alex',1.22,3.62,2.28),('alex',4.54,5.10,4.84),('alex',5.48,6.24,5.47),
 ('nico',.04,.74,7.48),('nico',1.96,3.20,8.58),('clienta',3.08,3.88,9.72),('nico',5.88,6.62,10.50),('nico',7.06,7.98,11.28),
 ('marga',.10,.92,12.96),('marga',2.12,3.50,14.62),('clienta',5.08,6.10,15.94),('marga',6.10,6.64,17.0),('marga',7.08,8.0,17.79),
 ('toni2',.02,.76,19.56),('toni2',1.04,1.70,20.55),('toni2',1.79,3.42,21.30),('toni',4.84,5.82,24.80),('toni',6.36,7.12,26.05),
 ('alex',6.90,7.60,27.61),('alex',8.36,9.16,33.203),('alex',10.76,11.52,34.493),('alex',12.28,16.82,35.873),('alex',17.21,17.78,40.663),('alex',18.0,18.72,41.523)]
def dice(v,t): # palabras de una frase con su segundo en la película
    for q,a,b,g in VOZ:
        if q==v and abs(g-t)<.02: return [(w,round(g+x-a,3)) for w,x,y in P[v] if a-.02<=x<b]
    raise SystemExit(('no está',v,t))
T=[]
def pon(partes,z,**k): # partes: [(voz, segundo, 'frase | *clave')]
    L=[[]]
    for v,t,txt in partes:
        W=[x for x in txt.split() if x!='|']; D=dice(v,t); assert [w.strip('*') for w in W]==[w for w,_ in D],(W,D); i=0
        for x in txt.split():
            if x=='|': L.append([]); continue
            L[-1].append(dict(w=x.strip('*'),k=int('*' in x),t=D[i][1])); i+=1
    T.append(dict(a=min(w['t'] for l in L for w in l)-.05,z=z,l=L,**k))
def fijo(txt,a,z,paso=.07,**k): i=[0]; T.append(dict(a=a,z=z,l=[[dict(w=x.strip('*'),k=int('*' in x),t=round(a+.05+paso*(i.__setitem__(0,i[0]+1) or i[0]-1),3)) for x in l.split()] for l in txt.split('|')],**k))
TO=dict(x=955,al='c'); NI=dict(x=1236,al='i'); MA=dict(x=1210,al='i'); PL=dict(x=925,al='c'); AL=dict(x=1166,al='i')
fijo('Cuando no | das *abasto…',-1,2.16,y=716,fs=92,**TO)
pon([('alex',2.28,'¡Uf! | ¡Estoy | *hasta *el *cuello!')],4.72,y=690,fs=92,**TO)
pon([('alex',4.84,'¡Nico!')],5.42,y=740,fs=108,**TO); pon([('alex',5.47,'*¡Es | *para *ti!')],6.42,y=690,fs=128,**TO)
pon([('nico',7.48,'¿Para | *mí?')],8.46,y=400,fs=104,**NI); pon([('nico',8.58,'¡Eso está | *hecho!')],10.36,y=400,fs=104,**NI)
pon([('nico',10.50,'¡Marga!')],11.18,y=430,fs=108,**NI); pon([('nico',11.28,'*¡Es *para | *ti!')],12.22,y=400,fs=128,**NI)
pon([('marga',12.96,'¡Voy!')],14.0,y=500,fs=108,**MA); pon([('marga',14.62,'¡Y se hizo | *la *luz!')],16.7,y=480,fs=104,**MA)
pon([('marga',17.0,'¡Toni!')],17.66,y=510,fs=108,**MA); pon([('marga',17.79,'*¡Es *para | *ti!')],18.78,y=480,fs=128,**MA)
pon([('toni2',19.56,'¿Otra?')],20.46,y=914,fs=108,**PL); pon([('toni2',20.55,'¡Buf!'),('toni2',21.30,'¡No me cabe *ni *un *tablón!')],23.22,y=920,fs=92,**PL)
fijo('Y cuando | no hay | *trabajo…',23.80,25.90,paso=.11,x=232,al='i',y=400,fs=104)
pon([('toni',24.80,'Alex…')],25.80,y=560,fs=104,ap=1,**AL); pon([('toni',26.05,'*es *para | *ti.')],27.44,y=520,fs=128,**AL)
pon([('alex',27.61,'¿Para | *mí?')],29.2,y=520,fs=118,**AL)
fijo('Una llamada. | Trabajo | *para *cuatro.',30.50,32.36,paso=.10,x=104,al='i',y=64,fs=90)
pon([('alex',33.203,'¿Y esta?')],34.36,x=262,al='i',y=330,fs=118)
BUR=[dict(a=1.12,z=2.62,x=1150,y=212,o='bi',v='clienta',t=1.20,txt='¿Me hacéis el baño?'),dict(a=9.64,z=10.52,x=436,y=232,o='bd',v='clienta',t=9.72,txt='¿Y la luz?'),dict(a=15.86,z=17.02,x=282,y=166,o='bd',v='clienta',t=15.94,txt='¿Y la cocina?')]
for b in BUR: b['w']=[dict(w=w,t=t) for w,t in dice(b['v'],b['t'])]
C=dict(a=34.443,es=dice('alex',34.493),nom=[t for w,t in dice('alex',35.873) if w=='El'][0],frase=[(w,t) for w,t in dice('alex',35.873) if t>dice('alex',35.873)[4][1]+.1],entra=40.663,gratis=41.523)
D=dict(dur=43.6,T=T,B=BUR,C=C,Q=json.load(open('pantalla.json')))
if __name__=='__main__': json.dump(D,open('casa.json','w'),ensure_ascii=False); print(len(T),'textos',[ (round(t['a'],2),t['z'],' / '.join(' '.join(w['w'] for w in l) for l in t['l'])) for t in T][:40]); print(C)
