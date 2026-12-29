# sucias.py v… : pausas que se han dejado enteras pero tienen dentro un «eh» o un ruido separado (silencio - sonido - silencio)
import sys,json,numpy as np
from cortes import *
VOC=json.load(open('mod/al/vocab.json')); INV={v:k for k,v in VOC.items()}
def mira(n,i,y,e,P,voz):
    d=H/SR; a,b=P[i]['b'],P[i+1]['a']
    if b-a<.2: return None
    j0,j1=int((a-.02)/d),int((b+.0)/d); w=e[j0:j1]; q=w<voz-28; k=0; est=0; ini=0; R=[]
    # tramos
    t=[];s=q[0];c=0
    for z in q:
        if z==s: c+=1
        else: t.append((s,c)); s=z; c=1
    t.append((s,c)); pos=0
    for m,(z,c) in enumerate(t):
        if not z and c*d>=.07 and any(x and y_*d>=.035 for x,y_ in t[:m]) and w[pos:pos+c].max()>voz-22: R.append((a-.02+pos*d,c*d,m==len(t)-1,float(w[pos:pos+c].max()-voz)))
        pos+=c
    return R or None
if __name__=='__main__':
    for v in sys.argv[1:]:
        D=json.load(open(f'm2/{v}.json')); n=D['fuente']; y,e,P=fuente(n); voz=np.percentile(e,88); C=np.load(f'a/{n}_ctc.npy') if os.path.exists(f'a/{n}_ctc.npy') else None; o=[]
        for q in D['trozos']:
            for i in range(q['k'],q['j']):
                r=mira(n,i,y,e,P,voz)
                for t0,du,peg,mx in r or []:
                    l=''
                    if C is not None:
                        z=C[int(t0/.02)-1:int((t0+du)/.02)+2].argmax(1); l=''.join(INV[k] for k in z if INV[k] not in('<pad>','|'))
                    o.append(f"{P[i]['w']}[{i}] ({t0-P[i]['b']:.2f}+{du:.2f}s {mx:+.0f}dB «{l}»{' pegado' if peg else ''}) {P[i+1]['w']}")
        print(v,len(o),' | '.join(o))
