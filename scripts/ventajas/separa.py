# separa.py : parte cada música en «armonía» y «ritmo» para poder arreglarla distinto en cada capítulo (sin generar nada nuevo)
import sys; sys.path.insert(0,'../cine')
from son import *
from scipy.signal import stft,istft
from scipy.ndimage import median_filter
for f in sys.argv[1:]:
    x=lee(f'mus/{f}.mp3'); F,T,Z=stft(x.T,SR,nperseg=4096,noverlap=3072); A=np.abs(Z).mean(0); H=median_filter(A,(1,23)); P=median_filter(A,(23,1)); mh=H**2/(H**2+P**2+1e-12); lo=F<120; mh[lo]=np.maximum(mh[lo],.55)
    _,h=istft(Z*mh[None],SR,nperseg=4096,noverlap=3072); h=h.T[:len(x)]; h=np.pad(h,((0,len(x)-len(h)),(0,0))); np.save(f'mus/{f}_arm.npy',h.astype(np.float32)); np.save(f'mus/{f}_rit.npy',(x-h).astype(np.float32)); print(f,round(db(x),1),round(db(h),1),round(db(x-h),1),flush=True)
