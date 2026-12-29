# clipx.py plano factor desde hasta : crea los cuadros intermedios de un plano de vídeo (factor 2 = el doble de fluido) → clip/{plano}x/
import sys,os,glob,cv2,torch; torch.set_num_threads(1); cv2.setNumThreads(1)
from flu import medio
n,m,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); os.makedirs(f'clip/{n}x',exist_ok=True); N=len(glob.glob(f'clip/{n}/*.jpg'))
for k in range(a,min(b,N)+1):
    A=cv2.imread(f'clip/{n}/{k:04d}.jpg'); cv2.imwrite(f'clip/{n}x/{(k-1)*m+1:05d}.jpg',A,[1,95])
    if k<N:
        B=cv2.imread(f'clip/{n}/{k+1:04d}.jpg')
        for j,x in enumerate(medio(A,B,[q/m for q in range(1,m)])): cv2.imwrite(f'clip/{n}x/{(k-1)*m+2+j:05d}.jpg',x,[1,95])
print(n,a,b,'hecho')
