# plan2.py : los diez anuncios del 6 al 15. Cada voz se coloca por palabras (de la i a la j, empezando en el segundo s) y el texto coge solo sus tiempos.
import json,sys
W=json.load(open('palabras.json'))
def limpia(L):
    o=[]; d=False
    for w,a,b in L:
        if w.startswith('['): d=True
        if not d: o.append((w,a,b))
        if w.endswith(']'): d=False
    return o
def vz(f,tr):
    L=limpia(W[f]); V=[]; P={}
    for i,j,s in tr:
        a=L[i][1]-.05; b=L[j][2]+.13; b=min(b,L[j+1][1]-.02) if j+1<len(L) else b+.1; V.append(dict(f=f'voz/{f}.mp3',a=round(a,3),b=round(b,3),t=round(s-.05,3)))
        for n in range(i,j+1): P[n]=(L[n][0],round(L[n][1]-L[i][1]+s,3),round(L[n][2]-L[i][1]+s,3))
    return V,P
def T(P,i,s,a,z,pre=0,**k):
    """s = lo que se lee: «|» salto de línea, «*palabra» en amarillo, «_palabra» no se dice (sale con la siguiente)"""
    L=[]; n=i
    for w in s.split():
        if w=='|': L.append(['|',0]); continue
        kk=w[0]=='*'; w=w.lstrip('*'); L.append([w.replace('~',' '),round(P[n][1]-.02,3) if n-i>=pre else -.4]+([1] if kk else [])); n+=1
    return dict(a=a,z=z,l=L,**k)
def fijo(s,t,a,z,**k): # texto que no se dice: entra palabra a palabra desde t
    L=[]; n=0
    for w in s.split():
        if w=='|': L.append(['|',0]); continue
        kk=w[0]=='*'; L.append([w.lstrip('*').replace('~',' '),round(t+n*.07,3)]+([1] if kk else [])); n+=1
    return dict(a=a,z=z,l=L,**k)
def cl(n,t0,t1,ini,vel=1.,**k): return dict(clip=f'clip/{n}.mp4',t0=t0,t1=t1,ini=ini,vel=vel,**({'mezcla':1} if vel<.985 else {}),**k)
def barras(e,N=44): # altura de cada barra = lo que suena de verdad en ese momento
    import sys; sys.path.insert(0,'../cine'); from son import lee,SR; import numpy as np
    x=lee(e['f'],1)[:,0]; o=[]
    for i in range(N):
        t=e['on'][0]+(e['on'][1]-e['on'][0])*(i+.5)/N; v=0.
        for a,b,s in e['tr']:
            if s<=t<s+b-a: k=int((a+t-s)*SR); z=x[max(0,k-1600):k+1600]; v=float(np.sqrt((z**2).mean())) if len(z) else 0.
        o.append(v)
    m=max(o); return [round((v/m)**.62,3) for v in o]
def guarda(n,d):
    for e in d.get('nota',[]): e['bars']=barras(e)
    d['b']=f'b_{n}/'; json.dump(d,open(n+'.json','w'),ensure_ascii=False,indent=0)
    for p in d['planos']:
        if 'clip' in p: p['fin']=round(p['ini']+(p['t1']-p['t0'])*p.get('vel',1),2)
    print(n,d['dur'],'s ·',' | '.join(f"{p.get('clip','img')[5:-4]} {p['t0']}–{p['t1']} ← {p.get('ini','')}–{p.get('fin','')}" for p in d['planos'] if 'clip' in p))
Y='color:#FFC42E'
tk=lambda t,s=0:['toque',0,1.4,t,-3-s,s]
QUIEN=set(sys.argv[1:]); quiero=lambda n:not QUIEN or n in QUIEN

# ───────── INTEGRAL · CINE REAL · «Pagas dos casas»
if quiero('casas'):
    V,P=vz('ca',[(0,6,.12),(7,10,5.30),(11,13,6.62),(14,24,9.62),(25,28,13.10),(29,34,14.30),(35,40,16.40),(41,45,18.95)])
    guarda('casas',dict(dur=21.3,marca=[[9.58,12.96,290]],
      g=[T(P,0,'Pagas el | *alquiler…',-.5,1.72,pre=2,fs=112,sig=1),T(P,3,'y pagas | la *hipoteca.',1.66,3.3,fs=112),
         T(P,7,'Y en tu | obra…',5.2,6.58,fs=112),T(P,11,'no hay | *nadie.',6.56,8.1,fs=124),
         T(P,18,'te busca una empresa | que *sí *va.',10.6,12.96,fs=84,nw=1,top=430),
         T(P,25,'Te decimos | *quién *es.',13.02,14.26,fs=108),T(P,29,'Y si falla, | te buscamos *otra.',14.24,16.1,fs=96)],
      etq=[dict(a=.30,z=2.95,txt='Alquiler',p=[[.0,.386,.655],[1.5,.375,.66],[2.3,.36,.67],[2.9,.33,.70]],d=[-215,-150],lado='i'),dict(a=1.66,z=2.95,txt='Hipoteca',p=[[.0,.52,.655],[1.5,.51,.665],[2.3,.50,.675],[2.9,.47,.70]],d=[225,-165],lado='d')],
      planos=[cl('casas1',0,3.25,0,.905),cl('casas1',3.25,6.25,2.98,1.0),cl('casas1',6.25,9.3,6.02,.985),cl('casas1',9.3,11.55,9.10,1.0),cl('casas2',11.55,16.1,.02,.74),cl('casas2',16.1,17.6,3.46,.62),cl('casas2',17.6,21.3,4.39,.62)],
      tr=[dict(t=3.25,n=18,tipo='empareja',a=[.55,.30],b=[.735,.52],s=3.0),dict(t=6.25,n=16,tipo='empareja',a=[.76,.80],b=[.47,.60],s=3.0),dict(t=9.3,n=16,tipo='amanece'),dict(t=11.55,n=20,tipo='yeso'),dict(t=16.1,n=16,tipo='empareja',a=[.40,.735],b=[.43,.74],s=2.3)],
      gol=[[8.27,15]],cr=[12.2,14.0,'Escena recreada',1330],
      f=dict(a=16.5,bl=0,som=.62,k=[.10,.0,2.42,3.4],esc=.55,t=[['Quédate con una.',112],[f'<b class="k" style="{Y};font-size:170px">La tuya.</b>',170]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=700,fy=812,nofl=1),
      voz=V,nat=[dict(f='clip/casas1.mp4',a=.4,b=2.96,t=.42,g=14),dict(f='clip/casas1.mp4',a=2.98,b=6.0,t=3.25,g=4),dict(f='clip/casas1.mp4',a=6.02,b=9.0,t=6.25,g=3),dict(f='clip/casas1.mp4',a=9.1,b=11.35,t=9.3,g=12,fa=.1,fb=.3),dict(f='clip/casas2.mp4',a=.55,b=2.9,t=12.2,g=9,fa=.05,fb=.5),dict(f='clip/casas2.mp4',a=3.4,b=6.9,t=16.0,g=11,fa=.4,fb=.8)],
      sfx=[['llana',.22,1.5,11.22,4],tk(9.62,3),tk(16.44),tk(18.98,5)],
      mus=dict(f='mus/casas.mp3',cortes=[[0,13]],t=9.3,g=-2)))

# ───────── INTEGRAL · LUPA · «Te enseñaron la luz»   (la hoja de cristal enseña lo que hay dentro de la pared; al volver, deja la casa nueva)
if quiero('luz'):
    V,P=vz('lu',[(0,3,.14),(4,9,3.78),(10,14,6.35),(15,16,8.62),(17,17,10.32),(18,30,11.45),(31,35,14.85),(36,40,17.05)])
    guarda('luz',dict(dur=19.4,marca=[[11.42,14.72,290]],
      g=[T(P,0,'Te enseñaron | *la *luz.',-.5,3.3,pre=2,fs=118,sig=1),T(P,4,'Esto… no te lo | enseñó *nadie.',3.72,6.2,fs=104),
         T(P,22,'te busca la empresa | que te lo deja *nuevo.',12.5,14.72,fs=84,nw=1,top=430)],
      etq=[dict(a=6.5,z=8.42,txt='Cables de hace 40 años',p=[[0,.765,.475]],d=[-250,-190],lado='i'),dict(a=8.7,z=10.12,txt='Tubería oxidada',p=[[0,.315,.56]],d=[60,-230],lado='d'),dict(a=10.36,z=11.35,txt='Humedad',p=[[0,.90,.64]],d=[-330,-150],lado='i')],
      planos=[cl('luz1',0,3.35,0,1.0),cl('luz1',3.35,4.6,3.35,1.30),cl('luz1',4.6,5.0,5.0,1.0)],
      panel=dict(t0=4.55,t1=19.4,A='img/L0.png',B='img/L2.png',C='img/L3.png',w=430,h=1230,cy=930,hk=[[12.36,1230],[12.4,2300]],pa=[[4.55,1420],[5.0,1420],[5.95,824,'s'],[8.0,824],[8.62,352,'s'],[9.75,352],[10.36,905,'s'],[11.7,905],[12.35,1500,'e'],[12.45,1500],[14.45,-460,'s']],nuevo=12.4,zoom=[1.0,1.05],dy=[[14.3,0],[15.9,96,'s']],
        gancho=dict(t0=0,t1=2.0,fondo='b_luz0/',w=440,h=1010,cy=1046,pa=[[0,326],[.85,318],[1.95,-330,'s']])),
      tr=[],cr=[15.2,16.9,'Imagen recreada',1520],crc='#15120B',
      f=dict(a=14.72,bl=0,som=.34,col='#15120B',neg=1,flc='#15120B',k=[.16,.10,2.36,3.3],esc=.42,t=[['Reforma integral,',112],['<b class="k" style="font-size:98px">por dentro y por fuera.</b>',98]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=640,fy=752),
      voz=V,dial=[dict(f='voz/age.mp3',a=.12,b=1.44,t=2.02,sala='pasillo')],nat=[dict(f='clip/luz1.mp4',a=.3,b=1.95,t=.3,g=10,fb=.1),dict(f='clip/luz1.mp4',a=3.4,b=4.9,t=3.4,g=8,fa=.05,fb=.4)],
      sfx=[['rayosx',.4,2.3,.02,5,1],['chispa',.3,.62,.30,8,2],['rayosx',0,4.6,4.62,7],['chispa',.3,.62,6.44,9],['chispa',1.0,1.22,6.86,7],['rayosx',.6,3.4,7.9,6,-1],['chispa',.6,.95,7.62,5,3],['gota',0,2.0,8.95,3,-3],['rayosx',.3,3.0,9.75,6,1],['gota',0,2.0,10.55,2,-6],['rayosx',.2,3.0,12.3,7,3],tk(11.46,3),tk(14.76),tk(17.08,5)],
      mus=dict(f='mus/luz_a.mp3',cortes=[[0,2.143],[0,1.21]],t=0,g=-7,f2='mus/luz_b.mp3',otra2=[[0,8,12.4]],g2=1)))

# ───────── INTEGRAL · EL MÓVIL · «Te llama una»   (el negro de la nevera cerrada es donde aparece el nombre)
if quiero('una'):
    V,P=vz('un',[(0,7,.12),(8,12,3.80),(13,20,8.40),(21,28,12.02),(29,33,14.42),(34,38,16.62)])
    n='Número desconocido'
    guarda('una',dict(dur=19.3,marca=[[8.42,11.3,270]],
      g=[T(P,0,'Pides precio | por internet…',-.5,2.0,pre=2,fs=96,top=258,sig=1),T(P,4,'y te llaman | *cinco.',1.98,3.72,fs=100,top=258),T(P,8,'A la hora | de *comer.',3.74,5.3,fs=100,top=258),
         T(P,18,'te llama *una.',9.7,11.3,fs=118,nw=1,top=404),
         T(P,21,'La empresa que hemos | elegido para *tu *reforma.',11.94,14.36,fs=84,nw=1),T(P,29,'Nadie más | tiene *tu *teléfono.',14.34,16.2,fs=98)],
      planos=[cl('una1',0,4.5,.02,.755),cl('una1',4.5,8.05,3.45,1.0),cl('una1',8.05,9.3,7.10,.05),cl('una1',9.3,12.0,7.40,1.0),cl('una1',12.0,13.83,10.10,1.04),cl('una2',13.83,16.54,.06,1.0),cl('una1',16.54,19.3,7.10,.01)],
      llam=[dict(t=.35,z=4.35,top=560),dict(t=1.10,z=4.35),dict(t=1.85,z=4.35),dict(t=2.55,z=4.35),dict(t=3.10,z=4.35)],
      cr=[5.3,7.5,'Escena recreada',1262],
      tr=[dict(t=4.5,n=16,tipo='empareja',a=[.60,.80],b=[.46,.80],s=1.7)],
      f=dict(a=16.45,bl=0,som=0,k=[.10,.02,.55,1.6],esc=.20,t=[['Te llama una.',126],[f'<b class="k" style="{Y};font-size:150px">No cinco.</b>',150]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=708,fy=820),
      voz=V,nat=[dict(f='clip/una1.mp4',a=.08,b=1.0,t=.1,g=2),dict(f='clip/una1.mp4',a=1.4,b=2.2,t=1.10,g=2),dict(f='clip/una1.mp4',a=1.4,b=2.2,t=1.92,g=2),dict(f='clip/una1.mp4',a=.08,b=1.0,t=2.72,g=2),dict(f='clip/una1.mp4',a=3.3,b=5.4,t=4.35,g=2),dict(f='clip/una1.mp4',a=5.4,b=7.0,t=6.45,g=6,fa=.02,fb=.08),dict(f='clip/una1.mp4',a=7.1,b=9.6,t=9.0,g=7,fa=.03,fb=.3),dict(f='clip/una1.mp4',a=9.75,b=10.05,t=11.65,g=3,fa=.01,fb=.05),dict(f='clip/una1.mp4',a=6.55,b=7.0,t=16.12,g=5,fa=.03,fb=.08)],
      sfx=[tk(8.44,2),tk(16.5),tk(16.95,5)],
      mus=dict(f='mus/una.mp3',cortes=[[0,11]],t=9.3,g=3)))

# ───────── INTEGRAL · LA MAQUETA · «Tu casa, pieza a pieza»   (100 pulsos: cocina en 4,5 · tabique en 6,9 · luces en 9,3 · una sola empresa en 14,1)
if quiero('maqueta'):
    V,P=vz('mq',[(0,6,.14),(7,8,4.42),(9,11,6.0),(12,13,9.0),(14,20,10.10),(21,31,14.16),(32,36,18.05)])
    guarda('maqueta',dict(dur=20.9,marca=[[14.42,17.72,290]],
      g=[T(P,0,'¿Y si reformar tu casa | fuera *así?',-.5,3.5,pre=5,fs=94,nw=1,sig=1),T(P,7,'*Cocina | *nueva.',4.34,5.75,fs=120),T(P,9,'Fuera ese | *tabique.',5.92,7.9,fs=120),T(P,12,'Y *luz.',8.92,10.0,fs=150),
         T(P,17,'no los busques *tú.',12.7,14.1,fs=96,nw=1,top=560),
         T(P,25,'te busca *una *sola | *empresa para todo.',15.1,17.72,fs=92,nw=1,top=430)],
      oficios=dict(a=10.05,une=14.10,top=292,filas=[[P[14][1]-.05,'Fontanero','gota'],[P[15][1]-.05,'Electricista','rayo'],[P[16][1]-.05,'Pintor','brocha']]),
      planos=[cl('maq1',0,3.4,0,1.0),cl('maq1',3.4,7.95,3.44,.99),cl('maq1',7.95,10.0,8.0,.94),cl('maq1',10.0,20.9,9.93,.089)],
      tr=[dict(t=3.4,n=12,tipo='fundido',za=1.05,zb=1.06,ca=[.5,.6],cb=[.5,.55]),dict(t=7.95,n=16,tipo='aleja',a=[.52,.62],b=[.49,.66],s=1.55)],
      f=dict(a=17.72,bl=0,som=.55,k=[.10,.0,.42,1.4],esc=.14,t=[['Una sola empresa',108],[f'<b class="k" style="{Y};font-size:112px">para toda tu casa.</b>',112]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=648,fy=758,nofl=1),
      voz=V,nat=[dict(f='clip/maq1.mp4',a=0,b=3.4,t=0,g=24),dict(f='clip/maq1.mp4',a=3.5,b=7.9,t=3.46,g=20),dict(f='clip/maq1.mp4',a=8.6,b=11.9,t=8.6,g=16,fb=.5)],
      sfx=[['caja',.06,.46,4.46,2,3],['caja',.06,.46,6.72,-1,-4],['imanes',.80,1.3,13.70,6],['imanes',2.02,2.7,14.08,6],tk(17.76),tk(18.08,5)],
      mus=dict(f='mus/maqueta.mp3',cortes=[[.3,14.4],[24.0,39]],t=0,g=2)))

# ───────── BAÑO · CINE REAL · «¿El baño?»   (la misma canción: arriba entera, en el bar se oye a través del techo)
if quiero('cena'):
    V,P=vz('br',[(0,6,8.72),(7,11,11.18),(12,19,14.42),(20,24,17.45)])
    guarda('cena',dict(dur=20.1,marca=[[14.38,16.95,290]],
      g=[fijo('«Perdona… | *¿el *baño?»',-.4,-.5,2.36,fs=116,sig=1),fijo('«Mejor… el del | *bar *de *abajo.»',2.72,2.62,5.25,fs=96),fijo('«¿Del tercero? | *Al *fondo.»',6.32,6.28,8.55,fs=104),
         T(P,0,'Si tus invitados | acaban en el *bar…',8.66,11.1,fs=96),T(P,7,'te toca cambiar | el *baño.',11.12,12.62,fs=104),
         fijo('«¿Quién te lo | *ha *hecho?»',12.75,12.68,14.34,fs=104),T(P,16,'te busca | la *empresa.',15.4,16.95,fs=108,top=430)],
      planos=[cl('cena1',0,2.42,0,1.0),cl('cena1',2.42,5.3,2.44,1.0),cl('cena1',5.3,8.4,5.36,1.0),cl('cena1',8.4,10.95,8.46,.21),cl('cena1',10.95,12.55,9.06,.44),cl('cena1',12.55,14.0,9.77,.98),cl('cena1',14.0,14.80,11.19,1.0,sube=[13.9,15.6,200]),cl('cena2',14.80,20.1,.04,.93,sube=[13.9,15.6,200])],
      tr=[dict(t=2.42,n=10,tipo='fundido',za=1.10,zb=1.0,ca=[.25,.70]),dict(t=5.3,n=20,tipo='mueve',dir=[0,1],banda=520,losa=1),dict(t=10.95,n=20,tipo='mueve',dir=[0,-1],banda=520,losa=1)],
      cr=[8.9,10.7,'Escena recreada',1236],
      f=dict(a=16.95,bl=0,nofl=1,som=.8,k=[.12,.02,.52,1.5],esc=.14,t=[['Cambia tu baño',112],[f'<b class="k" style="{Y};font-size:142px">de una vez.</b>',142]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=660,fy=772),
      voz=V,dial=[dict(f='voz/inv.mp3',a=.18,b=1.70,t=.30,sala='salon'),dict(f='voz/anf.mp3',a=.76,b=3.24,t=2.62,sala='salon'),dict(f='voz/inv.mp3',a=3.96,b=4.66,t=5.42,sala='bar'),dict(f='voz/cam.mp3',a=.16,b=.98,t=6.32,sala='bar'),dict(f='voz/cam.mp3',a=1.72,b=2.64,t=7.36,sala='bar'),dict(f='voz/inv.mp3',a=5.45,b=6.80,t=12.62,sala='baño')],
      nat=[],
      sfx=[['bar',.2,4.0,5.32,-1],['bar',2.0,4.2,8.9,-3],['losa',0,1.0,4.98,-1],['losa',0,1.0,10.62,-1,2],tk(14.42,3),tk(17.0),tk(17.48,5)],
      mus=dict(f='mus/cena.mp3',cortes=[[.42,10.52],[8.467,21]],t=0,g=-4,tapa=[[5.25,.18],[10.98,.18]])))

# ───────── BAÑO · EL FANTASMA · «Dos días»
if quiero('dias'):
    V1,P1=vz('b1y',[(0,1,.36),(2,3,1.62)]); V2,P2=vz('b2y',[(0,8,4.12),(9,10,8.05)]); V3,P=vz('an2',[(0,10,9.96),(18,22,13.86),(29,31,15.42),(32,39,17.86)])
    guarda('dias',dict(dur=21.1,marca=[[9.96,12.05,290]],
      g=[T(P1,0,'¿Un *baño?',-.5,1.56,pre=2,fs=140,sig=1),T(P1,2,'*Dos *días.',1.54,3.75,fs=150),T(P2,0,'Tres semanas llevan | duchándose en casa | de *la *vecina.',4.05,7.3,fs=92,nw=1),T(P2,9,'Están | *encantados.',7.98,9.72,fs=120),
         T(P,5,'te buscamos…',10.96,12.05,fs=110,top=432),T(P,7,'una empresa | *de *verdad.',12.0,13.78,fs=120),T(P,18,'Damos la cara | por ella.',13.78,15.2,fs=108)],
      planos=[cl('dos0',0,3.98,0,1.0),cl('dos1',3.98,7.55,3.99,.99),cl('dos1',7.55,9.95,7.52,.18),cl('dos1',9.95,12.6,8.0,.90),cl('dos1',12.6,21.1,10.38,.18)],
      tr=[dict(t=3.98,n=14,tipo='mueve',dir=[1,0],banda=90),dict(t=9.95,n=20,tipo='empareja',a=[.215,.56],b=[.50,.50],s=3.4)],gol=[[7.42,12]],
      f=dict(a=15.2,bl=0,som=.72,k=[.10,.12,2.55,3.5],esc=.95,t=[['Tu baño,',112],[f'<b class="k" style="{Y};font-size:138px">sin fantasmas.</b>',138]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=652,fy=764),
      voz=V1+V2+V3,nat=[dict(f='clip/dos0.mp4',a=.1,b=3.9,t=.1,g=12),dict(f='clip/dos1.mp4',a=5.0,b=7.95,t=5.0,g=6,fb=.2),dict(f='clip/dos1.mp4',a=8.4,b=11.3,t=10.25,g=-1,fa=.08,fb=.9)],
      sfx=[tk(9.98,3),tk(15.3),tk(17.9,5)],
      mus=dict(f='mus/dias.mp3',cortes=[[0,14.0],[10.0,21]],t=0,g=-2)))

# ───────── DUCHA · EL FANTASMA · «Por eso no me muevo»
if quiero('bah'):
    V1,P1=vz('c1y',[(0,2,1.0),(3,3,2.52),(4,9,3.05)]); V2,P2=vz('me',[(0,5,5.10),(6,12,7.70)]); V3,P=vz('cn3',[(6,15,10.55),(16,20,13.30)]); V4,P4=vz('an2',[(29,31,15.35),(32,39,17.80)])
    guarda('bah',dict(dur=21.0,marca=[[10.56,13.18,290]],
      g=[T(P1,0,'«¿Por una *bañera?',.95,2.40,fs=106,nw=1,top=510,sig=1),T(P1,3,'*Bah.',2.44,2.98,fs=210,top=340,sig=1),T(P1,4,'Yo por eso | *no *me *muevo.»',2.98,4.62,fs=116,top=300,sig=1),
         T(P2,0,'Para él… es solo | *una *bañera.',5.02,7.55,fs=106),T(P2,6,'Para ella, *el *susto | *de *cada *mañana.',7.62,10.2,fs=96,nw=1),
         T(P,11,'te buscamos *quién *lo *haga.',11.6,13.18,fs=76,nw=1,top=426),T(P,16,'Aunque sea una | *obra *pequeña.',13.22,15.0,fs=106)],
      planos=[cl('muevo0',0,4.65,0,1.0),cl('muevo1',4.65,10.3,3.99,.70),cl('muevo1',10.3,14.7,7.99,.735,baja=136),cl('muevo1',14.7,21.0,11.23,.115,baja=136)],
      llamada=dict(a=-1.0,z=4.55,top=286,quien='Carmen',que='Cambiar la bañera por una ducha',para=2.42),
      tr=[dict(t=4.65,n=20,tipo='empareja',a=[.87,.885],b=[.44,.46],s=3.6),dict(t=10.3,n=18,tipo='brillo')],
      f=dict(a=15.0,bl=0,som=.30,col='#15120B',neg=1,flc='#15120B',k=[.10,.24,2.72,3.7],esc=.95,t=[['Tu ducha,',112],['<b class="k" style="font-size:138px">sin fantasmas.</b>',138]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=652,fy=764),
      voz=V1+V2+V3+V4,nat=[dict(f='clip/muevo0.mp4',a=0,b=4.7,t=0,g=-1),dict(f='clip/muevo1.mp4',a=4.3,b=7.9,t=5.0,g=16),dict(f='clip/muevo1.mp4',a=8.2,b=11.2,t=10.6,g=-3,fa=.05,fb=.8)],
      sfx=[tk(10.6,3),tk(15.1),tk(17.84,5)],
      mus=dict(f='mus/bah_a.mp3',cortes=[[0,2.3],[0,2.4]],t=0,g=-5,f2='mus/bah_b.mp3',otra2=[[0,11,10.3]],g2=-1)))

# ───────── DUCHA · LUPA/REGLA · «El muro de cada mañana»
if quiero('muro'):
    V,P=vz('mu',[(0,4,.16),(5,8,3.0),(9,12,5.55),(13,22,7.45),(23,31,10.45),(32,36,13.35)])
    PI=dict(top=934,x=54,ancho=640,tra='skewY(-11deg)',col='#20282B',tinta=1,sig=1)
    guarda('muro',dict(dur=16.2,marca=[[10.44,13.02,290]],
      g=[T(P,0,'Cada mañana… | saltas | *un *muro.',-.5,2.85,pre=2,fs=88,**PI),T(P,5,'Medio | metro. | Y *mojado.',2.92,5.2,fs=98,**PI),T(P,9,'¿Y si no | *estuviera?',5.45,6.62,fs=100,**PI),
         T(P,13,'Cambia tu bañera | por una *ducha | a ras de suelo.',7.4,10.36,fs=100),T(P,27,'te busca | *quién *lo *haga.',11.5,13.02,fs=106,top=430)],
      regla=dict(a=2.86,z=5.35,x=962,y0=1286,y1=662,tx=-200,ty=-160,txt='50 cm'),
      planos=[cl('muro1',0,6.9,.02,.71),cl('muro1',6.9,10.6,5.02,.98),cl('muro1',10.6,16.2,8.65,.055)],
      tr=[dict(t=6.9,n=20,tipo='mueve',dir=[0,1])],cr=[10.7,12.9,'Escena recreada',700],
      f=dict(a=13.02,bl=0,som=.85,k=[.10,.02,.42,1.4],esc=.14,t=[['Una ducha',116],[f'<b class="k" style="{Y};font-size:142px">a ras de suelo.</b>',142]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=664,fy=776),
      voz=V,nat=[dict(f='clip/muro1.mp4',a=0,b=2.45,t=0,g=7),dict(f='clip/muro1.mp4',a=2.2,b=4.95,t=2.5,g=7,fa=.2,fb=.3),dict(f='clip/muro1.mp4',a=.3,b=2.2,t=5.2,g=6,fa=.2,fb=.3),dict(f='clip/muro1.mp4',a=5.4,b=8.9,t=7.3,g=9,fa=.2,fb=.5)],
      sfx=[['metro',.55,1.55,2.80,3],['metro',.55,1.1,5.15,-6,-3],tk(10.48,3),tk(13.06),tk(13.38,5)],
      mus=dict(f='mus/muro.mp3',cortes=[[0,9]],t=7.05,g=-3)))

# ───────── DUCHA · EL AUDIO · «No ha sido nada»
if quiero('audio'):
    V,P=vz('au',[(0,5,7.35),(6,11,14.05),(12,20,16.35),(21,25,19.15)]); D1,M=vz('mad',[(0,9,.55),(10,17,4.45),(18,25,10.35)])
    for d in D1: d['sala']='telefono'
    guarda('audio',dict(dur=21.9,marca=[[16.34,18.92,290]],
      g=[T(M,0,'Hija… no te | asustes, ¿eh?',.4,2.96,fs=84,top=460,w=640,sig=1),T(M,5,'Que no ha | sido *nada.',2.94,4.35,fs=92,top=460,w=640),T(M,10,'Me he resbalado un | poquito… en *la *bañera.',4.38,7.2,fs=80,nw=1,top=460,w=640),
         T(P,0,'Que el próximo | audio… *sea *este.',7.3,10.05,fs=104),T(M,18,'¡Hija! Que ya | me he *duchado.',10.28,12.45,fs=92,top=460,w=640),T(M,24,'*Yo *solita.',12.4,13.55,fs=120,top=460,w=700),
         T(P,6,'Cámbiale la bañera | por una *ducha.',13.98,16.2,fs=100),T(P,16,'te busca | *quién *lo *haga.',17.45,18.92,fs=106,top=430)],
      nota=[dict(a=-.3,z=7.22,hora='Hoy, 7:12',quien='Mamá',on=[.5,6.9],f='voz/mad.mp3',tr=[[.03,3.62,.5],[4.32,6.75,4.4]],dur='0:07'),dict(a=10.0,z=13.75,hora='Hoy, 7:12',quien='Mamá',on=[10.3,13.4],f='voz/mad.mp3',tr=[[7.86,10.95,10.3]],dur='0:03',cae=13.45)],
      planos=[cl('audio1',0,7.2,0,.835),cl('audio1',7.2,10.05,6.02,.67),cl('audio1',10.05,13.75,8.02,1.0),dict(img='img/o3.png',t0=13.75,t1=21.9,zoom=[1.0,1.05,.5,.45],luz=.10,chorros=1,baja=130)],
      tr=[dict(t=10.05,n=24,tipo='amanece'),dict(t=13.75,n=14,tipo='fundido',za=1.05,zb=1.05)],cr=[16.4,18.8,'Escena recreada',1430],crc='#15120B',
      f=dict(a=18.92,bl=0,som=.30,col='#15120B',neg=1,flc='#15120B',k=[.10,.02,.42,1.4],esc=.14,t=[['Su ducha nueva.',108],['<b class="k" style="font-size:112px">Tu tranquilidad.</b>',112]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=636,fy=1290),
      voz=V,dial=D1,nat=[dict(f='clip/audio1.mp4',a=2.9,b=7.9,t=3.5,g=8),dict(f='clip/audio1.mp4',a=9.0,b=11.9,t=11.1,g=6,fa=.1,fb=.4)],
      sfx=[['burbuja',0,.4,.06,-1,-2],['burbuja',0,.4,10.02,-1,3],['chorro',.2,5.0,13.55,2],['chorro',.6,4.8,17.9,0],tk(16.38,3),tk(18.96),tk(19.18,5)],
      mus=dict(f='mus/audio.mp3',cortes=[[0,6.336],[3.178,12.5]],t=9.95,g=-1)))

# ───────── DUCHA · LA MAQUETA · «Fuera bañera. Clic. Ducha.»   (120 pulsos: cada pieza encaja en el primer golpe de compás: 1,0 · 4,0 · 6,0 · 8,0 · 10,0 · 12,0)
if quiero('clic'):
    V,P=vz('cl',[(0,1,.92),(2,6,4.06),(9,12,6.06),(7,7,8.06),(13,22,9.05),(23,27,12.30)])
    Z=[1.2,1.2,.475,.63]
    guarda('clic',dict(dur=15.3,marca=[[9.04,11.98,290]],
      g=[fijo('Fuera | *bañera.',-.4,-.1,2.9,fs=140,sig=1),T(P,2,'Plato | *a *ras *de *suelo.',3.98,5.9,fs=116,nw=1),T(P,9,'Una barra | *donde *agarrarse.',5.96,7.95,fs=112,nw=1),T(P,7,'*Mampara.',7.96,9.0,fs=140),
         T(P,17,'te busca | *quién *te *lo *hace.',10.15,11.98,fs=104,top=430,nw=1)],
      planos=[cl('clic1',0,1.0,.22,1.05,zoom=Z),cl('clic1',1.0,3.0,1.27,1.0,zoom=Z),cl('clic1',3.0,4.0,3.27,1.35,zoom=Z),cl('clic1',4.0,6.0,4.62,.745,zoom=Z),cl('clic1',6.0,8.0,6.11,.80,zoom=Z),cl('clic1',8.0,10.0,7.71,.92,zoom=Z),cl('clic1',10.0,12.0,9.55,.82,zoom=Z),cl('clic1',12.0,15.3,11.19,.225,zoom=[1.2,1.26,.49,.63])],
      gol=[[1.02,9],[4.0,7],[6.0,7],[8.0,7]],tr=[],
      f=dict(a=11.98,bl=0,som=.5,k=[.08,.0,.36,1.2],esc=.14,t=[['Fuera bañera.',112],[f'<b class="k" style="{Y};font-size:146px">Dentro ducha.</b>',146]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=672,fy=784),
      voz=V,nat=[dict(f='clip/clic1.mp4',a=.3,b=3.2,t=.05,g=11),dict(f='clip/clic1.mp4',a=4.35,b=5.4,t=3.76,g=9,fb=.2),dict(f='clip/clic1.mp4',a=5.9,b=7.0,t=5.8,g=9,fb=.2),dict(f='clip/clic1.mp4',a=7.45,b=8.4,t=7.75,g=9,fb=.2),dict(f='clip/clic1.mp4',a=9.4,b=11.9,t=9.9,g=8,fa=.05,fb=.5),dict(f='clip/clic1.mp4',a=9.9,b=11.9,t=11.9,g=5,fa=.4,fb=.8),dict(f='clip/clic1.mp4',a=9.9,b=11.9,t=13.3,g=4,fa=.4,fb=.6)],
      sfx=[tk(9.08,3),tk(12.02),tk(12.34,5)],
      mus=dict(f='mus/clic.mp3',cortes=[[0,16]],t=0,g=6)))
