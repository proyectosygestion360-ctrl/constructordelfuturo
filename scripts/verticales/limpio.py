# limpio.py anuncio f0 f1 : después de volver a cortar un plano, pasa los fotogramas nuevos a la copia limpia
import shutil,sys,os
a,x,y=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
if os.path.isdir(f'b_{a}0'): [shutil.copy(f'b_{a}/{i:05d}.jpg',f'b_{a}0/{i:05d}.jpg') for i in range(x,y)]
