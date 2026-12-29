# parche.py vídeo [t0,t1 …] : vuelve a pintar solo un momento de un vídeo ya montado y lo cambia sin tocar el resto (corta por cuadros clave)
import sys,subprocess as sp,json,os,importlib,concurrent.futures as cf
v=sys.argv[1]; F=f'r/{v}.mp4'; arg=sys.argv[2:]; sys.argv=[sys.argv[0]]
L=[tuple(map(float,q.split(','))) for q in arg if ',' in q]
if 'solo' not in arg and os.path.exists(f's/{v}_fund.json'): L+=[(a/25-.03,(b+1)/25+.03) for a,b in json.load(open(f's/{v}_fund.json'))]
if 'auto' in arg:
    o=sp.run(['./py.sh','cambios.py',v],capture_output=True,text=True).stdout; l=next(x for x in o.splitlines() if x.startswith(v+' ')); L+=[(a,a+.3) for a,_ in json.loads(l[l.index('['):].replace('(','[').replace(')',']'))]
K=[]; n=0
for l in sp.run(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts_time,flags','-of','csv=p=0',F],capture_output=True,text=True).stdout.split():
    p,f=l.split(',')[:2]; n+=1
    if 'K' in f: K.append(round(float(p)*50))
K=sorted(K); K0=K[0]; K=[k-K0 for k in K]+[n]; print(v,'cuadros',n,'claves',len(K)-1,'ventanas',L,flush=True)
G=[]
for a,b in sorted(L):
    fa,fb=int(a*50)-1,int(b*50)+2; k0=max(k for k in K if k<=max(0,fa)); k1=min(k for k in K if k>=min(fb,n))
    if G and k0<=G[-1][1]: G[-1][1]=max(G[-1][1],k1)
    else: G.append([k0,k1])
os.makedirs(f'r/{v}/par',exist_ok=True)
for f in os.listdir(f'r/{v}/par'): os.remove(f'r/{v}/par/{f}')
def pin(g):
    f=f'r/{v}/par/p_{g[0]:05d}.mp4'; r=sp.run(['./py.sh',f'e_{v}.py','corre',f'{g[0]/50:.6f}',f'{g[1]/50:.6f}',f,'18'],capture_output=True,text=True); return f if 'cuadros' in r.stdout else print('FALLO',g,r.stderr[-400:])
print('pintar',G,sum(b-a for a,b in G),'cuadros',flush=True)
with cf.ThreadPoolExecutor(4) as ex: P=list(ex.map(pin,G))
assert all(P)
co=sorted({x for g in G for x in g if 0<x<n}); sp.run(['ffmpeg','-v','error','-y','-i',F,'-map','0:v','-c','copy','-f','segment','-segment_frames',','.join(map(str,co)),'-reset_timestamps','1','-segment_format','mp4',f'r/{v}/par/s_%03d.mp4'],check=True)
ini=[0]+co; T=[]
for j,k in enumerate(ini): g=next((i for i,q in enumerate(G) if q[0]==k),None); T.append(P[g] if g is not None else f'r/{v}/par/s_{j:03d}.mp4')
open(f'r/{v}/par/l.txt','w').write(''.join(f"file '{os.path.basename(x)}'\n" for x in T))
sp.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'r/{v}/par/l.txt','-i',F,'-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',f'r/{v}_n.mp4'],check=True)
q=[round(float(l.split(',')[0])*50,2) for l in sp.run(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts_time','-of','csv=p=0',f'r/{v}_n.mp4'],capture_output=True,text=True).stdout.split()]; q=sorted(q); d=[round(b-a,2) for a,b in zip(q,q[1:])]; print('cuadros nuevos',len(q),'de',n,'· pasos raros',[(i,x) for i,x in enumerate(d) if abs(x-1)>.02][:8],flush=True); json.dump(G,open(f'r/{v}/par/g.json','w'))
