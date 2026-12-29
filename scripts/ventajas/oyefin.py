# oye.py v [ini fin] : transcribe en local la voz montada y la compara con lo que debería decir
import sys,json,re,difflib,unicodedata,time
from faster_whisper import WhisperModel
import soundfile as sf,numpy as np
from scipy.signal import resample_poly
M=WhisperModel('mod/wh',device='cpu',compute_type='int8',cpu_threads=2,local_files_only=True)
def oye(x,sr=48000):
    y=resample_poly(x,1,3).astype(np.float32); y=y/(np.sqrt((y[np.abs(y)>np.abs(y).max()*.05]**2).mean())+1e-9)*.1; y=np.tanh(y*1.2)/1.2
    s,_=M.transcribe(y,language='es',beam_size=4,word_timestamps=True,condition_on_previous_text=False,vad_filter=False,initial_prompt='El Club del Constructor. Mallorca. Obra gris, plato de ducha, bañera, presupuestos, decálogo.')
    return [(w.word.strip(),round(w.start,2),round(w.end,2),round(w.probability,2)) for q in s for w in q.words]
num={'0':'cero','1':'uno','2':'dos','3':'tres','4':'cuatro','5':'cinco','6':'seis','8':'ocho','10':'diez','14':'catorce','15':'quince','16':'dieciséis','30':'treinta','31':'treinta y uno','32':'treinta y dos','40':'cuarenta','50':'cincuenta','70':'setenta','100':'cien','10%':'diez por ciento'}
def nor(w):
    w=re.sub(r"[^\w%ñÑáéíóúüÁÉÍÓÚÜ]",'',w.lower()); w=num.get(w,w); w=unicodedata.normalize('NFD',w.replace('ñ','~')); return ''.join(c for c in w if unicodedata.category(c)!='Mn').replace('~','ñ')
if __name__=='__main__':
    for v in sys.argv[1:]:
        t0=time.time(); x,sr=sf.read(f's/{v}_fin.wav'); x=x.mean(1) if x.ndim>1 else x; D=json.load(open(f'm/{v}.json')); O=oye(x); json.dump(O,open(f's/{v}_oido.json','w'),ensure_ascii=False)
        A=[];Ai=[]
        for k,q in enumerate(D['palabras']):
            for z in nor(q['w']).split(): A.append(z);Ai.append(k)
        B=[];Bi=[]
        for k,q in enumerate(O):
            for z in nor(q[0]).split(): B.append(z);Bi.append(k)
        print(f'== {v}  {time.time()-t0:.0f}s  parecido {difflib.SequenceMatcher(None,A,B,False).ratio():.3f}')
        for op,a,b,c,d in difflib.SequenceMatcher(None,A,B,False).get_opcodes():
            if op!='equal':
                p=D['palabras'][Ai[min(a,len(A)-1)]]; print(f"  {p['a']:6.1f}s i{p['i']}  dice: {' '.join(A[max(0,a-2):a])} [{' '.join(A[a:b])}] {' '.join(A[b:b+2])}   ·  oigo: [{' '.join(B[c:d])}]")
