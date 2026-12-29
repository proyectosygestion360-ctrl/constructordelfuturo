# s_ev2.py : qué suena en cada vídeo de la segunda tanda. KIT = familia de sonidos, música y arreglo; ev_x = los efectos grandes, atados a las palabras
def _en(G): globals().update({k:v for k,v in G.items() if not k.startswith('__') and k not in('KIT','pase_','S2') and not k.startswith('ev_')})
def _s(f,vs,ex=None): # una música, con un arreglo por capítulo
    def g(t,cs,fi,a,b):
        L=[(0.,f,vs[0],0),(t,f,vs[1],0)]+[(c,f,*(vs[2+j] if isinstance(vs[2+j],tuple) else (vs[2+j],4*(j+1)))) for j,c in enumerate(cs)]; L+=ex(a,b) if ex else []; return sorted(L)+[(fi,f,'lleno',0)]
    return g
KIT=dict(
 f1=dict(raiz=7,vel=1.03,pop=['pop3','burbuja'],serie=['tic2','madera'],aire=['soplo','pasa3','aire6'],pase='der',sec=_s('m_n',['arm','lleno','rit','lleno']),no={'natural'}),
 e1=dict(raiz=2,vel=.95,pop=['pop2'],serie=['tic','clic3','tic2'],aire=['aire1','soplo','pasa1'],pase='tres',st=-1,sec=_s('m_p2',['rit','lleno','rit','arm','lleno']),no={'papeles'}),
 b1=dict(raiz=2,vel=.96,pop=['toque'],serie=['tic3','madera'],aire=['aire3','soplo','aire4'],pase='une',sec=_s('m_p1',['arm','lleno','aire'])),
 b2=dict(raiz=7,vel=.94,pop=['pop4','toque'],serie=['lad1','lad3','lad2'],aire=['aire7','soplo','aire8'],pase='vuelta',st=-1.5,sec=_s('m_p3',['arm','lleno','arm','lleno'])),
 c1=dict(raiz=7,vel=1.,pop=['pop1','pop3'],serie=['tic','madera','tic3'],aire=['soplo','aire2','pasa4','aire1'],pase='radial',sec=_s('m_p3',['lleno','lleno','arm','lleno','rit'],lambda a,b:[(a(844)-.2,'m_p3','lleno',4)]),no={('mensajes','mu')}),
 d1=dict(raiz=0,vel=1.02,pop=['toque','pop4'],serie=['madera','clic3'],aire=['aire5','soplo','aire3'],pase='izq',sec=lambda t,cs,fi,a,b:[(0.,'m_h2','arm',0),(t,'m_h2','lleno',0),(cs[0],'m_h1','lleno',0),(cs[1],'m_h2','arm',4),(cs[2],'m_h2','lleno',8),(fi,'m_h2','lleno',0)]),
 d2=dict(raiz=2,vel=1.05,pop=['pop2','burbuja'],serie=['clic3','tic2','tic'],aire=['pasa1','soplo','pasa3'],pase='aba',st=1,sec=_s('m_p2',['rit','lleno',('lleno',8)]),no={('h1','mu')}),
 d3=dict(raiz=2,vel=1.04,pop=['pop1','toque'],serie=['tic3','clic3','tic2'],aire=['soplo','aire6','pasa2'],pase='onda',sec=_s('m_p1',['aire','lleno','lleno','arm',('lleno',8),'arm'],lambda a,b:[(a(1247)-.1,'m_p1','lleno',4)]),no={('tiempo','mu')}),
 a1=dict(raiz=7,vel=.97,pop=['pop3','pop1'],serie=['madera','tic'],aire=['aire2','soplo','aire4'],pase='iris',sec=_s('m_n',['aire','lleno','rit','lleno'])),
 a2=dict(raiz=2,vel=.98,pop=['pop4','pop2'],serie=['madera','lad1','lad3'],aire=['aire8','soplo','aire1','pasa3'],pase='lamas',st=-.5,sec=_s('m_p2',['rit','lleno','rit',('lleno',8)])),
 a3=dict(raiz=7,vel=1.05,pop=['toque','pop4'],serie=['tic2','madera','clic3'],aire=['aire4','soplo','aire7'],pase='nivel',sec=_s('m_p3',['arm','lleno',('lleno',8),'lleno']),volm=lambda a,b:[(a(1536)-.7,0),(a(1536)-.1,-10),(b(1542)+.1,-10),(b(1542)+.9,0)],tapa=lambda a,b:[(a(1536)-.8,0),(a(1536)-.1,.85),(b(1542)+.1,.85),(b(1542)+.8,0)]),
)
def pase_(G,q,k,A,B):
    _en(G); m=A+.27; s=B-.27; n=[0,-1.5,1.,-2.5][k%4]
    if q=='der': aire(m,k,-11); si(m+.10,golpe,-10,0,f=48+3*k); ev(m+.02,'latigo',-15,n,.3); aire(s,k+1,-15)
    elif q=='tres': [ (ev(A+.24+j*.075,'metro',-15,j*1.5+n,[-.6,0,.6][j]),si(A+.26+j*.075,golpe,-15,[-.6,0,.6][j],f=56+6*j,d=.2)) for j in range(3)]; ev(A+.45,'grave1',-14,n); [ev(B-.32+j*.05,'pasa2',-19,j*1.5,[-.6,0,.6][j]) for j in range(3)]
    elif q=='une': ev(A+.24,'aire3',-15,1,-.6); ev(A+.24,'aire4',-15,1.5,.6); si(A+.50,metal,-15,0,f0=220+20*k,d=.5); si(A+.50,golpe,-8,0,f=50); ev(s,'aire6',-15,n)
    elif q=='vuelta': ev(m+.04,'tortilla',-8,n); si(A+.54,golpe,-10,0,f=54); ev(s,'aire5',-14,1)
    elif q=='radial': ev(A+.30,'carrusel',-9,n); si(A+.50,golpe,-10,0,f=50+4*k); serie([A+.06+j*.045 for j in range(9)],-21,['tic','tic2']); aire(s,k,-15)
    elif q=='izq': ev(m,'arrastre',-13,3+n,-.3); si(m+.12,golpe,-9,0,f=46); aire(s,k+2,-15,0,-2)
    elif q=='aba': aire(m,k,-12); ev(m+.02,'arranca',-15,-3+n); si(m+.14,golpe,-9,0,f=58); aire(s,k+1,-14,0,2)
    elif q=='onda': [si(A+.05+j*.05,hoja,-20+j*.7,-.6+j*.2,d=.16,br=.8) for j in range(7)]; crudo(A+.02,sub(.55,110,220),-19); si(A+.50,golpe,-10,0,f=52+3*k); [si(B-.44+j*.045,hoja,-21,-.5+j*.18,d=.14) for j in range(6)]
    elif q=='iris': si(A+.36,soplo,-11,0,d=.55,f0=260,f1=1500,pk=.75); si(A+.42,golpe,-8,0,f=47); ev(A+.40,'grave2',-15,n); si(s,soplo,-14,0,d=.5,f0=900,f1=3200)
    elif q=='lamas': [ (ev(A+.26+j*.035,['lad5','lad7','lad8','lad6'][j%4],-14,(j*5%7-3)*.7,-.6 if j%2 else .6)) for j in range(6)]; si(A+.50,golpe,-9,0,f=50); aire(A+.22,k,-15); [ev(B-.34+j*.03,'pasa4',-21,j,.5 if j%2 else -.5) for j in range(4)]
    elif q=='nivel': ev(m,'losa1' if k%2==0 else 'losa2',-8,n+1); si(m+.18,golpe,-11,0,f=48); ev(m+.42,'gota',-24,-5); aire(s,k,-14)
def nativo(t,f,ini,dur,db=-14.,vel=1.,sube=.12,baja=.35): # el sonido que ya traía el propio plano
    x=lee(f,2,vel); i=int(ini/vel*SR); x=x[i:i+int(dur*SR)]
    if len(x)<2000: return
    x=eq(x,'highpass',60); e=np.sqrt(np.percentile((x**2).mean(1),92)); x=np.tanh(x*(10**(-13/20)/max(e,1e-5))*1.1)/1.1; x=fund(x,sube,baja); pon(EF,x*10**(db/20),t); EV.append((round(float(t),2),'plano',db))
def monta(q,vel,db=-20,roof=-11,pan=0.,n=12): # una casa que se levanta por piezas
    serie([q+(.55+j*1.0/n)/vel for j in range(n)],db,['madera'],0,.12,(pan-.3,pan+.3)); ladr(q+1.5/vel,1,db+4,pan); [ (si(q+(k_+.40)/vel,madera,db+3,pan,f=330+40*j),si(q+(k_+.40)/vel,golpe,db+1,pan,f=80,d=.18)) for j,k_ in enumerate((1.75,1.95,2.1,2.25))]; [ (si(q+(k_+.52)/vel,golpe,roof,pan,f=56+8*j,d=.3),ladr(q+(k_+.50)/vel,2+j*3,roof-4,pan)) for j,k_ in enumerate((2.5,2.75))]
# ---------------------------------------------------------------- 29 · más allá de tu territorio
def ev_f1(G):
    _en(G); [ev(t,'oro',-20-j,1.5*j-1,-.4,None,.6) for j,t in enumerate((1.02,2.06,3.05))]; pop(1.70,2,-15,-.3); crudo(.05,sub(1.5,98,196),-26); ev(.35,'vuelo1',-21,2,-.4,None,1.8)
    si(14.2,soplo,-18,0,d=1.6,f0=300,f1=2400,pk=.7); ev(11.5,'brillo2',-20); si(24.62,metal,-20,.1,f0=820,d=.18); ev(24.7,'viga',-23,3,.1,None,.9)
    [ (ev(35.36+j*.30,'envia2',-17,j*1.2-1,.25),si(35.5+j*.30,madera,-19,.3,f=520+70*j)) for j in range(3)]; ev(37.9,'brillo1',-17); crudo(32.5,sub(1.2,147,294),-26)
    [si(x-.08,letras,-13,0,d=.62) for x in (43.55,44.38,44.80,45.23)]; [si(47.16+j*.16,hoja,-16,-.3+j*.2,d=.24) for j in range(4)]
    si(49.4,soplo,-20,0,d=1.7,f0=180,f1=1500,pk=.8); serie([48.95+j*.13 for j in range(9)],-25,['plics','tic2'],2,.4); ev(50.1,'brillo2',-18); [ev(x,'radar',-20,-j,-.2) for j,x in enumerate((53.04,54.95))]; ev(57.45,'grave1',-15,1)
# ---------------------------------------------------------------- 27 · rentabilidad
def ev_e1(G):
    _en(G); crudo(.25,sub(1.45,110,370),-21); crudo(1.75,sub(1.1,392,120,forma='baja'),-20); si(1.86,golpe,-14,0,f=60); ev(3.24,'niega1',-16,0); ev(16.42,'clic2',-15)
    ev(20.62,'clic2',-12,-1); ev(20.7,'arranca',-22,2); ev(25.72,'firma',-18,0,-.2); [ev(x,'clic3',-20,j) for j,x in enumerate((30.5,31.35,32.5,34.6,35.45))]; ev(38.4,'aviso',-18,0,.2,nt(2,'aviso')); ev(44.46,'envia1',-15,0,0,nt(1,'envia1')); [serie([x+.12+j*.045 for j in range(8)],-25,['tic3']) for x in (46.8,48.34,49.16,50.39)]
    ev(55.8,'flechas',-14,1); ev(57.0,'tension',-21,-2); [si(57.6+j*.92,golpe,-12-(j%2),0,f=44+3*j,d=.4,cl_=.2) for j in range(4)]; ev(61.38,'aire5',-13,2); ev(61.6,'brillo1',-14)
    crudo(64.7,sub(1.6,147,294),-25); ev(69.72,'papeles',-10,0); si(69.9,hoja,-13,-.3,d=.6); si(70.15,hoja,-14,.3,d=.6); ev(71.5,'cascada',-15,-1); aire(71.62,3,-13); ev(72.0,'brillo2',-18)
# ---------------------------------------------------------------- 4 · jurídico
def ev_b1(G):
    _en(G); [ (si(.35+j*.0,golpe,-12,0,f=60)) for j in range(1)]; ev(.56,'sello',-11,-2); ev(15.95,'ordena',-15,1); ev(17.62,'sobre',-13,0,-.1,None,.7); ev(17.9,'brillo2',-20); ev(24.30,'apreton',-5,-1); si(24.32,golpe,-14,0,f=64)
    ev(29.95,'clic2',-11,1); ev(31.5,'niega1',-14,0,.1); ev(32.45,'clic2',-11,2); ev(32.5,'oro',-22); ev(35.42,'pase31',-17,2); ev(36.0,'brillo1',-16); ev(43.4,'grave2',-15,1)
    for j,t in enumerate((44.98,47.68,48.64)): si(t,metal,-14,.1,f0=250+30*j,d=.55); si(t,golpe,-12,0,f=58)
    for j in range(9): t=49.04+j*.17; si(t,metal,-18,.25-.05*j,f0=360+22*(j*5%7),d=.2,bri=.7); ev(t+.02,'lad2' if j%2 else 'lad4',-19,j%3)
# ---------------------------------------------------------------- 4 · fiscal
def ev_b2(G):
    _en(G); [ (ev(.2+j*.42,'papeles',-15-j%2,j*1.3-2,-.3+j*.1,None,.42)) for j in range(8)]; si(4.40,golpe,-9,0,f=50); ev(4.42,'niega2',-15); ev(12.42,'clic3',-18)
    serie([14.5+j*.36 for j in range(12)],-22,['tic4','tic2'],-2,.1); ev(19.97,'niega2',-14,-1); 
    for j,t in enumerate((24.42,25.72,26.73,27.10,27.39)): si(t+.30,golpe,-8-j%2,.2,f=62-3*j,d=.4); ev(t+.28,'papeles',-15,-4+j*.6,.2,None,.45); ev(t+.10,'pasa2',-20,-2)
    ev(29.3,'viga',-20,-2,.1,None,1.2); [ (aire(x+.15,j,-15)) for j,x in enumerate((30.94,32.12))]; ev(36.1,'aire5',-14,2); ev(36.3,'brillo1',-16); ev(40.2,'imanes',-13); crudo(44.1,sub(1.5,196,588),-20); ev(45.5,'flechas',-10,1); ev(45.7,'oro',-20)
    ev(50.15,'viga',-19,2,0,None,1.1); ev(50.5,'brillo2',-17); si(50.3,soplo,-18,0,d=.9,f0=200,f1=1400)
# ---------------------------------------------------------------- 6 · una gran marca
def ev_c1(G):
    _en(G); ev(.4,'vuelo1',-19,1,-.2,None,2.4); serie([.2+j*.21 for j in range(14)],-24,['tic2','madera','tic'],1,.1); si(.35,golpe,-13,0,f=50)
    serie([14.2+j*.10 for j in range(9)],-22,['cincel2','cincel3','tic4'],0,.2); [si(x,metal,-19,p_,f0=300+40*j,d=.3) for j,(x,p_) in enumerate(((14.6,-.3),(15.2,.3),(15.8,-.1)))]; si(17.72,golpe,-6,0,f=46,d=.5); si(17.72,metal,-13,0,f0=196,d=.9); ev(17.74,'oro',-15); ev(18.0,'brillo1',-15)
    for j,(q,_,ic,s_,fo,fx,fy,_e) in enumerate(E.BU): ev(q+.12,'teclas',-13,j*.7-1,-.2,None,min(1.1,.040*len(_)+.1)); ev(q+.12+.040*len(_)+.06,'clic1',-15,j-1,.3)
    ev(45.0,'aire1',-14,1); ev(45.2,'brillo1',-12); si(45.12,golpe,-13,0,f=58)
    for j in range(12): ev(47.28+j*.19,['burbuja','aviso','toque','envia2'][j%4],-17-(j%3),0 if j%4 else 0,[-.4,.1,.3][j%3],nt([0,2,1,3,4][j%5],['burbuja','aviso','toque','envia2'][j%4]) if j%4 else None,.5)
    ev(a(464)-.02,'brillo2',-19); ev(57.80,'metro',-12,0,.2); ev(60.95,'aire3',-15); ev(61.3,'aviso',-17,0,0,nt(1,'aviso')); serie([62.42+j*.04 for j in range(5)],-18,['clic3'],0,.5); serie([63.58+j*.04 for j in range(5)],-18,['clic3'],3,.5); ev(63.7,'brillo2',-20)
    ev(67.0,'ordena',-6,0); ev(66.95,'aire2',-14); serie([69.08+j*.045 for j in range(12)],-18,['clic3','tic'],0,.25); ev(72.8,'negro' if False else 'niega1',-19,-1); ev(75.2,'aire4',-15,1); ev(75.45,'iman2',-15)
    p_=(b(757)-79.34+.1)/10; [ (si(79.34+j*p_+.38,madera,-14,-.5+j*.1,f=480*2**(j*.7/12)),ev(79.34+j*p_+.02,'pasa4',-23,j*.4)) for j in range(10)]; ev(81.35,'cascada',-15,1); aire(81.55,2,-14); crudo(82.2,sub(4.45,98,392),-22); serie([82.3+j*.33 for j in range(13)],-24,['tic','tic2'],0,.25); ev(86.72,'oro',-15); ev(86.75,'brillo2',-18); si(87.75,soplo,-14,0,d=.9,f0=300,f1=2600); ev(88.1,'brillo1',-14)
    serie([91.5+j*.05 for j in range(8)],-22,['tic3']); crudo(97.2,sub(.6,90,180),-20); ev(98.05,'contenedor',-6,-2); si(98.05,golpe,-5,0,f=42,d=.6); serie([98.0+j*.055 for j in range(12)],-22,['tic3','clic3'])
    q=102.91; [ev(q+j*.235,'oro',-15-(j%3)*1.5,(j*5%9-4)*.8,-.3+(j%5)*.15,None,.45) for j in range(14)]; crudo(q,sub(3.2,110,330),-24); ev(106.7,'aire5',-14); ev(107.1,'grave1',-13,-2); si(118.35,madera,-16,.2,f=700); ev(119.8,'aire2',-15); ev(121.3,'grave2',-16,2)
# ---------------------------------------------------------------- 8 · te eligen por confianza
def ev_d1(G):
    _en(G); ev(.15,'cable',-21,-3,-.2,None,.8); si(1.36,golpe,-6,.2,f=48,d=.5); si(1.36,metal,-13,.2,f0=175,d=.7); ev(1.5,'viga',-21,1,0,None,1.3); ev(a(422)+.14,'tacha',-15,1,0,None,.4); ev(10.1,'pasa1',-18)
    [si(21.66+.145*j-.004*j*j,madera,-10,-.4+j*.13,f=560-22*j) for j in range(7)]; ev(22.72,'mano',-13,0,.3,None,.6); si(22.72,golpe,-12,.3,f=70); ev(22.9,'brillo2',-18)
    [si(30.6+j*1.75,soplo,-24,[-.4,.4][j%2],d=1.7,f0=250,f1=1100,pk=.5) for j in range(7)]; [ev(x,'burbuja',-23,-3+j) for j,x in enumerate((31.2,32.0,32.9,33.7,34.6))]; ev(35.8,'flechas',-13,-1); ev(38.4,'aire1',-14,-1); si(38.36,golpe,-14,0,f=56); ev(40.7,'flechas',-11,1); ev(40.9,'brillo1',-16)
    [si(x+.08,hoja,-15,-.4+.2*j,d=.22) for j,x in enumerate((45.17,45.92,46.48,47.09,47.70))]; ev(50.4,'aire2',-15,-1); ev(51.05,'niega1',-14,0); ev(58.0,'carrusel',-15,1,0,None,1.1); ev(60.3,'niega2',-20); ev(61.0,'iman2',-13); ev(61.1,'oro',-19); ev(63.2,'brillo2',-18)
    [ev(x+.05,'clic2',-16,j-1) for j,x in enumerate((68.58,69.36,71.81,72.34))]; si(78.2,hoja,-15,0,d=.4); ev(79.35,'envia1',-15,0,.3,nt(1,'envia1')); ev(82.2,'aviso',-17,0,0,nt(2,'aviso')); ev(86.3,'brillo1',-15); ev(88.2,'aire5',-15)
# ---------------------------------------------------------------- 8 · que nos conozcan
def ev_d2(G):
    _en(G); ts=[.12+((j+.5)/22)**.8*1.35 for j in range(22)]; serie(ts,-18,['tic2','madera','tic'],-1,.16,tope=20); crudo(.02,sub(1.7,98,330),-22); serie([1.98+j*.05 for j in range(8)],-17,['madera','tic'],3,.3); si(2.42,golpe,-12,0,f=56); ev(3.66,'niega2',-12,-2); si(3.70,golpe,-13,0,f=50); ev(4.1,'tick',-18)
    ev(15.45,'aviso',-13,0,0,nt(2,'aviso')); [ev(x,'toque',-21,0,p_,nt(j%4,'toque')) for j,(x,p_) in enumerate(((13.3,-.4),(13.75,.2),(15.27,-.2),(15.75,.4)))]
    [ (crudo(x+.25,sub(.55,150*(1+.3*j),420*(1+.3*j)),-18),ev(x+.75,'arranca',-19,j*2)) for j,x in enumerate((26.12,27.28))]; si(28.7,subida,-15,0,d=.8); ev(29.5,'despega',-3,0,0,None,2.6); si(29.55,golpe,-7,0,f=40,d=.7); [aire(29.9+j*.22,j,-17,[-.4,.4][j%2]) for j in range(4)]
    ev(37.25,'derrumbe',-13,3); serie([37.35+j*.14 for j in range(14)],-13,['lad1','lad5','lad3','lad7','lad2','lad6'],0,.1); si(39.4,golpe,-12,0,f=54)
    for j,(q,_,_r) in enumerate([(a(199)-.2,0,0),(a(204)-.12,0,0),(a(207)-.12,0,0),(a(210)-.12,0,0)]): si(q+.5,soplo,-15+j*.7,0,d=.75,f0=220+60*j,f1=1400+500*j); ev(q+.08,'radar',-17,-2+j); si(q+.35,golpe,-15+j,0,f=66-5*j)
    ev(47.05,'brillo1',-15); ev(54.0,'viga',-21,1,0,None,1.2); ev(56.1,'hecha1',-13,0); ev(56.2,'brillo2',-17)
# ---------------------------------------------------------------- 8 · BASIS
def ev_d3(G):
    _en(G); ev(.05,'teclas',-16,1,.1,None,1.25); [si(.10+j*.155,hoja,-21,.1,d=.16) for j in range(8)]; crudo(.02,sub(1.5,147,294),-25); qe=a(773)-.10; ev(qe+.12,'clic1',-6,0,.2); ev(qe+.22,'envia2',-13,0,.2,nt(2,'envia2'))
    t1=E.t1; [ev(t1+.52+j,'teclas',-19,-1+j,-.2,None,.32) for j in range(4)]; ev(a(103)-.12,'niega1',-15,0,-.2); [si(a(103)-.15+j*.10,golpe,-18,-.2+.2*j,f=74,d=.18) for j in range(3)]
    ev(a(143)+.02,'brillo1',-13); si(a(143)+.1,golpe,-15,0,f=54); L=[a(172)-.2,a(175)-.2,a(180)-.2]; [ (ev(q+.92,'iman2',-15,j*1.5-1),pop(q+.04,j,-16,-.2)) for j,q in enumerate(L)]; ev(a(170)-.05,'brillo2',-21); serie([a(184)-.05+j*.13 for j in range(9)],-22,['tic','madera'],0,.2)
    [ev(x,'gota',-23,j*2-3,.3) for j,x in enumerate((22.6,23.5,24.4))]; ev(a(400)-.05,'clic2',-12); [ (pop(a(i)-d+.04,j*2,-14,.3),ev(a(i)-d+.10,'pasa4',-19,j),ev(a(i)-d+.62,'clic3',-17,j*1.5)) for j,(i,d) in enumerate(((407,.15),(411,.12),(416,.10)))]
    Q=E.QB; si(Q['caja']+.4,golpe,-14,-.3,f=60); si(Q['banera']+.22,golpe,-9,-.4,f=66); ev(Q['banera']+.2,'lad6',-15,-2,-.4); ev(Q['mampara']+.25,'cristal',-13,1,-.2,None,.9); ev(Q['espejo']+.2,'cristal',-15,5,0,None,.7); ladr(Q['bide']+.2,3,-12,0); si(Q['bide']+.2,golpe,-16,0,f=84,d=.18); ladr(Q['inodoro']+.2,1,-12,-.1); si(Q['inodoro']+.2,golpe,-14,-.1,f=76,d=.2); ladr(Q['lavabo']+.2,6,-12,.1); si(Q['lavabo']+.2,golpe,-14,.1,f=72,d=.2)
    ev(Q['nuevo']+.45,'brillo1',-9,1); aire(Q['nuevo']+.4,1,-13); ev(Q['plato']+.35,'losa1',-15,3,-.3); si(Q['plato']+.4,golpe,-11,-.3,f=62); si(Q['medida']+.1,hoja,-19,-.2,d=.5); ev(Q['medida']+.58,'metro',-7,0,-.1)
    n=26; [ladr(Q['ali0']+.1+j*(Q['ali1']-Q['ali0'])/n,j,-15-(j%3),-.5+(j%8)*.1) for j in range(n)]; n=11; [ (ladr(Q['sue0']+.1+j*(Q['sue1']-Q['sue0'])/n,j+3,-15,-.4+j*.07)) for j in range(n)]; aire(Q['techo']+.2,2,-17); ev(Q['tumbar']+.25,'derrumbe',-10,2,-.2); [ladr(Q['tumbar']+.45+j*.09,j*3,-15,-.4+j*.1) for j in range(7)]; si(Q['pladur']+.45,golpe,-11,-.2,f=58); ev(Q['pladur']+.42,'lad5',-15,-3,-.2)
    [ev(a(560)-.05+j*.10,'pasa4',-22,j*.7-2,[-.4,.4][j%2]) for j in range(8)]; crudo(a(563)-.1,sub(max(.6,a(568)-a(563)),165,370),-22); [ev(a(i)-.08,'clic3',-14,j*2) for j,i in enumerate((567,568))]; ev(a(571)-.0,'papeles',-14,2,.1,None,.8); aire(a(571)+.15,3,-15); q=a(580)-.25; si(q+.7,soplo,-20,0,d=1.1,f0=500,f1=2400,pk=.6); serie([q+.06+j*.13 for j in range(8)],-17,['clic3'],0,.4)
    Q=E.QC; [ (ev(Q['focos']+j*.09,'clic2',-12,j*.6-1,-.4+j*.06)) for j in range(6)]; ev(Q['focos']+.3,'brillo2',-18); ev(Q['ventana']+.1,'tick',-14,0,-.5); si(Q['extractor']+.05,ventil,-15,-.1,d=1.5); [ev(a(694)-.1+j*.12,'toque',-20,0,.2,nt(j,'toque')) for j in range(2)]
    t=E.t11; [si(t+.16+j*.12,hoja,-15,.1+j*.06,d=.22) for j in range(5)]; [ (si(a(i)-.06,hoja,-13,.4,d=.22),si(a(i)-.02,golpe,-17,.1,f=70,d=.16)) for i in (795,796,797)]; q=a(807)-.12; [ev(q+.10+j*.045,'pasa4',-21,j*.5) for j in range(7)]; ev(q+.60,'vibra',-13,0,0,None,.5); ev(q+.62,'aviso',-14,0,0,nt(2,'aviso')); ev(a(868)-.0,'aire5',-15); ev(a(875)-.05,'oro',-15)
    t=E.t13; [crudo(t+.35+j*.1,sub(.9,130*(1+.2*j),260*(1+.2*j)),-27) for j in range(3)]; ev(E.t14+.2,'calle',-27,0,0,None,2.6); crudo(E.t15+.2,sub(.9,147,330),-24)
    [ (si(x+.6,soplo,-18,p_,d=1.15,f0=420,f1=2300,pk=.6),ev(x+.12,'clic3',-19,j*3)) for j,(x,p_) in enumerate(((a(987)-.15,-.4),(a(991)-.15,.3)))]; q=a(1000)-.25; [crudo(q+j*.12,sub(.6,120+20*j,240+30*j),-25) for j in range(3)]; ev(a(1008)-.1,'brillo1',-14); crudo(a(1018)-.6,sub(.85,196,588),-20); ev(a(1018)+.08,'oro',-12)
    q=a(1027)-.35; ev(q+.38,'lad5',-6,-1,-.2); si(q+.38,golpe,-7,-.2,f=54); ev(q+.42,'oro',-17,0,-.2); si(a(1032)+.12,hoja,-10,0,d=.42); ev(a(1032)+.38,'lad3',-16); aire(a(1230)-.1,1,-16,-.3); aire(a(1238)-.05,2,-16,.3); aire(a(1245)-.05,3,-16)
    q0=a(1250)-.25; d=(a(1258)-q0)/11; [si(q0+.12+j*d,hoja,-16,-.4+(j%4)*.25,d=.24) for j in range(11)]; ev(a(1258),'brillo2',-16); ev(E.t22+.4,'brillo2',-22,-2); ev(a(1267)+.1,'aire2',-14); ev(a(1275),'grave1',-15,2)
# ---------------------------------------------------------------- 2 · parte 1
def ev_a1(G):
    _en(G); f93=b(93)-.12; ts=[.06+(1-(1-j/21)**.55)*(f93-.1) for j in range(21)]; serie(ts,-19,['tic2','madera','tic'],-2,.22,tope=20); crudo(.02,sub(f93,82,247),-21); si(f93,golpe,-7,0,f=46,d=.5); ev(f93+.02,'brillo2',-14); q=a(103)-.25; ev(q+.35,'cascada',-13,-2); si(q+.55,soplo,-14,0,d=1.1,f0=280,f1=2100,pk=.55); qc=a(106)-.10; [ (si(qc+j*.085+.02,madera,-11,-.5+j*.15,f=470*2**([0,3,-2,5,1,6,2][j]*.8/12)),ev(qc+j*.085+.02,'toque',-22,0,-.5+j*.15,nt([0,2,1,3,2,4,3][j],'toque'))) for j in range(7)]
    t=E.t1; [si(t+.55+k*1.05,hoja,-15,0,d=.34) for k in (1,2)]; ev(t+1.0,'lad2',-22); q=a(25)-.05; si(q,pasos,-15,0,d=.95,n_=8); qj=a(30)-.42; ev(qj+.12,'aire5',-11,1); si(qj+.40,golpe,-9,0,f=60); ev(qj+.35,'brillo1',-14)
    [ (si(q+.03,hoja,-13,-.5+j*.3,d=.2),ev(q+.06,'martillo' if j%2 else 'lad4',-12,j-1.5,-.5+j*.3)) for j,q in enumerate((a(60)-.10,a(63)-.12,a(69)-.1,a(71)-.05))]
    q=a(113)-.1; crudo(q,sub(b(116)-q+.25,87,350),-20); serie([q+.3+(j/14)**.7*(b(116)-q) for j in range(14)],-22,['tic','madera','tic2'],-1,.3); ev(b(116)-.1,'cascada',-14,1); qe=a(119)-.35; si(qe+.08,golpe,-7,0,f=48,d=.5); ev(qe+.12,'brillo1',-13)
    N=E.QN; ev(N[0]+.03,'envia1',-11,0,0,nt(0,'envia1')); [aire(x+.5,j,-13) for j,x in enumerate((a(140)-.25,a(148)-.05,a(155)-.15))]; serie([N[1]+.02+j*.033 for j in range(13)],-16,['clic3','tic2','madera'],0,.2); serie([N[2]+.02+j*.032 for j in range(14)],-18,['tic2','clic3','tic'],2,.2); serie([N[3]+j*.028 for j in range(16)],-19,['tic','tic2','clic3'],4,.15,tope=16); serie([N[4]+.05+j*.026 for j in range(16)],-20,['tic2','tic','clic3'],6,.12,tope=16); si(N[4]+.45,soplo,-15,0,d=.9,f0=500,f1=3000)
    [ev(x+.45,'iman2',-18,j-2,[-.4,.4][j%2]) for j,(_,_x,_y,x) in enumerate(E.GE)]; nativo(E.t7,'../casco/clip/C8.mp4',2.2,E.t8-E.t7+.35,-11); nativo(E.t8,'../muse/v6.mp4',1.05,E.t9-E.t8+.2,-9,1.45); ev(E.t8+.3,'marcha',-19,-2,0,None,2.2)
    q=a(307)-.18; ev(q+.1,'teclas',-17,0,-.2,None,1.6); ev(b(313)+.10,'clic3',-16,2,-.2); aire(a(319)+.15,1,-15); serie([a(333)-.10+j*.07 for j in range(5)],-15,['madera','clic3'],0,.5)
    q=a(342)-.15; [ladr(q+.24+j*.058,j,-14-(j%3),-.6+(j*3%8)*.17) for j in range(24)]; ev(a(349)+.02,'niega2',-12,-1); si(a(349)+.05,golpe,-11,0,f=48); ev(a(354)+.05,'brillo2',-17); ev(a(371)+.1,'aire3',-15); ev(a(375),'oro',-16)
    nativo(E.t13+.1,'../muse/v7.mp4',.35,E.t14-E.t13+.2,-10); ev(E.t13+1.6,'viga',-17,-2,.3); si(a(604),golpe,-9,.2,f=44,d=.6); aire(a(608)+.2,2,-14); ev(a(611)+.05,'oro',-13); ev(a(612),'grave2',-14,1)
# ---------------------------------------------------------------- 2 · parte 2
def ev_a2(G):
    _en(G); [ev(x+.183,'gota',-8-(j%2),[0,2,-2,3,-1,1,-3][j%7],.05) for j,x in enumerate(E.GO) if x+.183>.02 and x<a(499)]; q2,q3,qt,qd=a(499)-.30,a(511)-.15,a(515)-.25,a(518)-.12; aire(q2+.30,0,-12); aire(q3+.25,2,-14); si(q3+.20,metal,-15,.2,f0=430,d=.22); ev(q3+.22,'viga',-22,5,.2,None,.5)
    [sello(x,-6,p_) for x,p_ in ((a(485)-.05,-.1),(a(502)-.02,.2))]; [ (aire(qt+.18+j*.22,j,-13),si(qt+.25+j*.22,hoja,-13,0,d=.34),si(qt+.66+j*.22,golpe,-10,0,f=84-14*j,d=.24),ev(qt+.66+j*.22,'papeles',-15,-3+j,0,None,.4)) for j in range(2)]; si(qd+.20,metal,-6,0,f0=240,d=.75,bri=1.2); si(qd+.20,golpe,-6,0,f=60)
    t=E.t1; si(t+1.6,soplo,-20,-.1,d=2.6,f0=300,f1=1500,pk=.5); q=a(547)-.2; crudo(q,sub(1.4,98,294),-21); ev(q+.8,'cascada',-16,-1); Q=[a(565)-.12,a(566)-.12,a(567)-.12,a(568)-.12]; aire(Q[0]-.2,1,-14); serie([Q[0]+.03+j*.05 for j in range(5)],-12,['madera'],0,.5); [ (si(x+.03,madera,-11,.1,f=620+60*j),pop(x+.03,j+1,-17)) for j,x in enumerate(Q[1:3])]; serie([Q[3]+.03+j*.06 for j in range(3)],-11,['madera'],4,.5); si(a(570),golpe,-13,0,f=52)
    for j,(s_,mat,q,qn) in enumerate(E.TI): monta(q+.25,1.25,-25,-17,-.4+.4*j,7); sello(qn-.01,-8,-.4+.4*j,j*1.5-1.5); aire(qn+1.0,j,-17,-.4+.4*j)
    ev(E.t5+.5,'llana',-17,-1,-.2); q=a(694)-.15; [ev(E.t6+.12+j*.23,['cincel','cincel2','cincel3'][j%3],-14,j-1,-.2+j*.1) for j in range(4)]; serie([q-.35+j*.07 for j in range(11)],-20,['tic3','tic']); si(q+.50,golpe,-7,0,f=44,d=.5); ev(q+.5,'losa2',-15,-2)
    q=a(701)-.35; crudo(q,sub(.68,740,170,forma='baja'),-19); ev(q+.64,'clic1',-4,-3); si(q+.64,metal,-12,0,f0=880,d=.14); si(q+.66,crepita,-13,0,d=.45,dens=340); si(q+.66,golpe,-11,0,f=62); ev(q+.8,'niega2',-18,-2)
    monta(E.t8+.25,.92,-18,-9,-.1,14); q=E.t9+.25; monta(q,2.3,-19,-11,.35,10); ev(E.t9+.4,'llana2',-20,-3,-.5,None,2.8); [ladr(q+.9+j*.55,j,-22,-.5) for j in range(6)]
    q=a(757)-.05; crudo(a(749)-.1,sub(1.4,98,165),-24); ev(a(749),'brillo2',-20,-3); monta(q,1.25,-23,-15,.1,9); ev(q+2.8,'brillo2',-18)
    q1,q2=a(842)-.45,a(850)-.12; si(q1+.1,metal,-15,-.4,f0=430,d=.25); aire(q1+.6,2,-16,-.4,-3); ev(q2+.25,'aire5',-9,2); si(q2+.42,metal,-10,-.4,f0=250,d=.55); ev(q2+.64,'iman2',-9,-1,.3); si(q2+.64,golpe,-9,.3,f=54); ev(q2+.7,'oro',-14,0,.3); ev(q2+.9,'brillo1',-16,0,.3)
    ev(E.t13+.15,'papeles',-14,0,-.1,None,.7); q=a(856)-.15; ev(q+.42,'ordena',-6,1); aire(q+.35,1,-14); q=a(866)-.1; ev(q+.05,'envia1',-11,0,-.4,nt(1,'envia1')); qc=a(886)-.3; si(qc+.75,soplo,-14,0,d=1.35,f0=300,f1=2300,pk=.6); ev(qc+1.0,'brillo1',-10)
    [ev(x+.207,'gota',-7-(j%2),[1,-2,3,0,-3,2,-1][j%7],.05) for j,x in enumerate(E.GA)]; si(E.qll+.12,metal,-14,-.1,f0=520,d=.18); ev(E.qll+.05,'cable',-13,4,-.1,None,.45); si(E.qll+.42,golpe,-13,-.1,f=80,d=.16); ev(E.qll+.95,'brillo2',-15); aire(a(910)+.05,3,-14); ev(a(919),'grave1',-13,1)
# ---------------------------------------------------------------- 2 · parte 3
def ev_a3(G):
    _en(G); Q0,Q1=E.Q0,E.Q1; si(0.,crepita,-5,0,d=Q1+.10,dens=330); ev(.1,'chispa',-12,0,.1,None,2.4); ac=0
    for j,l in enumerate(E.LE): ac+=l; x=Q0+(Q1-Q0)*ac/E.LT; (si(x,metal,-13,-.2+j*.12,f0=[330,262,294,220][j%4],d=.6) if x>.05 else None)
    si(Q1,golpe,-4,0,f=42,d=.6); ev(Q1+.05,'brillo1',-9); crudo(.05,sub(Q1-.05,82,330),-22)
    [ (aire(q-.3,j,-17),ev(q+.02,'clic1',-4,-2+j,.2),si(q+.02,metal,-13,.2,f0=760+90*j,d=.12),si(q+.03,crepita,-12,.2,d=.24,dens=420),ev(q+.12,'brillo2',-19,j*2)) for j,q in enumerate((a(928)-.10,a(930)-.10))]
    qd=a(1000)-.18; aire(qd+.42,1,-12); [ (ev(qd+.64+u*.26,'clic2',-9,u*1.2-1,.3)) for u in range(3)]; ev(qd+.85,'brillo2',-15); si(qd+.7,golpe,-15,0,f=60); qv=a(1058)-.15; aire(qv+.4,2,-14); si(qv+.82,golpe,-14,.2,f=62); ev(qv+.86,'oro',-18)
    qi,qo,qd=a(1073)-.1,a(1095)-.15,a(1101)-.1; si(a(1069)+.1,soplo,-19,0,d=.7,f0=350,f1=1700); [ (si(x+.45,pasos,-19,p_,d=.7,n_=3),ev(x+.98,'iman2',-14,0,p_),si(x+1.0,golpe,-14,p_,f=62)) for x,p_ in ((qi,-.4),(qd,.4))]; ev(qi+1.28,'tic4',-10,-3,-.4); ev(qi+1.42,'tic4',-15,-1,-.4); aire(qo+.25,1,-15); ev(qi+1.05,'brillo2',-18); ev(qd+1.1,'brillo1',-14)
    nativo(E.t6,'../casco3/clip/C1.mp4',.15,E.t7-E.t6+.3,-11); aire(E.t7+.2,3,-15); ev(a(1123)-.05,'grave2',-16,1)
    q=a(1398)-.05; ev(q-.42,'cable',-13,-4,0,None,.6); ev(q+.0,'contenedor',-2,-2); si(q,golpe,-1,0,f=38,d=.8); ev(q+.05,'derrumbe',-15,-4,0,None,1.2); q2=a(1400)-.12; d=(b(1404)-.1-q2)/27.; [ladr(q2+j*d*.92+.30,j,-11-(j%3),-.5+(j%9)*.12) for j in range(27)]
    q1,q2,q3=a(1506)-.2,a(1509)-.2,a(1513)-.1; [ (ev(q1+.08+j*.09,'martillo',-12,j-1.5,[-.1,.4,.1,-.5][j])) for j in range(4)]; ev(q2+.05,'tachones',-15,3,0,None,1.0); si(q2+.5,soplo,-22,0,d=.8); n=int((b(1526)-q3)/.42); [ev(q3+.1+j*.42,'tic3' if j%2 else 'tic4',-14,-1 if j%2 else 1,-.4) for j in range(n)]; [si(q3+.6+j*1.1,soplo,-24,.1,d=1.2,f0=600,f1=2600,pk=.5) for j in range(4)]; ev(a(1519),'niega2',-17,-1,-.4)
    nativo(E.t12-.05,'../casco3/clip/C3.mp4',2.45,E.t13-E.t12+.35,-8,1.35); ev(E.t13+.05,'grave2',-7,-3); nativo(E.t13-.05,'../casco3/clip/C4.mp4',1.35,E.t14-E.t13+.55,-7,.9,.15,.5)
    q=a(1553)-.10; ev(q,'teclas',-11,0,-.2,None,1.02); qp=a(1557)-.12; [ (si(qp+.12+j*.075,golpe,-13,-.4+j*.2,f=92-5*j,d=.14),si(qp+.12+j*.075,madera,-15,-.4+j*.2,f=700+40*j)) for j in range(5)]; q=a(1594)-.35; d=(a(1601)-q)/4.6; [monta(q+j*d,1.9,-22,-12,[0,.4,-.4,.1][j],6) for j in range(4)]; ev(a(1602)+.02,'clic3',-14); ev(a(1605)-.1,'brillo1',-12)
    [si(a(1634)-.15+j*.30,foco,-8,-.5+j*.33) for j in range(4)]; ev(a(1641),'brillo2',-18); qv=a(1654)-.2; ev(qv+.05,'clic2',-9); aire(qv+.35,2,-14); ev(qv+.5,'aviso',-20,0,.4,nt(0,'aviso'))
    aire(a(1306)+.05,3,-15); aire(a(1313)+.05,1,-15); si(a(1319)+.2,soplo,-14,0,d=1.1,f0=200,f1=1500,pk=.8); si(b(1320),golpe,-11,0,f=48,d=.5); aire(a(1325),2,-14); ev(a(1327),'grave1',-9,-1); ev(a(1327)+.05,'brillo2',-17)
