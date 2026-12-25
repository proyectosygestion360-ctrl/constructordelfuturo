# limpia_eq.py : borra el brazo que tapaba el casco de Marga. Se sigue el movimiento de su cabeza y se pega la zona limpia (casco + fondo) de la imagen corregida → clip/a3l.mp4
import cv2,numpy as np,subprocess
v=cv2.VideoCapture('clip/a3.mp4'); T=[]
while True:
    ok,im=v.read()
    if not ok: break
    T.append(im)
K=72; E=cv2.resize(cv2.imread('img/eq2.png'),(720,1280),interpolation=cv2.INTER_AREA).astype(np.float32); R=T[K].astype(np.float32)
E=cv2.warpAffine(E,np.float32([[1,0,-.27],[0,1,-.35]]),(720,1280),borderMode=cv2.BORDER_REPLICATE)
z=np.s_[700:860,500:660]  # cara de Marga: iguala el tono de la edición al del vídeo
for c in range(3): E[...,c]=(E[...,c]-E[z][...,c].mean())*np.clip(R[z][...,c].std()/E[z][...,c].std(),.9,1.1)+R[z][...,c].mean()
gr=lambda im:cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
mk=np.zeros((1280,720),np.uint8); cv2.fillPoly(mk,[np.array([[492,742],[504,690],[530,645],[560,628],[566,700],[640,712],[664,760],[660,840],[600,890],[530,880],[494,820]])],255)
p0=cv2.goodFeaturesToTrack(gr(T[K]),260,.004,5,mask=mk); lk=dict(winSize=(25,25),maxLevel=4,criteria=(3,50,.003))
def paso(a,b,p):
    q,s,_=cv2.calcOpticalFlowPyrLK(gr(T[a]),gr(T[b]),p,None,**lk); r,s2,_=cv2.calcOpticalFlowPyrLK(gr(T[b]),gr(T[a]),q,None,**lk); ok=(s[:,0]==1)&(s2[:,0]==1)&(np.abs(r-p).max((1,2))<.8); return q,ok
A={K:np.float32([[1,0,0],[0,1,0]])}
for dr in(1,-1):
    p=p0.copy(); w=np.ones(len(p),bool); t=K
    while 0<=t+dr<len(T) and t+dr>=38:
        q,ok=paso(t,t+dr,p); w&=ok; t+=dr; p=q
        M,i=cv2.estimateAffinePartial2D(p0[w],p[w],ransacReprojThreshold=1.2,maxIters=4000); A[t]=M.astype(np.float32)
        if t in(40,46,50,54,58,64,80,95): print(t,'puntos',int(w.sum()),'dentro',int(i.sum()),'centro del casco se mueve',np.round(M@np.array([600,660,1])-np.array([600,660]),1))
# afinado: solo con la parte del casco que nunca se tapa
mh=np.zeros((1280,720),np.uint8); cv2.fillPoly(mh,[np.array([[484,752],[496,692],[518,650],[546,622],[574,611],[590,640],[588,690],[578,748]])],255)
f32=lambda im:cv2.GaussianBlur(gr(im),(0,0),1.2).astype(np.float32)/255
for t in range(40,len(T)):
    try:
        cc,W=cv2.findTransformECC(f32(T[K]),f32(T[t]),A[t].copy(),cv2.MOTION_AFFINE,(3,80,1e-6),mh,3)
        if t in (40,44,47,50,53,56,60,80): print(t,'ajuste',round(cc,4),np.round(W@np.array([600,660,1])-A[t]@np.array([600,660,1]),1))
        if cc>.9: A[t]=W
    except cv2.error as e: print(t,'sin afinar')
# zonas en coordenadas del fotograma 72
def zona(P,s): m=np.zeros((1280,720),np.float32); cv2.fillPoly(m,[np.array(P)],1); return cv2.GaussianBlur(m,(0,0),s)
casco=zona([[556,650],[574,612],[582,600],[578,560],[578,470],[800,470],[800,752],[684,752],[676,741],[650,738],[610,742],[572,747],[556,720]],2.2)   # casco desde su nervio central + fondo a la derecha
fondoA=zona([[590,590],[580,560],[580,470],[820,470],[820,884],[676,884],[676,800],[674,752],[672,722],[672,690],[652,650],[630,620]],1.6)   # el brazo aún sube: hasta el hombro
fondoB=zona([[590,590],[580,560],[580,470],[820,470],[820,792],[694,792],[690,752],[680,722],[672,690],[652,650],[630,620]],1.6)   # ya señalan: solo por encima del pelo
O=list(T)
for t in range(40,len(T)):
    W=A[t]; P=cv2.warpAffine(E,W,(720,1280),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    k=np.clip((t-40)/3,0,1); fondo=fondoA if t<57 else fondoB; m=np.maximum(cv2.warpAffine(fondo,W,(720,1280),borderMode=cv2.BORDER_REPLICATE)*np.clip((t-39)/4,0,1),cv2.warpAffine(casco,W,(720,1280),borderMode=cv2.BORDER_REPLICATE)*k)[...,None]
    O[t]=np.clip(T[t]*(1-m)+P*m,0,255).astype(np.uint8)
p=subprocess.Popen('ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s 720x1280 -r 24 -i - -i clip/a3.mp4 -map 0:v -map 1:a -c:v libx264 -crf 10 -preset fast -pix_fmt yuv420p -c:a copy clip/a3l.mp4'.split(),stdin=subprocess.PIPE)
for x in O: p.stdin.write(x.tobytes())
p.stdin.close(); p.wait()
def c(t): q=O[t][490:930,430:].copy(); cv2.putText(q,str(t),(6,24),0,.8,(0,0,0),2); return q
cv2.imwrite('z_lim.jpg',np.vstack([np.hstack([c(t) for t in L]) for L in ((40,42,44,45,46,47),(48,49,50,51,52,53),(54,56,57,66,84,95))]),[1,92])
