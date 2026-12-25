from son import *
P=json.load(open('telefono.json')); T=38; N=T*SR; X='sfx/'; g=lambda d:10**(d/20); s=lambda f:lee(X+f+'.mp3')
def rec(x,a,b,fa=.02,fb=.12): return fund(x[int(a*SR):int(b*SR)],fa,fb)
M=lee('../tel/musica.mp3'); a=int(19.97*SR); b=int(21.97*SR); k=int(.09*SR); w=np.linspace(0,1,k)[:,None]; M=np.r_[M[:a-k//2],M[a-k//2:a-k//2+k]*np.cos(w*np.pi/2)+M[b-k//2:b-k//2+k]*np.sin(w*np.pi/2),M[b-k//2+k:]]; M=M[:N]; M=np.pad(M,((0,N-len(M)),(0,0))) # un compás menos: el centro iba largo
M=campana(M,60,1.5,.7); M=campana(M,3000,-1.,.7); M=campana(M,11000,1.2,.7)
# la canción ya respira sola: se sube un poco el principio y el hueco triste, y se deja sitio a los efectos con gracia y a la voz
aj=np.interp(np.arange(N)/SR,[0,3.4,6.0,7.7,7.95,18.2,18.7,20.6,21.2,21.8,22.3,25.7,26.0,33.6,34.2,36.6,37.9],[7,7,5,3,0,0,-1,-1,0,0,6,6,0,0,3,3,-30]); M*=(10**(aj/20))[:,None]
E=np.zeros((N,2)); R=np.zeros((N,2))
go=lee('../tel/v1.mp4'); pon(E,sala(rec(eq(go,'highpass',120),0,3.5,.05,.35),.9,.22,4200),0,g(4)); pon(E,sala(eq(rec(tono(s('gotas'),-3.),.4,3.6,.05,.4),'lowpass',3200),1.1,.3,3600),.2,g(-8))
t2=s('timbre2'); t1=s('timbre1')
pon(R,rec(t1,.02,1.62,.004,.14),3.52,g(3.5)); pon(R,rec(tono(t2,.35),.06,.62,.004,.16),5.35,g(3)) # suena, y a la segunda lo coge
pon(E,rec(s('caza'),.70,1.4,.005,.25),5.85,g(3)); 
pon(E,rec(s('lanza'),.0,1.4,.005,.3),7.84,g(-5)); pon(E,rec(s('caza'),.72,1.5,.004,.3),9.62,g(7))
pon(E,rec(s('llana'),.75,2.95,.03,.3),11.95,g(8))
pon(E,rec(s('grua'),.65,4.95,.25,.4),14.95,g(9)); pon(R,rec(tono(t2,-.75),.06,.55,.005,.24),16.05,g(-3))
ro=s('ronca'); pon(E,rec(ro,.25,1.35,.05,.12),18.42,g(5)); pon(E,rec(eq(ro,'lowpass',5200),3.12,4.3,.03,.4),19.28,g(-3.5))
# cada compañero que llega trae su timbre, y entre todos hacen el acorde
for k,(t,se) in enumerate(((23.42,-5.75),(24.05,-.75),(24.72,3.25),(25.32,6.25),(25.86,11.25))): pon(R,rec(tono(t2,se),.05,.05+.46*2**(-se/12),.006,.24),t,g(-1.5-1.1*k))
ca=s('cable'); pon(E,sala(eq(rec(tono(ca,-4),.28,2.9,.08,.4),'lowpass',2600),.9,.25,3000),28.1,g(-1))
pon(E,rec(tono(lee('../muse/sfx_panel.mp3'),2),0,1.,.03,.3),35.86,g(1))
R=sala(R,1.5,.16,6500)[:N]
# frase final: la voz nueva, colocada sobre los labios de Alex (el plano empieza en 33.458)
v=voz(lee('../voz/fin/pt1.mp3',1)); v/=np.abs(v).max(); V=np.zeros((N,1)); b=31.4583-.35; pon(V,rec(v,.36,1.3,.012,.12),b+2.97+.36,.80); V2=sala(V,.6,.06,4200)[:N]
ev=env(V2,.03,.45); M*=(1-.45*np.clip(ev/.16,0,1))[:,None]
A,Bm,C_,D_=V2,M,E*.8,R*.8
C_=C_*1.7; mix=A+Bm+C_+D_; mix=compr(mix,-10,1.6,.02,.25,.5); guarda('mix_tel.wav',np.tanh(mix*.95)/.95)
for n,x in(('voz',A),('música',Bm),('efectos',C_),('timbres',D_)): print(n,round(db(x),1),end=' · ')
print()
for t in range(0,38,2): z=slice(t*SR,(t+2)*SR); print(t,'m%.0f e%.0f t%.0f v%.0f'%tuple(db(x[z]) for x in(Bm,C_,D_,A)),end=' | ')
