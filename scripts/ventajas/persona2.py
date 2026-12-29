# persona2.py v parte de [hilos] : pista de Alex con la boca en su sitio.
#  · la imagen de cada grabación se adelanta lo que llega tarde (a/{n}_ret.json, medido segundo a segundo)
#  · en cada corte Alex se sigue moviendo de verdad por los dos lados y el paso cae en el silencio; si cambia mucho de postura, fundido limpio
import sys,json,subprocess,numpy as np,cv2,time,os,torch
from flu import medio
import flu
def _rap(self,x,fl,e): # misma cuenta por la vía rápida del procesador
    r=lambda t,k:flu.F.interpolate(t,scale_factor=k,mode='bilinear',align_corners=False)
    if e!=1: x=r(x,1/e)
    if fl is not None: x=torch.cat((x,(r(fl,1/e) if e!=1 else fl)/e),1)
    with torch.autocast('cpu',dtype=torch.bfloat16): f=self.conv0(x.to(memory_format=torch.channels_last)); f=self.convblock(f)+f
    t=r(self.lastconv(f.float()),e*2); return t[:,:4]*e*2,t[:,4:5]
flu.B.forward=_rap; flu.net.to(memory_format=torch.channels_last)
v,parte,de=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); torch.set_num_threads(int(sys.argv[4]) if len(sys.argv)>4 else 1); cv2.setNumThreads(1); MD=os.environ.get('MD','m')
D=json.load(open(f'{MD}/{v}.json')); n=D['fuente']; FPS={'ne':30}.get(n,25); pts=np.sort(np.array([float(x.split(',')[0]) for x in open(f'a/{n}_pts.txt') if x.strip()])); dif=np.load(f'a/{n}_dif.npy'); m=min(len(pts),len(dif)+1); pts=pts[:m]
bueno=np.concatenate(([True],dif[:m-1]>=.12)); IDX=np.where(bueno)[0]; PT=pts[IDX]; T,M=D['trozos'],D['marcas']; E=[q['o']+q['f']-q['s'] for q in T]
R=json.load(open(f'a/{n}_ret.json')); from scipy.ndimage import gaussian_filter1d
RT,RM=np.array(R['t']),gaussian_filter1d(np.array(R['ms'],float),1.5,mode='nearest')/1000; EX=.040 # 22 ms de sesgo del medidor + 18 para que la boca vaya un pelín por delante, que es como se ve natural
lag=lambda a:float(np.interp(a,RT,RM))+EX; C={}
def orig(i):
    if i not in C:
        if len(C)>12: C.pop(next(iter(C)))
        C[i]=cv2.imread(f'fr/{n}/{IDX[i]+1:05d}.jpg')
        if C[i] is None: raise SystemExit(f'falta el cuadro {n} {IDX[i]+1}')
    return C[i]
def zona(A,B): # solo se calcula donde de verdad cambia algo (Alex); el despacho está quieto
    r=lambda z:cv2.resize(z,(404,269),interpolation=cv2.INTER_AREA).astype(np.int16); m=(np.abs(r(A)-r(B)).max(2)>9).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); x=np.where(m.any(0))[0]; y=np.where(m.any(1))[0]
    if len(x)==0: return None
    def g(a,b,M): w=int(np.ceil((b-a)/64))*64; o=int(max(0,min(a,M-w))); return o,min(w,M-o)
    X,w=g(max(0,x[0]*4-56),min(1616,x[-1]*4+60),1616); Y,h=g(max(0,y[0]*4-56),min(1076,y[-1]*4+60),1076); return X,Y,w,h
def entre(A,B,z):
    q=zona(A,B); H=cv2.addWeighted(A,1-z,B,z,0)
    if q is None: return H
    x,y,w,h=q
    if w*h>.9*1616*1076: return medio(A,B,[z])[0]
    G=medio(A[y:y+h,x:x+w].copy(),B[y:y+h,x:x+w].copy(),[z])[0]; k=np.zeros((h,w),np.float32); c=20; k[(c if y>0 else 0):h-(c if y+h<1076 else 0),(c if x>0 else 0):w-(c if x+w<1616 else 0)]=1; k=cv2.GaussianBlur(k,(0,0),6,borderType=cv2.BORDER_REPLICATE)[...,None]; H[y:y+h,x:x+w]=(H[y:y+h,x:x+w]*(1-k)+G*k).round().astype(np.uint8); return H
def cuadro(ts,cerca=False):
    if n in('v1','v2'): ts=np.floor(ts/.04+.5)*.04+.0004 # grabaciones a 12,5: uno de cada dos cuadros es de verdad
    i=int(np.clip(np.searchsorted(PT,ts,'right')-1,0,len(PT)-2)); g=PT[i+1]-PT[i]; e=min(g,.11); f=float(np.clip((ts-(PT[i+1]-e))/e,0,1)) # si la pantalla estuvo quieta, el cambio ocurre justo antes del cuadro nuevo
    if cerca: return orig(i if f<.5 else i+1)
    if f<.09: return orig(i)
    if f>.91: return orig(i+1)
    return entre(orig(i),orig(i+1),f)
LEN=.10
def lado_a(h,t): x=t-E[h]; q=T[h]; r=min(x,q.get('db',0)+.02) if x>0 else x; return q['f']+r+max(0,x-max(0,r))*.10 if x>0 else q['f']+x # detrás del corte sigue de verdad mientras no diga otra cosa
def lado_b(h,t): x=T[h]['o']-t; q=T[h]; r=min(x,q.get('da',0)+.02) if x>0 else x; return q['s']-r-max(0,x-max(0,r))*.10 if x>0 else q['s']-x
def plan(t): # → ('s',ts) normal   ('m',ta,tb,z,h) paso de un corte a otro
    i=max(0,sum(1 for q in T if q['o']<=t)-1)
    if t<T[0]['o']: return 's',lado_b(0,t)
    for h in (i-1,i):
        if h<0 or h+1>=len(T): continue
        a,b=E[h],T[h+1]['o']; mk=[x for x in M if a-.05<=x['a']<=b+.05]; c=(a+b)/2
        if mk:
            if a<=t<c: return 's',lado_a(h,t)
            if c<=t<b: return 's',lado_b(h+1,t)
            continue
        if abs(T[h+1]['s']-T[h]['f'])<.02 and b-a<.02: continue # seguidos en la grabación
        w=float(np.clip(min(T[h].get('ab',0),T[h+1].get('aa',0))+(b-a)/2,.04,LEN))
        if c-w<=t<=c+w: z=(t-c+w)/(2*w); return 'm',lado_a(h,t),lado_b(h+1,t),z*z*(3-2*z),h
        if a<=t<c-w: return 's',lado_a(h,t)
        if c+w<t<b: return 's',lado_b(h+1,t)
    if t>E[-1]: return 's',lado_a(len(T)-1,t)
    return 's',T[i]['s']+(t-T[i]['o'])
lejos={}
def separa(h,A,B): # ¿cuánto se mueve la cabeza de un lado al otro del corte?
    if h not in lejos:
        g=lambda z:cv2.cvtColor(cv2.resize(z,(808,538),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY); a,b=g(A),g(B); cx=CX(T[h]['o']+T[h]['f']-T[h]['s']); x0=int(np.clip(cx/2-95,0,618)); r=cv2.matchTemplate(b,a[90:330,x0:x0+190],cv2.TM_CCOEFF_NORMED); _,mx,_,p=cv2.minMaxLoc(r); lejos[h]=(2*np.hypot(p[0]-x0,p[1]-90),mx)
    return lejos[h]
try: L_=np.load(f'a/{n}_lab.npz'); LX=L_['P'][:,1,0]; ok=~np.isnan(LX); LX=np.interp(L_['pts'],L_['pts'][ok],LX[ok]); CX=lambda t:float(np.interp(plan0(t),L_['pts'],LX))
except Exception: CX=lambda t:822.
def plan0(t):
    i=max(0,sum(1 for q in T if q['o']<=t)-1); return T[i]['s']+(t-T[i]['o'])
Z={'v1':[(1196,664,1372,792,15),(1262,240,1464,350,11)],'hi':[(1226,650,1380,704,14),(1254,228,1466,336,11),(1272,700,1396,776,13)],'ne':[(1226,650,1380,706,14),(1254,228,1466,336,11),(1272,700,1400,780,13)]}; Z=Z.get(n) or (Z['hi'] if n in('v27','v29') else Z['v1'])
def tapa(I):
    I=I.copy()
    for x0,y0,x1,y1,s in Z:
        p=40; a,b,c,d=max(0,x0-p),max(0,y0-p),min(1616,x1+p),min(1076,y1+p); R=I[b:d,a:c].astype(np.float32); k=np.zeros(R.shape[:2],np.float32); cv2.rectangle(k,(x0-a,y0-b),(x1-a,y1-b),1,-1); k=cv2.GaussianBlur(k,(0,0),6)
        cam=np.clip((R.min(2)-176)/22,0,1); cam=cv2.GaussianBlur(cv2.dilate(cam,np.ones((5,5))),(0,0),2); w=(k*(1-cam))[...,None]
        q=1-cam[...,None]*.98; num=cv2.GaussianBlur(R*q,(0,0),s); den=cv2.GaussianBlur(q[...,0],(0,0),s)[...,None]+1e-3; I[b:d,a:c]=np.clip(R*(1-w)+num/den*w,0,255).astype(np.uint8)
    return I
if __name__=='__main__':
    PER=os.environ.get('PER','per2'); os.makedirs(PER,exist_ok=True); N=int(np.ceil(D['dur']*FPS)); a,b=N*parte//de,N*(parte+1)//de; sal=f'{PER}/{v}_{parte:02d}.mp4'
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1616x1076','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','11','-g','25','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv',sal],stdin=subprocess.PIPE); t0=time.time(); fun=set()
    for k in range(a,b):
        t=k/FPS; q=plan(t)
        if q[0]=='m':
            A,B=cuadro(q[1]+lag(q[1])),cuadro(q[2]+lag(q[2])); z=q[3]; dd,mx=separa(q[4],A,B)
            if z<.02: F=A
            elif z>.98: F=B
            elif dd>115 or mx<.42: F=cv2.addWeighted(A,1-z,B,z,0); fun.add(q[4])
            else: F=entre(A,B,z)
        else: F=cuadro(q[1]+lag(q[1]))
        p.stdin.write(tapa(F).tobytes())
        if (k-a)%100==99: print(f'{v} {parte}: {k-a+1}/{b-a}  {(time.time()-t0)/(k-a+1):.3f} s/cuadro',flush=True)
    p.stdin.close(); p.wait(); print(f'{v} {parte} hecho {b-a} cuadros {time.time()-t0:.0f}s fundidos {sorted(fun)}',flush=True)
