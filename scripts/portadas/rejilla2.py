import cv2,numpy as np
L=[cv2.resize(cv2.imread(f'out2/{i:02d}.png'),(560,700),interpolation=cv2.INTER_AREA) for i in range(1,13)]; g=6; F=[]
for r in range(4): F.append(np.hstack([np.pad(L[r*3+c],((0,g),(0,g if c<2 else 0),(0,0)),constant_values=255) for c in range(3)]))
cv2.imwrite('rejilla2.jpg',np.vstack(F)[:-g],[1,91])
