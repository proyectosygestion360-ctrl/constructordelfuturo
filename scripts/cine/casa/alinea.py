# alinea.py plano : dónde dice cada frase el personaje en el clip (su boca va con su propia voz) respecto a la guía
import subprocess,sys,numpy as np
from numpy.fft import rfft
def a(f,sr=16000):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-af','highpass=f=220,lowpass=f=4200','-f','s16le','-'],capture_output=True).stdout; return np.frombuffer(r,np.int16).astype(float)
def mel(x,n=640,h=160):
    w=np.hanning(n); F=np.array([np.abs(rfft(w*x[i:i+n])) for i in range(0,len(x)-n,h)]); b=np.geomspace(9,165,21).astype(int); M=np.log(np.stack([F[:,b[i]:max(b[i]+1,b[i+1])].mean(1) for i in range(20)],1)+60); return M-np.percentile(M,15,axis=0)
from guias import G
for k in (sys.argv[1:] if __name__=="__main__" else []):
    g=mel(a(f'voz/g_{k}.mp3')); c=mel(a(f'clip/{k}.mp4')); print('—',k,'voz del clip (nivel cada 0,1 s):',' '.join(str(int(v*10)) for v in c.mean(1)[::10]))
    for v,x,y,t in G[k][1]:
        i0,i1=int((t-.04)*100),int((t+y-x+.04)*100); A=g[i0:i1]; A=(A-A.mean())/A.std(); R=[]
        for d in range(-45,46):
            if i0+d<0 or i1+d>len(c): continue
            B=c[i0+d:i1+d]; B=(B-B.mean())/(B.std()+1e-6); R.append(((A[:len(B)]*B).mean(),d*10))
        R.sort(reverse=True); top=[R[0]]
        for r in R:
            if all(abs(r[1]-q[1])>90 for q in top): top.append(r)
            if len(top)==3: break
        print('  ',v,f'{t:.2f}-{t+y-x:.2f}',' '.join(f'{d:+d}ms({r:.2f})' for r,d in top))
