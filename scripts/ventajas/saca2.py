# saca2.py n : saca de la fuente n SOLO los cuadros que usan sus vídeos (con margen) → fr/{n}/%05d.jpg
import subprocess,cv2,json,sys,os,glob,numpy as np
from concurrent.futures import ThreadPoolExecutor
sys.argv=[sys.argv[0]]+sys.argv[1:]; n=sys.argv[1]
from guion import G
pts=np.sort(np.array([float(x.split(',')[0]) for x in open(f'a/{n}_pts.txt') if x.strip()])); usa=np.zeros(len(pts),bool)
for v in G:
    if G[v][0]!=n: continue
    T=json.load(open(f'm/{v}.json'))['trozos']
    for q in T: i=np.searchsorted(pts,q['s']-1.0)-3; j=np.searchsorted(pts,q['f']+1.0)+4; usa[max(0,i):j]=True
    i=np.searchsorted(pts,T[-1]['f']-.2); usa[i:np.searchsorted(pts,T[-1]['f']+2.6)+4]=True
os.makedirs(f'fr/{n}',exist_ok=True); ult=np.where(usa)[0][-1]
p=subprocess.Popen(['ffmpeg','-v','quiet','-threads','2','-i',(glob.glob(f'src2/{n}.*')+glob.glob(f'src/{n}.*'))[0],'-map','0:v','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE,bufsize=1616*1076*3*2); k=0; L=1616*1076*3; F=[]; g=0
with ThreadPoolExecutor(2) as ex:
    while k<=ult:
        b=p.stdout.read(L)
        if len(b)<L: break
        if usa[k]:
            g+=1; F.append(ex.submit(cv2.imwrite,f'fr/{n}/{k+1:05d}.jpg',np.frombuffer(b,np.uint8).reshape(1076,1616,3),[cv2.IMWRITE_JPEG_QUALITY,95]))
            if len(F)>30: F.pop(0).result()
        k+=1
p.kill(); open(f'fr/{n}.ok','w').write(str(g)); print(n,'cuadros',len(pts),'guardados',g,flush=True)
