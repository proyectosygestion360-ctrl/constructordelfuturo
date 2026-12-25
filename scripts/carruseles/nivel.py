# nivel.py salida.png grados burbuja [ancho] [muestras] : una regla de nivel de verdad, inclinada los grados que se pidan (positivo = lado izquierdo arriba)
import bpy,sys,math
from mathutils import Vector
a=sys.argv[1:]; OUT,GR,BU=a[0],float(a[1]),float(a[2]); AN=int(a[3]) if len(a)>3 else 540; MU=int(a[4]) if len(a)>4 else 48; DZ=float(a[5]) if len(a)>5 else 0.
bpy.ops.wm.read_factory_settings(use_empty=True); C=bpy.context; S=C.scene; D=bpy.data
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=MU; S.cycles.use_denoising=True; S.cycles.max_bounces=14; S.cycles.transmission_bounces=14; S.cycles.sample_clamp_indirect=6; S.render.threads_mode='FIXED'; S.render.threads=4
S.render.resolution_x=AN; S.render.resolution_y=int(AN*1.25); S.render.image_settings.file_format='PNG'; S.render.image_settings.color_depth='16'; S.view_settings.view_transform='Standard'; S.view_settings.look='None'
def mat(n,col,r=.5,met=0,**k):
    m=D.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=met
    for q,v in k.items(): b.inputs[q.replace('_',' ')].default_value=v
    return m,b
def malla(n,v,c,m):
    e=D.meshes.new(n); e.from_pydata(v,[],c); e.update(); o=D.objects.new(n,e); C.collection.objects.link(o); e.materials.append(m); return o
def bisel(o,w,s=3): q=o.modifiers.new('b','BEVEL'); q.width=w; q.segments=s; q.limit_method='ANGLE'; q.angle_limit=math.radians(25); o.data.shade_smooth(); w2=o.modifiers.new('n','WEIGHTED_NORMAL'); w2.keep_sharp=True
P=D.objects.new('eje',None); C.collection.objects.link(P)
# ─ la regla: perfil de aluminio pintado, con dos alas y el alma hundida
am,b=mat('amarillo',(.90,.425,.006),.30,0,Coat_Weight=.45,Coat_Roughness=.10)
nt=am.node_tree; tx=nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value=260; tx.inputs['Detail'].default_value=3; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.045; bp.inputs['Distance'].default_value=.01; nt.links.new(tx.outputs['Fac'] if 'Fac' in tx.outputs else tx.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
pf=[(-.12,-.30),(-.12,-.196),(-.104,-.180),(-.104,.150),(-.12,.166),(-.12,.30),(.12,.30),(.12,-.30)]; L=4.2; n=len(pf)
v=[(-L,y,z) for y,z in pf]+[(L,y,z) for y,z in pf]; c=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
regla=malla('regla',v,c,am); bpy.context.view_layer.objects.active=regla
def caja(n,w,h,y0,y1,r,m,z=0,s=8): # rectángulo de esquinas redondas
    p=[]
    for cx,cz,g in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)): p+=[(cx+r*math.cos(math.radians(g+90*i/s)),cz+r*math.sin(math.radians(g+90*i/s))) for i in range(s+1)]
    k=len(p); return malla(n,[(x,y0,q+z) for x,q in p]+[(x,y1,q+z) for x,q in p],[tuple(range(k)),tuple(range(k,2*k))[::-1]]+[(i,i+k,(i+1)%k+k,(i+1)%k) for i in range(k)],m)
ng,_=mat('negro',(.012,.013,.015),.42,0,Coat_Weight=.15); bl,bb=mat('fondo',(.92,.94,.90),.7); bb.inputs['Emission Color'].default_value=(.95,1,.86,1); bb.inputs['Emission Strength'].default_value=.55
ZV=.045
def resta(o,q): m=o.modifiers.new('r','BOOLEAN'); m.operation='DIFFERENCE'; m.object=q; m.solver='EXACT'; q.hide_render=True; q.display_type='WIRE'
hr=caja('hueco_regla',.900,.402,-.3,.3,.075,ng,ZV); resta(regla,hr); bisel(regla,.010,4)
marco=caja('marco',.884,.386,-.134,.10,.068,ng,ZV); hv=caja('hueco_marco',.690,.212,-.3,.055,.050,ng,ZV); resta(marco,hv); bisel(marco,.013,4)
fd=caja('luzfondo',.72,.24,.050,.058,.03,bl,ZV)
# ─ el tubo: líquido con la burbuja vaciada dentro, y sus dos rayas
R=.088; LT=.325
lq,_=mat('liquido',(1,1,1),.0,0,IOR=1.36,Transmission_Weight=1.)
_n=lq.node_tree; va=_n.nodes.new('ShaderNodeVolumeAbsorption'); va.inputs['Color'].default_value=(.80,.985,.02,1); va.inputs['Density'].default_value=13; _n.links.new(va.outputs[0],[q for q in _n.nodes if q.type=='OUTPUT_MATERIAL'][0].inputs['Volume'])
bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=R,depth=LT*2,location=(0,-.035,ZV),rotation=(0,math.pi/2,0)); tubo=C.object; tubo.data.materials.append(lq); bpy.ops.object.transform_apply(rotation=True,location=True); bpy.ops.object.shade_auto_smooth(angle=.6)
bx=max(-(LT-.128),min(LT-.128,BU*.105)); bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=1,location=(bx,-.035,ZV+.0365)); bu=C.object; bu.scale=(.116,.062,.0475); bpy.ops.object.transform_apply(location=True,scale=True,rotation=True); bpy.ops.object.shade_smooth(); resta(tubo,bu)
for x in(-.140,.140):
    bpy.ops.mesh.primitive_torus_add(major_radius=R+.0012,minor_radius=.0052,major_segments=96,minor_segments=12,location=(x,-.035,ZV),rotation=(0,math.pi/2,0)); C.object.data.materials.append(ng)
for x in(-LT-.012,LT+.012): bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=R+.010,depth=.030,location=(x,-.035,ZV),rotation=(0,math.pi/2,0)); C.object.data.materials.append(ng)
for o in list(C.collection.objects):
    if o is not P: o.parent=P
P.rotation_euler=(0,math.radians(GR),0)
# ─ pared verde
vd,b=mat('pared',(.070,.232,.116),.82); nt=vd.node_tree; t1=nt.nodes.new('ShaderNodeTexNoise'); t1.inputs['Scale'].default_value=2.3; t1.inputs['Detail'].default_value=9; t2=nt.nodes.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value=38; t2.inputs['Detail'].default_value=5; rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.30; rp.color_ramp.elements[0].color=(.055,.196,.096,1); rp.color_ramp.elements[1].position=.72; rp.color_ramp.elements[1].color=(.082,.262,.134,1); f=lambda t:t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0]
nt.links.new(f(t1),rp.inputs[0]); nt.links.new(rp.outputs[0],b.inputs['Base Color']); bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.10; bp.inputs['Distance'].default_value=.02; nt.links.new(f(t2),bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
malla('pared',[(-9,.62,-7),(9,.62,-7),(9,.62,7),(-9,.62,7)],[(0,1,2,3)],vd)
# ─ luces
def area(n,p,q,sx,sy,e,col=(1,1,1)): l=D.lights.new(n,'AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=col; o=D.objects.new(n,l); C.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
area('clave',(2.9,-2.7,4.0),(0,0,.1),1.3,1.3,430,(1,.955,.88)); area('relleno',(-3.4,-4.2,.6),(0,0,0),2.6,2.6,34,(.80,.93,1)); area('filo',(-1.6,-.2,3.6),(0,0,.2),2.6,.35,60,(1,.97,.9)); area('bajo',(0,-3.0,-3.2),(0,0,-.2),4,1.2,24,(.75,1,.85))
w=D.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.62,.60,1); w.node_tree.nodes['Background'].inputs[1].default_value=.16
cd=D.cameras.new('c'); cd.lens=85; cd.sensor_width=36; cam=D.objects.new('c',cd); C.collection.objects.link(cam); S.camera=cam; q=Vector((0,0,.555+DZ)); cam.location=Vector((0,-5.05,1.02+DZ)); cam.rotation_euler=(q-cam.location).to_track_quat('-Z','Y').to_euler()
cd.dof.use_dof=True; cd.dof.focus_distance=(cam.location-Vector((0,-.12,.05))).length; cd.dof.aperture_fstop=5.6
S.render.filepath=OUT; bpy.ops.render.render(write_still=True)
