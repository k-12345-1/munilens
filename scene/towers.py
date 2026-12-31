"""Renders the MuniLens hero. Each lit window is $1 million of principal due, and every tower is 13 windows wide."""
import bpy,sys,random,math,json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as proj
W,H,S,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];MODE=sys.argv[5] if len(sys.argv)>5 else 'lit';DARK=MODE=='off'
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.cycles.sample_clamp_indirect=4
sc.render.resolution_x,sc.render.resolution_y=W,H;sc.render.filepath=OUT;sc.render.image_settings.file_format='PNG'
sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA';sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=0.12
def mat(name,col,metal=0,rough=.5,em=None,es=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
    if em:b.inputs['Emission Color'].default_value=(*em,1);b.inputs['Emission Strength'].default_value=es
    return m
def boxes(name,L,m):
    v=[];f=[]
    for(x0,x1,y0,y1,z0,z1)in L:
        n=len(v);v+=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
        f+=[tuple(n+i for i in q)for q in((0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7),(3,2,1,0))]
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.materials.append(m);o=bpy.data.objects.new(name,me);sc.collection.objects.link(o);return o
bronze=mat('bronze',(.20,.095,.045),.85,.32);dark=mat('glass',(.012,.018,.03),.3,.12);stone=mat('stone',(.10,.095,.09),0,.6);slab=mat('slab',(.05,.035,.028),.6,.4)
# windows: colour attribute times a soft noise, so rooms differ
wm=bpy.data.materials.new('win');wm.use_nodes=True;nt=wm.node_tree;nt.nodes.clear();N=nt.nodes.new;out=N('ShaderNodeOutputMaterial');em=N('ShaderNodeEmission');at=N('ShaderNodeAttribute');at.attribute_name='Col';tc=N('ShaderNodeTexCoord');no=N('ShaderNodeTexNoise');no.inputs['Scale'].default_value=.42;no.inputs['Detail'].default_value=3;mr=N('ShaderNodeMapRange');mr.inputs['From Min'].default_value=.3;mr.inputs['From Max'].default_value=.7;mr.inputs['To Min'].default_value=.62;mr.inputs['To Max'].default_value=1.25
mu=N('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=(.03 if DARK else 1.25)
gl=N('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.05;gl.inputs['Color'].default_value=(.10,.12,.15,1);ad=N('ShaderNodeAddShader');l=nt.links.new
l(tc.outputs['Object'],no.inputs['Vector']);l(no.outputs[0],mr.inputs['Value']);l(mr.outputs[0],mu.inputs[0]);l(mu.outputs[0],em.inputs['Strength']);l(at.outputs['Color'],em.inputs['Color']);l(em.outputs[0],ad.inputs[0]);l(gl.outputs[0],ad.inputs[1]);l(ad.outputs[0],out.inputs['Surface'])
CW,CH,N_=1.62,1.74,13;BASE=1.6
T=[(2027,21,21),(2028,22,22),(2029,23,23),(2030,325,325),(2031,326,226)]
X=[-59,-32,-5,25,55];tops=[]
for(yr,n,old),cx in zip(T,X):
    fl=math.ceil(n/N_);w=N_*CW;h=fl*CH;x0=cx-w/2;z0=BASE+1.1;D=15
    boxes('core',[(x0-.25,x0+w+.25,.12,D,BASE,z0+h+.5)],dark)
    fins=[(x0+i*CW-.09,x0+i*CW+.09,-.42,.12,BASE,z0+h+.5)for i in range(N_+1)]
    fins+=[(x0+w+.2,x0+w+.55,y,y+.16,BASE,z0+h+.5)for y in[1+1.6*k for k in range(9)]]+[(x0-.55,x0-.2,y,y+.16,BASE,z0+h+.5)for y in[1+1.6*k for k in range(9)]]
    boxes('fins',fins,bronze)
    boxes('slabs',[(x0-.3,x0+w+.3,-.16,.12,z0+k*CH-.13,z0+k*CH+.13)for k in range(fl+1)],slab)
    boxes('cap',[(x0-.6,x0+w+.6,-.55,D+.3,z0+h+.4,z0+h+.85)],bronze)
    if fl>5:boxes('crown',[(x0+4,x0+w-4,3,D-3,z0+h+.8,z0+h+3.0)],dark);boxes('crownfin',[(x0+4+i*1.05,x0+4.12+i*1.05,2.7,3,z0+h+.8,z0+h+3.3)for i in range(13)],bronze)
    v=[];f=[];cols=[]
    for k in range(n):
        c,r=k%N_,k//N_;a=x0+c*CW+.13;b=a+CW-.26;z=z0+r*CH+.17;t=z+CH-.36;q=len(v)
        v+=[(a,.05,z),(b,.05,z),(b,.05,t),(a,.05,t)];f.append((q,q+1,q+2,q+3));s=random.choice([.38,.55,.7,.85,.95,1.0,1.1,1.3])*random.uniform(.9,1.1)
        g1,g2=random.uniform(.50,.64),random.uniform(.17,.30);cols+=[((.13*s*u,.55*s*u,1.15*s*u,1)if k>=old else(1.0*s*u,g1*s*u,g2*s*u,1))for u in(.62,.62,1.3,1.3)]
    me=bpy.data.meshes.new('w');me.from_pydata(v,[],f);ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
    for i,cc in enumerate(cols):ca.data[i].color=cc
    me.materials.append(wm);o=bpy.data.objects.new('w',me);sc.collection.objects.link(o)
    tops.append((yr,Vector((x0,-.4,z0+h+.9)),Vector((x0+w,-.4,z0+h+.9)),Vector((x0,-.4,BASE)),fl>5))
# waterfront
boxes('quay',[(-400,400,-9,60,-1.2,BASE)],stone)
boxes('edge',[(-400,400,-9.12,-9,1.1,1.22)],mat('edge',(1,1,1),0,.5,(1,.60,.28),3))
boxes('steps',[(-400,400,-10.2,-9,-1.2,.7),(-400,400,-11.4,-10.2,-1.2,.1)],stone)
LAMPS=[-84,-77.3,-72.5,-45.5,-18.5,39.7,68.3,72.8,77.3,81.8,86.3]
boxes('lamps',[(x-.05,x+.05,-7.6,-7.5,BASE,BASE+2.2)for x in LAMPS],slab)
boxes('lampheads',[(x-.17,x+.17,-7.72,-7.38,BASE+2.2,BASE+2.5)for x in LAMPS],mat('lh',(1,1,1),0,.5,(1,.68,.36),7))
# San Francisco from the bay. Landmarks are arranged for the picture, not to scale.
CX,CY=-4,-205
def at(sx,y):return CX+(sx-CX)*(y-CY)/-CY
def k(y):return(y-CY)/-CY
def meshy(name,v,f,m):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.materials.append(m);o=bpy.data.objects.new(name,me);sc.collection.objects.link(o);return o
def city(col,haze=None,hi=0,gx=1.1,gz=1.5,mort=.22,con=1,lit=.30,stone=.35):
    m=bpy.data.materials.new('city');m.use_nodes=True;nt=m.node_tree;B=nt.nodes['Principled BSDF'];N=nt.nodes.new;l=nt.links.new
    c=[min(.6,q*2.6+.02)for q in col];B.inputs['Base Color'].default_value=(*c,1);B.inputs['Roughness'].default_value=.6
    if not con:return m
    g=N('ShaderNodeNewGeometry');sp=N('ShaderNodeSeparateXYZ');l(g.outputs['Position'],sp.inputs[0]);cb=N('ShaderNodeCombineXYZ');ad=N('ShaderNodeMath');l(sp.outputs['X'],ad.inputs[0]);l(sp.outputs['Y'],ad.inputs[1]);l(ad.outputs[0],cb.inputs[0]);l(sp.outputs['Z'],cb.inputs[1])
    br=N('ShaderNodeTexBrick');l(cb.outputs[0],br.inputs[0]);br.offset=0;br.inputs['Scale'].default_value=1;br.inputs['Brick Width'].default_value=gx;br.inputs['Row Height'].default_value=gz;br.inputs['Mortar Size'].default_value=mort;br.inputs['Mortar Smooth'].default_value=.1
    br.inputs['Color1'].default_value=(0,0,0,1);br.inputs['Color2'].default_value=(1,1,1,1);br.inputs['Mortar'].default_value=(0,0,0,1)
    # building to building variation
    sn=N('ShaderNodeVectorMath');sn.operation='SNAP';sn.inputs[1].default_value=(9,60,900);l(g.outputs['Position'],sn.inputs[0]);wn=N('ShaderNodeTexWhiteNoise');l(sn.outputs[0],wn.inputs[0]);vr=N('ShaderNodeMapRange');vr.inputs['To Min'].default_value=.55;vr.inputs['To Max'].default_value=1.7;l(wn.outputs['Value'],vr.inputs['Value'])
    wall=N('ShaderNodeMix');wall.data_type='RGBA';wall.blend_type='MULTIPLY';wall.inputs[0].default_value=1;wall.inputs[6].default_value=(*c,1);cv=N('ShaderNodeCombineColor');[l(vr.outputs[0],cv.inputs[i])for i in range(3)];l(cv.outputs[0],wall.inputs[7])
    mx=N('ShaderNodeMix');mx.data_type='RGBA';l(br.outputs['Fac'],mx.inputs[0]);mx.inputs[6].default_value=(.018,.028,.042,1);l(wall.outputs[2],mx.inputs[7]);l(mx.outputs[2],B.inputs['Base Color'])
    ro=N('ShaderNodeMapRange');ro.inputs['To Min'].default_value=.07;ro.inputs['To Max'].default_value=.55;l(br.outputs['Fac'],ro.inputs['Value']);l(ro.outputs[0],B.inputs['Roughness']);mt=N('ShaderNodeMapRange');mt.inputs['To Min'].default_value=.55;mt.inputs['To Max'].default_value=0;l(br.outputs['Fac'],mt.inputs['Value']);l(mt.outputs[0],B.inputs['Metallic'])
    gt=N('ShaderNodeMapRange');gt.interpolation_type='SMOOTHSTEP';gt.inputs['From Min'].default_value=1-lit;gt.inputs['From Max'].default_value=1-lit+.05;l(br.outputs['Color'],gt.inputs['Value'])
    n2=N('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=.11;l(g.outputs['Position'],n2.inputs['Vector']);n3=N('ShaderNodeMapRange');n3.inputs['From Min'].default_value=.38;n3.inputs['From Max'].default_value=.66;n3.inputs['To Max'].default_value=.03 if DARK else .85;l(n2.outputs[0],n3.inputs['Value'])
    ml=N('ShaderNodeMath');ml.operation='MULTIPLY';l(gt.outputs[0],ml.inputs[0]);l(n3.outputs[0],ml.inputs[1]);l(ml.outputs[0],B.inputs['Emission Strength'])
    w2=N('ShaderNodeValToRGB');w2.color_ramp.elements[0].color=(1,.52,.20,1);w2.color_ramp.elements[1].color=(.85,.85,.80,1);w2.color_ramp.elements[0].position=.35;l(n2.outputs[0],w2.inputs[0]);l(w2.outputs[0],B.inputs['Emission Color']);return m
def loft(name,rings,m):
    n=len(rings[0]);v=[p for r in rings for p in r];f=[]
    for i in range(len(rings)-1):
        for j in range(n):q=(j+1)%n;f.append((i*n+j,i*n+q,(i+1)*n+q,(i+1)*n+j))
    f.append(tuple((len(rings)-1)*n+j for j in range(n)));return meshy(name,v,f,m)
def ring(cx,cy,hw,z,p=4,n=40):
    R=[]
    for i in range(n):
        t=2*math.pi*i/n;c,s_=math.cos(t),math.sin(t);R.append((cx+hw*math.copysign(abs(c)**(2/p),c),cy+hw*math.copysign(abs(s_)**(2/p),s_),z))
    return R
glow=lambda c,s:mat('glow',(0,0,0),0,.5,c,s)
# hills, with Sutro Tower
def hill(sx0,sx1,y,h,m,bumps):
    v=[];f=[];n=120
    for i in range(n+1):
        t=i/n;x=at(sx0+(sx1-sx0)*t,y);z=h*k(y)*sum(a_*math.exp(-((t-c_)/w_)**2)for c_,w_,a_ in bumps);v+=[(x,y,-2),(x,y,z)]
    for i in range(n):f.append((2*i,2*i+2,2*i+3,2*i+1))
    meshy('hill',v,f,m)
hm=city((.115,.135,.19),(.40,.30,.275),70,con=0);hill(-110,110,560,13,hm,[(.70,.10,1),(.83,.09,.86),(.35,.2,.62),(.95,.2,.6)])
sy=555;kk=k(sy);sx=39.6;zb=12*kk
L=[]
for dx in(-1.25,0,1.25):L.append((at(sx+dx,sy)-.35,at(sx+dx,sy)+.35,sy,sy+.6,zb*.9,zb+19*kk))
for z in(4,9.5,14.5):L.append((at(sx-1.35,sy),at(sx+1.35,sy),sy,sy+.6,zb+z*kk,zb+z*kk+.8))
boxes('sutro',L,city((.13,.115,.15),(.13,.115,.15),70,con=0))
# filler blocks
for y,cnt,lo,hi,col,haze in((330,95,6,19,(.115,.145,.21),(.40,.305,.28)),(230,80,5,17,(.058,.084,.138),(.20,.185,.205)),(140,70,3,10.5,(.026,.044,.080),(.085,.10,.145))):
    L=[];K=k(y)
    for i in range(cnt):
        sx=-95+190*i/cnt+random.uniform(-.8,.8);w=random.uniform(.6,1.05)*190/cnt;h=(lo+(hi-lo)*random.random()**1.7)*(1 if -58<sx<30 else .55);x=at(sx,y);L.append((x,x+w*K,y+random.uniform(0,16),y+40,-1,h*K))
        if random.random()<.4:L.append((x+w*K*.2,x+w*K*.8,y+8,y+30,h*K,h*K*1.1))
    boxes('fill',L,city(col,haze,hi*K*.9))
Y=190;K=k(Y);H=60*K
lm=lambda c,**q:city(c,**q)
def tw(sx,w,h,c,y=Y,d=22,**q):
    x=at(sx,y);KK=k(y);boxes('t',[(x-w*KK/2,x+w*KK/2,y,y+d,-1,h*KK)],lm(c,**q))
tw(-57,5,21,(.050,.070,.115));tw(-51.4,4.8,31,(.050,.080,.125),gx=1.4)       # Millennium Tower
# 181 Fremont, tapering with a spire
x=at(-45.4,Y);loft('fremont',[ring(x,Y+8,hw*K,z*K,12)for hw,z in((2.5,-1),(2.2,18),(1.75,34),(1.5,36.5))],lm((.045,.066,.108),gx=.9));boxes('sp',[(x-.18,x+.18,Y+8,Y+8.4,36*K,44*K)],lm((.045,.066,.108),con=0))
# Salesforce Tower
x=at(-36,Y);SR=[(4.7,-1),(4.7,14),(4.55,24),(4.2,33),(3.65,40),(3.0,45),(2.35,48.2),(1.9,49)]
loft('salesforce',[ring(x,Y+10,hw*K,z*K,3.4)for hw,z in SR],lm((.060,.088,.142),gx=.75,gz=1.7,mort=.13))
cg=city((.17,.18,.20),gx=.75,gz=1.7,mort=.13,lit=.0);loft('crown',[ring(x,Y+10,hw*K*1.004,z*K,3.4)for hw,z in SR[5:]],cg)
tw(-29.5,4.4,24,(.045,.062,.105));tw(-13.6,4.2,27,(.052,.074,.118),gx=1.3);tw(-2.9,3.6,25,(.050,.070,.113))
# 555 California, dark and faceted
x=at(-8.2,Y);L=[];n=11
for i in range(n):
    q=x-4.3*K+8.6*K*i/n;hh=(34.5-random.choice([0,0,0,1.6,3.4]))*K;L.append((q,q+8.6*K/n*.86,Y-(i%2)*1.6,Y+20,-1,hh))
boxes('555',L,lm((.052,.034,.036),gx=.6,gz=1.7,mort=.2))
# Transamerica Pyramid
x=at(6.6,Y);px=lambda hw,z:[(x-hw*K,Y+10-hw*K,z*K),(x+hw*K,Y+10-hw*K,z*K),(x+hw*K,Y+10+hw*K,z*K),(x-hw*K,Y+10+hw*K,z*K)]
pm=city((.27,.255,.28),(.17,.165,.20),46*K,gx=.8,gz=1.25,mort=.36,lit=.16);loft('pyr',[px(4.9,-1),px(.95,37.5),px(.12,46.5)],pm);boxes('wings',[(x-2.75*K,x-1.5*K,Y+6,Y+14,19*K,33.5*K),(x+1.5*K,x+2.75*K,Y+6,Y+14,19*K,33.5*K)],pm);boxes('tip',[(x-.35,x+.35,Y+9.6,Y+10.2,44.6*K,46.6*K)],glow((1,.8,.55),2.2)if not DARK else pm)
tw(12.8,3.5,20,(.050,.070,.113));tw(72,4,13,(.050,.070,.113));tw(39,3.2,15,(.050,.070,.113))
# Coit Tower on Telegraph Hill
hill(66,100,150,8.2,city((.030,.046,.050),(.075,.085,.10),12,con=0),[(.42,.25,1),(.75,.2,.5)])
x=at(80,149);Kc=k(149);loft('coit',[ring(x,150,.92*Kc,1*Kc,2),ring(x,150,.82*Kc,14.5*Kc,2),ring(x,150,.98*Kc,14.6*Kc,2),ring(x,150,.98*Kc,16.2*Kc,2)],city((.42,.37,.36),(.30,.27,.28),30,con=0))
# Bay Bridge
yb=95;Kb=k(yb);bm=city((.105,.118,.150),(.105,.118,.150),30,con=0);L=[];dk=7.2
L.append((at(-130,yb),at(-55,yb),yb,yb+3,(dk-.55)*Kb,dk*Kb));L.append((at(-130,yb),at(-55,yb),yb,yb+3,(dk-1.9)*Kb,(dk-1.5)*Kb))
for i in range(90):q=at(-120+i*.75,yb);L.append((q,q+.16,yb,yb+.3,(dk-1.7)*Kb,(dk-.3)*Kb))
TWR=(-86,-66)
for t in TWR:
    q=at(t,yb);
    for dy in(0,4):L.append((q-.75,q+.75,yb+dy,yb+dy+1.2,-1,25*Kb))
    for z in(11,16,20.5,24.6):L.append((q-.75,q+.75,yb,yb+5,z*Kb-.4,z*Kb+.4))
def cable(a0,a1,z0,z1,sag):
    n=40;pts=[(at(a0+(a1-a0)*i/n,yb),(z0+(z1-z0)*i/n-sag*4*(i/n)*(1-i/n))*Kb)for i in range(n+1)]
    for(p,z),(p2,z2)in zip(pts,pts[1:]):
        v=[(p,yb,z-.17),(p2,yb,z2-.17),(p2,yb,z2+.17),(p,yb,z+.17)];meshy('c',v,[(0,1,2,3)],bm)
        if z>dk*Kb+.5:L.append((p-.05,p+.05,yb,yb+.1,dk*Kb,z))
cable(-86,-66,24.6,24.6,15.6);cable(-66,-55,24.6,dk,0.6);cable(-106,-86,24.6,24.6,15.6);boxes('bridge',L,bm)
boxes('bl',[(at(-120+i*2.2,yb),at(-120+i*2.2,yb)+.22,yb-.2,yb,(dk+.5)*Kb,(dk+.72)*Kb)for i in range(30)],glow((1,.72,.42),0.3 if DARK else 4))
# 560 Mission Street: a plain rectangle, 31 floors, thin forest-green steel grid, clear glass
y6=62;K6=k(y6);w6,h6=11.2*K6,30.5*K6;x6=at(-22.6,y6)-w6/2;fl=31;zz=.0;fh=h6/fl;nb=16
green=mat('green',(.018,.060,.042),.35,.4,(.010,.035,.026),.5)
boxes('m560',[(x6,x6+w6,y6,y6+13,0,h6)],mat('g560',(.010,.022,.022),.2,.08))
boxes('m560v',[(x6+i*w6/nb-(.10 if i%4 else .17),x6+i*w6/nb+(.10 if i%4 else .17),y6-.3,y6,0,h6+.5)for i in range(nb+1)]+[(x6+w6,x6+w6+.25,y6+i*1.08-.08,y6+i*1.08+.08,0,h6+.5)for i in range(13)]+[(x6-.25,x6,y6+i*1.08-.08,y6+i*1.08+.08,0,h6+.5)for i in range(13)],green)
boxes('m560h',[(x6-.1,x6+w6+.1,y6-.22,y6,i*fh-.10,i*fh+.10)for i in range(fl+1)]+[(x6-.3,x6+w6+.3,y6-.4,y6+13.3,h6,h6+.7)],green)
v=[];f=[];cols=[]
for i in range(nb):
    for j in range(fl):
        if random.random()<.2:continue
        a_=x6+i*w6/nb+.12;b_=x6+(i+1)*w6/nb-.12;z=j*fh+.14;t=(j+1)*fh-.16;q=len(v);v+=[(a_,y6-.04,z),(b_,y6-.04,z),(b_,y6-.04,t),(a_,y6-.04,t)];f.append((q,q+1,q+2,q+3));s_=random.uniform(.14,.36);cols+=[(.92*s_,.90*s_,.62*s_,1)]*4
me=bpy.data.meshes.new('w');me.from_pydata(v,[],f);ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
for i,cc in enumerate(cols):ca.data[i].color=cc
me.materials.append(wm);sc.collection.objects.link(bpy.data.objects.new('w560',me))
MISSION=(Vector((x6,y6,h6+.8)),Vector((x6+w6,y6,h6+.8)))
# Ferry Building
yf=26;Kf=k(yf);x=at(9.75,yf);fm=mat('ferry',(.42,.39,.35),0,.7,(.9,.62,.36),.10);dkf=mat('fd',(.05,.04,.035),0,.6)
boxes('ferry',[(x-1.15,x+1.15,yf,yf+2.3,BASE,14.2),(x-1.45,x+1.45,yf-.3,yf+2.6,13.9,14.4),(x-.85,x+.85,yf+.3,yf+2,14.4,16.6),(x-1.05,x+1.05,yf+.1,yf+2.2,16.5,16.9),(x-.55,x+.55,yf+.6,yf+1.7,16.9,18.9),(x-.70,x+.70,yf+.45,yf+1.85,18.8,19.1),(x-.05,x+.05,yf+1,yf+1.1,19,21.6),(x-6,x+4.3,yf+1.5,yf+8,BASE,5.2)],fm)
loft('dome',[ring(x,yf+1.15,.5,19.1,2,16),ring(x,yf+1.15,.42,19.7,2,16),ring(x,yf+1.15,.12,20.2,2,16)],fm)
cv=[(x+.82*math.cos(t*math.pi/16),yf-.06,12.2+.82*math.sin(t*math.pi/16))for t in range(32)];meshy('clock',cv,[tuple(range(32))],glow((1,.84,.60),.25 if DARK else 1.9));boxes('hands',[(x-.04,x+.04,yf-.12,yf-.08,12.2,12.85),(x,x+.42,yf-.12,yf-.08,12.16,12.24)],dkf)
boxes('fw',[(x-.75+i*.55,x-.45+i*.55,yf-.05,yf,z,z+1.2)for i in range(3)for z in(4.5,6.6,8.7)],dkf)
# palms along the Embarcadero, only between the buildings
pt=mat('trunk',(.03,.022,.016),0,.8);pl=bpy.data.materials.new('leaf');pl=mat('leaf',(.012,.028,.018),0,.8)
for px_ in(-79.5,-75,-46.6,-44.3,-19.6,-17.4,7.4,12.0,38.0,41.4,70.6,75,79.5,84):
    for y in(-4.5,):
        X0=px_+random.uniform(-.3,.3);h=random.uniform(5.2,6.6);boxes('tr',[(X0-.10,X0+.10,y,y+.2,BASE,BASE+h)],pt);v=[];f=[]
        for a in range(15):
            t=2*math.pi*a/15+random.uniform(-.15,.15);R=random.uniform(1.25,1.7);dz=random.uniform(-.1,.5);prev=None
            for q in range(5):
                u=q/4;r=R*u;z=BASE+h+dz*u+.75*u-1.7*u*u;wd=.17*(1-u*.75);cx_,cy_=X0+r*math.cos(t),y+r*math.sin(t);nx,ny=-math.sin(t)*wd,math.cos(t)*wd;n0=len(v);v+=[(cx_+nx,cy_+ny,z-.12),(cx_,cy_,z+.05),(cx_-nx,cy_-ny,z-.12)]
                if prev is not None:f+=[(prev,prev+1,n0+1,n0),(prev+1,prev+2,n0+2,n0+1)]
                prev=n0
        meshy('leaf',v,f,pl)
# water
me=bpy.data.meshes.new('water');me.from_pydata([(-900,-400,-.6),(900,-400,-.6),(900,-9,-.6),(-900,-9,-.6)],[],[(0,1,2,3)]);wa=mat('water',(.006,.014,.026),0,.045);me.materials.append(wa);sc.collection.objects.link(bpy.data.objects.new('water',me))
nt=wa.node_tree;no=nt.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1;no.inputs['Detail'].default_value=4;mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.22,.75,1);tc=nt.nodes.new('ShaderNodeTexCoord');bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.22;bu.inputs['Distance'].default_value=.35
nt.links.new(tc.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],no.inputs['Vector']);nt.links.new(no.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
# dusk sky with thin cloud bands
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;nt.nodes.clear();N=nt.nodes.new;l=nt.links.new
tc=N('ShaderNodeTexCoord');sp=N('ShaderNodeSeparateXYZ');cr=N('ShaderNodeValToRGB');bg=N('ShaderNodeBackground');o=N('ShaderNodeOutputWorld');l(tc.outputs['Generated'],sp.inputs[0])
E=cr.color_ramp.elements;E[0].position=0;E[0].color=(.95,.46,.23,1);E[1].position=.75;E[1].color=(.010,.026,.075,1)
for p,c in((.05,(.83,.45,.31,1)),(.11,(.46,.38,.42,1)),(.19,(.155,.235,.40,1)),(.34,(.045,.10,.225,1))):e=E.new(p);e.color=c
l(sp.outputs['Z'],cr.inputs[0])
mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.6,1.6,15);no=N('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.7;no.inputs['Detail'].default_value=9;no.inputs['Roughness'].default_value=.62;r2=N('ShaderNodeValToRGB');r2.color_ramp.elements[0].position=.50;r2.color_ramp.elements[1].position=.74;mx=N('ShaderNodeMix');mx.data_type='RGBA';cl=N('ShaderNodeValToRGB')
CE=cl.color_ramp.elements;CE[0].color=(1.0,.50,.28,1);CE[1].position=.42;CE[1].color=(.10,.14,.25,1);e=CE.new(.16);e.color=(.75,.40,.36,1)
l(tc.outputs['Generated'],mp.inputs[0]);l(mp.outputs[0],no.inputs['Vector']);l(no.outputs[0],r2.inputs[0]);l(sp.outputs['Z'],cl.inputs[0]);fac=N('ShaderNodeMath');fac.operation='MULTIPLY';fac.inputs[1].default_value=.75;l(r2.outputs[0],fac.inputs[0]);l(fac.outputs[0],mx.inputs[0]);l(cr.outputs[0],mx.inputs[6]);l(cl.outputs[0],mx.inputs[7]);l(mx.outputs[2],bg.inputs[0]);bg.inputs[1].default_value=.62;l(bg.outputs[0],o.inputs[0])
for e,rot,c,z in((1.1,(math.radians(-84),0,math.radians(-28)),(1,.50,.26),0),(.35,(math.radians(62),0,math.radians(24)),(.50,.66,1),0)):
    L=bpy.data.lights.new('sun','SUN');L.energy=e;L.color=c;L.angle=.12;L.specular_factor=0;o=bpy.data.objects.new('sun',L);o.rotation_euler=rot;sc.collection.objects.link(o)
# camera
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);sc.collection.objects.link(cam);sc.camera=cam;cam.location=(-4,-205,9);cam.rotation_euler=(math.radians(90),0,0);cd.lens=42;cd.shift_y=.085;cd.clip_end=3000;cd.shift_x=0
bpy.context.view_layer.update()
P=[]
for yr,a,b,c,_ in tops:
    A,B,C=(proj(sc,cam,q)for q in(a,b,c));P.append(dict(year=yr,x=round(A.x,4),x2=round(B.x,4),top=round(1-A.y,4),base=round(1-C.y,4)))
A,B=(proj(sc,cam,q)for q in MISSION);P.append(dict(name='560 Mission',x=round(A.x,4),x2=round(B.x,4),top=round(1-A.y,4)))
json.dump(P,open(OUT.rsplit('.',1)[0]+'.json','w'));print(P)
B={}
for n,sx,y,z in(('salesforce',-36,Y,49.2),('pyramid',6.6,Y,46.7),('fremont',-45.4,Y,44.2),('sutro',39.6,sy,31)):
    q=proj(sc,cam,Vector((at(sx,y),y+8,z*k(y))));B[n]=(round(q.x*2400),round((1-q.y)*1091))
print('BEACONS',B,'DECK',[round((1-proj(sc,cam,Vector((at(-80,yb),yb,(dk+.35)*Kb))).y)*1091)],'WATER',round((1-proj(sc,cam,Vector((0,-11.4,-.6))).y)*1091),'QUAY',round((1-proj(sc,cam,Vector((0,-8.6,BASE))).y)*1091))
if MODE=='depth':
    m=bpy.data.materials.new('d');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();N=nt.nodes.new;l=nt.links.new;c=N('ShaderNodeCameraData');lg=N('ShaderNodeMath');lg.operation='LOGARITHM';lg.inputs[1].default_value=math.e;l(c.outputs['View Z Depth'],lg.inputs[0]);mr=N('ShaderNodeMapRange');mr.inputs['From Min'].default_value=math.log(200);mr.inputs['From Max'].default_value=math.log(780);l(lg.outputs[0],mr.inputs['Value']);e=N('ShaderNodeEmission');l(mr.outputs[0],e.inputs[0]);o=N('ShaderNodeOutputMaterial');l(e.outputs[0],o.inputs[0])
    bpy.context.view_layer.material_override=m;sc.view_settings.view_transform='Raw';sc.view_settings.look='None';sc.view_settings.exposure=0;sc.cycles.use_denoising=False;sc.render.image_settings.color_mode='BW'
if MODE=='ferry':
    for o in list(sc.objects):
        if o.type=='MESH':bpy.data.objects.remove(o)
    wh=mat('wh',(.55,.57,.60),0,.45);nv=mat('nv',(.02,.05,.10),0,.4);wl=glow((1,.70,.38),3.2)
    prof=[(-9.5,1.4),(-9.2,0),(8.6,0),(10.6,1.5)];v=[(x,y,z)for y in(-1.9,1.9)for x,z in prof];meshy('hull',v,[(0,1,2,3),(7,6,5,4),(0,3,7,4),(3,2,6,7),(1,0,4,5)],nv)
    boxes('dk',[(-9.4,10.2,-1.95,1.95,1.36,1.52),(-8.4,6.8,-1.7,1.7,1.5,2.9),(-8.7,7.2,-1.8,1.8,2.9,3.05),(-6.6,4.4,-1.5,1.5,3.05,4.3),(-6.9,4.7,-1.6,1.6,4.3,4.42),(2.0,4.2,-1.1,1.1,4.42,5.4),(1.8,4.5,-1.2,1.2,5.4,5.5),(-4.6,-3.4,-.6,.6,4.42,5.9)],wh)
    boxes('win',[(-8+i*.96,-7.35+i*.96,-1.74,-1.7,1.95,2.6)for i in range(15)]+[(-6.2+i*.96,-5.55+i*.96,-1.54,-1.5,3.4,4.0)for i in range(11)]+[(2.2,4.0,-1.14,-1.1,4.75,5.2)],wl)
    boxes('rail',[(-9.2+i*.7,-9.16+i*.7,-1.9,-1.88,1.5,2.0)for i in range(4)]+[(7.4+i*.6,7.44+i*.6,-1.9,-1.88,1.5,2.05)for i in range(5)]+[(-1.2,-1.12,-.05,.05,4.42,7.0)],wh)
    cd.type='ORTHO';cd.ortho_scale=22;cd.shift_x=cd.shift_y=0;cam.location=(.5,-60,3.4)
bpy.ops.render.render(write_still=True)
