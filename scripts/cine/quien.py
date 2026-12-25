# quien.py ref.wav otra… : ¿es la misma persona? Huella de voz (codificador GE2E de Resemblyzer, calculado a mano con numpy). 1 = idéntica.
import os,sys,pickle,struct,numpy as np,subprocess
from scipy.signal import get_window
P=os.environ.get('HUELLA','pretrained.pt'); ST={}   # el fichero pretrained.pt viene dentro del paquete Resemblyzer
class T: pass
TI={'FloatStorage':('<f4',4),'LongStorage':('<i8',8),'DoubleStorage':('<f8',8),'IntStorage':('<i4',4)}
def reb(s,off,size,stride,*a): return ('T',s,off,tuple(size),tuple(stride))
class U(pickle.Unpickler):   # solo se admiten las piezas de un tensor, nada más
    def find_class(self,m,n):
        if m=='torch' and n in TI: return n
        if m=='torch._utils' and n in('_rebuild_tensor','_rebuild_tensor_v2'): return reb
        if (m,n)==('collections','OrderedDict'): import collections; return collections.OrderedDict
        raise pickle.UnpicklingError(f'no permitido {m}.{n}')
    def persistent_load(self,p): ST[p[2]]=p[1]; return p[2]
f=open(P,'rb')
for _ in range(3): U(f).load()
O=U(f).load(); keys=U(f).load(); D={}
for k in keys: n=struct.unpack('<q',f.read(8))[0]; t,b=TI[ST[k]]; D[k]=np.frombuffer(f.read(n*b),t)
def ten(x): _,s,o,sz,sd=x; return np.lib.stride_tricks.as_strided(D[s][o:],sz,[q*D[s].itemsize for q in sd]).copy()
W={k:ten(v) for k,v in O['model_state'].items() if isinstance(v,tuple)}
SR=16000
def hz2mel(f): f=np.asarray(f,float); return np.where(f<1000,f/(200/3),15+np.log(np.maximum(f,1e-9)/1000)/(np.log(6.4)/27))
def mel2hz(m): return np.where(m<15,m*200/3,1000*np.exp((np.log(6.4)/27)*(m-15)))
fr=np.fft.rfftfreq(400,1/SR); pt=mel2hz(np.linspace(0,hz2mel(8000),42)); FB=np.maximum(0,np.minimum((fr[None]-pt[:-2,None])/(pt[1:-1]-pt[:-2])[:,None],(pt[2:,None]-fr[None])/(pt[2:]-pt[1:-1])[:,None]))*(2/(pt[2:]-pt[:-2]))[:,None]
def lee(p): r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(r,np.float32).copy()
def limpia(x):
    h=480; n=len(x)//h; e=20*np.log10(np.sqrt((x[:n*h].reshape(n,h)**2).mean(1))+1e-9); on=e>e.max()-32; on=np.convolve(on,np.ones(9),'same')>0; x=x[:n*h].reshape(n,h)[on].reshape(-1); return x*(10**(-30/20)/np.sqrt((x**2).mean()))
sg=lambda z:1/(1+np.exp(-z))
def huella(x,paso=80):
    x=limpia(x); y=np.pad(x,200); w=get_window('hann',400); n=1+(len(y)-400)//160; S=np.abs(np.fft.rfft(np.stack([y[i*160:i*160+400] for i in range(n)])*w))**2; M=(S@FB.T).astype(np.float32)
    B=np.stack([M[i:i+160] for i in range(0,max(1,len(M)-160),paso) if len(M[i:i+160])==160]); H=B
    for l in range(3):
        a,b,c,d=W[f'lstm.weight_ih_l{l}'],W[f'lstm.weight_hh_l{l}'],W[f'lstm.bias_ih_l{l}'],W[f'lstm.bias_hh_l{l}']; h=np.zeros((len(H),256),np.float32); C=h.copy(); o=[]
        for t in range(H.shape[1]): z=H[:,t]@a.T+h@b.T+c+d; i_,f_,g_,o_=np.split(z,4,1); C=sg(f_)*C+sg(i_)*np.tanh(g_); h=sg(o_)*np.tanh(C); o.append(h)
        H=np.stack(o,1)
    e=np.maximum(0,H[:,-1]@W['linear.weight'].T+W['linear.bias']); e/=np.linalg.norm(e,axis=1,keepdims=True); m=e.mean(0); return m/np.linalg.norm(m),e
if __name__=='__main__':
    R,eR=huella(lee(sys.argv[1])); k=len(eR)//2; a,b=eR[:k].mean(0),eR[k:].mean(0); print('la referencia consigo misma (dos mitades):',round(float(a@b/np.linalg.norm(a)/np.linalg.norm(b)),3))
    for p in sys.argv[2:]: print(f'{p.split("/")[-1]:28s} parecido {float(R@huella(lee(p))[0]):.3f}')
