# huecos.py video.mp4 v : ratos en los que la zona de los gráficos se queda vacía (sin contar los subtítulos ni los pases)
import sys,subprocess as sp,json,numpy as np
f,v=sys.argv[1:3]; W,H=192,108; r=np.frombuffer(sp.run(['ffmpeg','-v','error','-threads','2','-i',f,'-vf',f'fps=5,scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout,np.uint8).reshape(-1,H,W).astype(np.float32); M=json.load(open(f'm/{v}.json'))['marcas']; R=[]
for k,z in enumerate(r):
    t=k/5
    if any(m['a']-.5<=t<=m['b']+.4 for m in M): R.append(9); continue
    a=z[8:90,4:118]; b=z[8:90,74:188]; q=lambda x:float(np.percentile(np.abs(np.diff(x,axis=1)),97)+np.percentile(np.abs(np.diff(x,axis=0)),97)); R.append(min(q(a),q(b)))
o=[];i=0
while i<len(R):
    j=i
    while j<len(R) and R[j]<3.2: j+=1
    if j-i>=6: o.append((round(i/5,1),round((j-i)/5,1)))
    i=max(j,i+1)
print(v,'ratos vacíos (empieza, dura):',o)
