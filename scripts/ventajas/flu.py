# flu.py : cuadros intermedios (flujo a media resolución, deformación a resolución completa). RIFE 4.0 (MIT) sin tarjeta gráfica
import torch,torch.nn as nn,torch.nn.functional as F,numpy as np,cv2,time,sys
sys.path.insert(0,'mod')
def conv(i,o,s=1): return nn.Sequential(nn.Conv2d(i,o,3,s,1,bias=True),nn.PReLU(o))
class B(nn.Module):
    def __init__(s,i,c):
        super().__init__(); s.conv0=nn.Sequential(conv(i,c//2,2),conv(c//2,c,2)); s.convblock=nn.Sequential(*[conv(c,c) for _ in range(8)]); s.lastconv=nn.ConvTranspose2d(c,5,4,2,1)
    def forward(s,x,fl,e):
        r=lambda t,k:F.interpolate(t,scale_factor=k,mode='bilinear',align_corners=False)
        if e!=1: x=r(x,1/e)
        if fl is not None: x=torch.cat((x,(r(fl,1/e) if e!=1 else fl)/e),1)
        f=s.conv0(x); f=s.convblock(f)+f; t=r(s.lastconv(f),e*2); return t[:,:4]*e*2,t[:,4:5]
G={}
def warp(x,f):
    k=tuple(f.shape[2:])
    if k not in G:
        h,w=k; G[k]=torch.stack((torch.linspace(-1,1,w).view(1,w).expand(h,w),torch.linspace(-1,1,h).view(h,1).expand(h,w)),0)[None]
    h,w=k; g=G[k]+torch.stack((f[:,0]/((w-1)/2),f[:,1]/((h-1)/2)),1); return F.grid_sample(x,g.permute(0,2,3,1).expand(x.shape[0],-1,-1,-1),mode='bilinear',padding_mode='border',align_corners=True)
class N(nn.Module):
    def __init__(s): super().__init__(); s.block0=B(7,192); s.block1=B(12,128); s.block2=B(12,96); s.block3=B(12,64)
    def forward(s,a,b,t,esc=(8,4,2,1)):
        T=torch.full_like(a[:,:1],t); fl,m=s.block0(torch.cat((a,b,T),1),None,esc[0])
        for bl,e in ((s.block1,esc[1]),(s.block2,esc[2]),(s.block3,esc[3])):
            f,k=bl(torch.cat((warp(a,fl[:,:2]),warp(b,fl[:,2:4]),T,m),1),fl,e); fl=fl+f; m=m+k
        return fl,m
net=N(); sd=torch.load('mod/vsrife/flownet.pkl',map_location='cpu',weights_only=True); sd={k.replace('module.',''):v for k,v in sd.items()}
r=net.load_state_dict({k:v for k,v in sd.items() if k.startswith('block')},strict=False); assert not r.missing_keys,r.missing_keys; net.eval()
def ten(x): return torch.from_numpy(x).permute(2,0,1)[None].float()/255
@torch.inference_mode()
def medio(A,Bb,ts,red=2,extra=None,esc=(8,4,2,1)):
    """A,Bb BGR uint8; ts lista de fracciones; extra=(a,b) canales añadidos (alfa) que se mueven igual"""
    H,W=A.shape[:2]; h,w=H//red,W//red; ph,pw=(32-h%32)%32,(32-w%32)%32
    p=lambda X:F.pad(ten(cv2.resize(X[...,::-1].copy(),(w,h),interpolation=cv2.INTER_AREA)),(0,pw,0,ph),mode='replicate'); a,b=p(A),p(Bb); XA,XB=ten(A),ten(Bb)
    if extra is not None: XA=torch.cat((XA,ten(extra[0][...,None])),1); XB=torch.cat((XB,ten(extra[1][...,None])),1)
    o=[]
    for t in ts:
        f,m=net(a,b,t,esc); f=F.interpolate(f[:,:,:h,:w],size=(H,W),mode='bilinear',align_corners=False)*red; m=torch.sigmoid(F.interpolate(m[:,:,:h,:w],size=(H,W),mode='bilinear',align_corners=False))
        y=warp(XA,f[:,:2])*m+warp(XB,f[:,2:4])*(1-m); y=(y[0].permute(1,2,0)*255).round().clamp(0,255).byte().numpy(); o.append(y)
    return o
