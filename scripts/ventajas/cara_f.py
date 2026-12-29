# cara_f.py final.mp4 salida.pkl x y w h ini fin : recortes de la cara de Alex sacados del VÍDEO FINAL (dentro de su tarjeta), 25 por segundo
import sys,subprocess as sp,numpy as np,cv2,mediapipe as mp,pickle
from mediapipe.tasks import python as mpp; from mediapipe.tasks.python import vision
f,o=sys.argv[1:3]; x,y,w,h=map(int,sys.argv[3:7]); a,b=float(sys.argv[7]),float(sys.argv[8]); cv2.setNumThreads(1)
L=vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path='mod/boca/face_landmarker.task'),running_mode=vision.RunningMode.VIDEO,num_faces=1,min_face_detection_confidence=.4,min_tracking_confidence=.4))
r=sp.run(['ffmpeg','-v','quiet','-ss',str(a),'-i',f,'-t',str(b-a),'-map','0:v','-vf',f'fps=25,crop={w}:{h}:{x}:{y}','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; I_=np.frombuffer(r,np.uint8).reshape(-1,h,w,3); C=[];ant=None
for k,I in enumerate(I_):
    q=L.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(I[...,::-1])),k*40)
    if q.face_landmarks: ant=np.array([(z.x*w,z.y*h) for z in q.face_landmarks[0]],np.float32)
    q=ant
    if q is None: C.append(b''); continue
    x0,x1=q[:,0].min(),q[:,0].max(); y0,y1=q[:,1].min(),q[:,1].max(); bs=max(x1-x0,y1-y0)/2; cx,cy=(x0+x1)/2,(y0+y1)/2; e,f_,c,d_=int(cx-1.4*bs),int(cx+1.4*bs),int(cy-bs),int(cy+1.8*bs); J=cv2.copyMakeBorder(I,300,300,300,300,cv2.BORDER_CONSTANT,value=(110,110,110))[c+300:d_+300,e+300:f_+300]; C.append(cv2.imencode('.jpg',cv2.resize(J,(224,224),interpolation=cv2.INTER_AREA),[1,95])[1].tobytes())
pickle.dump(dict(C=C,ini=a),open(o,'wb')); print(o,len(C))
