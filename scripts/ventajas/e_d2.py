# e_d2.py : Ventaja 8 · Parte 2 · Que nos conozcan muy rápido
from vid import *; from pie2 import *
V=Video('d2'); a,b=V.a,V.b; T0,T1=V.tit['a'],V.tit['b']
V.ap=dict(f='cla',col='neg',cual=7,num=8,ent='ola',ico='megaphone',tit=[[('Que nos conozcan',300)],[('muy rápido',700)]],pie='Parte 2 · Las redes',tam=100)
V.ci=dict(l1=[('Poco a poco, ',300),('pero fuerte',700,AM)],l2='Siguiente: presupuestos hablando, con BASIS',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 8 · Parte 2'; V.chips=[(T1+.4,T1+7)]
V.negrita(74,(76,78),(85,87),23,28,33,92,97,103,(110,111),(112,114),122,127,130,137,140,(145,147),154,159,162,166,(199,200),204,207,210,(215,217),243,245,250,255,257,263,(269,270)); V.corte|={78,97,111,127,130,140,147,154,201,207,210,245,263}
AN=lambda n,t0=0.:(lambda t:anuncio(n)(max(0,t-t0)))
# ------------------------------------------------ gancho: 80 empresas dentro y ningún cliente
def h1(c,t):
    q60,q80,q0=a(60)-.15,a(61)-.12,a(66)-.12; n=int(round(60*P(t,.12,b(60)-.1)**1.25+20*es(P(t,q80,.5)))); m=es(P(t,q0,.55)); x0,y0=112,430
    p=sal(P(t,-.3,.4)); u=1-m; cuenta(c,n,x0-14,320,300,200,AM,p*(1-.72*m)); w_=anc(str(max(n,10)),300,200,-.05); tex(c,'empresas',x0+w_+18,320,74,300,BLA,p*(1-.72*m),-.03)
    for j in range(80):
        f,co=divmod(j,16); z=mu(t-(.12+((j+.5)/60)**.8*(b(60)-.1)-.12 if j<60 else q80+(j-60)*.018),2,.65); x,y=x0+co*60,y0+f*60
        if j>=n+6 or z<=0: caja(c,x,y,46,46,15,BLA,.05*p*u); continue
        w=46*min(1.08,z); caja(c,x+23-w/2,y+23-w/2,w,w,w*.31,mez(0xF6B51E,0x3A3B42,m),cl(z)*(1-.35*m)); ico(c,'casco' if j%3 else 'home',x+23-w*.27,y+23-w*.27,w*.54,mez(0x121214,0x86868E,m),cl(z)*(1-.3*m),2)
    if m>0: # la bandeja, vacía
        z=mu(t-q0-.05,1.5,.66); X,Y=x0+36,388+(1-z)*120; w,h=890,250; tarj(c,X,Y,w,h,50,cl(z),False,som=.4); lat=.5+.5*math.sin(t*6); caja(c,X+40,Y+48,154,154,50,0xFFF1F1F4,cl(z)); ico(c,'mail',X+80,Y+88,74,0xFFB4B5BD,cl(z),1.6); tex(c,'Presupuestos pedidos',X+230,Y+104,46,700,NEG,cl(z),-.035); tex(c,'Ninguno, de momento',X+230,Y+154,36,400,GRI,cl(z)*(.6+.4*lat),-.02); tex(c,'0',X+w-54,Y+166,150,200,0xFFE5484D,cl(z),-.05,'r')
    X=112
    for j,(s_,w,co) in enumerate((('¿Y los ',300,BLA),('clientes?',700,AM))):
        pp=sal(P(t,-.12+j*.30,.45)); g_=1+.035*math.sin(math.pi*P(t,a(68)-.05,.35)); X+=tex(c,s_,X,884+(1-pp)*60,132*g_,w,co,pp,-.05,'l',20)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(T1-.6,.6)
# ------------------------------------------------ las redes: un muro de publicaciones que no para
t1=a(19)-.3; t2=b(33)+.14
def muro(c,t):
    k=io(t,t1,t2+.35,.55,.35); c.save(); giro(c,600,540,24,-20+3*P(t,t1,4),7,1.22,2000); w,h,g=300,375,26
    for co in range(4):
        v=(t-t1)*(150 if co%2 else 190)+co*190
        for f in range(-1,5):
            n=(int(v//(h+g))+f)*4+co; y=(f*(h+g)-(v%(h+g)))*1.+(-60 if co%2 else 40); y=y if co%2==0 else 900-y; x=-40+co*(w+g)
            i=img(f'img/port_{([0,5,2,7][co]+4*((int(v//(h+g))+f)%3))%12+1:02d}.png'); br=.5+.5*math.sin(n*3.1+t*2.2); sombra(c,x,y,w,h,34,40,18,.4*k); pon(c,i,x,y,w,h,34,k,cubre(i,w,h)); 
            if (n%5)==0: z=mu(((t-t1)*1.1+ruido(n)*2)%2.2-.3,2.2,.55); (dorado(c,x+w-64,y+h-64,84*z,84*z,28,k*cl(z)),ico(c,('heart','thumb','chat')[n%3],x+w-64+22*z,y+h-64+22*z,40*z,NEG,k*cl(z),2)) if z>0 else None
    c.restore(); c.drawRect(R(0,0,W,H),skia.Paint(Dither=True,Shader=lin(0,560,0,1080,[rgb(0xFF101114,0),rgb(0xFF101114,.55*k),rgb(0xFF101114,.95*k)],[0,.55,1])))
    q=a(33)-.35; z=mu(t-q,1.8,.6)
    if z>0: 
        X,Y=590,400; [pulso(c,X,Y,((t-q)*.8+u/3)%1,110,420,AM,.7*k) for u in range(3)]; w=200*z; dorado(c,X-w/2,Y-w/2,w,w,w*.31,k*cl(z)); ico(c,'megaphone',X-52*z,Y-52*z,104*z,NEG,k*cl(z),1.7)
V.E(t1,t2,'osc',muro,'D',True)
# ------------------------------------------------ nuestros anuncios, de verdad
t3=b(122)+.12
def moviles(c,t):
    k=io(t,t2,t3+.3,.55,.3); q1,q2,q3=a(110)-.2,a(112)-.2,a(121)-.15; L=[('maqueta',-1,'Reforma integral',q1),('pega',1,'Reforma de baño',q2),('senal',0,'',q3)]; f1,f2,f3=es(P(t,q1,.6)),es(P(t,q2,.6)),es(P(t,q3,.6)); h=720
    est={'maqueta':(f1*(1-f2*.8)*(1-f3)),'pega':f2*(1-f3),'senal':1-.8*max(f1,f2)*(1-f3)}
    for n,lado,_,_ in sorted(L,key=lambda q:est[q[0]]):
        e_=est[n]; z=mu(t-t2-.10-(lado+1)*.10,1.35,.7); w=h*.487; esc=.80+.30*e_; x=590-w/2+lado*330; y=100+(1-z)*700+(1-e_)*22; ry=-lado*26*(1-e_)+4*math.sin(t*.8+lado); movil(c,x,y,h,AN(n,t2-1.2)(t),k*cl(z*1.4)*(.62+.38*e_ if e_<.9 else 1),2,ry,0,esc,.55)
    for n,lado,s_,q in L[:2]:
        z=mu(t-q-.1,2,.6)*(1-f3 if lado>0 else (1-f2)); 
        if z>.01: n_=anc(s_,36,600,-.02)+104; pild(c,590+lado*330-n_/2,812,'home' if lado<0 else 'drop',s_,k,z,False,36)
    if f3>0: halo(c,590,470,560,AM,.30*k*f3*(.8+.2*math.sin(t*9))); movil(c,590-h*.487/2,100,h,AN('senal',t2-1.2)(t),k*f3,2,4*math.sin(t*.8),0,1.10,.6)
V.E(t2,t3,'osc',moviles,None,True)
# ------------------------------------------------ dinero, energía… y a volar
c1=V.cap[0]; t4=c1['a']+.1
def despega(c,t):
    k=io(t,t3,t4+.3,.4,.25); q1,q2,q3=a(127)-.2,a(130)-.3,a(137)-.22; u=max(0,t-q3); vuelo=ent(cl(u/1.15)); h=640; w=h*.487; x=590-w/2; car=.5*es(P(t,q1+.3,.5))+.5*es(P(t,q2+.3,.5)); tem=(car*2.4*math.sin(t*61)*(1-cl(u*3))) if t<q3+.3 else 0; y=120-vuelo*1500
    for j in range(14): # estela y copias que suben detrás
        v=ent(cl((u-.10-j*.05)/1.0)); 
        if 0<v<1: X=130+ruido(j*3.3)*900; e=.22+.20*ruido(j+5); H_=h*e; movil(c,X-H_*.24,1150-v*1500,H_,AN(['maqueta','pega','dias','banera','negro','mano','comer','dos'][j%8],0)(ruido(j)*5+t%2),k,0,(ruido(j+8)-.5)*30,(ruido(j+2)-.5)*16,1,.3)
    if u>0: 
        for j in range(110): v=((t-q3)*(1.2+1.1*ruido(j))+ruido(j+30))%1; X=590+(ruido(j+7)-.5)*250*(.35+v*1.1); Y=y+h+6+v*560; c.drawCircle(X,Y,(11*(1-v)+2.5)*(.4+ruido(j+3)),pin(mez(0xFFF3CE,0xF08A00,v),k*(1-v)**1.3*.95*cl(u*6)))
        halo(c,590,y+h+30,190,0xFFFFB02E,.7*k*cl(u*6))
    halo(c,590,y+h/2,480,AM,.34*car*k); movil(c,x+tem,y,h,AN('senal',t3-3.6)(t),k,2,5*math.sin(t),0,1.,.5)
    for j,(ic,n,q,s_) in enumerate((('euro','Dinero',q1,-1),('bolt','Energía',q2,1))):
        z=mu(t-q,1.7,.62); f=es(P(t,q+.42,.45))
        if z>0: X=le(590+s_*360,590+s_*20,f); Y=le(420,460,f); ww=170*z*(1-.8*f); al=k*cl(z)*(1-cl((f-.7)*3.4)); dorado(c,X-ww/2,Y-ww/2,ww,ww,ww*.31,al); ico(c,ic,X-ww*.28,Y-ww*.28,ww*.56,NEG,al,1.8); tex(c,n,X,Y+138,44,700,BLA,al*(1-f),-.03,'c')
    if u<=0: X0,w_=290,600; caja(c,X0,818,w_,26,13,BLA,.12*k); dorado(c,X0,818,max(26,w_*car),26,13,k*cl(car*20)); ico(c,'bolt',X0-52,812,38,AM,k*cl(car*4),2.2)
V.E(t3,t4+.2,'osc',despega,None,True)
# ------------------------------------------------ la plataforma es nueva… y llega el aluvión
t5=c1['b']-.12; t6=b(166)+.2; _r=lambda j:ruido(j*2.17); COLS=15; FICH=[]
for j in range(COLS*11): co=j%COLS; FICH.append((co,j//COLS,_r(j),['drop','home','bolt','roller','tiles','hammer','window','pool'][int(_r(j+400)*8)]))
def aluvion(c,t):
    k=io(t,t5,t6+.35,.4,.35); q=a(162)-.25; hun=es(P(t,q,1.2)); ventana(c,84,96+12*hun,1040,780,'ui_d/larga_comunidad.png',0+110*P(t,t5,6),k*(1-.25*hun),1-.03*hun,3,-6+4*P(t,t5,6),osc=False); z=mu(t-a(154)+.1,1.9,.58)
    if z>0: pild(c,130,58,'spark','Recién estrenada',k*(1-hun),z,False,38)
    for co,f,r,ic in FICH:
        q_=q+f*.155+r*.22+co*.004; u=(t-q_)/.55
        if u<=0: continue
        x=78+co*70; y1=884-f*70; y=le(-120,y1,min(1,u*u)) if u<1 else y1-abs(math.sin((u-1)*9))*math.exp(-(u-1)*6)*16; w=62; or_=(r<.42); sombra(c,x,y,w,w,20,18,7,.20*k,0x4A3A12); (dorado(c,x,y,w,w,20,k,False) if or_ else caja(c,x,y,w,w,20,BLA if r>.7 else 0xFF1C1C20,k)); ico(c,ic,x+16,y+16,30,NEG if or_ or r>.7 else AM,k,2)
V.E(t5,t6,'cla',aluvion,'D',True)
# ------------------------------------------------ de cien euros al día a diez mil: el alcance se abre
t7=b(217)+.16; _g=np.array([(x,y) for y in np.arange(470,905,19.) for x in np.arange(100,1090,19.)]); _dd=np.hypot((_g[:,0]-595)*1.,(_g[:,1]-690)*1.5); _dd/= _dd.max()
def alcance(c,t):
    k=io(t,t6,t7+.35,.55,.35); Q=[(a(199)-.2,100,.10),(a(204)-.12,500,.26),(a(207)-.12,2000,.55),(a(210)-.12,10000,1.05)]; v,r=0,0; ba=.04; B=[.06,.24,.52,1.]
    for j,(q,n,al) in enumerate(Q): p=es(P(t,q,.5)); v=le(v,n,p); r=le(r,al,p); ba=le(ba,B[j],p)
    qf=a(215)-.1; 
    if t>qf: # «lo que quieras»: el mando se mueve libre y la cifra con él
        w_=.56+.44*math.cos((t-qf)*4.4); u=es(P(t,qf,.25)); ba=le(ba,w_,u); v=le(v,round((100+9900*w_**1.6)/100)*100,u); r=le(r,.08+.97*w_,u)
    on=_dd<r; br=np.abs(_dd-r)<.05; ptos(c,_g[~on],6,BLA,.16*k); ptos(c,_g[on&~br],7.5,AM,.85*k); ptos(c,_g[br],10,0xFFFFEBB8,k)
    s=f'{int(round(v)):,}'.replace(',','.'); n=tex(c,s,96,310,240,200,AM,k,-.055); tex(c,'€ al día',96+n+24,310,72,300,BLA,k,-.03); tex(c,'EN ANUNCIOS',102,108,24,600,GRC,k,.08)
    x,y,w=102,372,980; caja(c,x,y,w,28,14,BLA,.13*k); dorado(c,x,y,max(28,w*ba),28,14,k); X=x+w*ba; sombra(c,X-31,y-17,62,62,31,24,8,.5*k); c.drawCircle(cl(X,x+20,x+w-10),y+14,31,pin(BLA,k)); c.drawCircle(cl(X,x+20,x+w-10),y+14,12,pin(AM,k))
V.E(t6,t7,'osc',alcance,'D',True); V.llena(t7-.05,.75)
# ------------------------------------------------ atender cada petición
t8=a(251)-.25; t9=b(257)+.16
def atender(c,t):
    k=io(t,t8,t9+.35,.5,.35); L=[('t_reforma','c_1'),('t_tejado','c_2'),('t_chalet','c_3')]; q=a(255)-.35
    for j,(u,s_) in enumerate(L):
        z=mu(t-t8-.08-j*.09,1.6,.7); y=96+j*286
        if z<=0: continue
        try: ui(c,'ui_e',u,110+(1-z)*-120,y+10,520,k*cl(z))
        except Exception: tarj(c,96,y,640,220,40,k*cl(z))
        z2=mu(t-q-j*.20,1.8,.6); g=skia.Path(); g.moveTo(656,y+135); g.lineTo(846,y+135); traza(c,g,es(P(t,q-.1+j*.20,.3)),0xFFD9A019,k,6)
        if z2>0: w=176*z2; X,Y=950,y+135; sombra(c,X-w/2,Y-w/2,w,w,w*.31,40,16,.22*k,0x4A3A12); negro(c,X-w/2,Y-w/2,w,w,w*.31,k*cl(z2)); ico(c,'casco',X-w*.27,Y-w*.29,w*.54,AM,k*cl(z2),1.7); zz=mu(t-q-.35-j*.20,2.2,.5); (dorado(c,X+w*.28,Y+w*.18,70*zz,70*zz,35,k*cl(zz)),visto(c,X+w*.28+35*zz,Y+w*.18+35*zz,15*zz,P(t,q+.45+j*.20,.3),NEG,k,7)) if zz>0 else None
V.E(t8,t9,'cla',atender,'D',True)
# ------------------------------------------------ crearlo fuerte: el muro, hilada a hilada
def obra(c,t):
    k=io(t,t9,V.fin['a']+.4,.5,.3); q=t9+.15; bw,bh=196,84; n=0; TOT=30; d=(b(270)+.0-q)/TOT
    caja(c,86,872,1010,12,6,BLA,.20*k)
    for f in range(6):
        for co in range(6 if f%2 else 5):
            x=96+co*(bw+6)+(0 if f%2==0 else -bw/2-3); x0=max(x,92); x1=min(x+bw,92+5*(bw+6)-6); w=x1-x0; qq=q+n*d*.93; n+=1; z=(t-qq)/.30
            if z<=0 or w<20: continue
            y=872-(f+1)*(bh+6)+4; Y=y-(1-min(1,z*z))*230 if z<1 else y; al=k*cl(z*3); em=2<=f<=3 and 1<=co<=3; sombra(c,x0,Y,w,bh,18,16,8,.35*al); (dorado(c,x0,Y,w,bh,18,al) if (f*7+co*3)%4 else caja(c,x0,Y,w,bh,18,0xFFFFD877,al)); 
            v=(t-qq-.30)/.35
            if 0<v<1: [c.drawCircle(x0+w*(.1+.8*ruido(n*3+u)),872-(f)*(bh+6)-v*26*ruido(u+n),4*(1-v),pin(0xFFE9D9B4,.6*k*(1-v))) for u in range(5)]
    z=mu(t-a(270)+.12,1.8,.6)
    if z>0: w=230*z; X,Y=594,560; sombra(c,X-w/2,Y-w/2,w,w,w*.3,70,26,.55*k); negro(c,X-w/2,Y-w/2,w,w,w*.3,k*cl(z)); emblema(c,X,Y,132*z,k*cl(z))
V.E(t9,V.fin['a']+.1,'osc',obra,None,True)
V.pases=[pase(c1['a'],c1['b'],'',[[('Pero, ',300),('poco a poco',700)]],'aba')]
if __name__=='__main__': main(V)
