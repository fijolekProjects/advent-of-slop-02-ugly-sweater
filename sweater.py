"""Generate the garment with Blender in background mode from the repo root."""
import bpy, struct
from math import *
bpy.ops.wm.read_factory_settings(use_empty=True)
def ease(x):
    t=min(1,max(0,x))
    return t*t*(3-2*t)
def gauss(x):return exp(-x*x)
def shape(x,p):return copysign(abs(x)**p,x)
def body(a,t):
    s,c=sin(a),cos(a)
    k=ease((t-.895)/.105)
    w=1.135+.037*sin(4*t)+.047*gauss((t-.84)/.06)-.077*ease((t-.85)/.055)
    x=w*s
    h=1.396-.142*abs(s)**2
    y=h*(1-t)-1.44*t+.015*sin(x*5+.6)*t+.012*sin(8*x+3*t)*t
    z=.39*shape(c,.56)
    f=.021*sin(10*x+4*t)+.014*sin(19*x-4*t)+.025*sin(6*x-3*t)
    f+=.048*sin(35*t-8*abs(x)+2*x)*gauss((t-.81)/.123)
    f+=.048*sin(31*t+12*abs(x))*gauss((abs(x)-1)/.31)*gauss((t-.37)/.19)
    z+=c*f*(1-.82*k)
    # Shoulder yoke contracts into an oval neck opening
    q=ease(1-t/.108)
    x=x*(1-q)+.475*s*q
    z=z*(1-q)+.327*c*q
    y+=q*(.031-.125*c-.081*c*c)
    return (x,y,z,144*(a/pi+1),168*t)
def sleeve(side):
    def point(a,t):
        s,c=sin(a),cos(a)
        cuff=ease((t-.866)/.047)
        r=(.432-.14*t-.065*cuff+.021*sin(5*t)+.04*gauss((t-.84)/.061))
        r*=.34+.66*sqrt(max(0,1-max(0,1-t/.153)**2))
        r+=(.024*sin(50*t+3*s+side)+.013*sin(81*t-4*s))* (gauss((t-.79)/.14)+gauss((t-.47)/.106))
        x=.812+1.268*t+.064*sin(3*t)
        y=1.109-2.381*t+.024*sin(t*7)
        return (side*(x+.898*r*s),y+.44*r*s,r*c*.91-.046+.046*sin(8*t)+.012*sin(a*8+t*4),48*(a/pi+1),168*t)
    return point
def neck(a,t):
    b=2*pi*t
    r=.076*cos(b)
    c=cos(a)
    return ((.455+r)*sin(a),1.39-.125*c-.081*c*c+.091*sin(b)+.068*cos(b)*(-c),(.326+r*.72)*c,120*(1+a/pi),32*t)
with open('public/knit.bin','wb') as out:
    for name,fn,n,m in [('body',body,256,144),('right',sleeve(1),96,128),('left',sleeve(-1),96,128),('neck',neck,176,32)]:
        pts=[fn(i*2*pi/n-pi,j/m) for j in range(m+1) for i in range(n)]
        faces=[]
        for j in range(m):
            for i in range(n):
                b=j*n+i
                d=j*n+(i+1)%n
                face=(b,b+n,d+n,d)
                faces.append(face[::-1] if name in ['neck','left'] else face)
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata([p[:3] for p in pts],[],faces)
        mesh.update()
        obj=bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(obj)
        for poly in mesh.polygons:poly.use_smooth=True
        out.write(struct.pack('<HH',n,m))
        for j in range(m+1):
            for i in range(n+1):
                idx=j*n+i%n
                x,y,z,u,v=pts[idx]
                if i==n:u=2*pts[n//2][3]
                normal=mesh.vertices[idx].normal
                out.write(struct.pack('<8h',*[round(k*10000) for k in (x,y,z,*normal)],round(u*100),round(v*100)))
