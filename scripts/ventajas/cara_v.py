# cara_v.py pista.mp4 salida.pkl [ini fin] : recortes de la cara en un vídeo ya montado (25 por segundo) para medirle la sincronía
import sys,subprocess as sp,numpy as np,cv2,mediapipe as mp,pickle
from mediapipe.tasks import python as mpp; from mediapipe.tasks.python import vision
f,o=sys.argv[1:3]; a,b=(float(sys.argv[3]),float(sys.argv[4])) if len(sys.argv)>4 else (0,1e9); cv2.setNumThreads(1)
L=vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path='mod/boca/face_landmarker.task'),running_mode=vision.RunningMode.VIDEO,num_faces=1,min_face_detection_confidence=.4,min_tracking_confidence=.4)); W,H=1616,1076
p=sp.Popen(['ffmpeg','-v','quiet','-threads','2','-ss',str(a),'-i',f]+(['-t',str(b-a)] if b<1e8 else [])+['-map','0:v','-vf','fps=25','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=sp.PIPE,bufsize=W*H*6); K=W*H*3; C=[];ant=None;k=0;X0,Y0,w,h=420,60,860,800; AB=[]
while 1:
    d=p.stdout.read(K)
    if len(d)<K: break
    I=np.frombuffer(d,np.uint8).reshape(H,W,3); r=L.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(I[Y0:Y0+h,X0:X0+w,::-1])),k*40); k+=1
    if r.face_landmarks: q=np.array([(z.x*w+X0,z.y*h+Y0) for z in r.face_landmarks[0]],np.float32); ant=q; AB.append(float(np.linalg.norm(q[13]-q[14])/np.linalg.norm(q[10]-q[152])))
    else: AB.append(float('nan'))
    q=ant
    if q is None: C.append(b''); continue
    x0,x1=q[:,0].min(),q[:,0].max(); y0,y1=q[:,1].min(),q[:,1].max(); bs=max(x1-x0,y1-y0)/2; cx,cy=(x0+x1)/2,(y0+y1)/2; e,f_,c,d_=int(cx-1.4*bs),int(cx+1.4*bs),int(cy-bs),int(cy+1.8*bs); J=cv2.copyMakeBorder(I,300,300,300,300,cv2.BORDER_CONSTANT,value=(110,110,110))[c+300:d_+300,e+300:f_+300]; C.append(cv2.imencode('.jpg',cv2.resize(J,(224,224),interpolation=cv2.INTER_AREA),[1,95])[1].tobytes())
pickle.dump(dict(C=C,ini=a,ab=AB),open(o,'wb')); print(o,len(C),flush=True)
