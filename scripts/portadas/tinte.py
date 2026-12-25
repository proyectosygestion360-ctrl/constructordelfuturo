# tinte.py : cambia el color de una pared gris sin tocar su luz (como si estuviera pintada de ese color)
import cv2,numpy as np
G=lambda m,s:cv2.GaussianBlur(m,(0,0),s)
def tinte(x,ta,tb,lv=1.0,c0=7.,c1=14.,l0=8,l1=52):
    q=cv2.cvtColor(x.astype(np.float32),cv2.COLOR_BGR2LAB); c=np.sqrt(q[...,1]**2+q[...,2]**2); n=G(np.clip((c1-c)/(c1-c0),0,1).astype(np.float32),.9); s=np.clip((q[...,0]-l0)/(l1-l0),0,1); s=s*s*(3-2*s)*.55+s*.45; l=q[...,0]; q[...,0]=l+(np.clip(l*lv,0,96)-l)*n; q[...,1]+=ta*s*n; q[...,2]+=tb*s*n
    return np.clip(cv2.cvtColor(q,cv2.COLOR_LAB2BGR),0,1)
r=lambda f:cv2.imread(f).astype(np.float32)/255
if __name__=='__main__':
    im=cv2.imread('img/8.png')[:,::-1]; r8=cv2.resize(im,(1080,round(im.shape[0]*1080/im.shape[1])),interpolation=cv2.INTER_AREA)[:1350].astype(np.float32)/255; r3=r('b3.png'); T=dict(verde=(-27,12,1.12),persiana=(-20,4,1.05),barro=(34,34,1.22),mar=(-6,-34,1.15),agua=(-16,-10,1.45),rosa=(22,12,1.45))
    A=[]
    for k,(a,b,l) in T.items():
        A.append([tinte(r3,a,b,l),tinte(r8,a,b,l)]); [cv2.imwrite(f't{n}_{k}.png',(y*255).astype(np.uint8)) for n,y in zip((3,8),A[-1])]
    s=lambda y:cv2.resize((y*255).astype(np.uint8),(330,412),interpolation=cv2.INTER_AREA); cv2.imwrite('var.jpg',np.vstack([np.hstack([s(a[i]) for a in A]) for i in(0,1)]),[1,90])
