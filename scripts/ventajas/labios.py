# labios.py n [ini fin] : labios de Alex en cada cuadro de la grabación n → a/{n}_lab.npz (puntos) y a/{n}_cara.pkl (recortes de cara para medir la sincronía)
import sys,subprocess as sp,glob,numpy as np,cv2,mediapipe as mp,pickle,time
from mediapipe.tasks import python as mpp; from mediapipe.tasks.python import vision
n=sys.argv[1]; f=(glob.glob(f'src2/{n}.*')+glob.glob(f'src/{n}.*')+[n])[0]; cv2.setNumThreads(1)
pts=np.sort(np.array([float(x.split(',')[0]) for x in open(f'a/{n}_pts.txt') if x.strip()]))
L=vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=mpp.BaseOptions(model_asset_path='mod/boca/face_landmarker.task'),running_mode=vision.RunningMode.VIDEO,num_faces=1,min_face_detection_confidence=.4,min_tracking_confidence=.4))
p=sp.Popen(['ffmpeg','-v','quiet','-threads','2','-i',f,'-map','0:v','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=sp.PIPE,bufsize=1616*1076*3*2); K=1616*1076*3; Q=[];C=[];t0=time.time();k=0;ul=-1;ant=None;X0,Y0,W,H=420,60,860,800
while 1:
    b=p.stdout.read(K)
    if len(b)<K: break
    I=np.frombuffer(b,np.uint8).reshape(1076,1616,3); z=np.ascontiguousarray(I[Y0:Y0+H,X0:X0+W,::-1]); ms=max(ul+1,int(pts[k]*1000) if k<len(pts) else ul+1); ul=ms; r=L.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=z),ms)
    if r.face_landmarks: P=np.array([(q.x*W+X0,q.y*H+Y0,q.z*W) for q in r.face_landmarks[0]],np.float32)
    else: P=np.full((478,3),np.nan,np.float32)
    Q.append(P); q=P if not np.isnan(P[0,0]) else ant
    if q is not None:
        ant=q; x0,x1=q[:,0].min(),q[:,0].max(); y0,y1=q[:,1].min(),q[:,1].max(); bs=max(x1-x0,y1-y0)/2; cx,cy=(x0+x1)/2,(y0+y1)/2; a,b_=int(cx-1.4*bs),int(cx+1.4*bs); c,d=int(cy-bs),int(cy+1.8*bs); J=cv2.copyMakeBorder(I,300,300,300,300,cv2.BORDER_CONSTANT,value=(110,110,110))[c+300:d+300,a+300:b_+300]; C.append(cv2.imencode('.jpg',cv2.resize(J,(224,224),interpolation=cv2.INTER_AREA),[1,95])[1].tobytes())
    else: C.append(b'')
    k+=1
    if k%500==0: print(n,k,len(pts),f'{(time.time()-t0)/k*1e3:.0f} ms',flush=True)
np.savez_compressed(f'a/{n}_lab.npz',P=np.array(Q,np.float32),pts=pts[:k]); pickle.dump(C,open(f'a/{n}_cara.pkl','wb')); print(n,'cuadros',k,'marcas de tiempo',len(pts),'sin cara',int(np.isnan(np.array(Q)[:,0,0]).sum()),f'{time.time()-t0:.0f}s',flush=True)
