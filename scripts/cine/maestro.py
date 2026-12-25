# maestro.py entrada salida : sube a -14 LUFS sin aplastar y pone un techo suave a -1,2 dBFS
import sys,re; from son import *
def lufs(f): t=subprocess.run(['ffmpeg','-nostdin','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; i=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',t)[-1]); return i,float(re.findall(r'LRA:\s+(-?[\d.]+)',t)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+)',t)[-1])
e,s=sys.argv[1:3]; x=lee(e); i=lufs(e)[0]; ob=float(sys.argv[3]) if len(sys.argv)>3 else -14.; k=ob-i
for _ in range(4):
    y=x*10**(k/20); u=resample_poly(y,4,1,axis=0); pk=np.abs(u).max(1).reshape(-1,4).max(1)[:len(y)]; te=10**(-1.4/20); n=int(.004*SR); from scipy.ndimage import maximum_filter1d
    r=np.minimum(1,te/np.maximum(maximum_filter1d(pk,2*n+1),1e-9)); r=np.minimum(r,fftconvolve(np.pad(r,n,'edge'),np.hanning(2*n+1)/np.hanning(2*n+1).sum(),'valid')); 
    c=np.exp(-1/(.09*SR)); q=r[::48].copy(); 
    for m in range(1,len(q)): q[m]=min(q[m],1-(1-q[m-1])*np.exp(-48/(.09*SR)))
    r=np.minimum(r,np.interp(np.arange(len(r)),np.arange(len(q))*48,q)); guarda(s,y*r[:,None]); a=lufs(s)
    if abs(a[0]-ob)<.25: break
    k+=ob-a[0]
print(s,'%.1f LUFS · variación %.1f LU · pico %.1f dBFS'%a)
