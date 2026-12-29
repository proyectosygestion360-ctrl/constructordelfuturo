# sigue.py v : dónde está la cabeza de Alex en cada momento (silueta, 2,5 veces por segundo) → s/{v}_cara.json
import sys,subprocess,cv2,numpy as np,json,onnxruntime as ort
cv2.setNumThreads(1); o=ort.SessionOptions(); o.intra_op_num_threads=1; o.inter_op_num_threads=1; S=ort.InferenceSession('mod/modnet.onnx',o,providers=['CPUExecutionProvider']); nm=S.get_inputs()[0].name
v=sys.argv[1]; W,H=416,288; FPS=5.; r=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-i',f'per/{v}.mp4','-vf',f'fps={FPS},scale={W}:{H}:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE); L=[]; k=0; e=1076/H; ex=1616/W
while True:
    b=r.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    x=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)/127.5-1; a=S.run(None,{nm:x.transpose(2,0,1)[None]})[0][0,0]>.5; f=a.sum(1); y0=next((j for j in range(H-60) if f[j]>14 and f[j+6]>24),None)
    if y0 is not None:
        c=[]
        for j in range(y0+14,min(H-1,y0+92),3):
            q=np.where(a[j])[0]
            if len(q)>20: c.append((q[0]+q[-1])/2)
        if len(c)>8: L.append((round(k/FPS,2),round(float(np.median(c))*ex,1),round(y0*e,1)))
    k+=1
json.dump(L,open(f's/{v}_cara.json','w')); L=np.array(L); x=L[:,1]; print(v,k,len(L),'x: 1%% %.0f · 10%% %.0f · mitad %.0f · 90%% %.0f · 99%% %.0f'%tuple(np.percentile(x,(1,10,50,90,99))),'· alto de la cabeza y0 %.0f–%.0f'%(np.percentile(L[:,2],2),np.percentile(L[:,2],98)),'· a más de 105 px: %.0f %%'%(100*(np.abs(x-822)>105).mean()))
