# letra.py : qué se lee, cuándo y dónde. Cada frase va subida a la viga: hereda su giro, su tamaño y su temblor (pista.json)
import json,numpy as np
from viga import tclip,sale,entra,TRON,TA,TB,MURO,DX,FPS,INCL,H,sm
PI=json.load(open('pista.json'))
def mat(n,g):
    s=tclip(n,g)*24; M=PI[n]['M']; k=sorted(map(int,M)); s=min(max(s,k[0]),k[-1]); j=int(s); u=s-j; A=np.float64(M[str(j)]); B=np.float64(M[str(min(j+1,k[-1]))]); return A*(1-u)+B*u
def camara(n,g): # el mismo empujón lateral que lleva la imagen
    for tc,a,b,_,_ in TRON:
        if a==n and tc-TA<=g<tc: return sale(g,tc)[0]
        if b==n and tc<=g<tc+TB: return entra(g,tc)[0]
    if n=='V5' and g<MURO+.6: return DX*.7*(1-(g-MURO)/.6)**2.2
    return 0.
def css(n,g,x,y,ang,k=1.): # ancla (x,y) a 1280×720 en el cuadro de referencia
    M=mat(n,g); A=np.vstack([M,[0,0,1]]); A[:2,2]*=1.5; a=np.radians(ang); L=np.float64([[k*np.cos(a),-k*np.sin(a),x*1.5],[k*np.sin(a),k*np.cos(a),y*1.5],[0,0,1]]); Q=A@L; Q[0,2]+=camara(n,g)
    if n=='V6': Q[1,2]+=H*(1-sm((g-INCL[0])/(INCL[1]-INCL[0])))
    return [round(float(v),5) for v in(Q[0,0],Q[1,0],Q[0,1],Q[1,1],Q[0,2],Q[1,2])]
T=[dict(id='t1',n='V1',a=.70,z=5.0,x=512,y=361,ang=5.6,fs=205,al='i',l=[[('Solo,',0,.75),('pesa.',1,1.85)]]),
   dict(id='t2',n='V2',a=10.25,z=12.04,x=330,y=187,ang=-2.6,fs=150,al='i',l=[[('Entre',0,10.30),('dos,',0,10.52),('menos.',1,10.95)]]),
   dict(id='t3',n='V5',a=22.9,z=27.9,x=645,y=278,ang=0.,fs=148,al='c',l=[[('Entre',0,23.02),('todos,',0,23.27)],[('sube.',1,25.27)]]),
   dict(id='tu',n='V6',a=31.0,z=99,x=508,y=503,ang=0.,fs=262,al='c',l=[[('tú',1,31.11)]])]
for t in T: t['m']={f:css(t['n'],f/FPS,t['x'],t['y'],t['ang']) for f in range(int(t['a']*FPS)-1,min(960,int(t['z']*FPS)+2))}
VOZ=[(.44,1.55,30.29),(3.42,7.55,32.25),(8.30,8.86,36.75),(9.28,10.06,37.65)]   # (desde, hasta) del archivo de voz y segundo de la película
vz=lambda s:next(round(g+s-a,3) for a,b,g in VOZ if a-.01<=s<b)
C=dict(nos=[('Nos',vz(.50)),('faltas',vz(.80))],marca=vz(3.56),frase=[(w,vz(t)) for w,t in(('Los',4.94),('constructores',5.10),('de',5.52),('Mallorca',5.62),('nos',6.18),('echamos',6.40),('una',6.70),('mano.',6.88))],entra=vz(8.32),gratis=vz(9.30),viga={f:css('V6',f/FPS,0,577,0.)[5] for f in range(int(30*FPS),960)})
if __name__=='__main__':
    json.dump(dict(T=T,C=C),open('letra.json','w'),ensure_ascii=False)
    for t in T: k=sorted(t['m']); print(t['id'],[t['m'][k[i]] for i in(0,len(k)//2,-1)])
    print('borde de la viga',[round(C['viga'][f]) for f in(727,760,800,860,920,959)],C['marca'],C['frase'][0],C['frase'][-1])
