# s_ev.py : qué suena en cada vídeo y cuándo (atado a las palabras y a las animaciones)
G=globals()
def pon_en(d): G.update({k:v for k,v in d.items() if not k.startswith('__') and k not in('n','p1','p2','p3','h')})
def _s(f,t,cs,fi,L,gancho=None): return [(0.,gancho or f,0),(t,f,0)]+[(c,f,L[j]) for j,c in enumerate(cs)]+[(fi,f,0)]
SEC={'p1':lambda t,cs,fi:_s('m_p1',t,cs,fi,[8,4,12]),'p2':lambda t,cs,fi:_s('m_p2',t,cs,fi,[8,4]),'p3':lambda t,cs,fi:_s('m_p3',t,cs,fi,[8,4]),'n':lambda t,cs,fi:_s('m_n',t,cs,fi,[4,8]),
     'h':lambda t,cs,fi:[(0.,'m_h1',0),(t,'m_h2',0),(cs[0],'m_h2',4),(cs[1],'m_h1',0),(cs[2],'m_h2',8),(cs[3],'m_h2',0),(fi,'m_h2',0)]}
def _tapa(T,CAP,fi,d,extra=()): # 1 = música apagada (se oye como detrás de una puerta); se abre en el título y en cada capítulo
    L=[(0,.92),(T['a']+.6,.85),(T['a']+1.24,0)]
    for c in CAP: L+=[(c['a']-2.2,0),(c['a']-.35,.8),(c['a']+.14,0)]
    L+=[(fi-1.8,0),(fi+.1,.75),(fi+.6,0),(d,0)]; return sorted(L+list(extra))
TAPA={'p1':lambda T,C,fi,d,a,b:_tapa(T,C,fi,d,[(a(499)-1.,0)]),'p2':lambda T,C,fi,d,a,b:_tapa(T,C,fi,d),'p3':lambda T,C,fi,d,a,b:_tapa(T,C,fi,d,[(a(1599)-1.6,0),(a(1599)-.2,.55),(a(1605)-.2,.55),(a(1605)+.1,0)]),'n':lambda T,C,fi,d,a,b:_tapa(T,C,fi,d),
      'h':lambda T,C,fi,d,a,b:_tapa(T,C,fi,d,[(a(524)-.8,0),(a(524),.7),(a(532)-.2,.7),(a(532)+.3,0),(a(957)-.6,0),(a(957),.6),(a(787)-1,0),(a(787)-.1,.8),(a(795),.8),(a(795)+.5,0),(a(1268)-.8,0),(a(1268),.6),(a(1315)-.3,.6),(a(1315),0)])}
def ladr(t,k,db=-15,pan=0): ev(t,['lad1','lad3','lad5','lad2','lad6','lad4','lad7','lad8'][k%8],db,(k*5%7-3)*.5,pan)
def n(): # para nuevos empresarios
    q=a(170); crudo(max(0,a(158)-.3),sub(q-a(158)+.4,110,82),-27); ev(q+.42,'aire4',-15,1); ev(q+.74,'imanes',-15,-2); ev(b(174)+.02,'oro',-21,-3); ev(q+.74,'grave1',-20,2); pop(a(174)-.05,2,-16)
    ev(a(9)+.1,'pasa2',-20,3,.7); [ev(a(9)+.35+j*.5,'tic' if j%2 else 'tic2',-24,2,.7) for j in range(3)]; ev(a(23),'pasa3',-17,-2,-.5)
    ev(a(33)-.02,'rej2',-18,1); pop(a(33)+.92,0,-15)
    t3=E.t3; [ev(t3+.3+j*.09,'pasa1',-20,-1+j,-.6+j*.5) for j in range(3)]
    for j,i in enumerate((72,76,84)): ev(a(i)+.12,'aire5',-15,-1+j*.8,-.5+j*.4); pop(a(i)+.3,[0,1,2][j],-19)
    t5=E.t5; ev(t5+.62,'iman2',-16,-3); ev(t5+1.0,'imanes',-13,0); ev(t5+1.02,'oro',-22,2)
    c2=CAP[1]; ev(E.t7+.45,'plics',-22); q=a(128)-.1; ev(q,'rej1',-16,1); [pop(q+.1+j*.2,j,-20,-.5+j*.25) for j in range(5)]
    q=a(153)-.05; ev(q+.12,'flechas',-10,-1); ev(q+.3,'aire3',-19,3); ev(q+1.0,'grave2',-20,4)
    ev(E.t11+.35,'aire2',-17,1,-.3); [ (ev(a(i)+.05,'pasa4',-17,k-1,-.2+k*.4),pop(a(i2),k*2,-18,.3)) for k,(i,i2) in enumerate(((181,185),(193,197)))]; pop(a(180),1,-19,.3)
    ev(E.t12+.05,'pasa1',-16,-2,.6); ev(E.t12+.32,'pasa3',-17,0,-.5); pop(a(207)-.06,4,-14); ev(a(207)+.1,'brillo1',-21)
    ev(E.t13+.15,'carrusel',-9,0); ev(E.t13+1.7,'pasa2',-22,1,.3)
    ev(E.t14+.3,'levantan',-13,-1); ev(E.t14+.4,'viga',-20,-2)
def p1():
    ev(.12,'papeles',-10,1); ev(.95,'papeles',-13,-2); [ev(.1+j*.085,'tic2' if j%2 else 'tic',-27,j*.15,-.4) for j in range(16)]; pop(a(479)-.05,2,-17,-.4); q=a(480)-.12; crudo(q,sub(T['a']-q-.3,170,120),-25); ev(q+.9,'papeles',-21,-6); [pop(a(i)-.05,k,-20,-.3) for k,i in enumerate((480,482,484))]
    k=0
    for i,m,d in ((45,4,.3),(49,12,.6),(52,14,.6)):
        for j in range(m): ladr(a(i)-.10+(j+.6)*d/m*.85,k,-17-(m>4)*2,-.6+(k%8)*.15); k+=1
    ladr(a(57)+.10,5,-9,.1); ev(a(57)+.14,'oro',-19,0); ev(a(64)-.05,'cascada',-20,2)
    t4=E.t4; q=t4+.35; d=b(141)-q; crudo(q,sub(d,146.8,293.7),-22); pop(b(141)-.05,2,-13); ev(b(141),'brillo1',-19,1)
    q1,q2=a(145)-.05,a(151)-.05; ev(a(143)+.25,'aire2',-19,2); [pop(q1+.30+j*.06,j,-16,[-.5,0,.5][j]) for j in range(3)]; [pop(q2+.30+j*.05,3+j%5,-19,-.7+j*.23) for j in range(7)]
    q1,q2=a(181)-.35,a(183)-.05; [ladr(q1+.16+j*.09,j,-15,-.4) for j in range(9)]; ladr(q2+.31,2,-13,.4)
    q=a(216)-.25; [(ev(q+.25+j*.17,'pasa2',-23,j-1,-.2+j*.1),ladr(q+.60+j*.17,j+3,-13,.35)) for j in range(4)]; ev(q+1.42,'clic2',-16,-3); pop(q+1.5,0,-14); pop(q+1.56,2,-16); ev(q+1.5,'oro',-22,-1)
    ev(a(236),'pasa3',-16,0,-.4); ev(a(242),'pasa1',-16,1,.1); ev(a(257)+.05,'carrusel',-10,1)
    t=E.t11; ev(t+.3,'aire4',-15,-2,.1); [ev(t+.77+j*.62*(1-.05*j),'aviso',-15-(j%2),0,.1,82-12+[0,2,4,7,9,12,14][j]+(2-10)%12-0) for j in range(7)]
    q=a(332)-.05; [pop(q+.06+j*.07,j%10,-19,.1+(j%5)*.12) for j in range(15)]; q=a(352)-.1; [pop(q+.16+j*.1,-j,-14,.2+j*.15) for j in range(3)]; q=a(369)-.15; ev(q+.1,'rej1',-15,-3,.3); ev(q+.2,'aire3',-19,3); q=a(373)-.1; ev(q+.2,'rej2',-16,-5,.3); crudo(q,sub(.9,330,150,forma='baja'),-25)
    q=a(384)-.35; [ev(q+.45+j*.34,'pasa4',-17,j*1.5-1,.2) for j in range(3)]; [pop(q+.75+(j//5)*.34+(j%5)*.05,(j%5)+(j//5),-22,-.2+(j%5)*.2) for j in range(15)]
    for j,i in enumerate((435,440,445,461)): pop(a(i)-.10,j,-12,-.3); ev(a(i)-.08,'aire1',-21,j*1.2); ev(a(i)+.28,'clic2',-19,j)
    ev(a(499)+.05,'aire2',-18,-3); ev(a(509)+.02,'brillo2',-20)
def p2():
    q=a(732)-.1; d=b(737)-q-.25; [ (ev(q+d*(.12+j/13*.8),'clic3',-18,j*.35-2,.1+(j%4)*.15)) for j in range(12)]; crudo(q,sub(d,146.8,392),-24); ev(a(736)+.02,'sello',-14,-1,.3); ev(a(736)+.04,'grave2',-21,2); [ev(.55+j*.045,'tic2',-29,j*.2,.2) for j in range(12)]
    [pop(a(557)-.02+j*.16,j,-17,-.6+j*.12) for j in range(8)]; q=a(568)-.15; ev(q+.12,'rej1',-15,-1,-.2); ev(q+.8,'rej2',-18,1,-.1); pop(q+1.05,5,-15)
    q=a(588)-.15; d=b(591)-q+.1; crudo(q,sub(d,147,440),-20); ev(q+d,'caja',-12,-2); q=a(592)-.1; ev(q+.25,'pasa2',-20,-3); ev(q+.43,'rebota',-7,-1); ev(q+1.25,'lad4',-20,-4)
    q1,q2,q3=E.t4+.22,a(651)-.15,a(660)-.1; ev(q1+.2,'pasa3',-15,-1,.4); ev(q2+.2,'pasa1',-15,0,.4); ev(q3+.04,'sello',-9,0,.4); ev(q3+.1,'niega1',-14,2,.4); ev(q3+.46,'sello',-9,-2,.4); ev(q3+.5,'niega1',-14,0,.4); [ev(x,'pasa4',-16,-2-j,.7) for j,x in enumerate((q3+.55,b(668)-.1))]
    q=a(672)-.1; crudo(q,sub(max(.8,b(677)-q+.2),196,392),-23); qe=a(686)-.35; d=b(691)-qe+.35; [ (crudo(qe+d*u-.12,sub(.5,330-j*50,98,forma='baja'),-18),ev(qe+d*u+.22,'grave1',-12,-j*2),pop(qe+d*(.30 if j==0 else .74)+.05,1-j,-15,.3)) for j,u in enumerate((.12,.60))]
    ev(a(754)-.06,'envia1',-14,0,.4,74+(2-2)); ev(a(761)-.06,'aviso',-17,0,-.4,74); ev(a(763)-.06,'aviso',-17,0,-.4,78); [ev(t,'tic3',-29,1) for t in (a(764),a(766),a(768))]
    q=a(776)-.1; d=b(787)-q; crudo(q,sub(d,146.8,293.7),-22); [ev(q+d*u,'lad1',-19,u*5-2) for u in(.15,.38,.61,.84)]; ev(q+d,'oro',-15,0); ev(q+d,'grave2',-17,3)
    [pop(a(i)-.02,k,-15,-.4+k*.3) for k,i in enumerate((803,808))]; ev(a(813)-.02,'niega2',-13,0,-.2)
    ev(a(820)-.06,'envia1',-15,0,.3,74); ev(a(830)-.06,'envia1',-15,0,.3,78); pop(a(840)-.04,0,-16,-.4); pop(a(845)-.04,2,-16,.2); ev(a(850)+.02,'clic1',-10,0,.2); ev(a(850)+.12,'brillo2',-20)
    ev(E.t11+.35,'aire2',-17,2,-.2); [pop(a(i)-.02,k,-14,.4-k*.1) for k,i in enumerate((865,873,880))]
    ev(E.t12+.3,'pasa3',-17,-1,-.2); ev(a(905)+.02,'clic1',-9,0,-.2); q=a(907)-.05; ev(q+.02,'teclas',-9,0,-.2,None,1.05); ev(q+1.3,'aire5',-20,3); ev(b(913)-.02,'clic1',-9,1.5,.2); ev(b(913)+.12,'envia2',-15)
    ev(E.t13+.12,'aire1',-19,3); q=a(966)-.1; [ev(q+u*.5,'radar',-15-u*2,0,0,86-u*0) for u in range(3)]; [pop(q+.12+j*.05,j%5,-21,[-.6,0,.6,.7,.6,0,-.6,-.7][j]) for j in range(8)]; ev(a(973)-.05,'aviso',-12,0,0,86); [ev(a(974)-.33+j*.09,'tic',-20,j*.5,-.6+j*.17) for j in range(8)]
    for j,i in enumerate((1070,1071,1072)): ev(a(i)-.0,'pasa4',-16,j*1.2-1,.0+j*.35); pop(a(i)+.06,j*2,-15,j*.35)
    q=a(1083)-.1; [ev(q+.06+j*.12,'papeles',-15,2+j*1.5,j*.35,None,.35) for j in range(3)]
    [ev(a(991)-.05+u*.13,'tic2',-20,u*.5,-.6+u*.1) for u in range(9)]; pop(a(996)-.04,4,-13,-.1); q=a(1000)-.5; ev(q+1.1,'hecha1',-9,0); ev(q+.75,'aire2',-14,-2); ev(q+1.45,'brillo1',-15)
def p3():
    for j,t in enumerate(E.CAE): ev(t+.01,'contenedor',-7-(j%2)*2,[-1,1.5,-3,0][j],[-.6,-.1,-.4,.1][j]); ev(t-.22,'pasa2',-23,-3+j)
    ev(a(1437)-.08,'pasa3',-17,0,.3); q=a(1445)-.15; ev(q+1.02,'rebobina',-13,0); [pop(q+.64+j*.12,j,-15,.2) for j in range(4)]
    qo=a(1485)-.1; [ev(E.t1+.2+j*.12,'pasa1',-19,j-1,-.4+j*.6) for j in range(2)]; ev(qo+.45,'pasa4',-14,-1,0.); ev(qo+.9,'lad6',-17,-2,.4); pop(a(1495)-.06,2,-15,.4); ev(a(1500)-.0,'sello',-8,0,.35); q=a(1502)-.1; ev(q+.75,'pasa2',-15,1,-.1); ev(q+1.1,'oro',-17,2,-.4); q=a(1511)-.12; pop(q+.12,0,-13,-.4); pop(q+.24,2,-13,.4); ev(q+.2,'brillo2',-21)
    ev(a(1027)+.15,'clic2',-16,-1,.4); pop(a(1030)-.05,1,-17); ev(a(1043)+.20,'tacha',-6,0,-.3,None,.5); ev(a(1123)-.05,'pop4',-16,0,-.2,nt(0,'pop4'))
    ev(a(1134)+.2,'aire4',-17,1); [ (ev(a(i)-.12,'tic4',-10,j*.5-1),ev(a(i)-.20,'tic2',-17,j*.5),ev(a(i)-.16,'tic',-18,j*.4)) for j,i in enumerate((1138,1140,1142,1144,1146,1149))]; pop(a(1152)-.04,4,-13,.3)
    ev(E.t4-.15+1.16,'apreton',-3,-1); ev(E.t4-.15+1.18,'grave1',-17,-2)
    ev(a(1198)+.35,'firma',-7,0,-.3); [pop(a(i)-d,k,-16,-.4+k*.2) for k,(i,d) in enumerate(((1198,.08),(1220,.12),(1230,.12)))]
    [pop(t,k,-14,[-.5,0,.5][k]) for k,t in enumerate((a(1237)-.08,a(1243)-.12,a(1243)+.04))]; ev(a(1243)+.3,'pasa2',-21,1); [ev(a(i)+.10,'tortilla',-17,7+k,-.5) for k,i in enumerate((1251,1257))]; ev(a(1261)+.02,'imanes',-13,1,-.3); pop(a(1261)+.02,3,-15,-.3); ev(a(1299)+.4,'aire3',-21,4); [pop(a(1303)-.08+j*.24,j+1,-15,-.2+j*.2) for j in range(3)]
    ev(a(1326)-.08,'envia1',-13,0,.4,79); [ev(a(1328)+j*.33,'tic3',-28,j*.3) for j in range(8)]; ev(a(1338)+.0,'burbuja',-20,-2,-.4); ev(a(1342)-.05,'aviso',-14,0,-.4,83)
    for j,(q,k) in enumerate(((1522,1525),(1527,1530),(1532,1538))): ev(a(q)-.1,'pasa3' if j%2 else 'pasa1',-17,j-1,-.5+j*.4); pop(a(k)-.04,[0,2,3][j],-12,-.5+j*.4)
    t=E.t11; [ladr(t+.10+j*.035,j,-24,-.7+(j%8)*.2) for j in range(10)]; q=a(1551)+.05; d=b(1555)-q+.35; [ladr(q+j*d*.06+.60,j,-15,-.6+(j*3%8)*.17) for j in range(15)]; u=q+14*d*.06+.62; ev(u+.15,'oro',-17,0); pop(u+.12,0,-15); pop(u+.2,2,-16); pop(u+.28,3,-17)
    ev(E.t12+.2,'pasa3',-17,-2,-.5); ev(a(1564)+.08,'clic1',-7,0,-.1); ev(a(1564)+.1,'brillo1',-20); pop(a(1571)+.03,4,-13,.2); ev(E.t14+.1,'marcha',-15,-1); ev(E.t14+3.4,'marcha',-17,1); ev(E.t14+.5,'viga',-24,-3); ev(a(1602),'brillo2',-20)
def h():
    ev(.3,'tension',-20,-2); q=a(1145)-.1; ev(q+.40,'tortilla',-5,0); ev(q+.40,'aire5',-15,2); ev(q+.80,'lad5',-15,-5); ev(q+.6,'brillo1',-15); ev(a(1142),'grave2',-14,-1)
    t=E.t1; [ev(t+.32+c*.09,'pasa1' if c%2 else 'pasa3',-19,c-1,[.5,-.5,0][c]) for c in range(3)]; [pop(a(i)-.10,k,-12,[-.5,0,.5][k]) for k,i in enumerate((45,47,54))]
    ev(E.t2+.35,'aire2',-17,-1,-.2); [ev(a(67)+.05+j*.66,'burbuja',-21,j*.8-2,-.4+j*.12) for j in range(8)]
    q=a(293)-.35; ev(q+.35,'llana',-12,1); ev(q+.8,'aire1',-16,1); ev(q+1.35,'brillo2',-18); pop(a(290)-.04,1,-16,-.4)
    q=a(505)-.1; ev(q+.08,'tachones',-7,1.5,.2,None,1.25); [ev(q+.12+j*.15,'tic2',-22,j*.6,.0+j*.1) for j in range(7)]; qd=a(514)-.35; [ladr(qd+j*.068+.42,j,-15-(j%3),.3+(j%4)*.15) for j in range(20)]; ev(a(522)-.05,'sello',-7,-2,.4); ev(a(522)-.0,'niega1',-14,0,.4)
    ev(a(526)+.02,'grave2',-13,-3)
    t7,t8=E.t7,E.t8; crudo(t7+.15,llamada(max(.6,min(1.7,a(538)-t7-.1))),-21); ev(t7+.05,'albanil',-19,0,-.2,None,min(6.9,t8-t7+.3)); ev(a(538)+.0,'clic2',-14,-3); [pop(a(i)-.04,k,-16,-.4+k*.2) for k,i in enumerate((548,558,559))]
    [(pop(a(i)-.10,k,-13,-.4),ev(a(i)+.12,'clic3',-17,k)) for k,i in enumerate((580,582,585))]; ev(a(606)+.7,'polvo',-9,0); ev(a(609),'polvo',-13,-3)
    q=a(634)-.1; [ (crudo(q+j*.55,sub(.55,[262,330][j],[392,523][j]),-23),pop(q+.50+j*.55,2+j*2,-13,[-.3,.3][j])) for j in range(2)]
    ev(a(647)+.12,'burbuja',-19,0,-.3); ev(a(650)-.08,'aviso',-14,0,-.3,72); ev(a(663)+.2,'viga',-22,3,-.2,None,.8); ev(a(668),'grave1',-20,0)
    q=a(694)-.1; [ev(q+.10+j*.20,'tacha',-9,[0,2,-1.5][j],[-.2,-.5,.2][j],None,.5) for j in range(3)]; ev(a(694)+.0,'niega2',-15,0,-.3); pop(a(699)-.04,0,-18,-.3)
    q=a(724)-.35; ev(q+.2,'aire5',-15,-2); ev(q+.45,'lad4',-15,-4); ev(a(726)-.04,'niega1',-14,-1,-.3); ev(a(730)+.02,'fuga',-5,0,.3); [ev(a(730)+.35+j*.45,'gota',-15,0,.3,72-j*2) for j in range(4)]
    ev(E.t12+.2,'grave2',-15,-2); pop(a(744)-.08,0,-15,.2); ev(a(751)+.02,'sello',-7,-1,.2); ev(a(751)+.05,'grave1',-15,0)
    ev(E.t13+.1,'vecinos',-15,0,0,None,min(9.9,E.t14-E.t13+.4)); q=a(890)-.15; [pop(q+.06+j*.10,j%5,-14,-.6+j*.2) for j in range(6)]; ev(a(892)+.2,'pasa2',-20,2); q=a(926)-.1; [ev(q+.12+j*.08,'tic',-17,j*.6,-.6+j*.2) for j in range(6)]
    ev(a(957)-.07,'aviso',-14,0,-.3,72); ev(a(964)-.05,'aviso',-14,0,-.3,70); ev(a(972)+.1,'grave2',-12,-2)
    t=E.t15; ev(t+.25,'pasa3',-15,-2,-.2); ev(a(798)+.05,'tacha',-13,-4,-.2,None,.6); pop(a(798)-.05,0,-17)
    g=E.GO; [ev(x,['pic1','pic2','pic3','pic2'][j],-3-j%2,[0,-1,.5,2][j],[-.3,-.1,-.4,-.2][j]) for j,x in enumerate(g)]; ev(g[2]+.15,'derrumbe',-10,0,-.2); pop(a(823)-.08,0,-17,-.4)
    ev(E.t18+.35,'llana2',-9,0,-.1,None,2.6); pop(a(834)-.25,1,-17,-.4); ev(a(849),'brillo1',-19)
    ev(E.t19+.95,'brillo1',-11,1); ev(E.t19+.9,'chispa',-22,0); ev(a(1058)-.05,'sello',-9,1,-.4); pop(a(1058)-.03,4,-15,-.4)
    q=a(1071)-.25; ev(q+.48,'tortilla',-5,1); ev(q+1.0,'lad5',-15,-3); ev(a(1077)+.1,'aire2',-14,-2); pop(a(1084)-.38,4,-13,-.3); ev(a(1084)-.3,'brillo2',-19)
    q=a(1089)-.15; crudo(q,sub(.75,392,130,forma='baja'),-17); ev(q+.7,'grave1',-13,-1); q=a(1116)-.1; d=b(1126)-q; crudo(q,sub(d,130.8,523.3),-19); pop(q+d,4,-12,.3); ev(q+d,'brillo1',-17)
    for k,i in enumerate((1200,1201,1205)): ev(a(i)+[.05,.12,.0][k],'tortilla',-10,[5,6.5,8][k],.2); pop(a(i)+[.2,.27,.15][k],[0,1,4][k],-14,.3)
    ev(a(1205)+.2,'oro',-16,0)
    ev(E.t24+.35,'aire1',-17,0,-.2); ev(a(1274),'brillo2',-20)
    t=E.t26; ev(t+.4,'carrusel',-12,-2); ev(t+.5,'aire3',-15,-2); ev(t+2.4,'carrusel',-17,1)
    t=E.t27; ev(t+.2,'calle',-24,0,0,None,min(7.8,E.t28-t+.2)); ev(t+.35,'clic1',-12,-1,-.6); pop(t+.38,0,-16,-.6)
    t=E.t28; [ev(t+.45+.17*j,'plics' if j%3==0 else 'tic',-22,(j*7%9-4)*.7,-.1+(j%5)*.2) for j in range(9)]; ev(a(186)-.05,'chispa',-20,2,.4); ev(E.q_or+.15,'ordena',-7,0,.2); ev(E.q_or+1.0,'aviso',-17,0,.2,76); [ev(E.q_le+.05+j*.12,'tic3',-23,j*.5,.2) for j in range(7)]; pop(E.q_gu+.06,2,-13,-.1); ev(E.q_la+.04,'clic1',-8,0,.5); ev(E.q_la+.30,'envia1',-11,0,.2,79); ev(E.q_la+.9,'sello',-11,2,.5); [ev(E.q_la+1.1+j*.4,'burbuja',-19,j,.0+j*.15) for j in range(4)]
    q=a(1428)-.35; ev(E.t30+.3,'tortilla',-13,3); ev(q+.5,'tortilla',-6,-1); ev(q+1.0,'lad7',-14,-4); ev(q+1.02,'oro',-14,0); pop(q+1.02,0,-13); pop(q+1.1,2,-14); pop(q+1.18,4,-15)
