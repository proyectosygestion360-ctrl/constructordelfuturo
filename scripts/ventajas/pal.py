# pal.py : paleta de sonidos. nombre: (archivo, desde, hasta, golpe, nota de base o None). El golpe es el instante que se alinea con la imagen
import sys; sys.path.insert(0,'../cine')
from son import *
import functools
B,F,C,K,A='sfx/','../fan/sfx/','../cine/sfx/','../corp/sfx/','../casa/sfx/'
PAL={
 'aire1':(B+'aire1',0,1.2,.45,None),'aire2':(B+'aire2',.1,1.2,.49,None),'aire3':(B+'aire3',.1,1.2,.55,None),'aire4':(B+'aire4',0,1.2,.44,None),'aire5':(F+'losa',0,1.,.40,None),'aire6':(F+'desliza',.4,1.3,.64,None),'aire7':(F+'sabana_cae',.25,1.25,.59,None),'aire8':(F+'sabana_cae',1.7,2.6,2.05,None),
 'pasa1':(B+'pasa1',.1,.7,.33,None),'pasa2':(B+'pasa2',0,.6,.31,None),'pasa3':(B+'pasa3',.1,.75,.41,None),'pasa4':(B+'pasa4',0,.6,.27,None),
 'losa1':(B+'losa1',0,1.6,.45,None),'losa2':(B+'losa2',0,1.6,.73,None),'pased1':(B+'pased1',0,1.4,.32,None),'pased2':(B+'pased2',0,1.4,.18,None),'pase31':(B+'pase31',0,1.6,.55,None),'pase32':(B+'pase32',0,1.6,.55,None),'paseu1':(B+'paseu1',0,1.5,.05,None),'paseu2':(B+'paseu2',0,.8,.02,None),'tortilla':(B+'tortilla',.2,1.4,.64,None),
 'rej1':(B+'rejilla1',0,1.2,0,None),'rej2':(B+'rejilla2',.1,1.2,.14,None),'grave1':(B+'grave1',.1,2.,.26,None),'grave2':(B+'grave2',0,2.,.16,None),
 'pop1':(B+'pop1',0,.45,.01,74.45),'pop2':(B+'pop2',0,.4,.02,80.21),'pop3':(B+'pop3',0,.4,.01,80.57),'pop4':(B+'pop4',.08,.5,.11,75.49),'burbuja':(F+'burbuja',0,.4,.05,None),'toque':(F+'toque',0,1.2,.08,68.03),'gota':(F+'gota',.45,1.6,.51,71.94),
 'clic1':(B+'clic1',.08,.45,.14,None),'clic2':(B+'clic2',.1,.35,.16,None),'clic3':(B+'clic3',.1,.35,.16,None),'tic':(B+'rueda2',.66,.80,.70,None),'tic2':(B+'rueda2',.12,.22,.165,None),'tic3':(B+'rueda1',.15,.34,.205,None),'tic4':(B+'rueda1',.74,.95,.83,None),
 'aviso':(B+'avisos',0,1.8,.02,82.01),'envia1':(B+'envia1',0,.9,.01,79.03),'envia2':(B+'envia2',0,.8,.01,83.98),'radar':(B+'radar',0,1.6,.05,85.05),'niega1':(B+'niega1',0,.65,.14,56.03),'niega2':(B+'niega2',0,.6,.16,59.99),
 'lad1':(B+'ladrillos',.93,1.12,.965,None),'lad2':(B+'ladrillos',1.30,1.45,1.335,None),'lad3':(B+'ladrillos',1.84,2.02,1.873,None),'lad4':(B+'ladrillos',2.28,2.62,2.33,None),'lad5':(K+'golpe1',.1,.5,.16,None),'lad6':(K+'golpe2',.1,.5,.18,None),'lad7':(K+'golpe3',.08,.4,.13,None),'lad8':(K+'golpe4',.03,.4,.08,None),
 'papeles':(B+'papeles',.5,2.1,.55,None),'teclas':(B+'teclas',0,2.,0,None),'sello':(B+'sello',.48,1.,.58,None),'firma':(B+'firma',.3,1.75,.36,None),'contenedor':(B+'contenedor',.3,1.4,.52,None),'rebobina':(B+'rebobina',.3,1.5,1.45,None),'tacha':(B+'tacha',0,.72,.05,None),'tachones':(B+'tachones',.1,2.,.14,None),'apreton':(B+'apreton',.42,1.0,.51,None),'rebota':(B+'rebota',.2,1.2,.26,None),
 'hecha1':(B+'obrahecha1',.05,2.2,1.39,None),'hecha2':(B+'obrahecha2',.7,2.1,1.47,None),'polvo':(B+'polvo',.2,3.5,1.0,None),'fuga':(B+'fuga',.1,2.4,.2,None),'pic1':(B+'picar',.60,1.45,.69,None),'pic2':(B+'picar',1.50,2.55,1.60,None),'pic3':(B+'picar',2.65,3.6,2.74,None),'derrumbe':(K+'derrumbe',.2,2.6,.45,None),
 'vecinos':(B+'vecinos',0,10.,0,None),'albanil':(B+'albanil',0,7.,0,None),'calle':(C+'calle',0,8.,0,None),'marcha':(C+'marcha',0,3.5,0,None),'viga':(C+'viga',0,3.4,.05,None),'levantan':(C+'levantan',.1,4.4,.4,None),'llana':(C+'llana',.3,2.2,.5,None),'llana2':(F+'llana',.3,3.4,.4,None),'mano':(C+'mano',.5,3.,.66,None),
 'ordena':(B+'ordena',.3,1.5,.40,None),'flechas':(B+'flechas',.2,1.5,.4,None),'carrusel':(B+'carrusel',.6,2.4,.72,None),'iman1':(B+'iman1',.55,1.9,1.34,None),'iman2':(B+'iman2',.40,1.7,.46,None),'imanes':(F+'imanes',2.05,2.6,2.17,None),'brillo1':(B+'brillo1',.1,1.6,.62,None),'brillo2':(B+'brillo2',.05,1.5,.42,None),'oro':(K+'oro',0,1.8,.17,None),'chispa':(F+'chispa',0,3.,.3,None),
 'logo':(B+'logo1',.1,3.,.24,62.),'tension':(F+'tension',.1,5.6,.4,None),'cascada':(F+'cascada',.2,1.45,.30,None),'plics':(F+'plics',.9,1.5,1.0,None),'caja':(F+'caja',.05,.45,.13,None),
}
def _trozo(f,a,b): x=lee(f+'.mp3'); x=x[int(a*SR):int(b*SR)]; x=fund(x,.003 if a>0 else .0005,.05 if b-a>.3 else .02); n=480; e=np.sqrt(np.convolve((x**2).mean(1),np.ones(n)/n,'same').max()); return x*(10**(-12/20)/max(e,1e-5))
@functools.lru_cache(None)
def suena(n): f,a,b,g,m=PAL[n]; return _trozo(f,a,b),g-a,m
def sub(d,f0,f1,am=1.,forma='sube'): # tono suave que sube o baja (rellenos y curvas)
    n=int(d*SR); t=np.arange(n)/SR; f=np.geomspace(f0,f1,n); p=2*np.pi*np.cumsum(f)/SR; x=np.sin(p)+.28*np.sin(2*p+.4)+.10*np.sin(3*p); e=np.minimum(1,t/.08)*np.minimum(1,(d-t)/.12)*(np.linspace(.35,1,n) if forma=='sube' else np.linspace(1,.45,n)); r=np.random.default_rng(3).normal(size=n); r=sosfilt(butter(2,[f0*1.5,min(9000,f1*9)],'bandpass',fs=SR,output='sos'),r)*.12; x=(x*.5+r)*e; w=.5+.5*np.sin(2*np.pi*.7*t); return np.stack([x*(.9+.1*w),x*(1-.1*w)],1)*am*10**(-12/20)
def llamada(d): # tono de llamada de aquí: 425 Hz, segundo y medio sí, tres no, sonando por un auricular
    n=int(d*SR); t=np.arange(n)/SR; on=((t%4.5)<1.5).astype(float); on=np.convolve(on,np.ones(480)/480,'same'); x=np.sin(2*np.pi*425*t)*on+.25*np.sin(2*np.pi*850*t+1)*on; x=sosfilt(butter(2,[320,3200],'bandpass',fs=SR,output='sos'),x); return np.repeat(x[:,None],2,1)*10**(-12/20)
