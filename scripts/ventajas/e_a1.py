# e_a1.py : Ventaja 2 · Parte 1 · Cuantos más, mejor
from vid import *; from pie2 import *
V=Video('a1'); a,b=V.a,V.b; T0,T1=V.tit['a'],V.tit['b']; ROJ=0xFFE5484D; VE=0xFF3FA35B
V.ap=dict(f='osc',col='ama',cual=1,num=2,ent='ola',ico='users',tit=[[('Multiplica tus',300)],[('posibilidades',700)],[('de negocio',300)]],pie='Parte 1 de 3 · Cuantos más, mejor',partes=(1,3),tam=88,tn=a(6)-.15,pre=('de pertenecer al club',a(7)-.1),tp=a(8)+.1,tl=[a(11)-.1,a(13)-.12,a(15)-.15])
V.ci=dict(l1=[('Cuantos más, ',300),('mejor',700,AM)],l2='Ventaja 2 · Sigue en la parte 2',l3='El Club del Constructor · Mallorca')
V.chip_t='Ventaja 2 · Parte 1'; V.chips=[(T1+.4,T1+6.4)]
V.negrita(18,24,30,(59,60),(69,74),113,116,119,136,(140,141),145,146,154,156,158,(184,186),193,(196,197),(199,202),(207,209),(239,240),257,304,(322,323),331,335,(345,347),351,(354,356),(363,365),368,(371,376),589,591,592,597,(605,607),(609,612)); V.corte|={19,24,60,63,114,131,136,142,146,150,155,177,182,186,191,194,197,202,206,236,258,306,323,327,332,341,347,351,356,362,370,589,592,597,601,603}
# ------------------------------------------------ 5.662 empresas: un punto por cada una
NP=5662; _f=f'{AQUI}/t/pt5662.npy'
if not os.path.exists(_f): np.save(_f,Mapa(MAPAS['baleares'],66,40,1010,560).puntos(n=NP))
PM=np.load(_f); _pa=np.array(Mapa(MAPAS['baleares'],66,40,1010,560).f(*MAPAS['pueblos']['Palma'])) if 'Palma' in MAPAS['pueblos'] else PM.mean(0); _o=np.argsort(np.hypot(*(PM-_pa).T)+np.random.default_rng(5).random(NP)*90); PM=PM[_o]
_r5=np.random.default_rng(8); _g=np.array([(j%104,j//104) for j in range(NP)]); GR=np.stack([70+_g[:,0]*9.75,48+_g[:,1]*9.75],1); _q=np.argsort(PM[:,0]+_r5.random(NP)*120); _q2=np.argsort(GR[:,0]+_r5.random(NP)*120); GP=np.empty_like(GR); GP[_q]=GR[_q2]; _dl=_r5.random(NP)*.35
SIETE=[min(range(NP),key=lambda j:np.hypot(*(GP[j]-np.array(p)))) for p in ((190,150),(430,330),(640,120),(860,270),(300,480),(710,470),(985,130))]; _no=np.ones(NP,bool); _no[SIETE]=False
def h1(c,t):
    q=a(103)-.25; qc=a(106)-.10; f=1-(1-P(t,.05,b(93)-.12))**1.9; n=int(NP*f); u=np.clip((t-q-_dl)/.95,0,1); m=np.where(u<.5,4*u**3,1-(-2*u+2)**3/2)[:,None]; XY=PM+(GP-PM)*m; XY=XY+np.stack([np.zeros(NP),-60*np.sin(np.pi*m[:,0])*(.3+_dl)],1); mm=es(P(t,q,1.2))
    c.save(); giro(c,570,320,14*(1-mm)*(1-.3*P(t,0,q)),-8*(1-mm)*(1-P(t,0,q)),0,1.02+.02*P(t,0,q),2300); halo(c,_pa[0]*(1-mm)+570*mm,_pa[1]*(1-mm)+320*mm,560,AM,.13+.10*f*(1-mm)); d=le(2.9,6.2,mm); apa=es(P(t,qc-.35,.5))
    ptos(c,XY[n:],d,BLA,.17); k_=n-260*(1-es(P(t,b(93)-.2,.6))); I_=np.arange(NP); viv=(I_<n)&_no; ptos(c,XY[viv&(I_<k_)],d,mez(0xF6B51E,0x8E8F97,apa),.88-.66*apa) if apa<1 else ptos(c,XY[viv],d,BLA,.20); (ptos(c,XY[viv&(I_>=k_)],d*1.7,0xFFFFE9A8,1-apa) if apa<1 else None)
    for j,i in enumerate(SIETE):
        X,Y=XY[i]; z=mu(t-qc-j*.085,2.1,.55)
        if z<=0: ptos(c,XY[[i]],d,AM,.9) if i<n else None; continue
        w=56*z; halo(c,X,Y,120*z,AM,.55); pulso(c,X,Y,P(t,qc+j*.085,.8),24,110,AM,.8); dorado(c,X-w/2,Y-w/2,w,w,w*.31,cl(z)); ico(c,'user',X-w*.27,Y-w*.27,w*.54,NEG,cl(z),2.2)
    c.restore(); c.drawRect(R(0,540,W,540),skia.Paint(Dither=True,Shader=lin(0,540,0,1080,[rgb(0xFF101114,0),rgb(0xFF101114,.80),rgb(0xFF101114,.92)],[0,.5,1]))); s_=1-es(P(t,q,.45)); p=sal(P(t,-.2,.4))
    if s_>0: tex(c,'En Baleares somos',112,686-(1-s_)*30,46,400,BLA,s_*p,-.015); g=1+.03*math.exp(-8*max(0,t-b(93)+.12))*(t>b(93)-.12); cuenta(c,n,100,884-(1-s_)*30,226*g,200,AM,s_*p); X=112+tex(c,'empresas de ',112,962-(1-s_)*30,56,300,BLA,s_*p,-.03); tex(c,'construcción',X,962-(1-s_)*30,56,700,BLA,s_*p,-.03)
    for j,(s1,w_,i,co) in enumerate((('¿A cuántas',300,106,BLA),('conoces?',700,108,AM))): p=sal(P(t,a(i)-.14,.42)); tex(c,s1,108,(846,972)[j]+(1-p)*54,134,w_,co,p,-.05,'l',24)
V.modos=[(0,'DG')]; V.E(0,T0+.05,'osc',h1,None,False); V.llena(T1-.6,.6)
# ------------------------------------------------ lo que haces solo, lo que hacemos juntos
t1=a(16)-.25; t2=b(30)+.22
def solos(c,t):
    k=io(t,t1,t2+.35,.55,.35); q=a(25)-.05; qj=a(30)-.42; z0=mu(t-t1-.08,1.4,.7); m=mu(t-qj,1.25,.62) if t>qj else 0; mc=cl(m); w,h=le(400,1040,m),le(300,560,m); x,y=590-w/2,le(330,96,m)+(1-z0)*200; sombra(c,x,y,w,h,50,80,34,.30*k*cl(z0),0x4A3A12)
    j_=img('img/chalet_ok.png'); nn=max(0,min(2,int((t-t1-.45)/1.05))); ff=es(P(t,t1+.45+nn*1.05-.12,.45)) if nn else 1; cor(c,x,y,w,h,50)
    for v,u_ in ((nn-1,1.),(nn,ff)): # uno solo: trabajos pequeños, de uno en uno
        if v>=0: i=img(f"img/{('ducha_ok','limpia','banera')[v]}.png"); pon(c,i,x+(1-u_)*w,y,w,h,0,k*cl(z0),cubre(i,w,h,1.12,(.6,.75,.1)[v],.5))
    c.restore(); (pon(c,j_,x,y,w,h,50,k*mc,cubre(j_,w,h,1.12-.05*P(t,qj,3),.35,.5)) if mc>0 else None); c.drawRRect(rr(x+2,y+2,w-4,h-4,48),pin(BLA,.6*k*cl(z0),Style=TR,StrokeWidth=4)); etiqueta(c,'Imágenes recreadas',.9*k*cl(z0),x+w-226,y+22)
    for u in range(9): # la gente
        s_=[4,3,5,2,6,1,7,0,8][u]; X=590+(s_-4)*112; qq=t1+.15 if u==0 else q+(u-1)*.075; z=mu(t-qq,1.7,.66)
        if z<=0: continue
        lado=-1 if s_<4 else 1; hop=abs(math.sin(math.pi*P(t,qj-.08+abs(s_-4)*.03,.42)))*46; X+=(1-min(1,z))*lado*300 if u else 0; Y=884-hop; al=k*cl(z*1.6); c.save(); c.translate(X,888); c.scale(1,.18); c.drawCircle(0,0,44*(1-.35*hop/46),pin(NEG,.20*al,MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,10))); c.restore(); persona(c,X,Y,158,mez(0x24252A,0xF0A90E,mc if u else max(mc,.0)),al); (caja(c,X-37,Y-150,74,13,6,mez(0xF6B51E,0x24252A,mc),al),c.drawPath((lambda g:(g.addArc(R(X-31,Y-176,62,62),180,180),g)[1])(skia.Path()),pin(mez(0xF6B51E,0x24252A,mc),al)))
    p=sal(P(t,t1+.35,.45))*(1-es(P(t,q-.1,.3))); tex(c,'Solo',590,284+(1-p)*24,72,700,NEG,k*p,-.045,'c'); p=sal(P(t,qj+.12,.4)); (pild(c,130,130,'users','Juntos',k*p,mu(t-qj-.1,2,.55),False,56) if p>0 else None)
V.E(t1,t2,'cla',solos,'D',True)
# ------------------------------------------------ faltan manos que sepan
c1=V.cap[0]; t3=c1['a']+.1
def faltan(c,t):
    k=io(t,t2,t3+.3,.55,.25); foto(c,'cascos',t,t2,t3+.3,k,1.22,1.12,.0,.74); C=[('Albañil','brick',a(60)-.10),('Fontanero','drop',a(63)-.12),('Electricista','bolt',a(69)-.1),('Pintor','roller',a(71)-.05)]
    for j,(s_,ic,q) in enumerate(C):
        z=mu(t-q,1.5,.5)
        if z<=0: continue
        w,h=250,322; x=62+j*276; y=556; rot=(-3.5,2.5,-2,3.2)[j]+math.sin((t-q)*6)*4*math.exp(-(t-q)*2.2); c.save(); c.translate(x+w/2,y+18); c.rotate(rot); e=1.25-.25*min(1,z); c.scale(e,e); c.translate(-x-w/2,-y-18); al=k*cl(z*2); sombra(c,x,y,w,h,30,46,20,.55*al); caja(c,x,y,w,h,30,0xFFFBF7EC,al); tex(c,'Se busca',x+w/2,y+66,44,700,NEG,al,-.04,'c'); u=128; c.drawRRect(rr(x+w/2-u/2,y+92,u,u,40),pin(0xFFB98200,.9*al,Style=TR,StrokeWidth=5,PathEffect=skia.DashPathEffect.Make([13,11],(t*22)%24))); ico(c,ic,x+w/2-31,y+92+33,62,0xFFB98200,al,1.8); tex(c,s_,x+w/2,y+276,34,500,0xFF3A3B42,al,-.02,'c'); c.drawCircle(x+w/2,y+18,8,pin(0xFFE5484D,al)); c.restore()
V.E(t2,t3+.2,'foto',faltan,None,True)
# ------------------------------------------------ que seamos muchos: se encienden todos
t4=c1['b']-.12; t5=b(119)+.18
_G2=np.array([((j%100)*19.35+2,(j//100)*19.1+4) for j in range(5700)],float); _S2=np.array([(190,220),(430,640),(700,180),(930,520),(330,880),(720,820),(1050,120)],float); _D2=np.min(np.hypot(_G2[:,None,0]-_S2[None,:,0],_G2[:,None,1]-_S2[None,:,1]),1)+_r5.random(5700)*50; _D3=np.hypot(_G2[:,0]-590,_G2[:,1]-440)
def muchos(c,t):
    k=io(t,t4,t5+.35,.4,.35); q=a(113)-.1; R_=30+1500*ent(P(t,q,b(116)-q+.25))+60*P(t,t4,q-t4); on=_D2<R_; bor=on&(_D2>R_-120); qe=a(119)-.35; on_=1-.0; ola=(t-qe)*900; pu=(np.abs(_D3-ola)<70) if t>qe else np.zeros(5700,bool); ca=_D3>190*mu(t-qe,1.6,.65) if t>qe else np.ones(5700,bool)
    ptos(c,_G2[~on],7,BLA,.15*k); ptos(c,_G2[on&~bor&~pu&ca],9,AM,.62*k); ptos(c,_G2[bor&ca],13,0xFFFFE9A8,k); ptos(c,_G2[pu&ca],14,0xFFFFF0C4,k); z=mu(t-qe,1.6,.6)
    c.drawRect(R(0,860,W,220),skia.Paint(Shader=lin(0,860,0,1010,[rgb(0xFF141518,0),rgb(0xFF141518,.86*k)])))
    if t<q+.3: [ (halo(c,x,y,70,AM,.7*k*(1-P(t,q,.3))),c.drawCircle(x,y,13,pin(AM,k*(1-P(t,q,.3))))) for x,y in _S2 ]
    if z>0: w=250*z; halo(c,590,440,460,AM,.55*k*cl(z)); sombra(c,590-w/2,440-w/2,w,w,w*.3,80,30,.6*k); negro(c,590-w/2,440-w/2,w,w,w*.3,k*cl(z)); emblema(c,590,440,146*z,k*cl(z))
V.E(t4,t5,'osc',muchos,'D',True)
# ------------------------------------------------ se lo pasas a uno, y ese a otro…
t6=b(158)+.2; CE=[(i,j) for i in range(-8,9) for j in range(-4,5)]; ani=lambda i,j:max((abs(i)+1)//2,abs(j)); QN=[a(136)-.15,a(143)+.05,a(150)-.05,a(155)-.02,a(157)-.02]; CE.sort(key=lambda q:-ani(*q)); _u=lambda i,j:QN[ani(i,j)]+(ruido(i*3.1+j*7.7)*.42 if ani(i,j) else 0)
def pantalla(c,x,y,w,h,al,f,t): # lo que se ve dentro del móvil: el mensaje que llega
    c.drawRect(R(x,y,w,h),skia.Paint(Alphaf=al,Shader=lin(0,y,0,y+h,[mez(0x23242A,0x4A3A12,f),0xFF101114]))); e=w/330
    if f<=0: return
    z=.6+.4*f; c.save(); c.translate(x+w*.5,y+h*.46); c.scale(z,z); dorado(c,-w*.41,-w*.34,w*.82,w*.68,w*.13,al*f); caja(c,-w*.33,-w*.26,w*.20,w*.20,w*.06,NEG,al*f); emblema(c,-w*.23,-w*.16,w*.12,al*f)
    if w>70: tex(c,'Entra en',-w*.33,w*.09,w*.125,400,NEG,al*f,-.03); tex(c,'el club',-w*.33,w*.23,w*.165,700,NEG,al*f,-.045)
    c.restore()
def cadena(c,t):
    k=io(t,t5,t6+.35,.5,.35); K_=[(t5,1.),(a(140)-.25,.36),(a(148)-.05,.205),(a(155)-.15,.114)]; s_=0.
    for (q0,_v0),(q1,v1) in zip(K_,K_[1:]): s_+=(math.log(v1)-math.log(_v0))*su(P(t,q1,1.15))
    S_=math.exp(s_)*(1+.02*math.sin(t)); z0=mu(t-t5-.05,1.35,.7); cx,cy=590,470; HH=790; WW=HH*.487; c.saveLayer(R(0,0,W,H))
    for i,j in CE:
        n=ani(i,j); X,Y=cx+i*440*S_,cy+j*850*S_+(1-z0)*600; h=HH*S_; w=WW*S_
        if X+w/2<-10 or X-w/2>1250 or Y+h/2<-10 or Y-h/2>1090: continue
        q=_u(i,j); f=es(P(t,q,.35)); vis=cl((S_*WW-14)/10) if n else 1; al=k*vis*(cl((.98-S_)*6) if n else 1)
        if al<=.01: continue
        if h>300: movil(c,X-w/2,Y-h/2,h,lambda c,x,y,w_,h_,a_:pantalla(c,x,y,w_,h_,a_,f,t),al,0,0,0,1+.05*math.sin(math.pi*P(t,q,.5)),.35)
        else:
            e=1+.12*math.sin(math.pi*P(t,q,.5)); w1,h1_=w*e,h*e; r=h1_*.088; caja(c,X-w1/2+h*.02,Y-h1_/2+h*.05,w1,h1_,r,0xFF4A3A12,.16*al); caja(c,X-w1/2,Y-h1_/2,w1,h1_,r,0xFF1A1B1F,al); b_=h1_*.018; c.save(); c.clipRRect(rr(X-w1/2+b_,Y-h1_/2+b_,w1-2*b_,h1_-2*b_,r-b_),skia.ClipOp.kIntersect,True); pantalla(c,X-w1/2+b_,Y-h1_/2+b_,w1-2*b_,h1_-2*b_,al,f,t); c.restore()
    for i,j in CE: # el mensaje volando de uno a otro
        n=ani(i,j); q=_u(i,j); f=P(t,q-.42,.46)
        if n==0 or not 0<f<1: continue
        pi,pj=round(i*(n-1)/n),round(j*(n-1)/n); A,B=(cx+pi*440*S_,cy+pj*850*S_),(cx+i*440*S_,cy+j*850*S_); X,Y=en(arco(*A,*B,.18 if (i+j)%2 else -.18),su(f)); r=max(5,54*S_); halo(c,X,Y,r*2.4,0xFFE0A018,.7*k); dorado(c,X-r,Y-r,2*r,2*r,r*.62,k)
    c.drawRect(R(0,0,W,H),skia.Paint(BlendMode=skia.BlendMode.kDstIn,Shader=lin(0,846,0,918,[skia.Color(0,0,0,255),skia.Color(0,0,0,0)]))); c.restore()
V.E(t5,t6,'cla',cadena,None,True)
# ------------------------------------------------ primero las empresas; detrás, los autónomos y las pequeñas
t7=a(203)-.15; t8=b(209)+.12; c2=V.cap[1]; t9=c2['a']+.1
GE=[(1,150,150,a(191)-.1),(1,930,120,a(192)-.05),(1,1040,430,a(193)-.05),(2,170,700,a(199)-.1),(3,590,800,a(200)-.1),(4,960,720,a(201)-.1),(1,120,430,a(193)+.12)]
def unirse(c,t):
    k=io(t,t6,t7+.35,.55,.35); cx,cy=590,430; z=mu(t-t6-.1,1.5,.68); w=210*z; pul=sum(math.exp(-7*max(0,t-q-.42))*(t>q+.42) for *_,q in GE); halo(c,cx,cy,520,AM,(.20+.16*min(1.5,pul))*k)
    for j in range(5): # empresas
        an=math.radians(-90+j*72+3*math.sin(t*.7)); q=a(184)-.15+j*.10; f=es(P(t,q,.7)); r=le(620,226,f); X,Y=cx+math.cos(an)*r*1.12,cy+math.sin(an)*r; al=k*cl(f*2.4); (c.drawLine(cx,cy,X,Y,pin(AM,.55*al*cl((f-.8)*5),StrokeWidth=5,Style=TR)) if f>.8 else None); u=112
        if al>0: sombra(c,X-u/2,Y-u/2,u,u,35,36,14,.4*al); caja(c,X-u/2,Y-u/2,u,u,35,BLA,al); ico(c,('crane','hammer','roller','bolt','home')[j],X-31,Y-31,62,0xFFB98200,al,1.8)
    for n,x,y,q in GE: # los pequeños se enganchan
        f=mu(t-q,1.4,.62)
        if f<=0: continue
        lw=70+n*58; dx=(x-cx)*.6*(1-min(1,f)); dy=(y-cy)*.6*(1-min(1,f)); X,Y=x+dx,y+dy; li=es(P(t,q+.18,.35)); d=math.hypot(X-cx,Y-cy); (c.drawLine(X,Y,le(X,cx+(X-cx)/d*150,li),le(Y,cy+(Y-cy)/d*150,li),pin(AM,.8*k,StrokeWidth=4,Style=TR,StrokeCap=skia.Paint.kRound_Cap)) if li>0 else None); al=k*cl(f*1.6); sombra(c,X-lw/2,Y-62,lw,124,46,40,16,.4*al); dorado(c,X-lw/2,Y-62,lw,124,46,al)
        for u in range(n): persona(c,X+(u-(n-1)/2)*58,Y+34,76,NEG,al)
        if n>1: zz=mu(t-q-.12,2.2,.5); c.drawCircle(X+lw/2-8,Y-58,27*zz,pin(BLA,al)); tex(c,str(n),X+lw/2-8,Y-46,36,700,NEG,al*cl(zz),0,'c')
    sombra(c,cx-w/2,cy-w/2,w,w,w*.3,60,24,.5*k); negro(c,cx-w/2,cy-w/2,w,w,w*.3,k*cl(z)); emblema(c,cx,cy,122*z*(1+.05*min(1,pul)),k*cl(z))
V.E(t6,t7,'osc',unirse,None,True)
def guerreros(c,t): k=io(t,t7,t8+.4,.45,.35); clip(c,'C8',t,t7,k,24,2.2,1.,False,t8); etiqueta(c,'Animación',.9*k)
V.E(t7,t8,'foto',guerreros,None,True)
def crecer(c,t): k=io(t,t8,t9+.3,.5,.25); clip(c,'v6',t,t8,k,24,1.05,1.45,False,t9); etiqueta(c,'Animación',.9*k)
V.E(t8,t9+.2,'foto',crecer,None,True)
# ------------------------------------------------ un mensaje y ya está
t10=c2['b']-.12; t11=b(335)+.25; _w=lambda i:__import__('re').sub('[«»"]','',V.pal[V.i[i]]['w']).replace('?.','?')
def mensaje(c,t):
    k=io(t,t10,t11+.35,.4,.35); h=836; w=h*.487; m=es(P(t,a(319)-.1,.75)); x=le(590-w/2,84,m); y=56; z=mu(t-t10-.05,1.35,.72); q=a(307)-.18
    def chat(c,X,Y,W_,H_,a_):
        c.drawRect(R(X,Y,W_,H_),pin(0xFF17181C,a_)); c.drawRect(R(X,Y,W_,150),pin(0xFF222328,a_)); caja(c,X+24,Y+66,64,64,21,0xFF0F0F11,a_); emblema(c,X+56,Y+98,36,a_); tex(c,'El Club',X+104,Y+96,34,700,BLA,a_,-.03); tex(c,'Compañeros',X+104,Y+126,23,400,GRC,a_,-.01)
        n=[(_w(i),a(i),i in(309,313)) for i in range(307,314)]; hb=burbuja(c,t,q,n,X+W_-20,Y+186,True,a_,38,None,True,270) if t>q-.05 else 0; yb=Y+186
        va=1-es(P(t,q-.1,.3)); [caja(c,X+(20 if u%2==0 else W_-20-w_),Y+186+u*92,w_,70,30,BLA,.05*a_*va) for u,w_ in enumerate((210,250,170,230,200))]
        if t>b(313)+.05: v=sal(P(t,b(313)+.05,.3)); [visto(c,X+W_-62+u*13,yb+hb+24,8,v,AM,a_*v,3.5) for u in(0,1)]
        for j,(s_,qq) in enumerate((('Yo tengo a uno',b(313)+.75),('Te paso el contacto',b(313)+1.5))):
            yy=yb+hb+44+j*98; (puntos(c,t,X+20,yy,a_*io(t,qq-.55,qq,.2,.1)*.9) if qq-.55<t<qq else None); (burbuja(c,t,qq,[(s_,qq,False)],X+20,yy,False,a_,31,None,True,300) if t>qq else None)
        caja(c,X+20,Y+H_-92,W_-40,62,31,0xFF26272C,a_); (caja(c,X+48,Y+H_-78,3.5,34,2,AM,a_) if (t*2)%1<.6 and t<q else tex(c,'Mensaje',X+46,Y+H_-51,27,400,GRI,a_,-.01)); c.drawCircle(X+W_-52,Y+H_-61,24,pin(AM,a_)); ico(c,'arrow',X+W_-65,Y+H_-74,26,NEG,a_,2.6)
    movil(c,x,y+(1-z)*760,h,chat,k*cl(z*1.5),2,(1-m)*(5*math.sin(t*.8))-6*m,0,1,.45)
    es_=es(P(t,a(320)-.1,.5)); [caja(c,548,60+u*300,628,276,44,NEG,.035*k*es_,NEG,.05) for u in(0,1)]; [caja(c,550+u*131,712,100,100,31,NEG,.035*k*es_,NEG,.05) for u in range(5)]
    for j,(n,s_,ic,q) in enumerate((('reforma','Una reforma integral','home',a(322)-.15),('gris','Un edificio','crane',a(330)-.10))):
        zz=mu(t-q,1.5,.66); 
        if zz>0: X,Y,ww,hh=548+(1-min(1,zz))*300,60+j*300,628,276; i=img(f'img/{n}.png'); al=k*cl(zz*1.5); sombra(c,X,Y,ww,hh,44,50,22,.26*al,0x4A3A12); pon(c,i,X,Y,ww,hh,44,al,cubre(i,ww,hh,1.12-.05*P(t,q,4),.4,.42)); c.drawRRect(rr(X+1.5,Y+1.5,ww-3,hh-3,42),pin(BLA,.6*al,Style=TR,StrokeWidth=3)); pild(c,X+22,Y+hh-98,ic,s_,al,mu(t-q-.12,2,.6),False,40)
    q=a(333)-.12; [ (lambda zz,X:(sombra(c,X-50*zz,722-50*zz+40,100*zz,100*zz,31,30,12,.2*k,0x4A3A12),(dorado if j%2 else negro)(c,X-50*zz,762-50*zz,100*zz,100*zz,31*zz,k*cl(zz)),ico(c,('drop','bolt','roller','window','tiles')[j],X-27*zz,762-27*zz,54*zz,NEG if j%2 else AM,k*cl(zz),1.9)) if zz>0 else None)(mu(t-q-j*.07,1.9,.58),600+j*131) for j in range(5) ]
V.E(t10,t11,'cla',mensaje,'D',True); V.nosub.append((a(307)-.12,b(313)+.25))
# ------------------------------------------------ unos no pueden más… y otros sí
t12=b(365)+.16; CG=[11,9,12,2,10,12,3,11]
def carga(c,t):
    k=io(t,t11,t12+.35,.5,.35); q=a(342)-.15; qr=a(349)-.1; qo=a(354)-.15; qm=a(363)-.2; red=es(P(t,qr,.4)); sel=es(P(t,qo,.5)); lim=300; al0=k*es(P(t,q+.5,.5)); c.drawLine(80,lim,80+1090*es(P(t,q+.5,.8)),lim,pin(ROJ,.85*al0*(1-.6*sel),StrokeWidth=4,Style=TR,PathEffect=skia.DashPathEffect.Make([16,14],0))); tex(c,'El tope',84,lim-20,32,600,ROJ,al0*(1-.6*sel),-.02)
    for j,n in enumerate(CG):
        libre=n<5; x=140+j*138; z=mu(t-t11-.1-j*.05,1.7,.68)
        if z<=0: continue
        di=1 if libre else 1-.72*sel; tem=(math.sin(t*50+j)*3*red*(1-sel) if not libre else 0); u=104*z*(1+.16*sel*libre); y=828; al=k*cl(z)*di
        for v in range(n): qq=q+.04*j+v*.075; f=P(t,qq,.26); yy=760-(v+1)*41; (caja(c,x-46+tem*(v/6),yy-(1-f)**2*200,92,35,12,mez(mez(0xF6B51E,0xE5484D,red) if not libre else 0xF6B51E,0x000000,.10*(v%2)),al*cl(f*3)) if f>0 else None)
        if libre and sel>0: halo(c,x,y,190,AM,.7*k*sel); [pulso(c,x,y,((t-qo)*.8+v/2)%1,60,130,AM,.8*k*sel) for v in range(2)]
        (dorado if libre and sel>.5 else caja)(c,x-u/2,y-u/2,u,u,u*.31,*((al,) if libre and sel>.5 else (0xFF2B2C32,al,BLA,.16))); ico(c,'grifo',x-u*.29,y-u*.29,u*.58,NEG if libre and sel>.5 else BLA,al,1.8)
    for j,n in enumerate(CG): # los que tienen hueco levantan la mano
        if n>=5: continue
        qq=qm+(0 if j<5 else .24); zz=mu(t-qq,1.9,.55); x=140+j*138; y=760-n*41
        if zz>0: ico(c,'mano',x-36*zz,y-86-12*zz+8*math.sin(t*5+j),72*zz,AM,k*cl(zz),2.); burbuja(c,t,qq,[('Yo puedo',qq,True)],x-126,y-226,False,k,44,None,False,400)
V.E(t11,t12,'osc',carga,None,True); V.llena(t12-.05,.7)
def precio(c,t,r): frase(c,t,a(371)-.08,b(376)+.35,'Y pagando',[('el precio ',300),('que toca',700,AM)],tam=132)
V.nosub.append((a(371)-.1,b(376)+.38))
# ------------------------------------------------ todos a una
t13=a(586)-.2; t14=a(608)+.1
def todos(c,t):
    k=io(t,t13,t14+.5,.55,.35); clip(c,'v7',t,t13,k,24,.25,.98,False,t14); etiqueta(c,'Animación',.9*k); z=mu(t-a(607)+.12,2,.52); (sello(c,1330,760,'Bien hecho',z,k,'check',-5,64) if z>0 else None)
V.E(t13,t14,'foto',todos,'I',True); V.llena(a(608)-.12,.7)
def manda(c,t,r): frase(c,t,a(609)-.12,V.fin['a']+.1,'Y cobrarlo',[('como ',300),('Dios manda',700,AM)],tam=138)
V.nosub.append((a(608)-.05,V.dur)); V.sobre_=[precio,manda]
V.pases=[pase(c1['a'],c1['b'],'',[[('Cuantos ',300),('más, mejor',700)]],'iris'),pase(c2['a'],c2['b'],'',[[('Un solo ',300),('mensaje',700)]],'iris','neg')]
if __name__=='__main__': main(V)
