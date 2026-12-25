# tonos.py : prepara el baño viejo y el nuevo a 1080x1920, busca la cuadrícula de azulejos y saca las versiones de color (terracota, crema y azul)
import cv2,numpy as np,json
def pr(f): a=cv2.resize(cv2.imread(f),(1080,1924),interpolation=cv2.INTER_AREA)[2:1922]; b=cv2.GaussianBlur(a,(0,0),1.0); return cv2.addWeighted(a,1.35,b,-.35,0)
V,N=pr('img/d2.png'),pr('img/d1.png'); cv2.imwrite('pg/viejo.png',V); cv2.imwrite('pg/verde.png',N)
L=cv2.cvtColor(N.astype(np.float32)/255,cv2.COLOR_BGR2LAB); l,a,b=L[...,0],L[...,1],L[...,2]
R=N.astype(np.float32); ver=(R[...,1]-np.maximum(R[...,0],R[...,2]))/(R[...,1]+3); m=np.maximum(np.clip((-a-5)/7,0,1),np.clip((ver-.07)/.08,0,1)*(l<70)); m[1652:]=0
# el suelo y el mueble fuera; el cristal y la pared dentro
k=(m>.5).astype(np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(k); g=np.zeros_like(k)
for i in range(1,n):
    if st[i,4]>260: g[lab==i]=1
g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); M=np.maximum(m*cv2.dilate(g,np.ones((3,3))),0); 
for (x0,y0,x1,y1) in ((735,686,884,1135),(612,1234,896,1345),(900,1262,1078,1345)): M[y0+0:y1,x0:x1]*=(m[y0:y1,x0:x1]>.92)
M=cv2.GaussianBlur(M.astype(np.float32),(0,0),.8); cv2.imwrite('pg/masc.png',(np.clip(M,0,1)*255).astype(np.uint8))
# cuadrícula: las juntas son líneas claras
z=l.copy(); hv=z-cv2.blur(z,(15,1)); hh=z-cv2.blur(z,(1,25)); W=(M>.6).astype(np.float32)
cx=(np.clip(hv,0,20)*W)[70:640].sum(0)/np.maximum(W[70:640].sum(0),1); cy=(np.clip(hh,0,20)*W)[:, 380:580].sum(1)/np.maximum(W[:,380:580].sum(1),1)
def pic(c,d,th): return [i for i in range(3,len(c)-3) if c[i]==c[max(0,i-d):i+d+1].max() and c[i]>th]
X=[round(11+48.05*i,1) for i in range(-1,24)]; Y=[-3,133,269,404,540,678,819,962,1104,1247,1390,1530,1656]
json.dump(dict(x=X,y=Y),open('pg/reja.json','w'))
def tono(nom,la,lb,cr,ta,tb):
    """la·L+lb: brillo; (ta,tb): color; cr: cuánto color queda en los brillos"""
    q=np.clip(l*la+lb,0,100); bri=np.clip((l-46)/40,0,1); c=1-bri*(1-cr); var=1+(l-cv2.GaussianBlur(l,(0,0),30))/60
    o=np.dstack([q,ta*c*var,tb*c*var]).astype(np.float32); o=np.clip(cv2.cvtColor(o,cv2.COLOR_LAB2BGR),0,1)*255; r=N*(1-M[...,None])+o*M[...,None]; cv2.imwrite(f'pg/{nom}.png',np.clip(r,0,255).astype(np.uint8)); return r
A=[tono('terracota',.86,16,.55,31,30),tono('crema',.62,48,.6,2.5,13),tono('azul',.86,-1,.5,4,-34)]
cv2.imwrite('z_to.jpg',np.hstack([cv2.resize(np.clip(q,0,255).astype(np.uint8),(400,711),interpolation=cv2.INTER_AREA) for q in [N]+A]+[cv2.resize(cv2.cvtColor((np.clip(M,0,1)*255).astype(np.uint8),8),(400,711))]),[1,92])
