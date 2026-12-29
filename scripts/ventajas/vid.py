# vid.py : armazón de cada vídeo — Alex (pantalla ↔ tarjeta), subtítulos, cabecera «Ventajas», pases de capítulo y cierre
from mot import *
import subprocess,sys,glob
FPSA={'p1':25,'p2':25,'p3':25,'h':25,'n':30,**{v:25 for v in 'a1 a2 a3 b1 b2 c1 d1 d2 d3 e1 f1'.split()}}
# modo: x,y,w,h,radio, k (px de pantalla por px de vídeo), dónde cae la cara dentro del cuadro
MO={'P':(0,0,1920,1080,0,1.2,.5,.475),'D':(1236,104,574,872,58,.98,.5,.465),'DG':(1118,64,728,952,62,1.055,.5,.465),'I':(110,104,574,872,58,.98,.5,.465),'IG':(74,64,728,952,62,1.055,.5,.465),
    'd':(1436,104,374,500,50,.60,.5,.45),'i':(110,104,374,500,50,.60,.5,.45),'db':(1436,476,374,500,50,.60,.5,.45),'ib':(110,476,374,500,50,.60,.5,.45)}
CARA=(822,436)
class Video:
    def __init__(s,v,ini=0.):
        s.v=v; D=json.load(open(f'{AQUI}/m/{v}.json')); s.D=D; s.dur=D['dur']; s.pal=D['palabras']; s.i={q['i']:k for k,q in enumerate(s.pal)}; s.M=D['marcas']; s.fa=FPSA[v]; s.fps=s.fa*2; s.esc=[]; s.modos=[(0,'P')]; s.neg=set(); s.corte=set(); s.sub=[]; s.nosub=[]; s.p=None; s.ult=None; s.ku=-1
        s.per=next((f'{AQUI}/{d}/{v}.mp4' for d in('per2','per') if os.path.exists(f'{AQUI}/{d}/{v}.mp4')),f'{AQUI}/per/{v}.mp4'); s.tit=next(q for q in s.M if q['tipo']=='TIT'); s.fin=next(q for q in s.M if q['tipo']=='FIN'); s.cap=[q for q in s.M if q['tipo']=='CAP']; s.pases=[]; s.chips=[]; s.cv=None; s.kk=.88 if v[0] in 'abcd' else 1. # en estas grabaciones está más cerca: un poco más de aire en la tarjeta
        try: # el encuadre de la tarjeta sigue a la cabeza de Alex, con calma
            from scipy.ndimage import gaussian_filter1d,median_filter
            L=np.array(json.load(open(f'{AQUI}/s/{v}_cara.json'))); g=np.arange(0,s.dur+.1,.1); s.cg=g; x_=np.interp(g,L[:,0],median_filter(L[:,1],3,mode='nearest')); q_=gaussian_filter1d(x_,4.5,mode='nearest'); s.cv=gaussian_filter1d(np.clip(q_,x_-30,x_+30),1.6,mode='nearest')
        except Exception: pass
        f=f'{AQUI}/s/{v}_fund.json'; s.fund=[tuple(q) for q in json.load(open(f))] if os.path.exists(f) else []
    fund=(); fu=None
    def fundido(s,t): # donde Alex cambia mucho de postura entre dos cortes: fundido limpio del último cuadro al primero, en vez de deformar la imagen
        u=next((q for q in s.fund if q[0]/s.fa<=t<(q[1]+1)/s.fa),None)
        if not u: return None
        if s.fu is None or s.fu[0]!=u:
            r=lambda k:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',f'{max(0,k/s.fa-.001):.4f}','-i',s.per,'-frames:v','1','-f','rawvideo','-pix_fmt','rgba','-'],stdout=subprocess.PIPE).stdout,np.uint8).reshape(1076,1616,4); s.fu=(u,r(u[0]-1),r(u[1]+1))
        z=P(t,u[0]/s.fa,(u[1]+1-u[0])/s.fa); z=z*z*(3-2*z); return skia.Image.fromarray(cv2.addWeighted(s.fu[1],1-z,s.fu[2],z,0),skia.kRGBA_8888_ColorType)
    def cx(s,t): return float(np.interp(t,s.cg,s.cv)) if s.cv is not None else CARA[0]
    def a(s,i): return s.pal[s.i[i]]['a']
    def b(s,i): return s.pal[s.i[i]]['b']
    # --- cuadros de Alex
    def abre(s,t):
        if s.p: s.p.kill()
        s.ku=int(max(0,t)*s.fa)-1; s.p=subprocess.Popen(['ffmpeg','-v','error','-threads','2','-ss',f'{max(0,(s.ku+1)/s.fa-.001):.4f}','-i',s.per,'-f','rawvideo','-pix_fmt','rgba','-'],stdout=subprocess.PIPE,bufsize=1616*1076*4*2)
    def alex(s,t):
        k=min(int(t*s.fa+1e-6),int(s.dur*s.fa)-1)
        if not os.path.exists(s.per): return img('t/m_v1_60.jpg')
        f=s.fundido(t)
        if f is not None: return f
        if s.p is None or k<s.ku or k>s.ku+40: s.abre(k/s.fa)
        while s.ku<k:
            b=s.p.stdout.read(1616*1076*4); s.ku+=1
            if len(b)==1616*1076*4: s.ult=skia.Image.fromarray(np.frombuffer(b,np.uint8).reshape(1076,1616,4),skia.kRGBA_8888_ColorType)
        return s.ult
    # --- cámara de Alex
    def modo(s,t):
        k=max((j for j,q in enumerate(s.modos) if q[0]<=t),default=0); q=s.modos[k]; s.antes=s.modos[k-1][1] if k else q[1]; d=q[2] if len(q)>2 else .8; m=np.array(MO[q[1]],float); m[5]*=s.kk if q[1]!='P' else 1
        ini=q[0]; fin=s.modos[k+1][0] if k+1<len(s.modos) else s.dur; dur=max(3,fin-ini); m=m.copy(); m[5]*=1+.045*cl((t-ini)/max(dur,6))
        if k and t<q[0]+d:
            q0=s.modos[k-1]; n=np.array(MO[q0[1]],float); n[5]*=s.kk if q0[1]!='P' else 1; i0=q0[0]; d0=max(3,q[0]-i0); n[5]*=1+.045*cl((t-i0)/max(d0,6)); p=su((t-q[0])/d); r=n+(m-n)*p; r[5]=n[5]**(1-p)*m[5]**p; return r,q[1],p
        return m,q[1],1.
    def pinta_alex(s,c,t,r,a=1.,som=True):
        x,y,w,h,ra,k,fx,fy=r; sw,sh=w/k,h/k
        if sw>1616: k*=sw/1616; sw,sh=w/k,h/k
        if sh>1076: k*=sh/1076; sw,sh=w/k,h/k
        sx=cl(s.cx(t)-fx*sw,0,1616-sw); sy=cl(CARA[1]-fy*sh,0,1076-sh); lleno=w>1900 and h>1060
        if som and not lleno: sombra(c,x,y,w,h,ra,80,34,.42 if s.osc(t) else .26,0 if s.osc(t) else 0x3A3320)
        pon(c,s.alex(t),x,y,w,h,ra,a,(sx,sy,sw,sh),None,SC if k>1.02 else SM)
        if not lleno: c.drawRRect(rr(x+1,y+1,w-2,h-2,max(0,ra-1)),pin(BLA,.16*a,Style=skia.Paint.kStroke_Style,StrokeWidth=2))
    def vela(s,c,r): # oscurece abajo y los bordes cuando Alex llena la pantalla, para leer la letra
        z=cl((r[2]-1100)/800)
        if z<=0: return
        c.save(); c.clipRRect(rr(*r[:5]),skia.ClipOp.kIntersect,True); x,y,w,h=r[:4]
        c.drawRect(R(x,y,w,h),skia.Paint(Dither=True,Shader=lin(0,y+h*.52,0,y+h,[rgb(0xFF000000,0),rgb(0xFF08080A,.50*z),rgb(0xFF060608,.90*z)],[0,.55,1])))
        c.drawRect(R(x,y,w,h),skia.Paint(Dither=True,Shader=skia.GradientShader.MakeRadial((x+w/2,y+h*.45),w*.62,[rgb(0xFF000000,0),rgb(0xFF000000,0),rgb(0xFF000000,.30*z)],[0,.6,1]))); c.restore()
    def osc(s,t):
        e=s.escena(t); return e['f'] not in('cla','ama') if e else True
    def escena(s,t): return next((e for e in reversed(s.esc) if e['a']<=t),None)
    def escv(s,t): # la escena que de verdad se está viendo: en un fundido manda la vieja hasta la mitad (para el color de los subtítulos)
        k=max((j for j,e in enumerate(s.esc) if e['a']<=t),default=None)
        if k is None: return None
        e=s.esc[k]; ant=s.esc[k-1] if k else None; return ant if ant and t<ant['b']+.45 and e['a']-ant['b']<.5 and P(t,e['a'],.55)<.5 else e
    def E(s,a,b,f,dib,modo=None,sub=True,pre=.0,d=.8):
        s.esc.append(dict(a=a,b=b,f=f,d=dib,sub=sub)); s.esc.sort(key=lambda e:e['a'])
        if modo: s.modos.append((a-pre,modo,d)); s.modos.sort(key=lambda q:q[0])
        if not sub: s.nosub.append((a,b))
    def llena(s,t,d=.8): s.modos.append((t,'P',d)); s.modos.sort(key=lambda q:q[0])
    # --- subtítulos: grupos cortos, palabra a palabra
    def grupos(s,n=34):
        if s.sub: return s.sub
        g=[];L=[]
        def cierra():
            nonlocal g
            if g: L.append(g); g=[]
        for k,q in enumerate(s.pal):
            w=__import__('re').sub('[«»"]|--','',q['w']).replace('?.','?').replace('!.','!'); q=dict(q,w=w)
            if g and (q['a']-g[-1]['b']>.42 or len(' '.join(z['w'] for z in g))+len(w)>n*1.75 or (g[-1]['w'][-1:] in '.?!:' ) or (g[-1]['w'][-1:]==',' and len(' '.join(z['w'] for z in g))>n*.75)): cierra()
            g.append(q)
            if q['i'] in s.corte: cierra()
        cierra(); s.sub=L; return L
    def pinta_sub(s,c,t,r,mo,pm,al=1.):
        if any(a-.02<=t<b for a,b in s.nosub): return
        L=s.grupos(); lay=mo if pm>=.5 else s.antes; m=MO[lay]; full=lay=='P'
        if pm<1 and lay!=(s.antes if pm>=.5 else mo): al*=cl(abs(pm-.5)*2.9-.12)
        if al<=0: return
        for j,g in enumerate(L):
            a=g[0]['a']-.08; b=min(g[-1]['b']+.55,L[j+1][0]['a']-.17 if j+1<len(L) else 1e9); b=max(b,g[-1]['b']-.06)
            if not a<=t<b+.1: continue
            ini_=(max(L[j-1][-1]['b']-.06,g[0]['a']-.17)+.09) if j else -9; sa=(1-P(t,b,.1))*al; e=s.escv(t); osc=full or not e or e['f'] not in('cla','ama')
            if full: cx,anx,tam,y=960,1160,50,984
            elif lay[0]=='D' or lay in('d','db'): cx,anx,tam,y=(110+m[0]-60)/2,m[0]-230,42,990
            else: cx,anx,tam,y=(m[0]+m[2]+60+1810)/2,1810-(m[0]+m[2])-140,42,990
            col=BLA if osc else NEG; W_=[]
            for q in g: neg=s.clave(q['w'],q['i']); W_.append((q,neg,anc(q['w'],tam,700 if neg else 400,-.015)))
            esp=anc(' ',tam,400,0)+tam*.02; li=[[]];an=0
            tot=sum(z[2] for z in W_)+esp*(len(W_)-1); lim=anx if tot<=anx else max(tot/2+tam*2.2,anx*.5)
            for z in W_:
                if li[-1] and an+z[2]>lim: li.append([]); an=0
                li[-1].append(z); an+=z[2]+esp
            if len(li)>2 and len(li[-1])==1: li[-2]+=li.pop()
            for f,l in enumerate(li):
                an=sum(z[2] for z in l)+esp*(len(l)-1); x=cx-an/2; yy=y-(len(li)-1-f)*tam*1.2
                for q,neg,n in l:
                    p=sal((t-max(q['a']-.07,ini_))/.3)
                    if p>0: tex(c,q['w'],x,yy+(1-p)*20,tam,700 if neg else 400,col,p*sa,-.015,'l',26 if full else (18 if osc and e and e['f'] not in('osc',) else 0))
                    x+=n+esp
    def clave(s,w,i): return i in s.neg
    def negrita(s,*r):
        for q in r: s.neg.update(range(q[0],q[1]+1) if isinstance(q,tuple) else [q])
    # --- todo junto
    def pinta(s,c,t):
        T,F=s.tit,s.fin; r,mo,pm=s.modo(t); tapa=r[2]>=1919 and r[3]>=1079
        en_tit=T['a']-.3<=t<T['b']+.2; en_fin=t>=F['a']-.1
        if en_tit: return s.apertura(c,t,t-(T['a']-.3),r)
        if en_fin: return s.cierre(c,t,t-(F['a']-.1),r)
        if not tapa:
            k=max((j for j,e in enumerate(s.esc) if e['a']-.001<=t),default=None)
            if k is None: fondo(c,t,'osc')
            else:
                e=s.esc[k]; ant=s.esc[k-1] if k else None; pe=P(t,e['a'],.55); viejo=ant and t<ant['b']+.45 and pe<1 and e['a']-ant['b']<.5
                if viejo:
                    fondo(c,t,ant['f']) if ant['f'] in('osc','cla','ama') else None; ant['d'](c,t)
                    if ant['f']!=e['f'] or e['f'] not in('osc','cla','ama'):
                        c.saveLayerAlpha(None,int(255*es(pe)))
                        if e['f'] in('osc','cla','ama'): fondo(c,t,e['f'])
                        e['d'](c,t); c.restore()
                    else: e['d'](c,t)
                else:
                    if e['f'] in('osc','cla','ama'): fondo(c,t,e['f'])
                    e['d'](c,t)
        s.pinta_alex(c,t,r)
        s.vela(c,r)
        s.pinta_sub(c,t,r,mo,pm)
        for f in s.sobre_: f(c,t,r)
        s.chip(c,t,r)
        for q in s.pases: q(c,t)
    sobre_=[]
    def chip(s,c,t,r):
        for a,b in s.chips:
            p=sal(P(t,a,.6))*(1-es(P(t,b,.4)))
            if p<=0: continue
            tx,n=s.chip_t,anc(s.chip_t,23,500,-.01); x,y=44-(1-p)*30,40; w=n+86; lay=c.saveLayerAlpha(R(x-60,y-40,w+120,150),int(255*p))
            sombra(c,x,y,w,54,27,30,10,.35); negro(c,x,y,w,54,27); e=img('/home/user/constructordelfuturo/img/emblema.png'); h=28; pon(c,e,x+20,y+13,h*e.width()/e.height(),h); tex(c,tx,x+62,y+35,23,500,BLA,1,-.01); c.restore()
    # --- cabecera de la serie: 32 ventajas, se abre la de hoy
    ICOS='swap calendar users crane briefcase home handshake box globe hammer doc medir camera eye search web megaphone mail euro user shield chat spark thumb key book percent flag bell layers clock pin'.split()
    def apertura(s,c,t,q,r):
        o=s.ap; claro=o.get('f','osc')=='cla'; fondo(c,t,o.get('f','osc'))
        if q<.42 and s.esc:
            e=[z for z in s.esc if z['a']<s.tit['a']-.31][-1]; c.saveLayerAlpha(None,int(255*(1-es(q/.42)))); fondo(c,t,e['f']) if e['f'] in('osc','cla','ama') else None; e['d'](c,t); c.restore()
        dT=es(P(q,s.tit['b']-s.tit['a']+.5-.78,.78)); en=next((z for z in reversed(s.esc) if s.tit['b']-1<z['a']<=t),None) # si la primera escena ya ha empezado, la tarjeta del título va derecha a donde está Alex y detrás aparece la escena
        if dT>0 and en and r[2]<1919: c.saveLayerAlpha(None,int(255*cl(dT*1.5))); fondo(c,t,en['f']) if en['f'] in('osc','cla','ama') else None; en['d'](c,t); c.restore()
        N=o.get('cual',0); tz,ga=150,28; x0,y0=(W-8*tz-7*ga)/2,(H-4*tz-3*ga)/2; bx=lambda i:(x0+(i%8)*(tz+ga),y0+(i//8)*(tz+ga)); nx,ny=bx(N)
        CX,CY,CW,CH,CR=230,180,1460,720,84; tot=s.tit['b']-s.tit['a']+.5; A=es(P(q,.0,.78)); C=es(P(q,1.42,.72)); Dd=es(P(q,tot-.78,.78)); pul=1-.09*math.sin(math.pi*P(q,1.12,.34))
        # las demás fichas
        if Dd<1:
            zz=1+1.9*C; al=1-cl(C*1.5); cx,cy=nx+tz/2,ny+tz/2; incl=o.get('incl',0)*(1-C)
            if al>0:
                c.save(); giro(c,960,540,incl*.55,-incl,incl*.18) if incl else None
                for i in range(32):
                    if i==N: continue
                    x,y=bx(i); ent=o.get('ent','ola'); dd=math.hypot(x-nx,y-ny)/178 if ent=='ola' else (i%8+i//8)*.8 if ent=='diag' else abs(i//8-1.5)*2+abs(i%8-3.5)*.5 if ent=='centro' else ruido(i*3.3)*7; p=mu(q-.34-dd*.045,1.9,.7); y+=(1-min(1,p))*(-260 if ent=='lluvia' else 0); x+=(1-min(1,p))*(0 if ent!='diag' else -120)
                    if p<=0: continue
                    ux,uy=cx+(x+tz/2-cx)*zz,cy+(y+tz/2-cy)*zz; e=(.55+.45*p)*(1+.35*C); w=tz*e; a_=cl(p)*al; ola=.0+.5*math.exp(-((q-1.0-dd*.05)*7)**2)
                    caja(c,ux-w/2,uy-w/2,w,w,42*e,mez(0xFFFFFF,0xFFE9B0,ola) if claro else mez(0x212227,0x4A3A12,ola),a_,NEG if claro else BLA,.07 if claro else .10); ico(c,s.ICOS[i],ux-30*e,uy-30*e,60*e,0xFF3A3A40 if claro else 0xFFE9E9EC,a_*.86,1.5)
                c.restore()
        # la de hoy: vídeo → ficha → tarjeta → vídeo
        res=1+.012*max(0,q-1.9); F=(nx,ny,tz,tz,42); G=(960-CW/2*res,540-CH/2*res,CW*res,CH*res,CR); m=lambda a,b,p:tuple(le(u,v,p) for u,v in zip(a,b))
        ra=r[:5]; X=m(ra,F,A) if q<1.42 else m(F,G,C) if q<tot-.78 else m(G,tuple(r[:5]),Dd); x,y,w,h,ra_=X
        if .78<=q<1.5: x,y,w,h=x+w*(1-pul)/2,y+h*(1-pul)/2,w*pul,h*pul
        for k in range(2):
            z=P(q,1.2+k*.12,.62)
            if 0<z<1: c.drawRRect(rr(nx-z*70,ny-z*70,tz+z*140,tz+z*140,42+z*60),pin(AM,.6*(1-z)**2,Style=skia.Paint.kStroke_Style,StrokeWidth=5*(1-z)+1))
        am=cl(P(q,.42,.36)) if q<1.6 else 1-cl(P(q,tot-.74,.34)); sombra(c,x,y,w,h,ra_,90,36,.45*min(1,A*2)*(1-Dd) if not claro else .22*(1-Dd))
        if am<1:
            kf=max(w/1616,h/1076)*1.03; u=1-A if q<1.42 else Dd; rrr=(x,y,w,h,ra_,kf**(1-u)*r[5]**u,le(.5,r[6],u),le(.46,r[7],u)); s.pinta_alex(c,t,rrr,1,False); s.vela(c,rrr)
        if am>0:
            col=o.get('col','ama'); c.saveLayerAlpha(None,int(255*am)); c.save(); c.clipRRect(rr(x,y,w,h,ra_),skia.ClipOp.kIntersect,True)
            if col=='ama': c.drawRect(R(x,y,w,h),skia.Paint(Dither=True,Shader=lin(x,y,x+w*.3,y+h,[0xFFFFD04A,0xFFF8B81F,0xFFEFA60A],[0,.5,1])))
            elif col=='neg': c.drawRect(R(x,y,w,h),skia.Paint(Dither=True,Shader=lin(x,y,x+w*.4,y+h,[0xFF2B2B30,0xFF141416,0xFF0E0E10],[0,.6,1])))
            else: pon(c,img(col),x,y,w,h,0,1,cubre(img(col),w,h,1.12-.1*P(q,1.4,2)),None,SM); c.drawRect(R(x,y,w,h),skia.Paint(Shader=lin(x,0,x+w,0,[rgb(0xFF0A0A0C,.86),rgb(0xFF0A0A0C,.55),rgb(0xFF0A0A0C,.12)],[0,.5,1])))
            zc=1-cl(C*2.2); e=w/tz
            if zc>0: ico(c,s.ICOS[N] if 'ico' not in o else o['ico'],x+w/2-34*min(e,1.6),y+h/2-34*min(e,1.6),68*min(e,1.6),NEG if col=='ama' else AM,zc,1.6)
            if C>0: s.portada(c,q,x,y,w,h,col)
            for bq in (2.35,5.0):
                br=P(q,bq,1.1)
                if 0<br<1: bx_=x-260+(w+520)*es(br); c.save(); c.rotate(12,x+w/2,y+h/2); c.drawRect(R(bx_-130,y-300,260,h+600),skia.Paint(Shader=lin(bx_-130,0,bx_+130,0,[rgb(BLA,0),rgb(BLA,.26 if col=='ama' else .10),rgb(BLA,0)]))); c.restore()
            c.restore(); c.drawRRect(rr(x+1.5,y+1.5,w-3,h-3,max(0,ra_-1.5)),skia.Paint(AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=3,Shader=lin(0,y,0,y+h,[rgb(BLA,.55),rgb(BLA,0)]))); c.restore()
        for f in s.pases: pass
    def portada(s,c,q,x,y,w,h,col):
        o=s.ap; tn=NEG if col=='ama' else BLA; ac=NEG if col=='ama' else AM; k=w/1460; c.save(); c.translate(x,y); c.scale(k,k); tot=s.tit['b']-s.tit['a']+.5; fu=1-es(P(q,tot-1.0,.28))
        p=lambda d:sal(P(q,1.62+d,.55)); T_=q+s.tit['a']-.3; tl=o.get('tl'); pl=lambda j:sal(P(T_,tl[j],.5)) if tl else p(.10+.09*j); pn=(lambda d:sal(P(T_,o['tn']+d,.5))) if 'tn' in o else p; pp=(lambda d:sal(P(T_,o.get('tp',(tl or [0])[-1]+.45)+d,.55))) if tl else (lambda d:p(.34+d))
        if o.get('num'):
            z=p(.02); tex(c,'Ventaja',96,150,46,500,tn,z*fu,-.02); z=pn(.05); tam_n=520 if len(str(o['num']))<2 else 372; tex(c,str(o['num']),84,(590 if tam_n>400 else 520)+(1-z)*90,tam_n,200,tn,z*fu,-.06); lx=560
        elif o.get('ico') and not o.get('emb'):
            z=p(.02); tex(c,o.get('sup','Ventaja'),96,150,46,500,tn,z*fu,-.02); z=mu(q-1.66,1.8,.6); ico(c,o['ico'],96+110*(1-z),250+110*(1-z),300*max(z,.01),ac,cl(z)*fu,1.0); lx=560
        else:
            e=img('/home/user/constructordelfuturo/img/emblema.png'); z=mu(q-1.62,1.7,.62); hh=300*max(z,.01); pon(c,e,250-hh*e.width()/e.height()/2,350-hh/2,hh*e.width()/e.height(),hh,0,cl(z)*fu); lx=560
        if o.get('pre'): z=sal(P(T_,o['pre'][1],.5)); tex(c,o['pre'][0],lx+4,150+(1-z)*26,46,500,tn,z*fu,-.02)
        L=o['tit']; tam=o.get('tam',104); y0=(330 if len(L)==2 else 290)-(0 if o.get('pie') else -40)
        for j,l in enumerate(L):
            z=pl(j); X=lx
            for tr,pe in l: X+=tex(c,tr,X,y0+j*tam*1.06+(1-z)*70,tam,pe,tn,z*fu,-.035)+0
        if o.get('pie'):
            z=pp(0); yb=y0+len(L)*tam*1.06+34; tex(c,o['pie'],lx+4,yb+(1-z)*30,40,400,tn,z*fu*.86,-.015)
            if o.get('partes'):
                n,de=o['partes']; an=(1460-lx-120-(de-1)*16)/de
                for j in range(de):
                    zz=pp(.08+.07*j); X=lx+4+j*(an+16); caja(c,X,yb+52,an,20,10,tn,.16*zz*fu)
                    f=1 if j<n-1 else es(P(q,2.2,.7) if not tl else P(T_,o.get('tp',tl[-1]+.45)+.3,.7)) if j==n-1 else 0
                    if f>0: caja(c,X,yb+52,max(20,an*f),20,10,tn,zz*fu)
        c.restore()
    # --- cierre
    def cierre(s,c,t,q,r):
        o=s.ci; fondo(c,t,'osc'); lleno=r[2]>1900
        if q<.45 and not lleno and s.esc: # si Alex estaba en tarjeta, lo que había detrás se va fundiendo
            e=[z for z in s.esc if z['a']<s.fin['a']-.11][-1]; c.saveLayerAlpha(None,int(255*(1-es(q/.45)))); fondo(c,t,e['f']) if e['f'] in('osc','cla','ama') else None; e['d'](c,t); c.restore()
        A=es(P(q,0,.85)); tz=210; cx,cy=960,330; X=tuple(le(u,v,A) for u,v in zip(r[:5],(cx-tz/2,cy-tz/2,tz,tz,58))); x,y,w,h,ra=X; am=cl(P(q,.45,.35))
        for k in range(2):
            z=P(q,.86+k*.14,.9)
            if 0<z<1: c.drawRRect(rr(cx-tz/2-z*90,cy-tz/2-z*90,tz+z*180,tz+z*180,58+z*80),pin(AM,.5*(1-z)**2,Style=skia.Paint.kStroke_Style,StrokeWidth=4*(1-z)+1))
        sombra(c,x,y,w,h,ra,80,30,.5*A)
        if am<1: rrr=(x,y,w,h,ra,(max(w/1616,h/1076)*1.03)**A*r[5]**(1-A),le(r[6],.5,A),le(r[7],.46,A)); s.pinta_alex(c,t,rrr,1,False); s.vela(c,rrr); s.pinta_sub(c,t,r,s.modos[-1][1],1.,1-P(q,0,.22)) if q<.22 else None
        if am>0:
            c.saveLayerAlpha(None,int(255*am)); negro(c,x,y,w,h,ra); e=img('/home/user/constructordelfuturo/img/emblema.png'); z=mu(q-.6,1.8,.6); hh=120*max(z,.01)*w/tz; pon(c,e,x+w/2-hh*e.width()/e.height()/2,y+h/2-hh/2,hh*e.width()/e.height(),hh); c.restore()
        L=o['l1']; p=sal(P(q,.72,.6)); an=sum(anc(a,72,b,-.03) for a,b,*_ in L); X=960-an/2
        for a,b,*k in L: X+=tex(c,a,X,560+(1-p)*40,72,b,k[0] if k else BLA,p,-.03)
        p=sal(P(q,.95,.6)); 
        if o.get('l2'): tex(c,o['l2'],960,626+(1-p)*30,34,300,GRC,p,-.01,'c')
        p=mu(q-1.2,1.8,.68)
        if p>0:
            tx=o.get('web','elclubdelconstructor.org'); n=anc(tx,36,600,-.015); w_=n+150; x_=960-w_/2; y_=704; c.save(); c.translate(960,y_+42); c.scale(.8+.2*p,.8+.2*p); c.translate(-960,-y_-42); al=cl(p); sombra(c,x_,y_,w_,84,42,50,18,.5*al,0x7A5200); dorado(c,x_,y_,w_,84,42,al); tex(c,tx,x_+44,y_+54,36,600,NEG,al,-.015); caja(c,x_+w_-74,y_+12,60,60,30,NEG,.16*al); ico(c,'arrow',x_+w_-60,y_+26,32,NEG,al,2.2); c.restore()
            bri=P(q,1.75,.8)
            if 0<bri<1: c.save(); c.clipRRect(rr(x_,y_,w_,84,42),skia.ClipOp.kIntersect,True); bx=x_-120+(w_+240)*es(bri); c.drawRect(R(bx-60,y_,120,84),skia.Paint(Shader=lin(bx-60,0,bx+60,20,[rgb(BLA,0),rgb(BLA,.55),rgb(BLA,0)]))); c.restore()
        p=sal(P(q,1.45,.6)); tex(c,o.get('l3','Mallorca'),960,866+(1-p)*20,28,400,GRC,p,.01,'c')
        fi=P(t,s.dur-.32,.32)
        if fi>0: c.drawColor(rgb(0xFF000000,es(fi)))
def pase(a,b,num,lineas,est='der',col='ama',V=None): # pase sólido a pantalla completa con el nombre del capítulo
    A,B=a-.34,b+.30; dur=B-A
    def f(c,t):
        if not A<=t<=B: return
        q=(t-A)/dur; e=es(P(t,A,.52)); s_=es(P(t,B-.52,.52)); vel=abs(es(P(t+.01,A,.52))-es(P(t-.01,A,.52)))+abs(es(P(t+.01,B-.52,.52))-es(P(t-.01,B-.52,.52)))
        sh=lin(0,0,W*.35,H,[0xFFF9BE28,0xFFEFA60A,0xFFD98E00],[0,.6,1]) if col=='ama' else lin(0,0,W*.4,H,[0xFF26262B,0xFF141416,0xFF0C0C0E],[0,.6,1]); tn=NEG if col=='ama' else BLA; blur=vel*W*.36
        pp=skia.Paint(AntiAlias=True,Shader=sh)
        if blur>3 and est in('der','izq','aba','arr'): pp.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,min(40,blur*.16)))
        c.save()
        if est=='der': x=le(W+80,0,e)-s_*(W+160); c.drawRRect(rr(x-60,-60,W+120,H+120,90*(1-e+s_)+1),pp); dx,dy=x,0
        elif est=='izq': x=-le(W+80,0,e)+s_*(W+160); c.drawRRect(rr(x-60,-60,W+120,H+120,90*(1-e+s_)+1),pp); dx,dy=x,0
        elif est=='iris': # un punto que se abre y luego se abre otro dentro
            g=skia.Path(); g.addCircle(960,540,max(1,1180*e)); (g.addCircle(960,540,1180*s_) if s_>0 else None); g.setFillType(skia.PathFillType.kEvenOdd); c.drawPath(g,skia.Paint(AntiAlias=True,Shader=sh)); dx,dy=0,0
        elif est=='radial': # vuelta de rueda
            g=skia.Path(); g.moveTo(960,540); g.arcTo(R(960-1250,540-1250,2500,2500),-90+359.99*s_,359.99*max(.001,min(e,1-s_)),False); g.close(); c.drawPath(g,skia.Paint(AntiAlias=True,Shader=sh)); dx,dy=0,0
        elif est=='lamas': # tablas que entran una por cada lado
            for j in range(6):
                ej=es(P(t,A+j*.035,.44)); sj=es(P(t,B-.50+j*.03,.42)); sg=1 if j%2 else -1; x=sg*(W+60)*(1-ej)-sg*sj*(W+60); c.drawRect(R(x-2,j*180-1,W+4,182),skia.Paint(AntiAlias=True,Shader=sh))
            dx,dy=0,0
        elif est=='onda': # sube como la onda de una voz
            for j in range(32):
                al_=.5+.5*math.sin(j*.9+t*9)*math.cos(j*.37-t*5); y=le(H+20+0*al_,-10,es(cl((e*1.35-.35*al_))))+(H+60)*es(cl(s_*1.35-.35*(1-al_))); c.drawRRect(rr(j*60-1,y,62,H+80,31 if e<1 or s_>0 else 0),skia.Paint(AntiAlias=True,Shader=sh))
                if e>=1 and s_<=0: c.drawRect(R(-2,-2,W+4,H+4),skia.Paint(AntiAlias=True,Shader=sh)); break
            dx,dy=0,0
        elif est=='aba': y=le(H+80,0,e)-s_*(H+160); c.drawRRect(rr(-60,y-60,W+120,H+120,90),pp); dx,dy=0,y
        elif est=='nivel': # entra inclinado y se nivela, como la burbuja
            y=le(H+420,0,e)-s_*(H+520); c.translate(960,540+y); c.rotate(-13*(1-e)+9*s_); c.translate(-960,-540); c.drawRect(R(-500,-60,W+1000,H+120),pp); dx,dy=0,0
        elif est=='tres': # tres columnas que suben una detrás de otra y se hacen una
            for j in range(3):
                ej=es(P(t,A+j*.07,.42)); sj=es(P(t,B-.50+j*.05,.40)); y=le(H+40,0,ej)-sj*(H+90); c.drawRect(R(j*640-1,y,642,H+40),skia.Paint(AntiAlias=True,Shader=sh))
            dx,dy=0,-s_*400
        elif est=='une': # dos mitades que se juntan
            for j,sg in enumerate((-1,1)):
                x=sg*(W/2+90)*(1-e); y=sg*s_*(H+80); c.drawRect(R(0 if j==0 else 960-1,y,961,H),skia.Paint(AntiAlias=True,Shader=sh)) if e>=1 else c.drawRRect(rr((-80 if j==0 else 960)+x,-40,1040,H+80,70*(1-e)),pp)
            dx,dy=0,0
        elif est=='vuelta': # la vuelta a la tortilla
            g=(1-e)*-88+s_*88; z=.72+.28*(e if s_<=0 else 1-s_); giro(c,960,540,0,g,0,z,2200); c.drawRRect(rr(-30,-30,W+60,H+60,60*(1-min(e,1-s_))+1),skia.Paint(AntiAlias=True,Shader=sh)); dx,dy=0,0
        c.restore()
        fu=1-cl(P(t,B-.60,.22)); c.save(); c.translate(dx if est=='der' and s_<=0 else 0,0)
        tm=112; z=sal(P(t,A+.30,.5)); tex(c,num,960-0,540-tm*.72*len(lineas)-22+(1-z)*40,34,500,tn,z*fu*.7,.0,'c')
        for j,l in enumerate(lineas):
            z=sal(P(t,A+.34+.08*j,.5)); an=sum(anc(a_,tm,p_,-.035) for a_,p_ in l); x=960-an/2
            for a_,p_ in l: x+=tex(c,a_,x,540+(j-(len(lineas)-1)/2)*tm*1.08+tm*.34+(1-z)*70,tm,p_,tn,z*fu,-.035)
        c.restore()
    return f
# --- pintar a fichero
def corre(V,ini,fin,sal_,crf=17,cada=1,hoja=None):
    s=skia.Surface(W,H); c=s.getCanvas(); a,b=int(round(ini*V.fps)),int(round(fin*V.fps)); import time; t0=time.time()
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgra','-s',f'{W}x{H}','-r',str(V.fps/cada),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast' if cada>1 else 'medium' if V.v in('h','d3') else 'faster','-crf',str(crf if V.v in('h','d3') else crf-1),'-threads','2','-g',str(V.fps),'-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',sal_],stdin=subprocess.PIPE)
    buf=np.empty((H,W,4),np.uint8); inf=skia.ImageInfo.Make(W,H,skia.kBGRA_8888_ColorType,skia.kPremul_AlphaType)
    for n,k in enumerate(range(a,b,cada)):
        c.save(); c.clear(0xFF000000); V.pinta(c,k/V.fps+1e-4); c.restore(); s.readPixels(inf,buf,W*4,0,0); p.stdin.write(buf.tobytes())
        if n%200==199: print(f'{n+1}/{(b-a)//cada} {(time.time()-t0)/(n+1)*1e3:.0f} ms',flush=True)
    p.stdin.close(); p.wait(); print(f'{sal_} {b-a} cuadros {time.time()-t0:.0f}s',flush=True)
def foto(V,t,nom,e=1.):
    s=skia.Surface(W,H); c=s.getCanvas(); c.clear(0xFF000000); V.pinta(c,t); i=s.makeImageSnapshot(); a=i.toarray()[...,:3]
    if e!=1: a=cv2.resize(a,(int(W*e),int(H*e)),interpolation=cv2.INTER_AREA)
    if nom: cv2.imwrite(nom,a,[1,92])
    return a
def hojas(V,L,nom,cols=4,e=.33):
    I=[]
    for t in L: a=foto(V,t,None,e).copy(); cv2.putText(a,f'{t:.2f}',(8,24),0,.7,(0,255,255),2); I.append(a)
    while len(I)%cols: I.append(np.zeros_like(I[0]))
    cv2.imwrite(nom,np.vstack([np.hstack(I[k:k+cols]) for k in range(0,len(I),cols)]),[1,90])
