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
V,P=voz('ng1',[(.0,1.7,.22),(2.72,3.6,2.62),(4.34,5.16,3.84),(6.1,7.78,5.20),(8.12,8.86,7.08),(9.22,10.1,8.02),(10.84,12.2,9.62),(12.72,13.4,11.27),])
V2,P2=voz('ng3',[(.12,3.42,12.30),(3.94,7.0,15.84)]); V+=V2; u=lambda i:P2[i][1]
t=lambda i:P[i][1]
G=[dict(a=0,z=2.5,sig=1,l=[['El',-.2],['#rueda',-.2],['|',0],['le',t(2)],['echas',t(3)],['lejía.',t(4),1]]),
   dict(a=2.5,z=4.94,l=[['El',2.3],['#rueda',2.3],['|',0],['vuelve',t(7)],['a',t(8)],['estar',t(9)],['|',0],['negro.',t(10),1]]),
   g(P,11,16,5.05,7.04,(15,),(13,)), g(P,16,21,7.04,9.30,(17,),(18,)),
   dict(a=9.4,z=11.2,l=[['Eso',t(22)],['no',t(23)],['|',0],['se',t(24)],['frota.',t(25),1]]),
   dict(a=11.2,z=12.26,fs=132,l=[['Se',t(26)],['cambia.',t(27),1]]),
   dict(a=13.58,z=15.54,top=424,fs=80,nw=1,l=[['te',u(5)],['buscamos',u(6)],['la',u(7)],['empresa',u(8)-.05],['|',0],['que',u(9)],['lo',u(10)],['cambia.',u(11),1]])]
guarda('negro',dict(dur=19.6,marca=[[12.36,15.54,290]],b='b_negro/',g=G,rueda=[[0,1],[2.5,5,7.5,7.5]],cr=[14.1,15.5,'Imagen recreada'],
  gol=[[9.50,6],[10.15,11]],lupa=[5.0,4.375],
  planos=[dict(clip='clip/n1.mp4',t0=0,t1=2.5,ini=0),dict(clip='clip/n1.mp4',t0=2.5,t1=5.0,ini=2.48),dict(clip='clip/n1.mp4',t0=9.375,t1=11.25,ini=5.03),dict(clip='clip/n1.mp4',t0=11.25,t1=13.75,ini=7.10,vel=.94,mezcla=1),dict(clip='clip/n1.mp4',t0=13.75,t1=19.6,ini=9.5,vel=.415,mezcla=1)],
  tr=[dict(t=2.5,n=14,tipo='brillo'),dict(t=5.0,n=10,tipo='fundido',za=1.05,zb=1.0),dict(t=9.375,n=8,tipo='fundido',za=1.0,zb=1.0),dict(t=11.25,n=16,tipo='polvo'),dict(t=13.75,n=14,tipo='fundido',za=1.16,zb=1.14,ca=[.45,.62],cb=[.45,.5])],
  f=dict(a=15.6,bl=20,osc=.46,k=[.12,.10,.42,1.3],esc=.16,t=[['No lo frotes.',116],['<b class="k" style="color:#FFC42E;font-size:172px">Cámbialo.</b>',172]],p='Pide tu presupuesto.<br><b>Es gratis.</b>',py=728,fy=900),
  voz=V,nat=[dict(f='clip/n1.mp4',a=0,b=2.5,t=0,g=17),dict(f='clip/n1.mp4',a=2.48,b=4.98,t=2.5,g=11),dict(f='clip/n1.mp4',a=5.03,b=7.0,t=9.375,g=3),dict(f='clip/n1.mp4',a=7.10,b=9.45,t=11.25,g=6,v=.94),dict(f='clip/n1.mp4',a=9.5,b=11.95,t=13.75,g=10,fa=.05,fb=1.1),dict(f='clip/n1.mp4',a=9.6,b=11.95,t=15.15,g=6,fa=.9,fb=.9),dict(f='clip/n1.mp4',a=9.55,b=11.95,t=16.75,g=2,fa=.9,fb=.9),dict(f='clip/n1.mp4',a=9.6,b=11.0,t=18.2,g=0,fa=.9,fb=.5)],
  sfx=[['tick',1.17,1.33,2.489,9,0.0],['tick',1.17,1.33,2.534,9,1.0],['tick',1.17,1.33,2.583,9,2.0],['tick',1.17,1.33,2.653,9,-2.0],['cristal',.3,3,5.0,16],['gota',0,2.4,6.30,3],['gota',0,2.4,7.40,2,-2],['abre',0,1.5,8.30,-4],['toque',0,1.4,12.40,-7,5],['toque',0,1.4,15.82,-3],['toque',0,1.4,18.06,-6,3]],
  mus=dict(f='mus/negro.mp3',cortes=[[0,8.75],[10.0,30]],g=0,env=[[0,.35,.7,19.6],[-7,-5,0,0]])))

# ───────── DUCHA · CINE REAL · «El toallero»
D=.41 # la madre habla más despacio: su plano se alarga y todo lo de después se corre
V,P=voz('cn1',[(.18,3.0,.16),(3.94,4.76,3.0),(5.92,6.9,4.42),(7.18,7.8,5.84)]); V2,P2=voz('cn3',[(.12,1.98,12.26),(2.46,5.16,14.58),(7.38,10.44,17.56)])
q=lambda i:P[i][1]; r=lambda i:P2[i][1]
G=[dict(a=0,z=2.74,fs=100,sig=1,l=[['¿De',-.1],['qué',-.1],['se',-.1],['agarra',-.1],['|',0],['tu',q(5)],['madre',q(6),1],['para',q(7)],['salir',q(8)],['|',0],['de',q(9)],['la',q(10)],['bañera?',q(11)]]),
   g(P,12,14,2.74,4.5,(13,)), g(P,14,19,4.5,6.8,(18,),(16,)),
   dict(a=6.96,z=9.3,fs=88,w=600,l=[['«¿Mamá?',7.07],['¿Todo',8.38],['bien?»',8.6]]), dict(a=9.24,z=11.28,fs=88,w=600,l=[['«Sí,',9.36],['hija…',9.7],['ya',10.57],['salgo.»',10.76]]),
   g(P2,0,6,12.1,14.2,(5,),(3,),fs=96,top=272), dict(a=14.72,z=17.02,fs=76,top=424,nw=1,l=[['te',r(11)-.1],['buscamos',r(12)-.1],['quién',r(13)],['lo',r(14)],['haga.',r(15),1]])]
guarda('toallero',dict(dur=21.1,marca=[[14.70,17.02,286]],b='b_toallero/',g=G,cr=[15.0,16.8,'Escena recreada',524],gol=[[5.38,13]],
  planos=[dict(clip='clip/t1.mp4',t0=0,t1=2.74,ini=0),dict(clip='clip/t1.mp4',t0=2.74,t1=4.5,ini=2.76),dict(clip='clip/t1.mp4',t0=4.5,t1=6.1,ini=4.54),dict(clip='clip/t1.mp4',t0=6.1,t1=6.92,ini=6.0,vel=.28,mezcla=1),dict(clip='clip/t1.mp4',t0=6.92,t1=9.24,ini=6.28),dict(clip='clip/t1.mp4',t0=9.24,t1=10.53,ini=8.65,vel=.62,mezcla=1),dict(clip='clip/t1.mp4',t0=10.53,t1=12.03,ini=9.45),dict(clip='clip/t2.mp4',t0=12.03,t1=14.39,ini=0.04,vel=.60,mezcla=1),dict(img='img/s3.png',t0=14.39,t1=17.10,zoom=[1.0,1.04,.5,.46],vapor=.14,luz=.05),dict(img='img/s1.png',t0=17.10,t1=21.1,zoom=[1.0,1.055,.42,.62],agarra=.022,limpia=.82,agua=[1010,1125,120,190],luz=.10,sat=[0,.62,.5,1,.84])],
  des=dict(a=14.62,z=16.52,img='antes_r2.jpg',zoom=.04,k=[[14.90,1010],[15.30,900],[15.55,900],[16.40,-130]]),
  tr=[dict(t=2.74,n=14,tipo='mueve',dir=[0,1]),dict(t=4.5,n=12,tipo='mueve',dir=[0,-1]),dict(t=6.92,n=18,tipo='agujero',c=[.60,.57]),dict(t=9.24,n=14,tipo='mueve',dir=[1,0],banda=170),dict(t=12.03,n=16,tipo='pase'),dict(t=14.39,n=12,tipo='fundido',za=1.06,zb=1.0,capa=['antes_r2.jpg',1010]),dict(t=17.10,n=16,tipo='empareja',a=[.69,.56],b=[.36,.60],s=3.2)],
  f=dict(a=17.10,bl=0,som=1.0,k=[.42,.36,.72,1.5],esc=.14,t=[['Cámbiale la bañera',98],['por una <b class="k" style="color:#FFC42E">ducha.</b>',138]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=690,fy=806),
  voz=V+V2,dial=[dict(f='voz/hj1.mp3',a=.2,b=.80,t=7.02,sala='pasillo'),dict(f='voz/hj1.mp3',a=1.6,b=2.24,t=8.34,sala='pasillo'),dict(f='voz/ma1.mp3',a=.14,b=1.3,t=9.30,sala='baño'),dict(f='voz/ma1.mp3',a=2.06,b=2.68,t=10.51,sala='baño')],
  nat=[dict(f='clip/t1.mp4',a=0,b=2.74,t=0,g=10),dict(f='clip/t1.mp4',a=2.76,b=4.52,t=2.74,g=16),dict(f='clip/t1.mp4',a=4.54,b=5.36,t=4.5,g=14),dict(f='clip/t1.mp4',a=5.36,b=6.25,t=5.32,g=0),dict(f='clip/t2.mp4',a=.04,b=2.42,t=12.03,g=17),dict(f='clip/t2.mp4',a=2.7,b=5.95,t=16.96,g=9,fa=.25,fb=1.2),dict(f='clip/t2.mp4',a=2.9,b=5.2,t=19.0,g=6,fa=1.1,fb=.4)],
  sfx=[['tension',0,5.4,0,-15],['arranca',.72,2.5,5.28,-7],['casa',0,6.2,5.9,20],['toque',0,1.4,14.72,-8,5],['desliza',0,1.5,15.0,16],['barra',.34,.62,17.12,23],['toque',0,1.4,19.72,-6,3]],
  mus=dict(f='mus/toallero2.mp3',cortes=[[8.52,30]],t=6.95,g=0,nivel=[[0,6.9,11.6,12.1,14.4,20.2,21.1],[-38,-36,-34,-22,-22.5,-22.5,-26]])))

# ───────── INTEGRAL · EL FANTASMA · «La señal»   (música a 104 pulsos: la última nota del contrabajo cae en 5,77 = el fantasma se deshace; el tema cálido arranca en 11,0 y sus compases caen en 13,31 · 15,62 · 17,92 · 20,23 · 22,54)
Va,Pa=voz('a1y',[(0,1.34,.0),(2.12,4.12,2.08)]); Vb,Pb=voz('a2y',[(0,.80,4.34),(1.54,2.46,5.10)])
Vc,Pc=voz('an2',[(.10,2.32,11.10),(2.36,3.90,13.30),(4.10,6.14,14.98),(8.03,10.04,17.04),(10.26,12.50,19.20),(12.66,15.62,21.50)])
q=lambda i:Pc[i][1]; print('narrador',[(w,a) for w,a,b in Pc])
S7=[q(12)-.05,q(20)-.05]
G=[dict(a=0,z=2.06,fs=112,sig=1,l=[['Tú',-.3],['me',-.3],['das',-.3],['|',0],['la',.02],['señal…',.16,1]]),
   dict(a=2.06,z=4.15,fs=112,l=[['y',2.18],['yo',2.34],['te',2.64],['doy',2.80],['|',0],['plantón.',3.06,1]]),
   dict(a=4.28,z=5.98,fs=118,puf=1,l=[['¿Empezar?',4.38],['|',0],['Mañana.',5.14,1]]),
   dict(a=12.10,z=13.38,fs=104,top=432,l=[['te',q(5)],['buscamos…',q(6)]]),
   dict(a=13.34,z=15.05,fs=142,top=880,col='#15120B',cae=14.44,l=[['una',q(7)],['empresa',q(8)],['|',0],['de',q(9)-.03],['verdad.',q(10)-.05]])]
guarda('senal',dict(dur=25.0,b='b_senal/',marca=[[11.28,13.38,290]],g=G,gol=[[6.02,10],[6.62,9]],
  fichas=[dict(a=8.8,z=11.0,tipo='no',top=296,h=100,gap=14,w=800,filas=[[8.92,'Lunes','Sin respuesta'],[9.40,'Martes','Sin respuesta'],[9.88,'Miércoles','Sin respuesta'],[10.36,'Jueves','Sin respuesta']]),
          dict(a=15.1,z=18.92,tipo='si',top=300,h=112,gap=18,w='auto',filas=[[S7[0],'Sabes quién es desde el primer día'],[S7[1],'Si falla, te buscamos otra']])],
  planos=[dict(clip='clip/a1.mp4',t0=0,t1=4.15,ini=0,vel=.94,mezcla=1),dict(clip='clip/a1.mp4',t0=4.15,t1=6.45,ini=3.96),dict(clip='clip/a1.mp4',t0=6.45,t1=7.55,ini=6.34),dict(clip='clip/a1.mp4',t0=7.55,t1=8.70,ini=7.62,vel=1.1),dict(clip='clip/a1.mp4',t0=8.70,t1=11.0,ini=8.98,vel=.87,mezcla=1),
    dict(clip='clip/a2.mp4',t0=11.0,t1=13.3,ini=.15,vel=.80,mezcla=1),dict(clip='clip/a2.mp4',t0=13.3,t1=14.55,ini=1.99,vel=.47,mezcla=1),dict(clip='clip/a2.mp4',t0=14.55,t1=15.0,ini=2.58,vel=1.15,mezcla=1),dict(clip='clip/a2.mp4',t0=15.0,t1=16.0,ini=3.10,vel=.56,mezcla=1),dict(clip='clip/a2.mp4',t0=16.0,t1=17.1,ini=3.66,vel=1.0),dict(clip='clip/a2.mp4',t0=17.1,t1=19.08,ini=4.76,vel=.48,mezcla=1),
    dict(clip='clip/a3l.mp4',t0=19.08,t1=20.1,ini=0,vel=1.0,baja=172),dict(clip='clip/a3l.mp4',t0=20.1,t1=21.42,ini=1.02,vel=.72,mezcla=1,baja=172),dict(clip='clip/a3l.mp4',t0=21.42,t1=22.07,ini=1.97,baja=172),dict(clip='clip/a3l.mp4',t0=22.07,t1=25.0,ini=2.62,vel=.44,mezcla=1,baja=172,zoom=[1.0,1.03,.5,.60])],
  tr=[dict(t=4.15,n=16,tipo='aleja',a=[.27,.40],b=[.555,.445],s=2.1),dict(t=6.45,n=16,tipo='empareja',a=[.45,.70],b=[.47,.42],s=3.0),dict(t=7.55,n=12,tipo='mueve',dir=[0,-1]),dict(t=8.70,n=18,tipo='anochece'),dict(t=11.0,n=26,tipo='amanece'),dict(t=19.08,n=11,antes=1,tipo='sabana')],
  f=dict(a=19.08,bl=0,col='#15120B',neg=1,nofl=1,k=[.40,.16,2.42,9],esc=.16,t=[['Reformas',112],['sin <b class="k">fantasmas.</b>',142]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=676),
  voz=Va+Vb+Vc,
  nat=[dict(f='clip/a1.mp4',a=6.36,b=7.5,t=6.47,g=26),dict(f='clip/a2.mp4',a=.9,b=2.9,t=11.71,g=5,fa=.2,fb=.3),dict(f='clip/a2.mp4',a=3.9,b=5.7,t=15.1,g=-2,fa=.15,fb=.5)],
  sfx=[['sobre',.40,1.50,.20,8],['sobre',2.9,3.45,1.72,10],['sobre',1.22,1.46,2.05,7,-2],['latigo',.70,1.02,5.60,-3,-4],['sabana_cae',.40,1.40,5.68,12,-2],['sabana_cae',1.84,2.6,5.98,12,-1],
       ['casa',0,5.0,6.2,15,-1.5],['vibra',.15,1.10,8.72,20],['tono',0,1.5,8.80,-9],['vibra',.15,.72,10.46,20,-.6],['fila',0,.45,8.90,3],['fila',0,.45,9.38,3,1.0],['fila',0,.45,9.86,3,2.0],['fila',0,.45,10.34,3,3.2],
       ['toque',0,1.4,11.32,-6,5],['latigo',.55,1.75,12.30,6],['caja',.06,.46,S7[0]-.08,0],['caja',.06,.46,S7[1]-.08,0,2.0],['tela_baja',.28,1.0,18.58,21,-2],['latigo',.55,1.2,18.62,2,-3],['tela_baja',.9,1.3,19.06,8],['tela_baja',1.95,2.7,19.40,0],['tela_baja',.28,1.2,21.32,12,5]],
  mus=dict(f='mus/senal.mp3',cortes=[[3.46,9.95]],t=0,g=-5,otra=[[11.50,20.90,10.97],[19.594,26.0,20.218]],env=[[0,5.9,6.6,10.9,11.1,25.0],[3.5,3.5,0,0,3.2,3.2]],brillo=[0,6.45,.62])))

# ───────── BAÑO · LA PEGATINA · «Despega el baño viejo»   (110 pulsos: un pulso = .5455 s; la música se corta en 10,36 y vuelve de golpe en 12,60)
V,P=voz('dp',[(.10,1.75,.12),(1.88,3.45,1.82),(4.28,5.95,3.82),(6.50,8.55,5.92),(9.05,10.40,8.42),(10.95,12.98,10.16),(13.44,14.80,12.80),])
V2,P2=voz('dp2',[(.06,2.74,14.66),(3.22,5.32,17.46)]); V+=V2; u=lambda i:P2[i][1]; V+=voz('dp',[(19.20,21.40,20.0),(21.55,22.48,22.32)])[0]
s=lambda i:P[i][1]; print('despega',[(i,w,a) for i,(w,a,b) in enumerate(P)])
G=[dict(a=0,z=3.32,fs=98,sig=1,l=[['¿Y',-.3],['si',-.3],['tu',-.3],['baño',-.3],['viejo…',-.2],['|',0],['se',s(5)],['pudiera',s(6)],['despegar?',s(7),1]]),
   dict(a=3.74,z=5.46,l=[['Los',s(8)],['azulejos',s(9)],['|',0],['de',s(10)],['tu',s(11)],['abuela.',s(12),1]]),
   dict(a=5.86,z=8.0,l=[['La',s(13)],['cortina…',s(14)],['|',0],['que',s(15)],['se',s(16)],['te',s(17)],['pega.',s(18),1]]),
   dict(a=8.36,z=9.72,fs=98,top=284,l=[['El',s(19)],['grifo',s(20)],['que',s(21)],['gotea.',s(22),1]]),
   dict(a=10.1,z=12.42,l=[['Despegarlo…',s(23)],['|',0],['no',s(24),1],['se',s(25),1],['puede.',s(26),1]]),
   dict(a=12.76,z=14.56,fs=128,som=.0,l=[['Cambiarlo,',s(27)+.06],['sí.',s(28),1]]),
   dict(a=15.2,z=17.36,fs=86,top=430,som=.45,nw=1,l=[['te',u(5)],['buscamos',u(6)],['la',u(7)],['empresa.',u(8)-.05]]),
   dict(a=17.42,z=19.69,fs=106,top=292,som=.62,l=[['Tú…',u(9)],['eliges',u(10)],['|',0],['los',u(11)],['azulejos.',u(12),1]])]
guarda('despega',dict(dur=24.2,marca=[[14.72,17.36,290]],b='b_despega/',g=G,gol=[[3.28,12],[11.37,7],[11.53,8],[11.71,9]],cr=[14.9,17.2,'Imagen recreada',1210],
  gota=[8.50,531,632,690],muestras=dict(a=17.40,z=19.69,tq=[[18.01,1],[18.55,2],[19.10,3]]),planos=[],
  f=dict(a=19.69,bl=0,som=.62,k=[.34,.14,.62,1.5],esc=.14,t=[['Cambia tu',104],['<b class="k" style="color:#FFC42E">baño viejo.</b>',146]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=650,fy=776),
  voz=V,nat=[],
  sfx=[['despega',.15,1.35,.25,13],['despega',1.55,2.85,1.82,20],['plof',.62,.98,3.24,7],
       ['despega',2.05,3.60,4.05,17],['despega',.20,1.40,6.22,19,-2],['despega',2.90,3.60,7.40,18,-1],['gota',.3,1.6,8.85,9,2],['tela_baja',.28,1.0,3.36,13,6],['tela_baja',.28,1.0,5.46,12,7],['tela_baja',.28,1.0,7.98,13,5],['tela_baja',.28,1.0,9.64,12,8],['despega',2.98,3.55,9.12,17,4],
       ['plof',.62,.98,11.33,8],['plof',.62,.98,11.49,9,-3],['plof',.62,.98,11.66,10,4],['despega',1.9,3.60,12.18,22,-4],['despega',2.6,3.55,12.42,18,3],
       ['toque',0,1.4,14.74,-7,5],['cristal',.3,1.6,17.42,8,4],['fila',0,.45,17.99,4,-2],['cascada',.15,1.45,18.01,13,4],['fila',0,.45,18.53,4,0],['cascada',.15,1.45,18.55,13,6],['fila',0,.45,19.08,4,2],['cascada',.15,1.45,19.10,14,3],['toque',0,1.4,19.97,-3],['toque',0,1.4,22.29,-6,3]],
  mus=dict(f='mus/despega.mp3',cortes=[[0,10.36]],t=0,g=-7,otra=[[13.09,24.5,12.60]],env=[[0,3.2,3.35,10.3,12.6,19.5,19.8,24.2],[0,0,-1,-1,1.5,1.5,-1,-1]])))

# ───────── BAÑO · EL MÓVIL · «Visto, visto, visto»   (los tres puntos de «escribiendo…» se vuelven tres gotas; la gota de oro abre la onda en 12,40 y ahí entra el tema)
pl=lambda t,g,s:['plics',round(1.05*2**(-s/12)-.05,3),round(1.05*2**(-s/12)+1.3,3),round(t-.05,3),g,s]   # la gota suena justo cuando toca
V,P=voz('vi',[(.04,2.0,.06),(2.20,3.70,1.80),(4.18,6.30,4.30),(7.28,8.05,7.72),(8.54,10.65,9.15),])
V2,P2=voz('vi2',[(.20,2.62,12.62),(3.28,6.88,15.08)]); V+=V2; u=lambda i:P2[i][1]; V+=voz('vi',[(17.40,19.74,18.98),(19.76,20.56,21.50)])[0]
s=lambda i:P[i][1]; print('visto',[(i,w,a) for i,(w,a,b) in enumerate(P)])
G=[dict(a=0,z=1.80,l=[['Pides',-.3],['precio',-.3],['|',0],['para',s(2)],['el',s(3)],['baño…',s(4),1]]),
   dict(a=1.80,z=4.20,l=[['y',s(5)],['te',s(6)],['dejan',s(7)],['|',0],['en',s(8)],['visto.',s(9),1]]),
   dict(a=4.26,z=7.42,fs=100,l=[['Espera…',s(10)],['que',s(12)],['está',s(13)],['|',0],['escribiendo.',s(14),1]]),
   dict(a=7.66,z=9.0,fs=132,l=[['Pues',s(15)],['no.',s(16),1]]),
   dict(a=9.1,z=12.1,l=[['Y',s(17)],['el',s(18)],['grifo…',s(19)],['|',0],['goteando.',s(20),1]]),
   dict(a=13.7,z=15.04,fs=96,top=430,l=[['sí',u(5),1],['te',u(6)],['contestan.',u(7)]]),
   dict(a=15.08,z=17.06,fs=88,nw=1,l=[['Te',u(8)],['buscamos',u(9)],['la',u(10)],['empresa',u(11),1],['|',0],['para',u(12)],['tu',u(13)],['baño…',u(14)]]),
   dict(a=17.10,z=18.72,fs=104,l=[['y',u(15)],['te',u(16)],['decimos',u(17)],['|',0],['cuál',u(18),1],['es.',u(19),1]])]
guarda('visto',dict(dur=23.5,marca=[[12.72,15.04,290]],b='b_visto/',g=G,yb=1056,planos=[],nat=[],cr=[13.5,15.4,'Imagen recreada',1120],
  fondo=dict(tex=[['V0','pg/viejo_cel.png'],['V1','pg/viejo_cel_b1.png'],['V2','pg/viejo_cel_b2.png'],['N0','pg/terracota.png'],['N1','pg/terracota_b1.png'],['N2','pg/terracota_b2.png']],
    cam=[[0,[758,1074,640]],[9.0,[770,1070,612],'l'],[9.80,[790,1160,414],'s'],[12.35,[790,1156,402],'l'],[13.7,[776,1060,602],'s'],[18.6,[770,1050,590],'l'],[19.8,[540,889,1000],'s'],[23.5,[540,878,984],'l']],
    foco=[[0,.95],[9.05,.95],[9.75,0,'s']],focoN=[[12.4,.1],[13.7,.62,'s'],[18.6,.62],[19.6,0,'s']],onda=[12.40,787,1263]),
  chat=[dict(t=-.09,lado='d',txt='Hola, ¿me das precio<br>para un baño?',est=[2.66,'Visto el lunes'],z=9.02),
    dict(t=3.40,lado='d',txt='¿Hola?',est=[3.80,'Visto el martes'],z=9.02),
    dict(t=4.36,lado='i',tipo='esc',para=6.72,z=7.38),
    dict(t=8.14,lado='d',txt='¿Sigues ahí?',est=[8.52,'Visto el jueves'],z=9.10),
    dict(t=8.86,lado='i',tipo='esc',va=[9.10,9.76,530,884],z=9.86,cae=[10.05,10.50,10.95],suelto=1),
    dict(t=13.0,lado='c',txt='Hola, Marta.<br><b>Ya tenemos tu empresa.</b>',z=18.64),
    dict(t=15.78,tipo='tarjeta',txt=['Tu empresa','Elegida para tu baño'],llama=17.40,z=18.68)],
  gotas=[[10.05,434,884,1262,'ag',1],[10.50,530,884,1262,'ag',1],[10.95,626,884,1262,'ag',1],[12.24,787,1240,1263,'or']],
  f=dict(a=18.72,bl=0,som=.95,k=[.40,.20,.72,1.6],esc=.14,t=[['Aquí sí te',104],['<b class="k" style="color:#FFC42E">contestan.</b>',150]],p='Pide tu presupuesto. <b>Es gratis.</b>',py=652,fy=778),
  voz=V,
  sfx=[['burbuja',0,.4,.0,-2,1],pl(1.32,-3,-1),['fila',0,.45,2.64,5,-1],pl(3.20,-4,1),['burbuja',0,.4,3.38,-3],['fila',0,.45,3.78,5,1],['burbuja',0,.4,4.34,-2,-5],pl(6.80,0,-2),['burbuja',0,.4,7.36,-3,-9],
       ['burbuja',0,.4,8.12,-3,2],['fila',0,.45,8.50,4,3],['burbuja',0,.4,8.84,-4,-5],['tela_baja',.28,1.0,9.12,12,3],
       pl(10.42,9,4),pl(10.87,9,2),pl(11.32,9,0),pl(12.39,13,-5),['onda',.45,4.2,11.95,6],
       ['burbuja',0,.4,12.98,6,4],['burbuja',0,.4,15.76,6,7],['toque',0,1.4,12.74,-8,5],['cristal',.3,2.2,17.38,12,5],['toque',0,1.4,19.06,-3],['toque',0,1.4,21.50,-6,3]],
  mus=dict(f='mus/visto.mp3',cortes=[],t=0,g=-4,otra=[[2.42,5.4,.03],[9.95,12.35,2.62],[12.45,15.4,7.70]],f2='mus/visto2.mp3',otra2=[[0,13.8,12.40]],g2=-4)))
