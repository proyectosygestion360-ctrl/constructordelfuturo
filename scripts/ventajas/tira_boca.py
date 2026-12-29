# tira_boca.py pista.mp4 m.json n(ctc) ini salida [n_cuadros] : boca cuadro a cuadro con la letra que suena debajo
import sys,json,subprocess as sp,numpy as np,cv2
f,mj,ini,o=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4]; N=int(sys.argv[5]) if len(sys.argv)>5 else 44; D=json.load(open(mj)); n=D['fuente']; T=D['trozos']; C=np.exp(np.load(f'a/{n}_ctc.npy')); V={v:k for k,v in json.load(open('mod/al/vocab.json')).items()}
def letra(t):
    q=[z for z in T if z['o']-1e-6<=t<z['o']+z['f']-z['s']]
    if not q: return ''
    a=q[-1]['s']+t-q[-1]['o']; k=int(a/.02); w=C[max(0,k-1):k+2].max(0); w=w.copy(); w[[i for i,c in V.items() if c in('<pad>','|') or c.startswith('<')]]=0; j=int(w.argmax()); return V[j] if w[j]>.25 else ''
r=sp.run(['ffmpeg','-v','error','-ss',f'{ini:.3f}','-i',f,'-frames:v',str(N),'-f','rawvideo','-pix_fmt','bgr24','-vf','crop=560:420:500:420,scale=186:140:flags=area','-'],capture_output=True).stdout; I=np.frombuffer(r,np.uint8).reshape(-1,140,186,3); R=[]
for k,z in enumerate(I):
    t=ini+k/25; q=np.zeros((180,186,3),np.uint8); q[:140]=z; l=letra(t+.02); cv2.putText(q,l,(80,172),0,1.0,(80,220,255) if l in 'mpb' and l else (255,255,255),2); cv2.putText(q,f'{t:.2f}',(4,14),0,.42,(0,255,255),1); R.append(q)
while len(R)%11: R.append(np.zeros_like(R[0]))
cv2.imwrite(o,np.vstack([np.hstack(R[k:k+11]) for k in range(0,len(R),11)]),[1,88])
