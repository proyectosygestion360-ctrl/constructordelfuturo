# plan.py : una sola fuente para imagen, texto y sonido. Cada voz se corta en trozos y se coloca; el texto coge solo el segundo de cada palabra.
import json,sys
W=json.load(open('palabras.json'))
def voz(f,tr):
    """tr = [(inicio,fin,sitio)] → trozos para la mezcla y palabras con su segundo en el anuncio"""
    P=[]
    for a,b,s in tr:
        for w,x,y in W[f]:
            if a-.06<=x<b and not w.startswith('[') and not w.endswith(']'): P.append((w,round(x-a+s,3),round(y-a+s,3)))
    return [dict(f=f'voz/{f}.mp3',a=a,b=b,t=s) for a,b,s in tr],P
def g(P,i,j,a,z,claves=(),sal=(),**k):
    L=[]
    for n in range(i,j):
        if n in sal: L.append(['|',0])
        L.append([P[n][0],P[n][1]]+([1] if n in claves else []))
    return dict(a=a,z=z,l=L,**k)
def guarda(n,d): json.dump(d,open(n+'.json','w'),ensure_ascii=False,indent=0); print(n,d['dur'],'s ·',len(d['g']),'textos')

# ───────── BAÑO · LUPA · «Vuelve a estar negro»   (música a 96 pulsos: un pulso = .625 s; los cortes caen en el pulso)
V,P=voz('ng1',[(.0,1.7,.22),(2.72,3.6,2.62),(4.34,5.16,3.84),(6.1,7.78,5.20),(8.12,8.86,7.08),(9.22,10.1,8.02),(10.84,12.2,9.62),(12.72,13.4,11.27),(14.04,15.44,12.30),(15.54,16.76,13.92),(17.22,19.06,15.56),(19.3,19.98,17.72)])
t=lambda i:P[i][1]
G=[dict(a=0,z=2.5,sig=1,l=[['El',-.2],['#rueda',-.2],['|',0],['le',t(2)],['echas',t(3)],['lejía.',t(4),1]]),
   dict(a=2.5,z=4.94,l=[['El',2.3],['#rueda',2.3],['|',0],['vuelve',t(7)],['a',t(8)],['estar',t(9)],['|',0],['negro.',t(10),1]]),
   g(P,11,16,5.05,7.04,(15,),(13,)), g(P,16,21,7.04,9.30,(17,),(18,)),
   dict(a=9.4,z=11.2,l=[['Eso',t(22)],['no',t(23)],['|',0],['se',t(24)],['frota.',t(25),1]]),
   dict(a=11.2,z=12.26,fs=132,l=[['Se',t(26)],['cambia.',t(27),1]]),
   g(P,28,34,12.26,13.92,(31,),(32,)), g(P,34,39,13.92,15.24,(37,38),(37,))]
guarda('negro',dict(dur=19.4,b='b_negro/',g=G,rueda=[[0,1],[2.5,5,7.5,7.5]],cr=[13.95,15.3,'Imagen recreada'],
  gol=[[9.50,6],[10.15,11]],lupa=[5.0,4.375],
  planos=[dict(clip='clip/n1.mp4',t0=0,t1=2.5,ini=0),dict(clip='clip/n1.mp4',t0=2.5,t1=5.0,ini=2.48),dict(clip='clip/n1.mp4',t0=9.375,t1=11.25,ini=5.03),dict(clip='clip/n1.mp4',t0=11.25,t1=13.75,ini=7.10,vel=.94,mezcla=1),dict(clip='clip/n1.mp4',t0=13.75,t1=19.4,ini=9.5,vel=.43,mezcla=1)],
  f=dict(a=15.3,bl=20,osc=.46,k=[.12,.10,.42,1.3],esc=.16,t=[['No lo frotes.',116],['<b class="k" style="color:#FFC42E;font-size:172px">Cámbialo.</b>',172]],p='Pide tu presupuesto.<br><b>Es gratis.</b>',py=728,fy=900),
  voz=V,nat=[dict(f='clip/n1.mp4',a=0,b=2.5,t=0,g=17),dict(f='clip/n1.mp4',a=2.48,b=4.98,t=2.5,g=11),dict(f='clip/n1.mp4',a=5.03,b=7.0,t=9.375,g=3),dict(f='clip/n1.mp4',a=7.10,b=9.45,t=11.25,g=6,v=.94),dict(f='clip/n1.mp4',a=9.5,b=11.95,t=13.75,g=10,fa=.05,fb=1.1),dict(f='clip/n1.mp4',a=9.6,b=11.95,t=15.15,g=6,fa=.9,fb=.9),dict(f='clip/n1.mp4',a=9.55,b=11.95,t=16.75,g=2,fa=.9,fb=.9)],
  sfx=[['tick',1.17,1.33,2.489,9,0.0],['tick',1.17,1.33,2.534,9,1.0],['tick',1.17,1.33,2.583,9,2.0],['tick',1.17,1.33,2.653,9,-2.0],['cristal',.3,3,5.0,16],['gota',0,2.4,6.30,3],['gota',0,2.4,7.40,2,-2],['abre',0,1.5,8.30,-4],['toque',0,1.4,15.52,-3],['toque',0,1.4,17.76,-6,3]],
  mus=dict(f='mus/negro.mp3',cortes=[[0,8.75],[10.0,30]],g=0,env=[[0,.35,.7,19.4],[-7,-5,0,0]])))

# ───────── DUCHA · CINE REAL · «El toallero»
D=.41 # la madre habla más despacio: su plano se alarga y todo lo de después se corre
V,P=voz('cn1',[(.18,3.0,.16),(3.94,4.76,3.0),(5.92,6.9,4.42),(7.18,7.8,5.84)]); V2,P2=voz('cn2',[(.12,2.06,11.92+D),(2.6,4.22,14.1+D),(7.2,9.14,16.62+D),(9.4,10.04,18.78+D)])
q=lambda i:P[i][1]; r=lambda i:P2[i][1]
G=[dict(a=0,z=2.74,fs=100,sig=1,l=[['¿De',-.1],['qué',-.1],['se',-.1],['agarra',-.1],['|',0],['tu',q(5)],['madre',q(6),1],['para',q(7)],['salir',q(8)],['|',0],['de',q(9)],['la',q(10)],['bañera?',q(11)]]),
   g(P,12,14,2.74,4.5,(13,)), g(P,14,19,4.5,6.8,(18,),(16,)),
   dict(a=6.96,z=9.3,fs=88,w=600,l=[['«¿Mamá?',7.07],['¿Todo',8.38],['bien?»',8.6]]), dict(a=9.24,z=11.28,fs=88,w=600,l=[['«Sí,',9.36],['hija…',9.7],['ya',10.57],['salgo.»',10.76]]),
   g(P2,0,7,12.1,14.3,(6,),(5,),fs=96,top=272)]
guarda('toallero',dict(dur=20.7,b='b_toallero/',g=G,cr=[15.5,16.42,'Escena recreada',300],gol=[[5.38,13]],
  planos=[dict(clip='clip/t1.mp4',t0=0,t1=2.74,ini=0),dict(clip='clip/t1.mp4',t0=2.74,t1=4.5,ini=2.76),dict(clip='clip/t1.mp4',t0=4.5,t1=6.1,ini=4.54),dict(clip='clip/t1.mp4',t0=6.1,t1=6.92,ini=6.0,vel=.28,mezcla=1),dict(clip='clip/t1.mp4',t0=6.92,t1=9.24,ini=6.28),dict(clip='clip/t1.mp4',t0=9.24,t1=10.53,ini=8.65,vel=.62,mezcla=1),dict(clip='clip/t1.mp4',t0=10.53,t1=12.03,ini=9.45),dict(clip='clip/t2.mp4',t0=12.03,t1=14.39,ini=0.04,vel=.60,mezcla=1),dict(img='img/s3.png',t0=14.39,t1=16.72,zoom=[1.0,1.04,.5,.46],vapor=.14,luz=.05),dict(img='img/s1.png',t0=16.72,t1=20.7,zoom=[1.0,1.055,.42,.62],agarra=.022,limpia=.82,agua=[1010,1125,120,190],luz=.10,sat=[0,.62,.5,1,.84])],
  des=dict(a=14.39,z=15.98,img='antes_r2.jpg',zoom=.04,k=[[14.55,1010],[14.95,900],[15.2,900],[15.88,-130]]),
  f=dict(a=16.72,bl=0,som=1.0,k=[.30,.26,.62,1.4],esc=.14,t=[['Cámbiale la bañera',98],['por una <b class="k" style="color:#FFC42E">ducha.</b>',138]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=690,fy=806),
  voz=V+V2,dial=[dict(f='voz/hj1.mp3',a=.2,b=.80,t=7.02,sala='pasillo'),dict(f='voz/hj1.mp3',a=1.6,b=2.24,t=8.34,sala='pasillo'),dict(f='voz/ma1.mp3',a=.14,b=1.3,t=9.30,sala='baño'),dict(f='voz/ma1.mp3',a=2.06,b=2.68,t=10.51,sala='baño')],
  nat=[dict(f='clip/t1.mp4',a=0,b=2.74,t=0,g=10),dict(f='clip/t1.mp4',a=2.76,b=4.52,t=2.74,g=16),dict(f='clip/t1.mp4',a=4.54,b=5.36,t=4.5,g=14),dict(f='clip/t1.mp4',a=5.36,b=6.25,t=5.32,g=0),dict(f='clip/t2.mp4',a=.04,b=2.42,t=12.03,g=17),dict(f='clip/t2.mp4',a=2.7,b=5.95,t=16.60,g=9,fa=.25,fb=1.2),dict(f='clip/t2.mp4',a=2.9,b=5.2,t=18.7,g=6,fa=1.1,fb=.4)],
  sfx=[['tension',0,5.4,0,-15],['arranca',.72,2.5,5.28,-7],['casa',0,6.2,5.9,20],['desliza',0,1.5,14.55,16],['barra',.34,.62,16.70,23],['toque',0,1.4,19.24,-6,3]],
  mus=dict(f='mus/toallero2.mp3',cortes=[[8.52,30]],t=6.95,g=0,nivel=[[0,6.9,11.6,12.1,14.4,19.8,20.7],[-38,-36,-34,-22,-22.5,-22.5,-26]])))

# ───────── INTEGRAL · EL FANTASMA · «La señal»   (música a 104 pulsos: la última nota del contrabajo cae en 5,77 = el fantasma se deshace; el tema cálido arranca en 11,0 y sus compases caen en 13,31 · 15,62 · 17,92 · 20,23 · 22,54)
Va,Pa=voz('a1y',[(0,1.34,.0),(2.12,4.12,2.08)]); Vb,Pb=voz('a2y',[(0,.80,4.34),(1.54,2.46,5.10)])
Vc,Pc=voz('an',[(.06,2.70,11.12),(2.98,6.40,13.78),(6.70,7.70,16.90),(7.80,8.90,18.02),(9.44,11.52,19.50),(11.53,12.40,21.90)])
q=lambda i:Pc[i][1]; print('narrador',[(w,a) for w,a,b in Pc])
S7=[14.12,14.86,15.82]
G=[dict(a=0,z=2.06,fs=112,sig=1,l=[['Tú',-.3],['me',-.3],['das',-.3],['|',0],['la',.02],['señal…',.16,1]]),
   dict(a=2.06,z=4.15,fs=112,l=[['y',2.18],['yo',2.34],['te',2.64],['doy',2.80],['|',0],['plantón.',3.06,1]]),
   dict(a=4.28,z=5.98,fs=118,puf=1,l=[['¿Empezar?',4.38],['|',0],['Mañana.',5.14,1]]),
   dict(a=11.1,z=12.44,fs=100,l=[['En',q(0)],['el',q(1)],['club',q(2)],['|',0],['te',q(3)],['elegimos',q(4),1]]),
   dict(a=12.38,z=13.66,fs=176,top=896,col='#15120B',cae=13.24,l=[['una',q(5)+.25],['sola',q(6)+.05],['|',0],['empresa.',q(7)-.08]])]
guarda('senal',dict(dur=23.7,b='b_senal/',g=G,gol=[[6.02,10],[6.62,9]],
  fichas=[dict(a=8.8,z=11.0,tipo='no',top=296,h=100,gap=14,w=800,filas=[[8.92,'Lunes','Sin respuesta'],[9.40,'Martes','Sin respuesta'],[9.88,'Miércoles','Sin respuesta'],[10.36,'Jueves','Sin respuesta']]),
          dict(a=13.9,z=17.92,tipo='si',top=296,h=104,gap=16,w=700,filas=[[S7[0],'Con nombre'],[S7[1],'Con cara'],[S7[2],'Con 10 normas firmadas']])],
  planos=[dict(clip='clip/a1.mp4',t0=0,t1=4.15,ini=0,vel=.94,mezcla=1),dict(clip='clip/a1.mp4',t0=4.15,t1=6.45,ini=3.96),dict(clip='clip/a1.mp4',t0=6.45,t1=7.55,ini=6.34),dict(clip='clip/a1.mp4',t0=7.55,t1=8.70,ini=7.62,vel=1.1),dict(clip='clip/a1.mp4',t0=8.70,t1=11.0,ini=8.98,vel=.87,mezcla=1),
    dict(clip='clip/a2.mp4',t0=11.0,t1=14.0,ini=.19),dict(clip='clip/a2.mp4',t0=14.0,t1=17.92,ini=3.19,vel=.60,mezcla=1),
    dict(clip='clip/a3l.mp4',t0=17.92,t1=19.52,ini=0.02,vel=1.22,mezcla=1,baja=172),dict(clip='clip/a3l.mp4',t0=19.52,t1=20.17,ini=1.97,baja=172),dict(clip='clip/a3l.mp4',t0=20.17,t1=23.7,ini=2.62,vel=.375,mezcla=1,baja=172,zoom=[1.0,1.035,.5,.60])],
  f=dict(a=17.92,bl=0,col='#15120B',neg=1,nofl=1,k=[.34,.10,1.60,9],esc=.16,t=[['Reformas',112],['sin <b class="k">fantasmas.</b>',142]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=676),
  voz=Va+Vb+Vc,
  nat=[dict(f='clip/a1.mp4',a=6.36,b=7.5,t=6.47,g=26),dict(f='clip/a2.mp4',a=.9,b=2.9,t=11.71,g=5,fa=.2,fb=.3),dict(f='clip/a2.mp4',a=3.9,b=5.7,t=15.1,g=-2,fa=.15,fb=.5)],
  sfx=[['sobre',.40,1.50,.20,8],['sobre',2.9,3.45,1.72,10],['sobre',1.22,1.46,2.05,7,-2],['latigo',.70,1.02,5.60,-3,-4],['sabana_cae',.40,1.40,5.68,12,-2],['sabana_cae',1.84,2.6,5.98,12,-1],
       ['casa',0,5.0,6.2,15,-1.5],['vibra',.15,1.10,8.72,20],['tono',0,1.5,8.80,-9],['vibra',.15,.72,10.46,20,-.6],['fila',0,.45,8.90,3],['fila',0,.45,9.38,3,1.0],['fila',0,.45,9.86,3,2.0],['fila',0,.45,10.34,3,3.2],
       ['latigo',.55,1.75,12.02,6],['caja',.06,.46,S7[0]-.08,0],['caja',.06,.46,S7[1]-.08,0,2.0],['caja',.06,.46,S7[2]-.08,0,4.0],['tela_baja',.9,1.3,17.86,8],['tela_baja',1.95,2.7,18.22,0],['tela_baja',.28,1.2,19.42,12,5]],
  mus=dict(f='mus/senal.mp3',cortes=[[3.46,9.95]],t=0,g=-5,otra=[[11.50,26.0,10.97]],env=[[0,5.9,6.6,23.7],[3.5,3.5,0,0]],brillo=[0,6.45,.62])))

# ───────── BAÑO · LA PEGATINA · «Despega el baño viejo»   (110 pulsos: un pulso = .5455 s; la música se corta en 10,36 y vuelve de golpe en 12,60)
V,P=voz('dp',[(.10,1.75,.12),(1.88,3.45,1.82),(4.28,5.95,3.82),(6.50,8.55,5.92),(9.05,10.40,8.42),(10.95,12.98,10.16),(13.44,14.80,12.80),(15.10,17.00,14.74),(17.20,18.90,16.84),(19.20,21.40,19.46),(21.55,22.48,21.78)])
s=lambda i:P[i][1]; print('despega',[(i,w,a) for i,(w,a,b) in enumerate(P)])
G=[dict(a=0,z=3.32,fs=98,sig=1,l=[['¿Y',-.3],['si',-.3],['tu',-.3],['baño',-.3],['viejo…',-.2],['|',0],['se',s(5)],['pudiera',s(6)],['despegar?',s(7),1]]),
   dict(a=3.74,z=5.46,l=[['Los',s(8)],['azulejos',s(9)],['|',0],['de',s(10)],['tu',s(11)],['abuela.',s(12),1]]),
   dict(a=5.86,z=8.0,l=[['La',s(13)],['cortina…',s(14)],['|',0],['que',s(15)],['se',s(16)],['te',s(17)],['pega.',s(18),1]]),
   dict(a=8.36,z=9.72,fs=98,top=284,l=[['El',s(19)],['grifo',s(20)],['que',s(21)],['gotea.',s(22),1]]),
   dict(a=10.1,z=12.42,l=[['Despegarlo…',s(23)],['|',0],['no',s(24),1],['se',s(25),1],['puede.',s(26),1]]),
   dict(a=12.76,z=14.56,fs=128,som=.0,l=[['Cambiarlo,',s(27)+.06],['sí.',s(28),1]]),
   dict(a=14.66,z=16.72,fs=98,som=.45,l=[['Nosotros',s(29)],['te',s(30)],['elegimos',s(31)],['|',0],['la',s(32)],['empresa.',s(33),1]]),
   dict(a=16.8,z=19.14,fs=112,top=366,som=.62,l=[['Tú…',s(34)],['los',s(35)],['azulejos.',s(36),1]])]
guarda('despega',dict(dur=23.7,b='b_despega/',g=G,gol=[[3.28,12],[11.37,7],[11.53,8],[11.71,9]],cr=[14.9,16.5,'Imagen recreada',1210],
  gota=[8.50,531,632,690],muestras=dict(a=16.5,z=19.14,tq=[[17.46,1],[18.01,2],[18.55,3]]),planos=[],
  f=dict(a=19.14,bl=0,som=.62,k=[.34,.14,.62,1.5],esc=.14,t=[['Cambia tu',104],['<b class="k" style="color:#FFC42E">baño viejo.</b>',146]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=650,fy=776),
  voz=V,nat=[],
  sfx=[['despega',.15,1.35,.25,13],['despega',1.55,2.85,1.82,20],['plof',.62,.98,3.24,7],
       ['despega',2.05,3.60,4.05,17],['despega',.20,1.40,6.22,19,-2],['despega',2.90,3.60,7.40,18,-1],['gota',.3,1.6,8.85,9,2],['tela_baja',.28,1.0,3.36,13,6],['tela_baja',.28,1.0,5.46,12,7],['tela_baja',.28,1.0,7.98,13,5],['tela_baja',.28,1.0,9.64,12,8],['despega',2.98,3.55,9.12,17,4],
       ['plof',.62,.98,11.33,8],['plof',.62,.98,11.49,9,-3],['plof',.62,.98,11.66,10,4],['despega',1.9,3.60,12.18,22,-4],['despega',2.6,3.55,12.42,18,3],
       ['cristal',.3,1.6,16.52,8,4],['fila',0,.45,17.44,4,-2],['cascada',.15,1.45,17.46,13,4],['fila',0,.45,17.99,4,0],['cascada',.15,1.45,18.01,13,6],['fila',0,.45,18.53,4,2],['cascada',.15,1.45,18.55,14,3],['toque',0,1.4,19.42,-3],['toque',0,1.4,21.74,-6,3]],
  mus=dict(f='mus/despega.mp3',cortes=[[0,10.36]],t=0,g=-7,otra=[[13.09,24.5,12.60]],env=[[0,3.2,3.35,10.3,12.6,19.0,19.3,23.7],[0,0,-1,-1,1.5,1.5,-1,-1]])))

# ───────── BAÑO · EL MÓVIL · «Visto, visto, visto»   (los tres puntos de «escribiendo…» se vuelven tres gotas; la gota de oro abre la onda en 12,40 y ahí entra el tema)
pl=lambda t,g,s:['plics',round(1.05*2**(-s/12)-.05,3),round(1.05*2**(-s/12)+1.3,3),round(t-.05,3),g,s]   # la gota suena justo cuando toca
V,P=voz('vi',[(.04,2.0,.06),(2.20,3.70,1.80),(4.18,6.30,4.30),(7.28,8.05,7.72),(8.54,10.65,9.15),(11.34,13.80,12.64),(13.95,17.25,15.05),(17.40,19.74,18.80),(19.76,20.56,21.35)])
s=lambda i:P[i][1]; print('visto',[(i,w,a) for i,(w,a,b) in enumerate(P)])
G=[dict(a=0,z=1.80,l=[['Pides',-.3],['precio',-.3],['|',0],['para',s(2)],['el',s(3)],['baño…',s(4),1]]),
   dict(a=1.80,z=4.20,l=[['y',s(5)],['te',s(6)],['dejan',s(7)],['|',0],['en',s(8)],['visto.',s(9),1]]),
   dict(a=4.26,z=7.42,fs=100,l=[['Espera…',s(10)],['que',s(12)],['está',s(13)],['|',0],['escribiendo.',s(14),1]]),
   dict(a=7.66,z=9.0,fs=132,l=[['Pues',s(15)],['no.',s(16),1]]),
   dict(a=9.1,z=12.1,l=[['Y',s(17)],['el',s(18)],['grifo…',s(19)],['|',0],['goteando.',s(20),1]]),
   dict(a=12.6,z=15.0,fs=94,l=[['En',s(21)],['el',s(22)],['club',s(23)],['sí',s(24),1],['hay',s(25)],['|',0],['alguien',s(26)],['al',s(27)],['otro',s(28)],['lado.',s(29)]]),
   dict(a=15.04,z=16.62,l=[['Te',s(30)],['decimos',s(31)],['|',0],['qué',s(32)],['empresa',s(33),1],['es…',s(34)]]),
   dict(a=16.62,z=18.5,l=[['y',s(35)],['te',s(36)],['llama',s(37)],['|',0],['solo',s(38),1],['esa.',s(39),1]])]
guarda('visto',dict(dur=23.3,b='b_visto/',g=G,yb=1056,planos=[],nat=[],cr=[13.5,15.4,'Imagen recreada',1120],
  fondo=dict(tex=[['V0','pg/viejo_cel.png'],['V1','pg/viejo_cel_b1.png'],['V2','pg/viejo_cel_b2.png'],['N0','pg/terracota.png'],['N1','pg/terracota_b1.png'],['N2','pg/terracota_b2.png']],
    cam=[[0,[758,1074,640]],[9.0,[770,1070,612],'l'],[9.80,[790,1160,414],'s'],[12.35,[790,1156,402],'l'],[13.7,[776,1060,602],'s'],[18.4,[770,1050,590],'l'],[19.6,[540,889,1000],'s'],[23.3,[540,878,984],'l']],
    foco=[[0,.95],[9.05,.95],[9.75,0,'s']],focoN=[[12.4,.1],[13.7,.62,'s'],[18.4,.62],[19.4,0,'s']],onda=[12.40,787,1263]),
  chat=[dict(t=-.09,lado='d',txt='Hola, ¿me das precio<br>para un baño?',est=[2.66,'Visto el lunes'],z=9.02),
    dict(t=3.40,lado='d',txt='¿Hola?',est=[3.80,'Visto el martes'],z=9.02),
    dict(t=4.36,lado='i',tipo='esc',para=6.72,z=7.38),
    dict(t=8.14,lado='d',txt='¿Sigues ahí?',est=[8.52,'Visto el jueves'],z=9.10),
    dict(t=8.86,lado='i',tipo='esc',va=[9.10,9.76,530,884],z=9.86,cae=[10.05,10.50,10.95],suelto=1),
    dict(t=13.0,lado='c',txt='Hola, Marta.<br><b>Ya tenemos tu empresa.</b>',z=18.42),
    dict(t=15.78,tipo='tarjeta',txt=['Tu empresa','Elegida para tu baño'],llama=16.95,z=18.46)],
  gotas=[[10.05,434,884,1262,'ag',1],[10.50,530,884,1262,'ag',1],[10.95,626,884,1262,'ag',1],[12.24,787,1240,1263,'or']],
  f=dict(a=18.5,bl=0,som=.95,k=[.40,.20,.72,1.6],esc=.14,t=[['Aquí sí te',104],['<b class="k" style="color:#FFC42E">contestan.</b>',150]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=652,fy=778),
  voz=V,
  sfx=[['burbuja',0,.4,.0,-2,1],pl(1.32,-3,-1),['fila',0,.45,2.64,5,-1],pl(3.20,-4,1),['burbuja',0,.4,3.38,-3],['fila',0,.45,3.78,5,1],['burbuja',0,.4,4.34,-2,-5],pl(6.80,0,-2),['burbuja',0,.4,7.36,-3,-9],
       ['burbuja',0,.4,8.12,-3,2],['fila',0,.45,8.50,4,3],['burbuja',0,.4,8.84,-4,-5],['tela_baja',.28,1.0,9.12,12,3],
       pl(10.42,9,4),pl(10.87,9,2),pl(11.32,9,0),pl(12.39,13,-5),['onda',.45,4.2,11.95,6],
       ['burbuja',0,.4,12.98,6,4],['burbuja',0,.4,15.76,6,7],['cristal',.3,2.2,16.93,12,5],['cristal',.3,2.2,17.80,9,5],['toque',0,1.4,18.86,-3],['toque',0,1.4,21.32,-6,3]],
  mus=dict(f='mus/visto.mp3',cortes=[],t=0,g=-4,otra=[[2.42,5.4,.03],[9.95,12.35,2.62],[12.45,15.4,7.70]],f2='mus/visto2.mp3',otra2=[[0,13.8,12.40]],g2=-4)))
