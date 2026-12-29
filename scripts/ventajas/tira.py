# tira.py vídeo salida t1 t2 … : tres cuadros seguidos alrededor de cada instante
import sys,subprocess,cv2,numpy as np
f,o=sys.argv[1:3]; fps=eval(subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=r_frame_rate','-of','csv=p=0',f],capture_output=True,text=True).stdout); R=[]
for t in map(float,sys.argv[3:]):
    k=round(t*fps); r=subprocess.run(['ffmpeg','-v','error','-ss',f'{max(0,(k-2)/fps-.002):.4f}','-i',f,'-frames:v','4','-vf','scale=640:360:flags=area','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; X=np.frombuffer(r,np.uint8).reshape(-1,360,640,3); L=[x.copy() for x in X]
    for j,x in enumerate(L): cv2.putText(x,f'{(k-2+j)/fps:.3f}',(6,22),0,.6,(0,255,255),2)
    while len(L)<4: L.append(np.zeros((360,640,3),np.uint8))
    R.append(np.hstack(L))
cv2.imwrite(o,np.vstack(R),[1,85])
