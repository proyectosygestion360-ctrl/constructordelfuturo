# Plató del Club en Blender: piedras de marés, cascos, cinta dorada, Alex con volumen, mesa, fondos y luces.
import bpy, bmesh, math, random, os, sys, time
import numpy as np
from mathutils import Vector, Matrix, Euler, Quaternion, noise
S='TRABAJO'; REPO='REPO'
W,D,H=1.4,.92,1.1      # medidas de una piedra (ancho, fondo, alto)
def lin(h,a=1.):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(a,)
ORO=lin('#F3B111')
def suave(a,b,x): t=min(1,max(0,(x-a)/(b-a))) if b!=a else float(x>=a); return t*t*(3-2*t)
def fuera(x,p=3): x=min(1,max(0,x)); return 1-(1-x)**p         # ease-out
def dentro(x,p=3): x=min(1,max(0,x)); return x**p
def ida(x,p=3): x=min(1,max(0,x)); return (2**(p-1))*x**p if x<.5 else 1-((-2*x+2)**p)/2
def rebote(x,a=1.4): x=min(1,max(0,x)); c=a+1; return 1+c*(x-1)**3+a*(x-1)**2
def mezcla(a,b,t): return a+(b-a)*t
def col(o,padre=None):
    bpy.context.scene.collection.objects.link(o)
    if padre: o.parent=padre
    return o
def vacia():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def motor(w=1280,h=720,spp=16,fps=30,umbral=.03,mb=False,vista='Khronos PBR Neutral',exp=0.):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=spp
    c.use_adaptive_sampling=True; c.adaptive_threshold=umbral; c.adaptive_min_samples=max(4,spp//3)
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    for k,v in dict(denoising_input_passes='RGB_ALBEDO_NORMAL',denoising_prefilter='FAST',denoising_quality=os.environ.get('OQ','BALANCED')).items():
        try: setattr(c,k,v)
        except Exception as e: print('aviso',k,e)
    c.max_bounces=4; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=4; c.transparent_max_bounces=8
    c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=2.5; c.sample_clamp_direct=8; c.blur_glossy=1.
    r=sc.render; r.resolution_x=w; r.resolution_y=h; r.resolution_percentage=100; r.fps=fps; r.threads_mode='FIXED'; r.threads=4; r.use_persistent_data=True
    r.use_motion_blur=mb; r.motion_blur_shutter=.5; r.film_transparent=False
    sc.view_settings.view_transform=vista; sc.view_settings.look='None'; sc.view_settings.exposure=exp
    r.image_settings.file_format='JPEG'; r.image_settings.quality=95
    return sc
def nodos(n):
    m=bpy.data.materials.new(n); m.use_nodes=True; return m,m.node_tree,m.node_tree.nodes,m.node_tree.links
def simple(n,c,rug=.5,metal=0.,capa=0.,espec=.5,emi=None,fe=0.):
    m,t,N,L=nodos(n); p=N['Principled BSDF']; p.inputs['Base Color'].default_value=c; p.inputs['Roughness'].default_value=rug; p.inputs['Metallic'].default_value=metal
    p.inputs['Coat Weight'].default_value=capa; p.inputs['Coat Roughness'].default_value=.08; p.inputs['Specular IOR Level'].default_value=espec
    if emi: p.inputs['Emission Color'].default_value=emi; p.inputs['Emission Strength'].default_value=fe
    return m
# ---------- piedra de marés ----------
_mp=None
def mat_piedra():
    global _mp
    try:
        if _mp and _mp.name: return _mp
    except ReferenceError: pass
    m,t,N,L=nodos('mares'); p=N['Principled BSDF']; p.inputs['Roughness'].default_value=.86; p.inputs['Specular IOR Level'].default_value=.22
    co=N.new('ShaderNodeTexCoord'); oi=N.new('ShaderNodeObjectInfo'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.42,.42,.42)
    es=N.new('ShaderNodeVectorMath'); es.operation='SCALE'; es.inputs[0].default_value=(3.7,1.9,5.3); L.new(oi.outputs['Random'],es.inputs['Scale']); L.new(co.outputs['Object'],mp.inputs[0]); L.new(es.outputs[0],mp.inputs['Location'])
    def tex(f,cs):
        n=N.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(S+'/3d/'+f,check_existing=True); n.image.colorspace_settings.name=cs; n.projection='BOX'; n.projection_blend=.12; L.new(mp.outputs[0],n.inputs[0]); return n
    c=tex('mares_c.png','sRGB'); a=tex('mares_h.png','Non-Color')
    hv=N.new('ShaderNodeHueSaturation'); vr=N.new('ShaderNodeMapRange'); vr.inputs['To Min'].default_value=.86; vr.inputs['To Max'].default_value=1.07; L.new(oi.outputs['Random'],vr.inputs['Value']); L.new(vr.outputs[0],hv.inputs['Value']); hv.inputs['Saturation'].default_value=.94; L.new(c.outputs[0],hv.inputs['Color']); L.new(hv.outputs[0],p.inputs['Base Color'])
    b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.55; b.inputs['Distance'].default_value=.05; L.new(a.outputs[0],b.inputs['Height']); L.new(b.outputs[0],p.inputs['Normal'])
    _mp=m; return m
def malla_piedra(seed,w=W,d=D,h=H,r=.075,nx=9,ny=6,nz=7,tosco=1.):
    rnd=random.Random(seed)
    def ejes(L_,n):
        a=L_/2; b=[-a,-a+r*.3,-a+r*.75,-a+r*1.5]; m=[-a+r*1.5+(2*a-3*r)*i/(n) for i in range(1,n)]; return b+m+[-x for x in b[::-1]]
    X,Y,Z=ejes(w,nx),ejes(d,ny),ejes(h,nz); idx={}; vs=[]; fs=[]
    o=Vector((rnd.uniform(-90,90),rnd.uniform(-90,90),rnd.uniform(-90,90)))
    def P(i,j,k):
        q=(i,j,k)
        if q in idx: return idx[q]
        p=Vector((X[i],Y[j],Z[k])); c=Vector((max(-w/2+r,min(w/2-r,p.x)),max(-d/2+r,min(d/2-r,p.y)),max(-h/2+r,min(h/2-r,p.z)))); n=p-c
        n=n.normalized() if n.length>1e-6 else Vector((0,0,1)); 
        canto=sum(abs(abs(a)-b/2)<r*1.2 for a,b in((p.x,w),(p.y,d),(p.z,h)))
        q2=c+n*r
        dz=noise.noise(q2*1.7+o)*.018+noise.noise(q2*5.1+o)*.009
        if canto>=2: dz-=max(0,noise.noise(q2*3.3-o)+.05)*.075*tosco
        q2+=n*dz*tosco; idx[q]=len(vs); vs.append(q2); return idx[q]
    nX,nY,nZ=len(X)-1,len(Y)-1,len(Z)-1
    for i in range(nX):
        for j in range(nY): fs.append((P(i,j,0),P(i,j+1,0),P(i+1,j+1,0),P(i+1,j,0))); fs.append((P(i,j,nZ),P(i+1,j,nZ),P(i+1,j+1,nZ),P(i,j+1,nZ)))
    for i in range(nX):
        for k in range(nZ): fs.append((P(i,0,k),P(i+1,0,k),P(i+1,0,k+1),P(i,0,k+1))); fs.append((P(i,nY,k),P(i,nY,k+1),P(i+1,nY,k+1),P(i+1,nY,k)))
    for j in range(nY):
        for k in range(nZ): fs.append((P(0,j,k),P(0,j,k+1),P(0,j+1,k+1),P(0,j+1,k))); fs.append((P(nX,j,k),P(nX,j+1,k),P(nX,j+1,k+1),P(nX,j,k+1)))
    me=bpy.data.meshes.new(f'piedra{seed}'); me.from_pydata(vs,[],fs); me.shade_smooth(); me.materials.append(mat_piedra()); return me
_var={}
def piedra(nombre,seed=0,variantes=9,**k):
    q=(seed%variantes,tuple(sorted(k.items())))
    if q not in _var: _var[q]=malla_piedra(q[0]+100,**k)
    o=bpy.data.objects.new(nombre,_var[q]); return col(o)
_f=None
def fuente():
    global _f
    try:
        if _f and _f.name: return _f
    except ReferenceError: pass
    _f=bpy.data.fonts.load(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'letra.ttf')); return _f  # sin contornos solapados: la talla sale limpia
def malla_texto(t,alto,fondo,bisel=0.,sep=1.):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.font=fuente(); c.size=1; c.extrude=fondo/2; c.bevel_depth=bisel; c.bevel_resolution=2; c.align_x='CENTER'; c.align_y='CENTER'; c.space_character=sep; c.resolution_u=6
    o=bpy.data.objects.new('t',c); col(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    n=len(me.vertices); a=np.empty(n*3); me.vertices.foreach_get('co',a); a=a.reshape(-1,3)
    ref=.728  # altura de mayúscula de Inter Tight respecto al cuerpo
    e=alto/ref; a[:,0]*=e; a[:,1]*=e; a[:,0]-=(a[:,0].min()+a[:,0].max())/2
    me.vertices.foreach_set('co',a.ravel()); me.update(); return me,(a[:,1].min(),a[:,1].max(),a[:,0].min(),a[:,0].max())
def piedra_letra(nombre,letra,seed,mat_letra,alto=.74,hondo=.10,w=W,h=H,d=D):
    """piedra con la letra tallada en la cara que mira a cámara (-y) y un fondo de color dentro del hueco"""
    me=malla_piedra(seed+300,w=w,d=d,h=h); o=bpy.data.objects.new(nombre,me); col(o)
    ma,bb=malla_texto(letra,alto,hondo*2); cy=0 if letra not in 'Ñ' else 0
    base=(bpy_bbox_cap(ma))
    co=bpy.data.objects.new('corte',ma); col(co); co.rotation_euler=(math.radians(90),0,0); co.location=(0,-d/2,-(alto/2)-base)
    b=o.modifiers.new('b','BOOLEAN'); b.object=co; b.operation='DIFFERENCE'
    for k,v in(('solver','EXACT'),('use_self',True),('use_hole_tolerant',True)):
        try: setattr(b,k,v)
        except Exception as e: print('aviso',k,e)
    dg=bpy.context.evaluated_depsgraph_get(); nm=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=nm
    nm.materials.clear(); nm.materials.append(mat_piedra())
    try: nm.set_sharp_from_angle(angle=math.radians(42))
    except Exception: pass
    bpy.data.objects.remove(co)
    m2,_=malla_texto(letra,alto,.012); m2.materials.append(mat_letra); q=bpy.data.objects.new(nombre+'_l',m2); col(q,o); q.rotation_euler=(math.radians(90),0,0); q.location=(0,-d/2+hondo-.004,-(alto/2)-base)
    return o,q
def bpy_bbox_cap(me): # línea base del texto (align CENTER desplaza): se mide con el mínimo de una letra sin descendente
    a=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',a); return float(a.reshape(-1,3)[:,1].min())
# ---------- casco ----------
def malla_casco():
    U,V=144,52; vs=[];fs=[]
    for j in range(V):
        for i in range(U):
            th=2*math.pi*i/U; s_,c_=math.sin(th),math.cos(th)   # frente = -y
            fr=max(0,-c_)
            if j<40:
                ph=(j/39)*math.pi/2; rr=math.sin(ph)**.86; z=math.cos(ph)**.92*.80
                x=s_*rr*.86; y=c_*rr*1.05
                n=Vector((x/.86**2,y/1.05**2,z/.8**2)).normalized(); f=1-suave(1.18,1.42,ph)
                b=(1-suave(.17,.235,abs(x)))*.055+ (suave(.40,.44,abs(x))*(1-suave(.50,.55,abs(x))))*.030
                b*=f*(suave(-1.02,-.72,y)*(1-suave(.75,1.02,y))*.85+.15)
                p=Vector((x,y,z))+n*b
            else:
                k=(j-39)/12.; al=.085+.30*fr**2.2; ex=k if k<.75 else .75+(k-.75)*.2
                r1=1+al*min(1,k*1.25); dz=-.035*k-.055*fr**2*k**1.5
                if k>.8: dz-=.045*(k-.8)/.2
                p=Vector((s_*.86*r1,c_*1.05*(1+al*.82*min(1,k*1.25)),dz))
            vs.append(p)
    for j in range(V-1):
        for i in range(U): fs.append((j*U+i,(j+1)*U+i,(j+1)*U+(i+1)%U,j*U+(i+1)%U))
    me=bpy.data.meshes.new('casco'); me.from_pydata(vs,[],fs); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); me.shade_smooth(); return me
_mc=None
def casco(nombre,color='#F3B111',esc=1.):
    global _mc
    if _mc is None: _mc=malla_casco()
    me=_mc.copy(); me.materials.append(simple('plastico'+nombre,lin(color),.24,0,.65,.5)); o=bpy.data.objects.new(nombre,me); col(o); o.scale=(esc,)*3
    s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.035; s.offset=-1
    return o
# ---------- Alex ----------
def alex(nombre,cual='A',alto=14.,luz=.9,recibe=.35):
    """relieve de Alex; la textura se cambia fotograma a fotograma con pon_alex()"""
    P=np.load(S+f'/alex/prof{cual}.npy'); hh,ww=P.shape; k=alto/hh; nx=170; ny=int(nx*hh/ww); vs=[];fs=[];uv=[]
    for j in range(ny+1):
        for i in range(nx+1):
            x=i/nx*(ww-1); y=j/ny*(hh-1); z=P[int(y),int(x)]*k*.62
            vs.append(((x-ww/2)*k,-z,(hh-y)*k)); uv.append((i/nx,1-j/ny))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; fs.append((a+nx+1,a+nx+2,a+1,a))
    me=bpy.data.meshes.new(nombre); me.from_pydata(vs,[],fs); l=me.uv_layers.new(name='UV')
    for lo in me.loops: l.data[lo.index].uv=uv[lo.vertex_index]
    me.shade_smooth(); m,t,N,L=nodos('m'+nombre); N.remove(N['Principled BSDF']); out=N['Material Output']
    im=N.new('ShaderNodeTexImage'); im.name='tex'; im.interpolation='Cubic'; im.extension='CLIP'
    em=N.new('ShaderNodeEmission'); em.name='emi'; em.inputs[1].default_value=luz; df=N.new('ShaderNodeBsdfDiffuse'); tr=N.new('ShaderNodeBsdfTransparent')
    es=N.new('ShaderNodeMix'); es.data_type='RGBA'; es.blend_type='MULTIPLY'; es.inputs['Factor'].default_value=1; es.inputs[7].default_value=(recibe,)*3+(1,); L.new(im.outputs[0],es.inputs[6]); L.new(es.outputs[2],df.inputs[0])
    ad=N.new('ShaderNodeAddShader'); L.new(im.outputs[0],em.inputs[0]); L.new(em.outputs[0],ad.inputs[0]); L.new(df.outputs[0],ad.inputs[1])
    mx=N.new('ShaderNodeMixShader'); L.new(im.outputs[1],mx.inputs[0]); L.new(tr.outputs[0],mx.inputs[1]); L.new(ad.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],out.inputs['Surface'])
    me.materials.append(m); o=bpy.data.objects.new(nombre,me); col(o); o.visible_shadow=False; o.visible_diffuse=False; o['cual']=cual; return o
_im={}
def pon_alex(o,ruta):
    n=o.data.materials[0].node_tree.nodes['tex']
    if n.image is None or o.name not in _im:
        _im[o.name]=bpy.data.images.load(ruta); n.image=_im[o.name]
    else: n.image.filepath=ruta; n.image.reload()
# ---------- plató ----------
def fondo(n='fondo',c1='#17171A',c2='#0A0A0B',brillo='#F3B111',fb=.10,cx=0.,cz=.12,rad=.55,y=16.,ancho=90.,alto=50.,zc=8.):
    """telón con degradado propio (no necesita luz): c1 centro, c2 borde, y un halo de color"""
    me=bpy.data.meshes.new(n); a,h=ancho/2,alto/2; me.from_pydata([(-a,0,-h),(a,0,-h),(a,0,h),(-a,0,h)],[],[(0,1,2,3)]); o=bpy.data.objects.new(n,me); col(o); o.location=(0,y,zc)
    m,t,N,L=nodos(n); N.remove(N['Principled BSDF']); tc=N.new('ShaderNodeTexCoord'); 
    def rad_(cx,cz,r,name):
        mp=N.new('ShaderNodeMapping'); mp.name=name; mp.vector_type='POINT'; mp.inputs['Location'].default_value=(-cx*a,0,-cz*h); mp.inputs['Scale'].default_value=(1,1,1)
        L.new(tc.outputs['Object'],mp.inputs[0]); le=N.new('ShaderNodeVectorMath'); le.operation='LENGTH'; L.new(mp.outputs[0],le.inputs[0]); mr=N.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHERSTEP'; mr.inputs['From Max'].default_value=r*a; mr.inputs['To Min'].default_value=1; mr.inputs['To Max'].default_value=0; mr.name=name+'r'; L.new(le.outputs['Value'],mr.inputs[0]); return mr
    g=rad_(0,.1,1.05,'base'); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.name='colores'; mx.inputs[6].default_value=lin(c2); mx.inputs[7].default_value=lin(c1); L.new(g.outputs[0],mx.inputs[0])
    hl=rad_(cx,cz,rad,'halo'); ad=N.new('ShaderNodeMix'); ad.data_type='RGBA'; ad.blend_type='ADD'; ad.clamp_result=False; f=N.new('ShaderNodeMath'); f.operation='MULTIPLY'; f.name='fuerza'; f.inputs[1].default_value=fb; L.new(hl.outputs[0],f.inputs[0]); L.new(f.outputs[0],ad.inputs[0]); L.new(mx.outputs[2],ad.inputs[6]); ad.inputs[7].default_value=lin(brillo); ad.name='suma'
    em=N.new('ShaderNodeEmission'); em.name='emi'; L.new(ad.outputs[2],em.inputs[0]); L.new(em.outputs[0],N['Material Output'].inputs['Surface']); me.materials.append(m); return o
def mesa(c='#121214',rug=.42,x=46.,y0=-9.,y1=4.2,g=.7,espec=.45):
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.name='mesa'; o.scale=(x,y1-y0,g); o.location=(0,(y0+y1)/2,-g/2); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL'); b.width=.16; b.segments=4; o.data.shade_smooth(); m=simple('mesa',lin(c),rug,0,0,espec); o.data.materials.append(m); return o
def luz(n,loc,mira,tam,e,c=(1,1,1),dif=1.):
    l=bpy.data.lights.new(n,'AREA'); l.shape='RECTANGLE'; l.size,l.size_y=tam; l.energy=e; l.color=c[:3]; o=bpy.data.objects.new(n,l); col(o); o.location=loc; o.rotation_euler=(Vector(mira)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
def mundo(c='#101012',f=1.):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=lin(c); b.inputs[1].default_value=f; return b
def camara(loc=(0,-28,6),mira=(0,0,4),lente=50,f=2.8,foco=None):
    c=bpy.data.cameras.new('cam'); c.lens=lente; o=bpy.data.objects.new('cam',c); col(o); bpy.context.scene.camera=o; pon_cam(o,loc,mira,foco); c.dof.use_dof=f is not None
    if f: c.dof.aperture_fstop=f
    return o
def pon_cam(o,loc,mira,foco=None,giro=0.):
    o.location=loc; d=Vector(mira)-Vector(loc); q=d.to_track_quat('-Z','Y'); o.rotation_mode='QUATERNION'; o.rotation_quaternion=q@Quaternion((0,0,1),giro); o.data.dof.focus_distance=(foco if foco else d.length)
def plato_oscuro(halo=.032,mesa_c='#0B0B0C'):
    mundo('#56565A',.34); f=fondo(c1='#1B1B1D',c2='#080809',brillo='#F09A2C',fb=halo,cx=.0,cz=.05,rad=.40); m=mesa(mesa_c,.5,espec=.34)
    luz('principal',(-10,-15,12),(0,0,2.6),(8,8),3000,(1,.955,.885)); luz('contra',(14,8,8.5),(0,0,2.5),(2.5,9),1900,(1,.62,.22)); luz('contra2',(-15,7,8),(0,0,2.8),(2.5,8),800,(1,.80,.55)); return f,m
def plato_claro(c1='#FFFDF8',c2='#E3D8C2',mesa_c='#EFE8DA',halo=.30):
    mundo('#FFF9EF',.75); f=fondo(c1=c1,c2=c2,fb=halo,cx=.25,cz=.2,rad=.8); m=mesa(mesa_c,.55,espec=.3)
    luz('principal',(-10,-13,16),(0,0,2),(9,9),1900,(1,.97,.92)); luz('contra',(13,8,10),(0,0,3),(4,9),1100,(1,.83,.52)); luz('cenital',(0,-3,18),(0,0,0),(18,9),700,(1,.99,.97)); return f,m
def foto(ruta,f=None):
    sc=bpy.context.scene
    if f is not None: sc.frame_set(f)
    sc.render.filepath=ruta; a=time.time(); bpy.ops.render.render(write_still=True); return time.time()-a

# ---------- disposiciones de las 44 piedras ----------
FPS=25
def muro():
    return [((( c-5)*W+(W/2 if r%2 else 0)-W/4,0,H/2+r*H),0.) for r in range(4) for c in range(11)]
YF,YB,XS=-1.86,1.86,3.04
def casa():
    L=[]; X=[-2.8,-1.4,0,1.4,2.8]
    for k in range(3):
        z=H/2+k*H
        for j,x in enumerate(X):
            if not((j==1 and k<2) or (j==3 and k==1)): L.append(((x,YF,z),0.))
        for x in(-XS,XS):
            for y in(-.7,.7): L.append(((x,y,z),math.pi/2))
        for j,x in enumerate(X):
            if j!=2: L.append(((x,YB,z),math.pi))
    for y in(YF,YB):
        for x in(-1.4,0,1.4): L.append(((x,y,H/2+3*H),0.))
    for y in(YF,YB): L.append(((0,y,H/2+4*H),0.))
    return L
PEND=math.atan2(1.1,1.4)     # pendiente del tejado: apoya justo en las esquinas del hastial
def tejas(n=4,vuelo=.55,g=.11,extra=.0):
    """tejado con barras doradas como las del emblema: malla por barra en su sitio (se anima cada objeto)"""
    m=mat_oro(); obs=[]; larg=2*2.32+2*vuelo; an=larg/n-g; sl=3.5/math.cos(PEND)+.75
    for lado in(-1,1):
        for i in range(n):
            y=-larg/2+(i+.5)*larg/n; vs=[];fs=[]; nu,nv=26,8
            for a in range(nu+1):
                for b in range(nv+1):
                    u=a/nu*sl; v=(b/nv-.5)*an
                    # extremos curvos, como el emblema
                    corr=.34*math.exp(-((sl-u)/.55))*(v/an+.5)+.34*math.exp(-(u/.55))*(.5-v/an)
                    uu=u-corr if u>sl/2 else u+corr
                    alz=.20*max(0,(uu-(sl-.75))/.75)**2     # el alero se levanta
                    x=lado*(uu*math.cos(PEND)); z=-uu*math.sin(PEND)+alz; vs.append((x,v,z))
            for a in range(nu):
                for b in range(nv):
                    q=(a*(nv+1)+b,a*(nv+1)+b+1,(a+1)*(nv+1)+b+1,(a+1)*(nv+1)+b); fs.append(q if lado<0 else q[::-1])
            me=bpy.data.meshes.new('teja'); me.from_pydata(vs,[],fs); me.shade_smooth(); me.materials.append(m); o=bpy.data.objects.new(f'teja{lado}{i}',me); col(o); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.15; s.offset=1; b=o.modifiers.new('b','BEVEL'); b.width=.045; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=math.radians(50)
            o['base']=(0.,y,6.05+.06); obs.append(o)
    return obs
_mo=None
def mat_oro():
    global _mo
    try:
        if _mo and _mo.name: return _mo
    except ReferenceError: pass
    _mo=simple('oro',lin('#F3B111'),.26,.0,.8,.55); return _mo
def hueco_luz(puerta=True,hoja=False):
    """luz cálida dentro de la casa: puerta y ventana encendidas (se regula con enc())"""
    obs=[]; m,t,N,L=nodos('hogar'); N.remove(N['Principled BSDF']); e=N.new('ShaderNodeEmission'); e.name='emi'; tc=N.new('ShaderNodeTexCoord'); g=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],g.inputs[0]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=lin('#FFA437'); r.color_ramp.elements[1].color=lin('#FFDF9E'); L.new(g.outputs['Z'],r.inputs[0]); L.new(r.outputs[0],e.inputs[0]); L.new(e.outputs[0],N['Material Output'].inputs['Surface'])
    for x,z0,z1 in((-1.4,0,2.2),(1.4,1.1,2.2)):
        me=bpy.data.meshes.new('h'); a=.72; me.from_pydata([(x-a,YF+.12,z0),(x+a,YF+.12,z0),(x+a,YF+.12,z1),(x-a,YF+.12,z1)],[],[(0,1,2,3)]); me.materials.append(m); o=bpy.data.objects.new('hogar',me); col(o); obs.append(o)
    mad=simple('madera',lin('#2A1C12'),.55)
    for dx,dz,sx,sz in((0,1.65,.07,1.1),(0,1.65,1.4,.07)):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(1.4+dx,YF-.02,dz)); o=bpy.context.object; o.scale=(sx,.07,sz); o.data.materials.append(mad); obs.append(o)
    l=luz('salida',(-1.4,YF-.25,1.5),(-1.6,-7,0),(1.2,1.8),0,(1,.66,.28)); l2=luz('salida2',(1.4,YF-.25,1.7),(1.8,-7,0),(1.2,.9),0,(1,.66,.28))
    def enc(f): e.inputs[1].default_value=.02+1.75*f; l.data.energy=240*f; l2.data.energy=100*f
    enc(0); return obs,enc
# ---------- animación ----------
def arco(p,q,t,alto): return (mezcla(p[0],q[0],t),mezcla(p[1],q[1],t),mezcla(p[2],q[2],t)+alto*4*t*(1-t))
class Anim:
    """guarda por objeto una función del tiempo -> (pos, euler, escala) y la convierte en fotogramas clave (para tener desenfoque de movimiento)"""
    def __init__(s): s.f={}; s.libre=[]
    def pon(s,o,fn): s.f[o.name]=(o,fn)
    def cada(s,fn): s.libre.append(fn)
    def claves(s,f0,f1):
        for o,fn in s.f.values():
            o.rotation_mode='QUATERNION'; ant=None; q0=None; salt=None
            def clave(r,f):
                nonlocal q0
                p,e,sc=(tuple(r)+(1.,))[:3] if len(r)<3 else r
                q=e.copy() if isinstance(e,Quaternion) else Euler(e).to_quaternion()
                if q0 is not None and q0.dot(q)<0: q.negate()
                q0=q; o.location=p; o.rotation_quaternion=q; o.scale=(sc,)*3 if isinstance(sc,(int,float)) else sc
                for k in('location','rotation_quaternion','scale'): o.keyframe_insert(k,frame=f)
            for f in range(f0-1,f1+2):
                r=fn(f/FPS)
                if r==ant and f<f1+1: salt=f; continue
                if salt is not None: clave(ant,salt); salt=None
                clave(r,f); ant=r
            for c in curvas(o):
                for k in c.keyframe_points: k.interpolation='LINEAR'
    def en(s,t):
        for fn in s.libre: fn(t)
def curvas(o):
    a=o.animation_data.action
    try: return list(a.fcurves)
    except AttributeError:
        r=[]
        for la in a.layers:
            for st in la.strips:
                for cb in st.channelbags: r+=list(cb.fcurves)
        return r
def rueda(an,t0,t1,salida,alexes=(),paso=1,solo=None):
    """pinta los fotogramas [t0,t1) del vídeo; alexes: [(objeto, marioneta, función t->pose)]"""
    from PIL import Image
    sc=bpy.context.scene; f0,f1=round(t0*FPS),round(t1*FPS); an.claves(f0,f1); os.makedirs(salida,exist_ok=True); lista=solo if solo else range(f0,f1,paso); tt=time.time(); n=0
    for f in lista:
        r=f'{salida}/{f:05d}.jpg'
        if os.path.exists(r) and not os.environ.get('REHACER'): continue
        t=f/FPS; sc.frame_set(f); an.en(t)
        for o,m,fn in alexes:
            im=m.pose(**fn(t)); q=f'{S}/3d/t/{o.name}_{os.getpid()}_{f%2}.png'; Image.fromarray((im*255).astype('uint8')).save(q,compress_level=1); pon_alex(o,q)
        foto(r); n+=1
    print('hechos',n,'en',round(time.time()-tt,1),'s')
def parpadeos(t,ts,d=.17):
    v=0.
    for a in ts:
        x=(t-a)/d
        if 0<=x<=1: v=max(v,math.sin(math.pi*x)**.7)
    return v
