import sys,os; sys.path.insert(0,'TRABAJO/3d')
from lib import *; import lib, marioneta
SAL=os.environ.get('SAL',S+'/corp/f3d'); PREV=os.environ.get('PREV')
rnd=random.Random(5)
def arranca(oscuro=True,**k):
    vacia(); w,h,s=(480,270,3) if PREV else (1280,720,int(os.environ.get('SPP','6'))); sc=motor(w,h,s,FPS,.05,mb=not PREV); sc.cycles.diffuse_bounces=1; sc.cycles.max_bounces=3
    return (plato_oscuro if oscuro else plato_claro)(**k)
def temblor(t,golpes,a=.10):
    x=z=0.
    for g,f in golpes:
        d=t-g
        if 0<=d<.7: e=math.exp(-d*8)*f*a; x+=e*math.sin(d*71+g); z+=e*math.sin(d*93+g*2)
    return x,z
# ---------------------------------------------------------------- A · gancho: muro -> casa
def plA():
    arranca(); an=Anim(); M,C=muro(),casa()
    orden=sorted(range(44),key=lambda i:(i//11,abs(i%11-5)+.01*(i%11)))       # cae fila a fila, del centro afuera
    cae={i:(.50 if n==0 else .95+2.05*((n-1)/42)**.80) for n,i in enumerate(orden)}
    # a cada piedra del muro le toca una de la casa: las de abajo primero
    des=sorted(range(44),key=lambda i:(round(C[i][0][2],1),C[i][0][0])); ori=sorted(range(44),key=lambda i:(M[i][0][2],M[i][0][0])); par=dict(zip(ori,des))
    # salto: de arriba a abajo se deshace el muro, de abajo arriba se levanta la casa
    sal={}
    for i in range(44): k=C[par[i]][0][2]; sal[i]=4.0+.86*(k/5.)+.10*rnd.random()
    for i in range(44):
        o=piedra(f's{i}',i*7); p,rz=M[i]; q,rz2=C[par[i]]; g=(rnd.uniform(-.6,.6),rnd.uniform(-.5,.5),rnd.uniform(-.5,.5)); vu=rnd.choice([-1,1]); al=rnd.uniform(1.6,3.8)
        def fn(t,i=i,p=p,q=q,rz=rz,rz2=rz2,g=g,vu=vu,al=al):
            d=cae[i]; c=.34
            if t<d-c: return ((p[0],p[1],p[2]+13),(0,0,0),1.)
            if t<d: x=(t-(d-c))/c; return ((p[0],p[1],p[2]+11*(1-x*x)),(g[0]*(1-x),g[1]*(1-x),g[2]*(1-x)),1.)
            if t<sal[i]: e=t-d; b=.07*abs(math.sin(e*19))*math.exp(-e*13); return ((p[0],p[1],p[2]+b),(0,0,rz),1.)
            x=min(1,(t-sal[i])/.66); y=ida(x,2.4); r=vu*math.pi*2*y
            if x<1: return (arco(p,q,y,al),(r*.5 if abs(vu) else 0,0,mezcla(rz,rz2,y)+(r*.5 if vu>0 else 0)) if x<1 else (0,0,rz2),1.)
            e=t-sal[i]-.66; return ((q[0],q[1],q[2]+.05*abs(math.sin(e*21))*math.exp(-e*14)),(0,0,rz2),1.)
        an.pon(o,fn)
    hg,enc=hueco_luz()
    for o in hg: an.pon(o,lambda t,o=o,l=tuple(o.location),s=tuple(o.scale):(l,(0,0,0),s if t>5.45 else (.0001,)*3))
    an.cada(lambda t:enc(0 if t<5.96 else (.55 if t<6.02 else .2 if t<6.08 else suave(6.06,6.4,t))))
    for n,o in enumerate(tejas()):
        b=tuple(o['base']); d=5.28+.03*n
        an.pon(o,lambda t,b=b,d=d,n=n:((b[0]+(1-fuera((t-d)/.5))*(-6 if n<4 else 6),b[1],b[2]+(1-fuera((t-d)/.5,2.2))*9),(0,(1-fuera((t-d)/.5))*(.9 if n<4 else -.9),0),1. if t>d else .0001))
    c1=casco('c1','#F3B111',.95); c2=casco('c2','#F2F1EE',.95)
    for o,x,g in((c1,-8.9,.7),(c2,8.9,-.7)):
        def fc(t,x=x,g=g):
            v=suave(2.0,2.35,t); z=.12+(1-v)*6 if t<2.35 else .12+.10*abs(math.sin((t-2.35)*16))*math.exp(-(t-2.35)*7)
            a0=4.5 if x<0 else 4.62; m=suave(a0,a0+.95,t); h=abs(math.sin(m*math.pi*2))*.8*(0<m<1); fx,fy=(-4.7,-4.1) if x<0 else (-2.1,-4.9)
            return ((mezcla(x,fx,m),mezcla(-1.2,fy,m),z+h),(0,0,mezcla(g,.55 if x<0 else -.75,m)),1.)
        an.pon(o,fc)
    cam=camara((0,-9,1.6),(0,0,.7),44,1.1); golpes=[(.50,1.6)]+[(cae[i],.18) for i in orden[1:]]+[(3.0,.8),(5.95,.6)]
    def cm(t):
        a=suave(.55,3.1,t); b=suave(3.7,5.7,t); e=suave(5.6,8.6,t)
        r=mezcla(mezcla(8.2,25.5,a),22.5,b)-1.3*e; az=mezcla(0,math.radians(-27),b)-.05*e; h=mezcla(mezcla(1.5,5.2,a),7.6,b); mz=mezcla(mezcla(.75,2.6,a),2.55,b); mx=mezcla(0,-4.0,b)
        x,z=temblor(t,golpes); return ((mx*.55+r*math.sin(az)+x,-r*math.cos(az),h+z),(mx+x*.6,0,mz+z*.6))
    an.pon(cam,lambda t:cam_tr(*cm(t))); an.cada(lambda t:setattr(cam.data.dof,'focus_distance',(Vector(cm(t)[0])-Vector((0,-1.5,2))).length))
    return an,0.,8.24,[]
def cam_tr(p,m,g=0.): return (p,(Vector(m)-Vector(p)).to_track_quat('-Z','Y')@Quaternion((0,0,1),g),1.)
# ---------------------------------------------------------------- utilidades de actuación
def pista(t,pts):
    if t<=pts[0][0]: return pts[0][1]
    for (a,x),(b,y) in zip(pts,pts[1:]):
        if t<=b: return mezcla(x,y,suave(a,b,t))
    return pts[-1][1]
def vida(t,guinos=(),**p):
    b=dict(resp=math.sin(t*1.75),giro=1.3*math.sin(t*.83+.4),ladeo=.7*math.sin(t*.61+1.1),cabeceo=.6*math.sin(t*.97),cuerpo=.8*math.sin(t*.53))
    for k,v in p.items(): b[k]=b.get(k,0)+(pista(t,v) if isinstance(v,(list,tuple)) else v)
    b['parp']=max(b.get('parp',0),parpadeos(t,guinos)); return b
def grupo(nombre,loc=(0,0,0),rz=0.,esc=1.):
    e=bpy.data.objects.new(nombre,None); col(e); e.location=loc; e.rotation_euler=(0,0,rz); e.scale=(esc,)*3; return e
def simula(nombre,obs,vel,cuadros=60,fps=50,g=11.,friccion=.75,suelo=True):
    """deja caer un montón de piezas de verdad (choques y peso) y guarda dónde está cada una en cada instante"""
    f=S+f'/3d/sim/{nombre}.npy'
    if os.path.exists(f) and not os.environ.get('RESIM'): return np.load(f)
    sc=bpy.context.scene; ff=sc.render.fps; sc.render.fps=fps; bpy.ops.rigidbody.world_add(); w=sc.rigidbody_world; w.substeps_per_frame=12; w.solver_iterations=30; w.point_cache.frame_start=1; w.point_cache.frame_end=cuadros+10; sc.gravity=(0,0,-g)
    if w.collection is None: w.collection=bpy.data.collections.new('rb')
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,-1)); s=bpy.context.object; s.scale=(80,80,2); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); bpy.ops.rigidbody.object_add(); s.rigid_body.type='PASSIVE'; s.rigid_body.friction=.9; s.rigid_body.collision_shape='BOX'
    for o,v in zip(obs,vel):
        o.scale=(.955,.955,.985); bpy.context.view_layer.update(); bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(); r=o.rigid_body; r.type='ACTIVE'; r.collision_shape='CONVEX_HULL'; r.friction=friccion; r.restitution=.05; r.mass=1.; r.use_margin=True; r.collision_margin=.01; r.linear_damping=.02; r.angular_damping=.08
        p=Vector(o.location); q=o.rotation_euler.copy()
        r.kinematic=True; r.keyframe_insert('kinematic',frame=1)
        for k in(1,2,3): o.location=p+Vector(v[:3])*((k-1)/fps); o.rotation_euler=(q.x+v[3]*(k-1)/fps,q.y+v[4]*(k-1)/fps,q.z); o.keyframe_insert('location',frame=k); o.keyframe_insert('rotation_euler',frame=k)
        r.kinematic=False; r.keyframe_insert('kinematic',frame=4)
    R=[]
    for k in range(1,cuadros+1):
        sc.frame_set(k); dg=bpy.context.evaluated_depsgraph_get(); fr=[]
        for o in obs: m=o.evaluated_get(dg).matrix_world; l=m.to_translation(); q=m.to_quaternion(); fr.append([*l,*q])
        R.append(fr)
    for o in obs: o.animation_data_clear(); o.scale=(1,1,1)
    bpy.ops.rigidbody.world_remove(); bpy.data.objects.remove(s); sc.render.fps=ff; R=np.array(R,np.float32); np.save(f,R); print('simulado',R.shape); return R
def de_sim(R,i,tau,fps=50):
    x=max(0,min(len(R)-1.001,tau*fps)); a=int(x); u=x-a; p=R[a,i]*(1-u)+R[a+1,i]*u; q=Quaternion(R[a,i,3:].tolist()).slerp(Quaternion(R[a+1,i,3:].tolist()),u); return (tuple(float(v) for v in p[:3]),q,1.)
OJOS=(-.39,.23)      # para que las dos poses de Alex tengan los ojos en el mismo sitio
def pon_a(x,y,z,alto=12.): # pose con el casco en la mano
    o=alex('alexA','A',alto); o.location=(x-OJOS[0]*0,y,z); return o
def pon_b(x,y,z,alto=12.):
    k=alto/12.6; o=alex('alexB','B',12.27*k); o.location=(x-.62*k,y,z+.66*k); return o
# ---------------------------------------------------------------- B · el inicio: peón, reformas, casas; se cae y se levanta dos veces
def plB():
    arranca(False); an=Anim(); C=casa(); G=grupo('g',(5.0,.4,0),math.radians(14),.80); T0=8.24
    bas=[None]*44; ped=[]
    for i in range(44):
        o=piedra(f's{i}',i*7+3); o.location=C[i][0]; o.rotation_euler=(0,0,C[i][1]); ped.append(o)
    # tejado de teja de barro (el dorado es del club) y su peso en la caída
    tj=tejas(); barro=simple('barro',lin('#B4583A'),.7)
    for o in tj: o.data.materials[0]=barro; b=o['base']; o.location=(b[0],b[1],b[2]+.16)
    bpy.context.view_layer.update()
    def v(o):
        l=o.location; r=random.Random(o.name); return (math.copysign(1,l.x or .1)*(1.05-.10*l.z)*(.5+.6*r.random()),math.copysign(1,l.y or .1)*(.95-.09*l.z)*(.5+.6*r.random()),0,r.uniform(-.6,.6),r.uniform(-.6,.6))
    R=simula('casaB',ped+tj,[v(o) for o in ped]+[(*v(o)[:2],0,0,0) for o in tj],100)
    for o in ped+tj: o.parent=G
    # tiempo dentro de la simulación: cae, casi sube, cae del todo, se levanta
    tau=lambda t: pista(t,[(18.95,0),(18.951,0)]) if t<18.95 else ((t-18.95)*1.25 if t<19.45 else (.625*(1-ida((t-19.45)/.42,2.2)) if t<19.87 else ((t-19.87)*1.35 if t<20.85 else max(0,1.32*(1-ida((t-20.85)/1.5,2.6))))))
    # las seis primeras hacen un murete; luego se levanta la casa
    tmp=[((-4.4+1.4*(k%3),-2.5,H/2+H*(k//3)),0.) for k in range(6)]; ord6=[1,0,2,4,3,5]; cae6={1:9.0,0:10.92,2:11.05,4:11.2,3:11.32,5:11.42}
    idx=sorted(range(44),key=lambda i:(round(C[i][0][2],1),C[i][0][1],C[i][0][0])); seis=dict(zip(idx[:6],range(6))); lleg={i:13.12+1.45*(n/43)**.9 for n,i in enumerate(idx)}
    for i,o in enumerate(ped):
        r=random.Random(i); g=(r.uniform(-.7,.7),r.uniform(-.7,.7),r.uniform(-1.2,1.2)); q,rz=C[i]
        def fn(t,i=i,q=q,rz=rz,g=g,r0=r.uniform(-7,7)):
            if t>=18.95: return de_sim(R,i,tau(t))
            if i in seis:
                k=seis[i]; p=tmp[k][0]; d=cae6[k]
                if t<d-.32: return ((p[0],p[1],p[2]+14),(0,0,0),1.)
                if t<d: x=(t-d+.32)/.32; return ((p[0],p[1],p[2]+12*(1-x*x)),(g[0]*(1-x),g[1]*(1-x),0),1.)
                a=13.05+.07*k
                if t<a: e=t-d; return ((p[0],p[1],p[2]+.08*abs(math.sin(e*19))*math.exp(-e*12)),(0,0,0),1.)
                x=ida((t-a)/.6,2.4); return (arco(p,q,x,1.7),(math.sin(x*math.pi)*g[0],0,rz*x),1.)
            d=lleg[i]
            if t<d-.42: return ((q[0]+r0,q[1]-2,q[2]+16),(0,0,0),1.)
            if t<d: x=(t-d+.42)/.42; return ((q[0]+r0*(1-x)**1.5,q[1]-3*(1-x),q[2]+13*(1-x**1.8)),(g[0]*(1-x),g[1]*(1-x),rz+g[2]*(1-x)),1.)
            e=t-d; return ((q[0],q[1],q[2]+.06*abs(math.sin(e*20))*math.exp(-e*13)),(0,0,rz),1.)
        an.pon(o,fn)
    for n,o in enumerate(tj):
        b=tuple(o['base']); d=14.62+.03*n
        def ft(t,b=b,d=d,n=n):
            if t>=18.95: p,q,s=de_sim(R,44+n,tau(t)); return ((p[0],p[1],p[2]-.16*(1-min(1,tau(t)/.12))),q,s)
            x=fuera((t-d)/.42); return ((b[0]+(1-x)*(-5 if n<4 else 5),b[1],b[2]+(1-x)*9),(0,(1-x)*(.8 if n<4 else -.8),0),1. if t>d else .0001)
        an.pon(o,ft)
    hg,enc=hueco_luz()
    for o in hg:
        l,s=tuple(o.location),tuple(o.scale); o.parent=G; an.pon(o,lambda t,l=l,s=s:(l,(0,0,0),s if 14.9<t<18.93 or t>22.3 else (.0001,)*3))
    for l in [o for o in bpy.data.objects if o.name.startswith('salida')]: l.parent=G
    an.cada(lambda t:enc(.55*suave(15.,15.3,t) if t<18.9 else .55*suave(22.34,22.6,t)))
    # azulejos: la reforma
    az=simple('azulejo',lin('#FFFFFF'),.12,0,.6,.6); osc=simple('azulejo2',lin('#F3B111'),.15,0,.6,.6)
    for a in range(6):
        for b in range(3):
            bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.name=f'az{a}{b}'; o.scale=(.66,.07,.69); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); m=o.modifiers.new('b','BEVEL'); m.width=.03; m.segments=3; o.data.shade_smooth(); o.data.materials.append(osc if (a+b)%5==2 else az); o.parent=G
            p=(-4.4-.7+.35+a*.7,-2.5-D/2-.05,.37+b*.73); d=11.72+.055*(a+b)
            def fa(t,p=p,d=d,a=a,b=b):
                x=rebote((t-d)/.28,1.6) if t>d else 0; s=13.0+.02*(a+b); y=dentro((t-s)/.35,2) if t>s else 0
                return ((p[0],p[1]-y*3-(1-min(1,x))*.6,p[2]+y*5),(y*3,(1-min(1,x))*1.2,y*2),max(.0001,x*(1-y)))
            an.pon(o,fa)
    A_=marioneta.Alex('alex-avatar.webp','mano'); al=pon_a(-5.6,4.9,-2.25,12.1)
    def pa(t): return vida(t,(8.75,12.75,16.3,17.75,20.95),
        mirx=[(8.3,0),(8.7,0),(8.95,5),(10.2,3),(10.5,6),(15.6,6),(15.95,0),(18.7,0),(18.95,6),(20.5,6),(20.8,5),(22.4,5),(22.7,0)],
        miry=[(8.3,0),(8.95,3.5),(12.9,3),(13.2,-1.5),(14.6,-1),(15.95,0),(18.7,0),(19,2),(19.9,3),(20.9,2),(22.2,0)],
        giro=[(8.3,0),(8.95,7),(10.3,6),(15.6,8),(16.0,0),(18.7,0),(18.98,9),(22.3,7),(22.75,0)],
        cabeceo=[(8.4,0),(9.05,5),(12.9,4),(13.4,-2),(15.9,0),(18.9,0),(19.2,4),(19.6,-1),(20.0,7),(20.8,5),(22.2,-2),(22.9,0)],
        ceja=[(8.3,0),(13.2,0),(13.7,5),(15.8,1),(18.9,0),(19.05,8),(19.6,2),(20,-3),(20.9,-2),(22.1,6),(22.9,2)],
        cejain=[(18.9,0),(19.1,7),(20.0,8),(20.9,5),(22.0,0)],
        boca=[(8.3,1),(9,-1),(15.7,2),(16.1,5),(18.8,4),(19.1,-6),(20.6,-6),(22.2,6)],
        parp=[(19.98,0),(20.1,.55),(20.6,.5),(20.9,0)])
    cam=camara((0,-25,6),(0,0,4),44,1.4)
    def cm(t):
        a=suave(9.6,13.6,t); b=suave(15.3,17.6,t); c=suave(18.2,18.95,t); d=suave(20.6,23.2,t)
        r=mezcla(mezcla(mezcla(mezcla(21.5,25.5,a),22.3,b),24.6,c),23.6,d); x=mezcla(mezcla(mezcla(-2.3,-.1,a),-.75,b),.15,c); z=mezcla(mezcla(mezcla(4.85,4.5,a),4.95,b),4.4,c)
        gx,gz=temblor(t,[(9.0,1.2)]+[(cae6[k],.25) for k in cae6 if k!=1]+[(14.95,.5),(19.2,.9),(20.2,1.4),(22.35,.9)]); return ((x*1.15+gx,-r,z+1.75+gz),(x+gx*.6,0,z+gz*.6))
    an.pon(cam,lambda t:cam_tr(*cm(t)))
    def foco(t):
        p=Vector(cm(t)[0]); k=pista(t,[(8.3,1),(9.2,.45),(15.3,.3),(16.2,1),(18.3,1),(18.9,0),(22.2,.2),(22.9,.7)]); cam.data.dof.focus_distance=(p-Vector((mezcla(4.,-5.6,k),mezcla(-1.5,3.6,k),4))).length
    an.cada(foco); return an,8.24,23.24,[(al,A_,pa)]
# ---------------------------------------------------------------- C · cada uno a su lado del muro
def ficha(n,ancho=3.6):
    me=bpy.data.meshes.new(n); a=ancho/2; h=ancho*.18*1.0; me.from_pydata([(-a,0,-h),(a,0,-h),(a,0,h),(-a,0,h)],[],[(0,1,2,3)]); l=me.uv_layers.new(name='UV')
    for lo,uv in zip(l.data,((0,0),(1,0),(1,1),(0,1))): lo.uv=uv
    m,t,N,L=nodos('f'+n); p=N['Principled BSDF']; im=N.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(S+f'/3d/fichas/{n}.png'); L.new(im.outputs[0],p.inputs['Emission Color']); p.inputs['Base Color'].default_value=(0,0,0,1); p.inputs['Emission Strength'].default_value=.90; p.inputs['Roughness'].default_value=.6; p.inputs['Specular IOR Level'].default_value=.12; L.new(im.outputs[1],p.inputs['Alpha']); me.materials.append(m); o=bpy.data.objects.new('ficha_'+n,me); col(o); return o
def plC():
    f,m=arranca(halo=.03); an=Anim(); bpy.data.objects.remove(m); mesa('#0B0B0C',.5,46,-9,11.,espec=.34)
    for o in list(bpy.data.objects):
        if o.name.startswith('principal'): o.location=(-13,-10,12); o.data.energy=3600; o.data.size=5; o.data.size_y=5; o.rotation_euler=(Vector((-3.5,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
        if o.name.startswith('contra') and not o.name.startswith('contra2'): o.data.energy=260
    M=muro()
    for i in range(44):
        o=piedra(f's{i}',i*7+1); p,_=M[i]; o.location=(0,p[0]+1.2,p[2]); o.rotation_euler=(0,0,math.pi/2)
    c1=casco('c1','#F3B111',1.35); c2=casco('c2','#F2F1EE',1.35); no=lambda t:math.sin((t-30.0)*13)*math.exp(-(t-30.0)*1.7)*.42 if t>30 else 0.
    pes=lambda t:pista(t,[(23,0),(28.8,.10),(31.2,.13),(32.0,.30),(33,.27)])
    an.pon(c1,lambda t:((-5.3,-2.6,.12),(0,.03*math.sin(t*2.1),.25+no(t)),(1.35*(1+pes(t)*.35),1.35*(1+pes(t)*.35),1.35*(1-pes(t)+.012*math.sin(t*3)))))
    an.pon(c2,lambda t:((5.3,-2.6,.12+.5*abs(math.sin(suave(33.6,34.1,t)*math.pi))),(pista(t,[(32.9,0),(33.4,-.16),(34.3,-.10)]),.02*math.sin(t*1.7),-.25+pista(t,[(27,0),(27.7,.5),(28.8,-.35),(32.9,-.2),(33.5,.45),(34.6,.25)])),1.35*(1+.012*math.sin(t*2.6))))
    cam=camara((0,-21,11),(0,0,1.6),42,1.8)
    def cm(t):
        a=suave(23.2,28.,t); b=suave(29.1,30.2,t); c=suave(32.35,33.25,t); d=suave(33.4,36.,t)
        x=mezcla(mezcla(0,-3.4,b),4.3,c); return ((x*1.0+mezcla(-1.2,.0,a),mezcla(mezcla(-25.5,-23.6,a),-20.6,b)-.3*c+1.0*d,mezcla(mezcla(12.6,11.0,a),9.6,b)-.5*d),(x,mezcla(0,-.6,b),mezcla(mezcla(3.1,3.6,a),4.05,b)))
    an.pon(cam,lambda t:cam_tr(*cm(t))); an.cada(lambda t:setattr(cam.data.dof,'focus_distance',(Vector(cm(t)[0])-Vector((mezcla(-5,5,suave(32.3,33.2,t)),-2.6,1.5))).length))
    # avisos de trabajo: se amontonan sobre el casco amarillo; uno se rechaza
    ent=[24.0,24.75,25.5,26.25,27.0,27.75]; ns=['t1','t2','t3','t4','t5','t6']
    for k,(d,n) in enumerate(zip(ent,ns)):
        o=ficha(n,4.5); 
        def ff(t,k=k,d=d):
            x=rebote((t-d)/.42,1.3) if t>d else 0.; dx=.16*((k*37)%5-2)
            z=2.55+k*.0+sum(rebote((t-e)/.42,.8)*1.02 if t>e else 0 for e in ent[k+1:])*1.0      # cada aviso nuevo empuja los de antes hacia arriba
            y=-2.9-.05*k; rz=0.; rx=-.38; px=-5.3+dx
            if k==5:
                q=(t-30.35)
                if q>0: w=dentro(q/1.15,2.1); px-=0; return ((px-w*2.2,y-w*3.4,z+1.0*w-w*w*9.5),(rx-w*2.6,w*1.1,w*.8),1.)
            sube=0 if k==5 else 0; baja=suave(30.55,31.1,t)*(1.02 if k<5 else 0)
            z=z-baja-pes(t)*.75
            return ((px,y,z),(rx,.012*math.sin(t*2+k),0),max(.0001,x))
        an.pon(o,ff)
    o=ficha('nada',4.5); an.pon(o,lambda t:((5.3,-2.9,2.75+.05*math.sin(t*1.6)),(-.38,0,0),max(.0001,rebote((t-25.2)/.5,1.)) if t>25.2 else .0001))
    A_=marioneta.Alex('alex-avatar.webp','mano'); al=pon_a(0.,10.4,-2.9,11.2)
    def pa(t): return vida(t,(24.6,27.6,29.4,31.7,34.6),
        giro=[(23.3,0),(24.0,-9),(26.6,-9),(27.1,-8),(27.8,9),(28.9,8),(29.5,-9),(32.4,-9),(33.0,10),(36,9)],
        mirx=[(23.3,0),(23.9,-6),(26.9,-6),(27.7,6),(28.8,6),(29.4,-6),(32.4,-6),(32.9,6)],miry=[(23.3,2),(24,4),(36,4)],
        cabeceo=[(23.3,3),(24,7),(36,7)],ladeo=[(26.9,0),(27.8,1.5),(29.5,-1.5),(33,2)],boca=[(23.3,0),(25,-5),(36,-7)],cejain=[(23.3,0),(26,4),(30.2,4),(30.8,8),(36,7)],ceja=[(23.3,0),(30.3,0),(30.7,4),(33,1)])
    return an,23.24,36.,[(al,A_,pa)]
# ---------------------------------------------------------------- D · el nombre del muro
def plD():
    arranca(); an=Anim(); M=muro(); pal='COMPETENCIA'; ml=simple('tinta',lin('#120D07'),.6); esq=[]; r=random.Random(3)
    for i in range(44):
        f,c=divmod(i,11); p,_=M[i]
        if f!=2: o=piedra(f's{i}',i*7); o.location=p; continue
        a=piedra(f's{i}',i*7); b,q=piedra_letra(f'L{c}',pal[c],c,ml,alto=.80,hondo=.12); d=38.2+.135*c
        def rec(t,d): e=t-d; return .10*math.sin(min(1,e/.22)*math.pi)*(0<e<.22)
        an.pon(a,lambda t,p=p,d=d:(p,(0,0,0),1. if t<d else .0001)); an.pon(b,lambda t,p=p,d=d:((p[0],p[1]+rec(t,d),p[2]),(0,0,0),1. if t>=d else .0001))
        for k in range(7): # esquirlas del cincel
            o=piedra(f'e{c}_{k}',k,5,w=.16,d=.12,h=.13,r=.02,nx=2,ny=2,nz=2); v=(r.uniform(-2.2,2.2),r.uniform(-5,-2),r.uniform(1,5)); s0=(p[0]+r.uniform(-.35,.35),-D/2-.05,p[2]+r.uniform(-.35,.35)); w=(r.uniform(-9,9),r.uniform(-9,9)); es=r.uniform(.35,1.)
            def fe(t,d=d,v=v,s0=s0,w=w,es=es):
                e=t-d
                if e<=0: return (s0,(0,0,0),.0001)
                z=s0[2]+v[2]*e-7.5*e*e; 
                if z<.06: tz=(v[2]+math.sqrt(v[2]**2+30*(s0[2]-.06)))/15; e=tz; z=.06
                return ((s0[0]+v[0]*e,s0[1]+v[1]*e,z),(w[0]*e,w[1]*e,0),es)
            an.pon(o,fe)
    c1=casco('c1','#F3B111',1.); c1.location=(-9.7,-1.3,.1); c1.rotation_euler=(0,0,.65); c2=casco('c2','#F2F1EE',1.); c2.location=(9.5,-1.3,.1); c2.rotation_euler=(0,0,-.65)
    A_=marioneta.Alex('alex-avatar.webp','mano'); al=pon_a(0,5.0,-3.75,12.4)
    an.pon(al,lambda t:((-.0+al['x0'],al['y0'],mezcla(-10.5,al['z0'],rebote((t-37.0)/.7,1.1)) if t>37.0 else -10.5),(0,0,0),1.)); al['x0'],al['y0'],al['z0']=al.location
    sac=lambda t:7.5*math.sin((t-41.0)*9.5)*suave(40.95,41.15,t)*(1-suave(41.8,42.2,t))
    def pa(t):
        d=vida(t,(37.65,39.75,40.72,42.35),miry=[(36.2,-2),(36.9,5),(39.7,5),(40.0,0),(43.2,0)],mirx=[(37,0),(38.2,-6),(39.7,6),(40.0,0)],giro=[(37.9,0),(38.2,-7),(39.7,7),(40.0,0)],cabeceo=[(36.6,0),(37.0,5),(39.8,5),(40.1,1)],cejain=[(36.5,3),(39.7,0),(40.05,-8),(43,-9)],ceja=[(36.4,8),(37.0,3),(39.7,1),(40.05,-5),(43,-5)],boca=-6.); d['giro']+=sac(t); return d
    cam=camara((0,-27,5.6),(0,0,4),44,1.6)
    def cm(t):
        a=suave(35.9,37.55,t); b=suave(39.4,43.,t); return ((mezcla(-9.5,0,a),mezcla(mezcla(-12.,-25.6,a),-20.8,b),mezcla(mezcla(3.2,5.2,a),5.3,b)),(mezcla(-3.0,0,a),0,mezcla(mezcla(2.7,3.75,a),4.35,b)))
    an.pon(cam,lambda t:cam_tr(*cm(t),g=mezcla(-.05,0,suave(36,37.9,t)))); an.cada(lambda t:setattr(cam.data.dof,'focus_distance',(Vector(cm(t)[0])-Vector((0,mezcla(-.4,2.,suave(39.6,40.3,t)),3.5))).length))
    return an,36.,43.,[(al,A_,pa)]
# ================================================================ segunda mitad (tiempos del corte de 40 s)
import json
def malla_emblema(alto,fondo):
    vs=[];fs=[]; from mathutils.geometry import tessellate_polygon
    for p in json.load(open(S+'/3d/emblema.json')):
        n=len(p); b=len(vs); vs+=[(x*alto,y*alto,-fondo/2) for x,y in p]+[(x*alto,y*alto,fondo/2) for x,y in p]
        for tr in tessellate_polygon([[Vector((x,y,0)) for x,y in p]]): fs.append(tuple(b+k+n for k in tr)); fs.append(tuple(b+k for k in tr[::-1]))
        for k in range(n): fs.append((b+k,b+(k+1)%n,b+(k+1)%n+n,b+k+n))
    me=bpy.data.meshes.new('emblema'); me.from_pydata(vs,[],fs); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return me
def piedra_emblema(nombre,seed,mat,alto=.80,hondo=.12):
    me=malla_piedra(seed+300); o=bpy.data.objects.new(nombre,me); col(o); c=bpy.data.objects.new('corte',malla_emblema(alto,hondo*2)); col(c); c.rotation_euler=(math.radians(90),0,0); c.location=(0,-D/2,0)
    b=o.modifiers.new('b','BOOLEAN'); b.object=c; b.operation='DIFFERENCE'
    for k,v in(('solver','EXACT'),('use_self',True),('use_hole_tolerant',True)):
        try: setattr(b,k,v)
        except Exception as e: print('aviso',k,e)
    nm=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data=nm; nm.materials.clear(); nm.materials.append(mat_piedra())
    try: nm.set_sharp_from_angle(angle=math.radians(42))
    except Exception: pass
    bpy.data.objects.remove(c); m2=malla_emblema(alto,.012); m2.materials.append(mat); q=bpy.data.objects.new(nombre+'_e',m2); col(q,o); q.rotation_euler=(math.radians(90),0,0); q.location=(0,-D/2+hondo-.004,0); return o,q
def brasa(n,c='#F3B111',base='#1A1206'):
    """tinta que se enciende: poner(f) de 0 a 1"""
    m,t,N,L=nodos(n); p=N['Principled BSDF']; p.inputs['Base Color'].default_value=lin(base); p.inputs['Roughness'].default_value=.5; p.inputs['Emission Color'].default_value=lin(c); p.inputs['Emission Strength'].default_value=0
    def pon_(f): p.inputs['Emission Strength'].default_value=1.25*f; p.inputs['Base Color'].default_value=tuple(mezcla(a,b,min(1,f)) for a,b in zip(lin(base),lin(c)))
    return m,pon_
def arena(an,fuentes,n=60,seed=4):
    """granos que caen: fuentes = [(t0,t1,x,y,z,ancho)]"""
    r=random.Random(seed)
    for k in range(n):
        t0,t1,x,y,z,a=fuentes[k%len(fuentes)]; d=r.uniform(t0,t1); o=piedra(f'g{seed}_{k}',k,4,w=.09,d=.08,h=.08,r=.012,nx=2,ny=2,nz=2); p=(x+r.uniform(-a,a),y+r.uniform(-.06,.02),z); v=(r.uniform(-.25,.25),r.uniform(-.7,-.1)); es=r.uniform(.25,.95)
        def fg(t,d=d,p=p,v=v,es=es):
            e=t-d
            if e<=0: return (p,(0,0,0),.0001)
            z=p[2]-5.5*e*e
            if z<.03: e2=math.sqrt((p[2]-.03)/5.5); return ((p[0]+v[0]*e2,p[1]+v[1]*e2,.03),(es*5,es*3,0),es)
            return ((p[0]+v[0]*e,p[1]+v[1]*e,z),(e*9*es,e*7,0),es)
        an.pon(o,fg)
PAL='COMPETENCIA'; IQ=5      # la piedra que se quita: base, centro
# ---------------------------------------------------------------- E · la primera piedra… se quita (13,9 – 19,6)
def plE():
    f,_=arranca(halo=.022); an=Anim(); M=muro(); me_,br=brasa('emb')
    for o in list(bpy.data.objects):
        if o.name.startswith('principal'): o.data.energy=520
        if o.name.startswith('contra'): o.data.energy*=.55
    foc=luz('foco',(-2.6,-4.6,3.4),(-.35,-.4,.55),(.9,.9),150,(1,.86,.62))
    for i in range(33):
        p=M[i][0]
        if i==IQ: continue
        o=piedra(f's{i}',i*7); baja=.05 if i in(15,16) else 0
        an.pon(o,lambda t,p=p,b=baja:((p[0],p[1],p[2]-b*suave(19.25,19.36,t)),(0,0,0),1.))
    e,_e=piedra_emblema('primera',3,me_); p=M[IQ][0]
    def fy(t): return -pista(t,[(17.35,0),(17.5,.10),(17.95,.10),(18.1,.20),(18.55,.20),(19.42,2.15)])+0
    an.pon(e,lambda t:((p[0]+.012*math.sin(t*47)*(17.35<t<19.4),fy(t),p[2]),(0,0,.05*suave(18.6,19.4,t)),1.))
    an.cada(lambda t:(br(suave(15.55,16.35,t)*(1+.08*math.sin(t*5))),setattr(foc.data,'energy',mezcla(110,330,suave(15.3,16.4,t)))))
    arena(an,[(17.4,17.9,-1.05,-.46,1.1,.25),(18.55,19.5,-.35,-.46,1.12,.6),(18.6,19.55,.3,-.46,1.12,.3)],70)
    cam=camara((3.6,-7.4,1.9),(-.35,-.4,.62),52,.5)
    def cm(t):
        a=suave(13.6,17.0,t); b=suave(17.2,19.5,t); x,z=temblor(t,[(19.32,.5)],.05); return ((mezcla(mezcla(3.4,1.0,a),.55,b)+x,mezcla(mezcla(-7.6,-5.6,a),-8.4,b),mezcla(mezcla(2.0,1.15,a),1.75,b)+z),(-.35+x*.4,mezcla(-.4,-1.0,b),mezcla(mezcla(.75,.58,a),.72,b)))
    an.pon(cam,lambda t:cam_tr(*cm(t))); an.cada(lambda t:setattr(cam.data.dof,'focus_distance',(Vector(cm(t)[0])-Vector((-.35,fy(t)-.46,.55))).length)); return an,13.88,19.6,[]
# ---------------------------------------------------------------- F · se cae el muro y aparece Alex (19,6 – 24,0)
def plF():
    arranca(); an=Anim(); M=muro(); ml=simple('tinta',lin('#120D07'),.6); me_,br=brasa('emb'); br(1); ped=[]
    for i in range(44):
        f,c=divmod(i,11); p=M[i][0]
        if i==IQ: o,_=piedra_emblema('primera',3,me_); o.location=(p[0],-2.15,p[2]); o.rotation_euler=(0,0,.05)
        elif f==2: o,_=piedra_letra(f'L{c}',PAL[c],c,ml,alto=.80,hondo=.12); o.location=p
        else: o=piedra(f's{i}',i*7); o.location=(p[0],p[1],p[2]-(.05 if i in(15,16) else 0))
        ped.append(o)
    bpy.context.view_layer.update(); r=random.Random(8)
    def v(i,o): z=o.location.z; return (r.uniform(-.35,.35)+.10*o.location.x*(z>1.2),(-(z/4.4)**1.2*3.9-.10+r.uniform(-.35,.15)) if i!=IQ else 0,0,(z/4.4)*1.1 if i!=IQ else 0,r.uniform(-.3,.3))
    R=simula('muroF',ped,[v(i,o) for i,o in enumerate(ped)],170,g=12.5)
    tau=lambda t:max(0,(t-21.0))*.80
    for i,o in enumerate(ped):
        p0=tuple(o.location); e0=tuple(o.rotation_euler); rr=random.Random(i*3); amp=.05*(1.2-abs(i%11-5)/7) if i!=IQ else 0; g=(rr.uniform(-1,1),rr.uniform(-1,.2),rr.uniform(-1,0)); tg=rr.choice([20.05,20.4,20.4,20.7,20.7,20.7])
        an.pon(o,lambda t,i=i,p0=p0,e0=e0,amp=amp,g=g,tg=tg:de_sim(R,i,tau(t)) if t>=21.0 else ((p0[0],p0[1]+0*g[1],p0[2]),(e0[0],e0[1]+amp*g[0]*.35*suave(tg,tg+.05,t),e0[2]+amp*g[1]*.5*suave(tg,tg+.05,t)),1.))
    arena(an,[(20.0,20.6,-.4,-.46,2.2,1.4),(20.4,21.0,1.8,-.46,3.3,2.),(20.6,21.0,-2.6,-.46,3.3,2.)],60,6)
    B_=marioneta.Alex('alex-senala.webp','casco'); al=pon_b(0,5.4,-3.65,12.4); x0,y0,z0=al.location
    an.pon(al,lambda t:((x0,y0,z0+1.35*suave(21.35,22.5,t)),(0,0,0),1.))
    def pa(t): return vida(t,(19.95,21.9,23.3),miry=[(19.6,4),(20.9,4),(21.5,2),(22.3,0)],cabeceo=[(19.6,6),(20.95,6),(21.3,-3),(22.4,0)],ceja=[(19.6,0),(20.3,5),(20.9,7),(21.3,9),(22.5,3)],boca=[(19.6,-4),(21.2,-3),(22.2,3)],giro=[(19.6,0),(20.1,-5),(20.45,5),(20.8,0)])
    cam=camara((0,-25.6,5.2),(0,0,4),44,1.4); golp=[(21.75,.9),(21.95,1.1),(22.2,.8),(22.55,.5)]
    def cm(t):
        a=suave(19.4,21.,t); b=suave(21.2,24.4,t); x,z=temblor(t,golp,.10); return ((x,mezcla(mezcla(-25.6,-24.4,a),-22.6,b),mezcla(5.0,6.0,b)+z),(x*.6,0,mezcla(mezcla(3.9,3.8,a),4.6,b)+z*.6))
    an.pon(cam,lambda t:cam_tr(*cm(t))); an.cada(lambda t:setattr(cam.data.dof,'focus_distance',(Vector(cm(t)[0])-Vector((0,mezcla(-.4,4.6,suave(21.6,22.4,t)),4))).length)); return an,19.6,24.0,[(al,B_,pa)]
# ---------------------------------------------------------------- G · con las mismas piedras, otra cosa (24,0 – 28,6)
def espejo(o): o.scale.x=-abs(o.scale.x); return o
def plG():
    arranca(False); an=Anim(); C=casa(); G=grupo('g',(4.7,.7,0),math.radians(16),.84); r=random.Random(12); L=[]
    orden=sorted(range(44),key=lambda i:(round(C[i][0][2],1),r.random())); lleg={i:25.0+1.95*(n/43)**.92 for n,i in enumerate(orden)}
    for i in range(44):
        o=piedra(f's{i}',i*7+3); o.parent=G; q,rz=C[i]; a=r.uniform(0,2*math.pi); d=r.uniform(3.4,8.); p=(-3.0+d*math.cos(a)*1.25,-2.6+d*math.sin(a)*.42,.5+.25*(i%3==0)); g=(r.uniform(-1.5,1.5),r.uniform(-.6,.6),r.uniform(-3,3)); al=r.uniform(2.2,5.5); t0=lleg[i]-1.0
        def fn(t,p=p,q=q,rz=rz,g=g,al=al,t0=t0,i=i):
            x=ida((t-t0)/1.0,2.1); 
            if t<t0: v=suave(24.15,24.7,t)*.10*math.sin(t*21+i); return ((p[0],p[1],p[2]+abs(v)),(g[0]*.12+v*.3,g[1]*.3,g[2]),1.)
            if x<1: return (arco(p,q,x,al),(mezcla(g[0]*.12,0,x)+math.sin(x*math.pi)*g[0],mezcla(g[1]*.3,0,x),mezcla(g[2],rz,x)),1.)
            e=t-t0-1.0; return ((q[0],q[1],q[2]+.05*abs(math.sin(e*21))*math.exp(-e*14)),(0,0,rz),1.)
        an.pon(o,fn)
    for n,o in enumerate(tejas()):
        b=tuple(o['base']); d=27.02+.055*n; o.parent=G
        an.pon(o,lambda t,b=b,d=d,n=n:((b[0]+(1-fuera((t-d)/.42))*(-7 if n<4 else 7),b[1]-(1-fuera((t-d)/.42))*2,b[2]+(1-fuera((t-d)/.42,2.2))*8),(0,(1-fuera((t-d)/.42))*(1.1 if n<4 else -1.1),0),1. if t>d else .0001))
    hg,enc=hueco_luz()
    for o in hg: l,s=tuple(o.location),tuple(o.scale); o.parent=G; an.pon(o,lambda t,l=l,s=s:(l,(0,0,0),s if t>26.9 else (.0001,)*3))
    for l in [o for o in bpy.data.objects if o.name.startswith('salida')]: l.parent=G
    an.cada(lambda t:enc(.6*suave(27.72,28.0,t)))
    for k,(c,x,y,g,d) in enumerate((('#F3B111',-1.5,-3.3,.5,27.55),('#F2F1EE',.6,-3.9,-.2,27.75),('#2B2B2E',9.0,-2.6,-.6,27.95))):
        o=casco(f'c{k}',c,.86)
        def fc(t,x=x,y=y,g=g,d=d): u=suave(d-.75,d,t); h=abs(math.sin(u*math.pi*2))*.9*(0<u<1); return ((mezcla(-15 if x<1 else 15,x,u),mezcla(-6.5,y,u),.1+h),(0,0,g+.05*math.sin(t*3+x)),.86)
        an.pon(o,fc)
    B_=marioneta.Alex('alex-senala.webp','casco'); al=pon_b(-6.3,5.0,-2.35,12.); x0,y0,z0=al.location; x0=-5.2; an.pon(al,lambda t:((x0,y0,z0),(0,0,0),(-1.,1.,1.)))
    def pa(t): return vida(t,(24.9,26.8,28.1),giro=[(24,-3),(25,-6),(28,-4)],miry=[(24,2),(25,-2),(27,-3),(28,0)],ceja=[(24,2),(27,5),(28,3)],boca=[(24,0),(27.7,3)])
    cam=camara((0,-25,6.4),(0,0,4.4),44,1.6)
    def cm(t): a=suave(24.,28.8,t); x,z=temblor(t,[(27.7,.7)],.08); return ((mezcla(-2.6,1.6,a)+x,mezcla(-25.4,-23.4,a),mezcla(7.4,5.9,a)+z),(mezcla(-.5,.35,a)+x*.6,0,mezcla(4.2,4.35,a)+z*.6))
    an.pon(cam,lambda t:cam_tr(*cm(t))); an.cada(lambda t:setattr(cam.data.dof,'focus_distance',(Vector(cm(t)[0])-Vector((1,-.6,3))).length)); return an,24.0,28.6,[(al,B_,pa)]
# ---------------------------------------------------------------- H · de COMPETENCIA a COMPAÑEROS (28,6 – 36,4)
def brillo(e): return 0 if e<=0 else min(1,e/.09)*math.exp(-max(0,e-.09)*2.6)*1.9
def tilde(m):
    """virgulilla maciza de oro: una onda de grosor variable, con cantos redondeados"""
    n=48; me=bpy.data.meshes.new('til'); bm=bmesh.new(); F=[];B=[]
    for i in range(n+1):
        u=i/n; x=(u-.5)*1.0; z=.105*math.sin(2*math.pi*(u-.02)); dz=.105*2*math.pi*math.cos(2*math.pi*(u-.02)); L=math.hypot(1,dz); nx,nz=-dz/L,1/L; g=.105*(.62+.38*math.sin(math.pi*u))*min(1,.35+5*u,.35+5*(1-u))
        F.append((bm.verts.new((x+nx*g,-.17,z+nz*g)),bm.verts.new((x-nx*g,-.17,z-nz*g)))); B.append((bm.verts.new((x+nx*g,.17,z+nz*g)),bm.verts.new((x-nx*g,.17,z-nz*g))))
    for i in range(n):
        a,b=F[i],F[i+1]; c,d=B[i],B[i+1]
        for q in((a[0],a[1],b[1],b[0]),(c[0],d[0],d[1],c[1]),(a[0],b[0],d[0],c[0]),(a[1],c[1],d[1],b[1])): bm.faces.new(q)
    bm.faces.new((F[0][0],B[0][0],B[0][1],F[0][1])); bm.faces.new((F[n][0],F[n][1],B[n][1],B[n][0])); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new('tilde',me); col(o); me.materials.append(m); b=o.modifiers.new('b','BEVEL'); b.width=.045; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=math.radians(40)
    for p in me.polygons: p.use_smooth=True
    try: me.set_sharp_from_angle(angle=math.radians(60))
    except Exception: pass
    return o
def plH():
    arranca(halo=.04); an=Anim(); C=casa(); G=grupo('g',(-7.9,2.0,0),math.radians(20),.80)
    for i in range(44): o=piedra(f's{i}',i*7+3); o.parent=G; o.location=C[i][0]; o.rotation_euler=(0,0,C[i][1])
    for o in tejas(): o.parent=G; o.location=o['base']
    hg,enc=hueco_luz()
    for o in hg+[o for o in bpy.data.objects if o.name.startswith('salida')]: o.parent=G
    enc(1); Y=-3.6; X=lambda k:(k-5)*1.44; X2=lambda k:(k-4.5)*1.44
    dest={0:0,1:1,2:2,3:3,10:4,7:5,6:6}; fueras={4:(-1,33.02),5:(1,33.10),8:(1,33.18),9:(1,33.26)}; brs=[]
    def hop(t,a,b,t0,d,al): x=ida((t-t0)/d,2.1); return mezcla(a,b,x),al*4*x*(1-x)
    for k,ch in enumerate(PAL):
        m,b=brasa(f'b{k}'); o,_=piedra_letra(f'L{k}',ch,k,m,alto=.88,hondo=.12); r=random.Random(k)
        if k in dest:
            j=dest[k]; brs.append((b,j)); salta=k in(10,7); t0,d,al=(33.05,.78,3.1) if k==10 else (33.12,.6,2.3) if k==7 else (33.0,.5,0)
            def fl(t,k=k,j=j,t0=t0,d=d,al=al,salta=salta):
                x,z=hop(t,X(k),X2(j),t0,d,al); e=t-(t0+d); z+=.05*abs(math.sin(e*20))*math.exp(-e*12) if e>0 and salta else 0; gi=(math.sin(math.pi*min(1,max(0,(t-t0)/d)))*-.35) if salta else 0
                sal=t-(33.95+.05*j); z+=.16*math.sin(math.pi*min(1,max(0,sal/.28))) ; return ((x,Y-(.9*math.sin(math.pi*min(1,max(0,(t-t0)/d))) if salta else 0),H/2+z),(0,gi,0),1.)
        else:
            lado,t0=fueras[k]
            def fl(t,k=k,lado=lado,t0=t0,r=(r.uniform(2,4),r.uniform(-3,3))):
                x=max(0,(t-t0)/.95); return ((X(k)+lado*x*3.2,Y+x*3.5,H/2+13*x-10.5*x*x),(-x*r[0],x*r[1],0),1. if x<1.5 else .0001)
        an.pon(o,fl)
    for ch,j,t0 in(('R',7,33.42),('O',8,33.56),('S',9,33.70)):
        m,b=brasa('b'+ch); o,_=piedra_letra('N'+ch,ch,20+j,m,alto=.88,hondo=.12); brs.append((b,j))
        def fr(t,j=j,t0=t0):
            u=(t-t0+.34)/.34
            if u<=0: return ((X2(j),Y,16),(0,0,0),1.)
            z=11*(1-min(1,u)**2); e=t-t0; z+=.09*abs(math.sin(e*19))*math.exp(-e*11) if e>0 else 0; sal=t-(33.95+.05*j); z+=.16*math.sin(math.pi*min(1,max(0,sal/.28))); return ((X2(j),Y,H/2+z),(.25*(1-min(1,u)),0,0),1.)
        an.pon(o,fr)
    an.cada(lambda t:[b(brillo(t-34.5-.055*abs(j-5))) for b,j in brs])
    ti=tilde(mat_oro())
    def ft(t):
        u=(t-34.08)/.42
        if u<=0: return ((X2(5),Y,15),(0,0,0),.0001)
        z=8*(1-min(1,u)**2.2); e=t-34.5; z+=.30*abs(math.sin(e*13))*math.exp(-e*6) if e>0 else 0; return ((X2(5),Y-.30,H+.36+z),(0,0,(1-fuera(u,2))*7),1.5)
    an.pon(ti,ft)
    for k,(c,x,y,g) in enumerate((('#F2F1EE',-8.9,-3.2,.5),('#F3B111',8.9,-3.2,-.5),('#2B2B2E',10.9,-2.4,-.7),('#F3B111',-11.0,-2.4,.7))):
        o=casco(f'c{k}',c,.9); an.pon(o,lambda t,x=x,y=y,g=g,k=k:((x,y,.1+.85*abs(math.sin(math.pi*min(1,max(0,(t-34.5-.06*k)/.42))))+.35*abs(math.sin(math.pi*min(1,max(0,(t-34.95-.06*k)/.32))))),(0,0,g+.06*math.sin(t*1.7+k)),.9))
    B_=marioneta.Alex('alex-senala.webp','casco'); al=pon_b(3.6,5.0,-2.7,11.3)
    def pa(t): return vida(t,(29.6,31.8,33.0,35.4),miry=[(28.6,0),(30.8,0),(31.2,4),(34.2,4),(34.9,0)],mirx=[(28.6,-4),(30.0,-4),(30.6,0),(33.0,-4),(33.8,3),(34.9,0)],giro=[(28.6,-7),(30.0,-6),(30.7,0),(33.0,-5),(33.8,4),(34.8,0)],cabeceo=[(30.8,0),(31.3,5),(34.2,4),(34.8,-2),(35.4,1)],ceja=[(28.6,1),(33.0,2),(34.4,8),(35.4,4)],boca=[(28.6,0),(34.4,4)])
    cam=camara((0,-26,7),(0,0,4),44,1.5)
    def cm(t): a=suave(28.4,31.6,t); b=suave(31.4,36.4,t); x,z=temblor(t,[(33.70,.25),(34.5,.9)],.07); return ((mezcla(-3.2,0,a)+x,mezcla(mezcla(-28.4,-27.0,a),-24.6,b),mezcla(mezcla(8.4,7.8,a),7.0,b)+z),(mezcla(-1.3,0,a)+x*.6,0,mezcla(mezcla(3.9,3.7,a),3.55,b)+z*.6))
    an.pon(cam,lambda t:cam_tr(*cm(t))); an.cada(lambda t:setattr(cam.data.dof,'focus_distance',(Vector(cm(t)[0])-Vector((0,mezcla(1.,Y+.3,suave(30.8,31.8,t)),2))).length)); return an,28.6,36.4,[(al,B_,pa)]
PL=dict(A=plA,B=plB,C=plC,D=plD,E=plE,F=plF,G=plG,H=plH)
if __name__=='__main__':
    n=sys.argv[1]; an,t0,t1,al=PL[n]()
    a=os.environ.get('DESDE'); b=os.environ.get('HASTA'); t0=float(a) if a else t0; t1=float(b) if b else t1
    if PREV:
        k=int(PREV); solo=[round((t0+(t1-t0)*(i+.5)/k)*FPS) for i in range(k)] if not os.environ.get('TS') else [round(float(x)*FPS) for x in os.environ['TS'].split(',')]
        d=S+f'/corp/prev/{n}'; import shutil; shutil.rmtree(d,ignore_errors=True); rueda(an,min(t0,min(solo)/FPS),max(t1,max(solo)/FPS),d,al,solo=solo)
        from PIL import Image
        fs=sorted(os.listdir(d)); c=5; ims=[Image.open(f'{d}/{f}') for f in fs]; w,h=ims[0].size; o=Image.new('RGB',(w*c,h*((len(ims)+c-1)//c)))
        for i,im in enumerate(ims): o.paste(im,(w*(i%c),h*(i//c)))
        o.save(S+f'/corp/prev/{n}.jpg',quality=88); print(o.size,[f[:5] for f in fs])
    else: rueda(an,t0,t1,SAL,al)
