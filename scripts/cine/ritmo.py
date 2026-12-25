# ritmo.py canción … : tempo, rejilla de pulsos y golpes fuertes
import sys,subprocess,numpy as np
def lee(f):
    b=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',f,'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(b,np.float32)
for f in sys.argv[1:]:
    x=lee(f); n=1024; h=256; w=np.hanning(n); fr=np.lib.stride_tricks.sliding_window_view(x,n)[::h]*w; Sp=np.log1p(80*np.abs(np.fft.rfft(fr,axis=1))); fl=np.maximum(0,np.diff(Sp,axis=0)).sum(1); fl=np.r_[0,fl]; dt=h/22050
    m=np.convolve(fl,np.ones(43)/43,'same'); o=np.maximum(0,fl-m); o/=o.max()
    mej=(0,0,0)
    for bpm in np.arange(60,180,.25):
        T=60/bpm/dt; 
        for ph in np.arange(0,T,1.):
            i=np.round(np.arange(ph,len(o)-1,T)).astype(int); s=np.maximum(o[i],np.maximum(o[np.maximum(i-1,0)],o[np.minimum(i+1,len(o)-1)])).mean()
            if s>mej[0]: mej=(s,bpm,ph*dt)
    print(f,'dur %.2f'%(len(x)/22050),'tempo %.2f fase %.3f'%(mej[1],mej[2]))
    pk=[i for i in range(2,len(o)-2) if o[i]==o[i-2:i+3].max() and o[i]>.28]; print(' golpes:',' '.join('%.2f(%.1f)'%(i*dt,o[i]) for i in pk)[:1500])
    e=np.sqrt((x[:len(x)//22050*22050].reshape(-1,22050)**2).mean(1)); print(' nivel/s:',' '.join('%d'%(20*np.log10(v+1e-6)) for v in e))
