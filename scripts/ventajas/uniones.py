# uniones.py v… : mira cada unión «fundida por movimiento» de Alex y mide cuánto se mueve la cabeza entre un corte y el siguiente
import sys,json,subprocess as sp,numpy as np,cv2
W_=.10
def unio(v):
    D=json.load(open(f'm/{v}.json')); T,M=D['trozos'],D['marcas']; E=[q['o']+q['f']-q['s'] for q in T]; R=[]
    for h in range(len(T)-1):
        a,b=E[h],T[h+1]['o']; J=T[h+1]['s']-T[h]['f']
        if [x for x in M if a-.05<=x['a']<=b+.05]: continue
        if 0<=J<.5 and J<4*(b-a+.12): continue
        R.append(((a+b)/2,J))
    return D,R
def cu(v,k,fps): 
    r=sp.run(['ffmpeg','-v','error','-ss',f'{max(0,k/fps-.001):.4f}','-i',f'per/{v}.mp4','-frames:v','1','-vf','scale=808:538:flags=area','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; return np.frombuffer(r,np.uint8).reshape(538,808,3)
if __name__=='__main__':
    for v in sys.argv[1:]:
        D,R=unio(v); fps=30 if D['fuente']=='ne' else 25; I=[]; O=[]
        for c,J in R:
            k0=int(np.ceil((c-W_)*fps-1e-6)); k1=int(np.floor((c+W_)*fps+1e-6)); A,X,B=cu(v,k0-1,fps),cu(v,round((k0+k1)/2),fps),cu(v,k1+1,fps)
            g=lambda z:cv2.cvtColor(z,cv2.COLOR_BGR2GRAY); L=np.array(json.load(open(f's/{v}_cara.json'))) if __import__('os').path.exists(f's/{v}_cara.json') else None
            cx=int(np.interp(c-.3,L[:,0],L[:,1])/2) if L is not None else 411; x0=int(np.clip(cx-95,0,808-190)); P=g(A)[90:330,x0:x0+190]; r=cv2.matchTemplate(g(B),P,cv2.TM_CCOEFF_NORMED); _,mx,_,p=cv2.minMaxLoc(r); d=(2*(p[0]-x0),2*(p[1]-90)); O.append(dict(c=round(c,2),J=round(J,2),d=d,co=round(mx,2),k=(k0,k1)))
            z=X[20:420,max(0,cx-230):max(0,cx-230)+460]; z=cv2.resize(z,(230,200)) if z.shape[1]==460 else np.zeros((200,230,3),np.uint8); z=z.copy(); cv2.putText(z,f'{v} {c:.1f} {int(np.hypot(*d))}',(4,16),0,.45,(0,255,255),1); I.append((np.hypot(*d),z))
        json.dump(O,open(f's/{v}_uni.json','w')); I=[z for _,z in sorted(I,key=lambda q:-q[0])]
        while len(I)%12: I.append(np.zeros((200,230,3),np.uint8))
        if I: cv2.imwrite(f't/uni_{v}.jpg',np.vstack([np.hstack(I[k:k+12]) for k in range(0,len(I),12)]),[1,88])
        print(v,len(R),sorted([int(np.hypot(*o['d'])) for o in O],reverse=True),flush=True)
