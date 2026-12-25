from son import *
P=json.load(open('nft.json')); T=40; N=T*SR; X='sfx/'; db0=lambda g:10**(g/20)
# música: la misma de antes, con una curva de intensidad pensada para esta historia
M=lee('../muse/musica.mp3')[:N]; M=np.pad(M,((0,N-len(M)),(0,0))); M=campana(M,60,2.,.7); M=campana(M,2600,-1.2,.7); M=campana(M,11000,1.5,.7)
M=nivela(M,[0,4.2,4.6,6.6,8.8,11,13.0,13.25,15.3,15.6,18.4,18.9,21.6,22.0,24,26.8,28.7,29.2,30.05,30.35,32.6,33.6,35.3,37,40],[-28,-27.5,-24.5,-21.5,-19,-21.5,-21.5,-16.5,-16.5,-19.5,-20,-19,-17.5,-16.3,-16.3,-15.4,-15,-17.5,-17,-11.5,-12.3,-18.5,-22,-23,-31],lo=-10,hi=19,v=.8,s=.3); M=compr(M,-8,2.,.01,.2); M*=np.interp(np.arange(N)/SR,[0,38.9,39.95],[1,1,0])[:,None]
# sonido real de los planos, solo donde no hay risas
nat=planos(P,N,{'1':1.0,'2':1.5,'2b':0,'3':0,'4':0,'c1':0,'c1b':2.2,'c2':0,'5':0,'6':0,'7':0,'8':0})
E=np.zeros((N,2)); s=lambda f:lee(X+f+'.mp3')
def rec(x,a,b,fa=.03,fb=.12): return fund(x[int(a*SR):int(b*SR)],fa,fb)
pon(E,rec(s('tormenta'),1.1,9.6,.05,3.6),0,db0(9)); pon(E,rec(s('arrastre'),0,4.4),1.25,db0(1)); pon(E,rec(eq(s('levantan'),'lowpass',2600),.2,4.8,.3,1.2),6.5,db0(6))
marcha=s('marcha'); pon(E,rec(eq(tono(marcha,-3),'lowpass',5200),0,2.5,.08,.4),8.7,db0(12))
calle=s('calle'); C=np.r_[calle,calle[::-1]]; pon(E,rec(C,0,14.2,1.6,1.2),9.3,db0(12))
pon(E,rec(s('carretilla'),0,2.9,.02,.5),13.12,db0(-3.5))
mano=s('mano'); pon(E,rec(mano,.52,1.0,.01,.15),22.25,db0(15)); pon(E,rec(mano,1.8,3.4,.05,.3),24.1,db0(18))
pon(E,rec(marcha,0,2.7,.12,.5),26.75,db0(13))
pon(E,rec(s('viga'),.1,4.0,.12,.6),30.32-1.56,db0(-2)); g=lee('../muse/sfx_golpe.mp3'); pon(E,fund(eq(g,'lowpass',700),.004,.4),30.24,db0(-7))
ce=s('cena'); grillos=rec(ce,5.5,7.3,.4,.4); 
for k in range(5): pon(E,grillos,32.6+k*1.4,db0(16))
pon(E,rec(ce,1.0,3.3,.05,.3),34.95,db0(9)); pon(E,rec(ce,4.35,5.6,.03,.25),36.72,db0(3))
pon(E,rec(lee('../muse/sfx_panel.mp3'),0,1.2,.01,.2),37.25,db0(12))
# voz nueva, solo al final
V=np.zeros((N,1)); v=voz(lee('../voz/fin/nf1.mp3',1)); v/=np.abs(v).max(); pon(V,fund(v[int(.1*SR):],.02,.1),35.48,.74); V2=sala(V,.7,.05,4200)[:N]
ev=env(V2,.03,.45); M*=(1-.42*np.clip(ev/.16,0,1))[:,None]; Ed=E*(1-.30*np.clip(ev/.16,0,1))[:,None]
mix=V2+M+nat*1.15+Ed*.85; mix=compr(mix,-13,1.7,.02,.25,1.3); mix=np.tanh(mix*1.05)/1.05; guarda('mix_nft.wav',mix)
for n,x in(('voz',V2),('música',M),('planos',nat*1.15),('efectos',Ed*.85)): print(n,round(db(x),1),end=' · ')
print()
for t in range(0,40,2): z=slice(t*SR,(t+2)*SR); print(t,'m%.0f p%.0f e%.0f v%.0f'%tuple(db(x[z]) for x in(M,nat*1.15,Ed*.85,V2)),end=' | ')
