# saca3.py v:partes:de … : saca exactamente los cuadros que necesitan esos trozos (y solo esos) → fr/{n}/%05d.jpg
import sys,subprocess as sp,glob,numpy as np,cv2,importlib,os
Q=[(q.split(':')[0],[int(k) for k in q.split(':')[1].split(',')],int(q.split(':')[2])) for q in sys.argv[1:]]; F={}
for v,P,de in Q:
    sys.argv=['x',v,'0',str(de),'1']; sys.modules.pop('persona2',None); p=importlib.import_module('persona2'); N=int(np.ceil(p.D['dur']*p.FPS)); S=F.setdefault(p.n,set())
    for k0 in P:
        for k in range(N*k0//de,N*(k0+1)//de):
            q=p.plan(k/p.FPS)
            for ts in q[1:2] if q[0]=='s' else q[1:3]:
                t=ts+p.lag(ts); t=np.floor(t/.04+.5)*.04+.0004 if p.n in('v1','v2') else t; i=int(np.clip(np.searchsorted(p.PT,t,'right')-1,0,len(p.PT)-2)); S|={int(p.IDX[i]),int(p.IDX[i+1])}
for n,S in F.items():
    os.makedirs(f'fr/{n}',exist_ok=True); f=(glob.glob(f'src2/{n}.*')+glob.glob(f'src/{n}.*'))[0]; L=1616*1076*3; pr=sp.Popen(['ffmpeg','-v','quiet','-threads','3','-i',f,'-map','0:v','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=sp.PIPE,bufsize=L*2); u=max(S); g=0
    for k in range(u+1):
        b=pr.stdout.read(L)
        if len(b)<L: break
        if k in S: cv2.imwrite(f'fr/{n}/{k+1:05d}.jpg',np.frombuffer(b,np.uint8).reshape(1076,1616,3),[1,95]); g+=1
    pr.kill(); print(n,'pedidos',len(S),'guardados',g,flush=True)
