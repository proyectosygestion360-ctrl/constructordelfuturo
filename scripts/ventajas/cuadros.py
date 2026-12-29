# cuadros.py vídeo salida n : hoja con n cuadros repartidos (para mirarlo entero de un vistazo)
import sys,subprocess,cv2,numpy as np
f,o,n=sys.argv[1],sys.argv[2],int(sys.argv[3]); d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout); I=[]; a=float(sys.argv[4]) if len(sys.argv)>4 else 0; b=float(sys.argv[5]) if len(sys.argv)>5 else d
for k in range(n):
    t=a+(k+.5)*(b-a)/n; r=subprocess.run(['ffmpeg','-v','error','-ss',f'{t:.3f}','-i',f,'-frames:v','1','-vf','scale=480:270:flags=area','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; x=np.frombuffer(r,np.uint8).reshape(270,480,3).copy(); cv2.putText(x,f'{t:.1f}',(6,20),0,.55,(0,255,255),2); I.append(x)
c=6
while len(I)%c: I.append(np.zeros((270,480,3),np.uint8))
cv2.imwrite(o,np.vstack([np.hstack(I[k:k+c]) for k in range(0,len(I),c)]),[1,86])
