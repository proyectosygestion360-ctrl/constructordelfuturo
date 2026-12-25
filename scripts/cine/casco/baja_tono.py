# baja_tono.py entrada salida.wav semitonos [expresión] : baja la voz al tono de la persona sin tocar su timbre (PSOLA de Praat; `pip install praat-parselmouth`)
import os,sys,numpy as np,parselmouth,subprocess
from parselmouth.praat import call
src,out,st=sys.argv[1],sys.argv[2],float(sys.argv[3]); rg=float(sys.argv[4]) if len(sys.argv)>4 else 1.
subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-ac','1','-ar','48000',out+'.tmp.wav'])
s=parselmouth.Sound(out+'.tmp.wav'); m=call(s,'To Manipulation',.01,65,300); p=call(m,'Extract pitch tier'); n=call(p,'Get number of points'); T=[(call(p,'Get time from index',i),call(p,'Get value at index',i)) for i in range(1,n+1)]
f=np.array([v for _,v in T]); md=np.median(f); q=call('Create PitchTier','q',0,s.get_total_duration())
for t,v in T: call(q,'Add point',t,float(md*2**(st/12)*(v/md)**rg))
call([m,q],'Replace pitch tier'); o=call(m,'Get resynthesis (overlap-add)'); o.save(out,'WAV'); os.remove(out+'.tmp.wav'); print(out.split('/')[-1],'media',round(md),'→',round(md*2**(st/12)))
