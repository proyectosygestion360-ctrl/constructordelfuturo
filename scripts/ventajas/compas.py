import sys; sys.path.insert(0,'../cine')
from son import *
from scipy.signal import stft
from scipy.ndimage import gaussian_filter1d
BPM={'m_p1':104,'m_p2':112,'m_p3':100,'m_h1':84,'m_h2':84,'m_n':110}; R={}
import sys as _s
for f,b0 in [(k,v) for k,v in BPM.items() if len(_s.argv)<2 or k in _s.argv[1:]]:
    x=lee(f'mus/{f}.mp3',1)[:,0]; F,T,Z=stft(x,SR,nperseg=2048,noverlap=2048-480); A=np.log1p(80*np.abs(Z)); d=np.maximum(np.diff(A,axis=1),0); fps=100
    def ons(lo,hi): o=d[(F>=lo)&(F<hi)].mean(0); o=o-gaussian_filter1d(o,30); return np.maximum(o,0)
    o=ons(30,9000); lo=ons(30,140); n=len(o); t=np.arange(n)/fps; best=[]
    for b in np.arange(b0*.90,b0*1.10,.05):
        p=60/b; ph=np.exp(-2j*np.pi*t/p); best.append((abs((o*ph).sum())+.6*abs((o*ph**2).sum()),b,(np.angle((o*ph).sum())/(-2*np.pi)%1)*p))
    s,b,fase=max(best); p=60/b
    k=np.arange(int((n/fps-fase)/p)); tb=fase+k*p; g=lambda e,q:np.array([e[max(0,int((u-.04)*fps)):int((u+.06)*fps)+1].max() if u<n/fps-.1 else 0 for u in q]); E=g(o,tb); L=g(lo,tb); H=np.abs(np.diff(A[(F>100)&(F<1500)],axis=1)).mean(0)
    # primer tiempo del compás: cambio de armonía + golpe grave
    C=np.array([np.abs(A[(F>80)&(F<1500)][:,int((u+.05)*fps):int((u+p*.9)*fps)].mean(1)-A[(F>80)&(F<1500)][:,max(0,int((u-p*.9)*fps)):max(1,int((u-.05)*fps))].mean(1)).mean() if u>p and u<n/fps-p else 0 for u in tb]); sc=[(C[j::4].mean()/C.mean()+.5*L[j::4].mean()/max(L.mean(),1e-9),j) for j in range(4)]
    q=int(SR*p*4); cs=np.cumsum(np.pad(x**2,(q//2+1,q),'constant')); e=np.sqrt(np.maximum(cs[q:q+len(x)]-cs[:len(x)],0)/q); lv=[round(float(20*np.log10(e[min(len(e)-1,int((fase+(j*4+2)*p)*SR))]+1e-9)),1) for j in range(int(len(tb)/4))]
    print(f,'dur %.2f'%(len(x)/SR),'BPM %.2f'%b,'fase %.3f'%fase,'tiempo1',sorted(sc)[::-1][:2],'nivel por compás',lv); R[f]=dict(bpm=float(b),fase=float(fase),j=int(max(sc)[1]),dur=len(x)/SR)
[json.dump(v,open(f'mus/{k}.json','w')) for k,v in R.items()]
