# iguales.py vídeo : compara el vídeo parcheado con el de antes, cuadro a cuadro (fuera del parche tiene que ser idéntico y dentro casi igual)
import sys,subprocess as sp,json,numpy as np
v=sys.argv[1]; G=json.load(open(f'r/{v}/par/g.json')); w,h=480,270
def lee(f): return sp.Popen(['ffmpeg','-v','error','-threads','2','-i',f,'-vf',f'scale={w}:{h}:flags=area','-f','rawvideo','-pix_fmt','gray','-'],stdout=sp.PIPE,bufsize=w*h*16)
a,b=lee(f'r/{v}.mp4'),lee(f'r/{v}_n.mp4'); k=0; fuera=0; D={}
while 1:
    x,y=a.stdout.read(w*h),b.stdout.read(w*h)
    if len(x)<w*h or len(y)<w*h: print('fin',k,len(x),len(y)); break
    e=float(np.abs(np.frombuffer(x,np.uint8).astype(np.int16)-np.frombuffer(y,np.uint8)).mean()); g=next((q for q in G if q[0]<=k<q[1]),None)
    if g is None: fuera=max(fuera,e)
    else: D.setdefault(tuple(g),[]).append(round(e,2))
    k+=1
print(v,'fuera del parche, diferencia máxima',round(fuera,3))
for g,l in D.items(): print(g,'primero',l[0],'último',l[-1],'máx',max(l),'en',g[0]+l.index(max(l)),'· medianas',round(float(np.median(l)),2))
