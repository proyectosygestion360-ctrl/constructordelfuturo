# persona.py v parte de : pista de Alex ya montada (cuadros intermedios, cortes fundidos por movimiento, fotos del fondo difuminadas)
import sys,json,subprocess,numpy as np,cv2,time,torch
from flu import medio
v,parte,de=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); torch.set_num_threads(int(sys.argv[4]) if len(sys.argv)>4 else 2); cv2.setNumThreads(1)
D=json.load(open(f'm/{v}.json')); n=D['fuente']; FPS={'ne':30}.get(n,25); pts=np.array([float(x.split(',')[0]) for x in open(f'a/{n}_pts.txt') if x.strip()]); pts=np.sort(pts); dif=np.load(f'a/{n}_dif.npy'); m=min(len(pts),len(dif)+1); pts=pts[:m]
bueno=np.concatenate(([True],dif[:m-1]>=.12)); IDX=np.where(bueno)[0]; PT=pts[IDX]; W=.10
T,M=D['trozos'],D['marcas']; E=[q['o']+q['f']-q['s'] for q in T]
C={}
def orig(i):
    if i not in C:
        if len(C)>12: C.pop(next(iter(C)))
        C[i]=cv2.imread(f'fr/{n}/{IDX[i]+1:05d}.jpg')
    return C[i]
def cuadro(ts,cerca=False):
    if n in('v1','v2'): ts=np.floor(ts/.04+.5137)*.04+.0004 # (sin redondeo a pares, que repetía cuadros) encaja con los cuadros originales: uno sí y uno no es de verdad
    i=int(np.clip(np.searchsorted(PT,ts,'right')-1,0,len(PT)-2)); f=float(np.clip((ts-PT[i])/(PT[i+1]-PT[i]),0,1))
    if cerca or n=='ne': return orig(i if f<.5 else i+1)
    u=.06 if n in('v1','v2') else min(.11,.016/(PT[i+1]-PT[i])) # que no se repita un cuadro mientras el tiempo avanza
    if f<u: return orig(i)
    if f>1-u: return orig(i+1)
    return medio(orig(i),orig(i+1),[f])[0]
def plan(t): # → ('s',ts) normal   ('m',ta,tb,f) fundido por movimiento
    i=max(0,sum(1 for q in T if q['o']<=t)-1); q=T[i]
    if t<T[0]['o']: return 's',T[0]['s']-(T[0]['o']-t)*.4
    def par(i): # hueco entre i e i+1
        a,b=E[i],T[i+1]['o']; mk=[x for x in M if a-.05<=x['a']<=b+.05]; return a,b,mk
    for h in (i-1,i):
        if h<0 or h+1>=len(T): continue
        a,b,mk=par(h); fa,sb=T[h]['f'],T[h+1]['s']; J=sb-fa
        if mk:
            c=(a+b)/2
            if a<=t<c: return 's',fa+min(t-a,1.6)*.35
            if c<=t<b: return 's',sb-min(b-t,1.6)*.35
            continue
        if 0<=J<.5 and J<4*(b-a+.12):
            if a-.06<=t<=b+.06: return 's',fa-.06+(t-a+.06)/(b-a+.12)*(J+.12)
            continue
        c=(a+b)/2
        if c-W<=t<=c+W:
            z=(t-c+W)/(2*W); return 'm',fa+(c-W-a),sb-(b-c-W),z*z*(3-2*z)
        if a<=t<c-W: return 's',fa+(t-a)
        if c+W<t<b: return 's',sb-(b-t)
    if t>E[-1]: return 's',T[-1]['f']+min(t-E[-1],2)*.3
    return 's',q['s']+(t-q['o'])
# zonas a difuminar (fotos de familia y marca de la caja): x0,y0,x1,y1,fuerza
Z={'v1':[(1196,664,1372,792,15),(1262,240,1464,350,11)],'hi':[(1226,650,1380,704,14),(1254,228,1466,336,11),(1272,700,1396,776,13)],'ne':[(1226,650,1380,706,14),(1254,228,1466,336,11),(1272,700,1400,780,13)]}; Z=Z.get(n) or (Z['hi'] if n in('v27','v29') else Z['v1'])
def tapa(I):
    I=I.copy()
    for x0,y0,x1,y1,s in Z:
        p=40; a,b,c,d=max(0,x0-p),max(0,y0-p),min(1616,x1+p),min(1076,y1+p); R=I[b:d,a:c].astype(np.float32); k=np.zeros(R.shape[:2],np.float32); cv2.rectangle(k,(x0-a,y0-b),(x1-a,y1-b),1,-1); k=cv2.GaussianBlur(k,(0,0),6)
        cam=np.clip((R.min(2)-176)/22,0,1); cam=cv2.GaussianBlur(cv2.dilate(cam,np.ones((5,5))),(0,0),2); w=(k*(1-cam))[...,None]
        q=1-cam[...,None]*.98; num=cv2.GaussianBlur(R*q,(0,0),s); den=cv2.GaussianBlur(q[...,0],(0,0),s)[...,None]+1e-3; I[b:d,a:c]=np.clip(R*(1-w)+num/den*w,0,255).astype(np.uint8)
    return I
if __name__=='__main__':
    N=int(np.ceil(D['dur']*FPS)); a,b=N*parte//de,N*(parte+1)//de; sal=f'per/{v}_{parte:02d}.mp4'; import os; os.makedirs('per',exist_ok=True)
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1616x1076','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','11','-g','25','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv',sal],stdin=subprocess.PIPE); t0=time.time(); nr=0
    for k in range(a,b):
        t=(k+.0)/FPS; q=plan(t)
        if q[0]=='m':
            A,B=cuadro(q[1],True),cuadro(q[2],True); F=A if q[3]<.02 else B if q[3]>.98 else medio(A,B,[q[3]])[0]
        else: F=cuadro(q[1])
        p.stdin.write(tapa(F).tobytes())
        if (k-a)%200==199: print(f'{v} {parte}: {k-a+1}/{b-a}  {(time.time()-t0)/(k-a+1):.3f} s/cuadro',flush=True)
    p.stdin.close(); p.wait(); print(f'{v} {parte} hecho {b-a} cuadros {time.time()-t0:.0f}s',flush=True)
