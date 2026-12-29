# salta.py vídeo.mp4 [umbral] : busca saltos bruscos (cambios de un cuadro al siguiente que no vienen de un movimiento) y cuadros congelados o negros
import sys,subprocess,numpy as np
f=sys.argv[1]; um=float(sys.argv[2]) if len(sys.argv)>2 else 5.; w,h=192,108; fps=eval(subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=r_frame_rate','-of','csv=p=0',f],capture_output=True,text=True).stdout)
r=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout; X=np.frombuffer(r,np.uint8).reshape(-1,h,w).astype(np.int16); d=np.abs(np.diff(X,axis=0)); m=d.mean((1,2)); g=(d>28).mean((1,2)); n=len(m); print(f,'cuadros',len(X),'fps',fps)
S=[]
for i in range(n):
    v=np.r_[m[max(0,i-6):i],m[i+1:i+7]]; base=np.median(v)+.35
    if m[i]>um*base and g[i]>.012: S.append((round((i+1)/fps,2),round(float(m[i]),1),round(float(m[i]/base),1),round(float(g[i]*100),1)))
print('saltos (s, cambio, veces lo normal, % de pantalla):',S)
q=m<.02; k=0; Z=[]
for i in range(n+1):
    if i<n and q[i]: k+=1
    else:
        if k>fps*.35: Z.append((round((i-k)/fps,1),round(k/fps,1)))
        k=0
print('quietos >0,35 s:',Z); print('negros:',[round(i/fps,1) for i in np.where(X.mean((1,2))<3)[0]][:6])
