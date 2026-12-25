import sys; from son import *
for f in sys.argv[1:]:
    x=lee(f); n=int(.02*SR); e=np.sqrt((x[:len(x)//n*n].reshape(-1,n,2)**2).mean((1,2))); d=np.r_[0,np.diff(20*np.log10(e+1e-4))]; pk=[i for i in range(1,len(e)-1) if d[i]>7 and e[i]>e.max()*.12]
    print(f.split('/')[-1],'golpes:',' '.join('%.2f(%.0f)'%(i*.02,20*np.log10(e[min(i+1,len(e)-1)]+1e-5)) for i in pk)[:420],'| máx en %.2f'%(e.argmax()*.02))
