# Small smoke-and-fire simulation. Writes temperature and soot volumes for a set of moments
import numpy as np,sys,time
from numba import njit,prange
from scipy import fft as sf
from scipy.ndimage import gaussian_filter,zoom
kind,seed,N,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
NX,NY,NZ=N,N,N*3//4;rs=np.random.RandomState(seed);f4=np.float32
def noise(sig,n=1):
    o=0;a=1
    for k in range(n):
        s=sig/2**k;c=max(1,s/2.);sh=[int(np.ceil(d/c))+3 for d in(NX,NY,NZ)];g=gaussian_filter(rs.randn(*sh),s/c,mode='wrap');g=zoom(g,[(d+4)/(q) for d,q in zip((NX,NY,NZ),sh)],order=1)[:NX,:NY,:NZ];o=o+a*g/g.std();a*=.5
    return o.astype(f4)
@njit(parallel=True,fastmath=True)
def adv(f,u,v,w,dt):
    nx,ny,nz=f.shape;o=np.empty_like(f)
    for i in prange(nx):
        for j in range(ny):
            for k in range(nz):
                x=min(max(i-dt*u[i,j,k],0.),nx-1.001);y=min(max(j-dt*v[i,j,k],0.),ny-1.001);z=min(max(k-dt*w[i,j,k],0.),nz-1.001)
                a=int(x);b=int(y);c=int(z);p=x-a;q=y-b;r=z-c
                o[i,j,k]=((f[a,b,c]*(1-p)+f[a+1,b,c]*p)*(1-q)+(f[a,b+1,c]*(1-p)+f[a+1,b+1,c]*p)*q)*(1-r)+((f[a,b,c+1]*(1-p)+f[a+1,b,c+1]*p)*(1-q)+(f[a,b+1,c+1]*(1-p)+f[a+1,b+1,c+1]*p)*q)*r
    return o
def mac(f,u,v,w,dt):
    a=adv(f,u,v,w,dt);b=adv(a,u,v,w,-dt);c=a+.5*(f-b);lo=np.minimum(a*.6,a);return np.clip(c,a*.55,a*1.6+1e-3) if f.min()>=0 else a+.35*(f-b)
kx=2*np.pi*sf.fftfreq(NX)[:,None,None];ky=2*np.pi*sf.fftfreq(NY)[None,:,None];kz=2*np.pi*sf.rfftfreq(NZ)[None,None,:]
K2=(2-2*np.cos(kx)+2-2*np.cos(ky)+2-2*np.cos(kz)).astype(f4);K2[0,0,0]=1
g=lambda f,a:(np.roll(f,-1,a)-np.roll(f,1,a))*.5
def project(u,v,w,src):
    d=(np.roll(u,-1,0)-u)+(np.roll(v,-1,1)-v)+(np.roll(w,-1,2)-w)-src;P=sf.rfftn(d,workers=2);P/=-K2;P[0,0,0]=0;p=sf.irfftn(P,s=d.shape,workers=2).astype(f4);return u-(p-np.roll(p,1,0)),v-(p-np.roll(p,1,1)),w-(p-np.roll(p,1,2))
def confine(u,v,w,e):
    a=g(w,1)-g(v,2);b=g(u,2)-g(w,0);c=g(v,0)-g(u,1);m=np.sqrt(a*a+b*b+c*c);x,y,z=g(m,0),g(m,1),g(m,2);l=np.sqrt(x*x+y*y+z*z)+1e-4;x/=l;y/=l;z/=l;return e*(y*c-z*b),e*(z*a-x*c),e*(x*b-y*a)
X,Y,Z=np.meshgrid((np.arange(NX)+.5)/N-.5,(np.arange(NY)+.5)/N,(np.arange(NZ)+.5)/N-NZ/N/2,indexing='ij');X,Y,Z=[q.astype(f4) for q in(X,Y,Z)]
P=dict(fire=dict(cy=.36,r=.085,steps=80,buoy=36,burn=.15,exp=3.3,cool=.030,conf=.9,soot=.26,imp=12.,drag=.94),
 dirt=dict(cy=.06,r=.06,steps=84,buoy=8,burn=.25,exp=1.9,cool=.10,conf=.55,soot=.5,imp=0,drag=.968),
 puff=dict(cy=.44,r=.15,steps=64,buoy=0,burn=0,exp=0,cool=.2,conf=.62,soot=0,imp=4.4,drag=.955),
 lick=dict(cy=.36,r=.12,steps=44,buoy=95,burn=.14,exp=1.7,cool=.05,conf=.75,soot=.22,imp=4.,drag=.95),
 hit=dict(cy=.5,r=.05,steps=34,buoy=5,burn=.32,exp=2.0,cool=.050,conf=.6,soot=.3,imp=3.,drag=.93))[kind]
n1=noise(N*.085,3);n2=noise(N*.05,2);c=np.array([0,P['cy'],0]);R=np.sqrt(X**2+(Y-c[1])**2+Z**2);S=N/128
rad=P['r']*(1+.26*n1);core=1/(1+np.exp((R-rad)/.006));BL=[(0,0,0,1)]
if kind in('fire','puff','lick'):
    q=P['r'];BL+=[(q*1.15*np.sin(a)*np.cos(e),q*1.15*np.sin(e),q*1.0*np.cos(a)*np.cos(e),rs.uniform(.38,.72)) for a,e in zip(rs.uniform(0,6.28,7),rs.uniform(-.7,1.2,7))]
    for bx,by,bz,m in BL[1:]:core=np.maximum(core,1/(1+np.exp((np.sqrt((X-bx)**2+(Y-c[1]-by)**2+(Z-bz)**2)-rad*m)/.006)))
F=(core*(.8+.35*n2)).clip(0).astype(f4);T=(core*1.0).astype(f4);D=np.zeros_like(T);u=np.zeros_like(T);v=u.copy();w=u.copy()
sh=noise(N*.14,2);env=np.exp(-(R/(P['r']*1.5))**2)
if P['imp']:
    m=P['imp']*S*.55*np.exp(-(R/(P['r']*2))**2);u+=m*noise(N*.09,2);v+=m*noise(N*.09,2);w+=m*noise(N*.09,2)
    a=P['imp']*S*env*np.clip(1+1.0*sh,.05,None);u+=a*X/(R+.02);v+=a*(Y-c[1])/(R+.02);w+=a*Z/(R+.02)
if kind=='puff':D=(core*(.85+.4*n2)).clip(0).astype(f4);T*=0;F*=0
if kind=='dirt':
    D=(core*1.6).astype(f4)*0
u,v,w=[q.astype(f4) for q in(u,v,w)]
jets=[];JY=.05
if kind=='hit':
    JY=.5;m_=17
    for q in range(m_):
        th=q/m_*6.283+rs.uniform(-.2,.2);el=rs.uniform(-.75,.75);jets.append((np.cos(th)*np.cos(el),np.sin(th)*np.cos(el),np.sin(el),rs.uniform(.35,1.25)))
if kind=='dirt':
    for q in range(24):
        th=rs.uniform(0,2*np.pi);el=rs.uniform(.12,1.0)**1.3*1.0;jets.append((np.sin(th)*np.sin(el),np.cos(el),np.cos(th)*np.sin(el),rs.uniform(.45,1.2)))
keep=[];t0=time.time();nf=16
BR=np.clip(.75+.55*noise(N*.10,2),.12,2.).astype(f4)
for s in range(P['steps']):
    dt=1.0
    if jets:
        hot_=kind=='hit';k=max(0,1-s/(9 if hot_ else 17))
        if k>0:
            for(a,b,e,m)in jets:
                l=X*a+(Y-JY)*b+Z*e;q=np.sqrt(np.maximum(0,X**2+(Y-JY)**2+Z**2-l*l));reach=.03+(.080 if hot_ else .055)*s*m;h=(np.exp(-(q/((.012 if hot_ else .017)+(.045 if hot_ else .060)*np.maximum(l,0)))**2)*(l>0)*(l<reach)).astype(f4);p=(8.0 if hot_ else 9.0)*S*m*k;u+=h*(a*p-u)*.8;v+=h*(b*p-v)*.8;w+=h*(e*p-w)*.8;D=np.maximum(D,h*(.42 if hot_ else 1.5)*min(1,k*1.4)*(1+.4*n2)).astype(f4);T=np.maximum(T,h*1.35*k*(1+.25*n2)).astype(f4) if hot_ else T
        u,v,w=[q.astype(f4) for q in(u,v,w)];v-=(0 if hot_ else .055)*S*D
    br=F*P['burn']*BR;F-=br;T=np.minimum(T+br*1.9,1.6);D+=br*P['soot']*2.0
    if kind=='fire':D+=(np.clip(.55-T,0,1)*np.clip(T-.12,0,1)*.17).astype(f4)
    v+=(P['buoy']*S*.0016*np.clip(T-.05,0,1.2)).astype(f4)
    if kind=='puff':v+=(.010*S*D).astype(f4)
    a,b,e=confine(u,v,w,P['conf']*S*(1 if s<P['steps']*.7 else .5));u+=a;v+=b;w+=e
    src=br*P['exp'];u,v,w=project(u,v,w,src)
    dr=P['drag'];u*=dr;v*=dr;w*=dr
    if kind=='dirt':v[:,:int(.05*N),:]=np.maximum(v[:,:int(.05*N),:],0)
    F,T,D=[np.maximum(mac(q,u,v,w,dt),0) for q in(F,T,D)];u,v,w=adv(u,u,v,w,dt),adv(v,u,v,w,dt),adv(w,u,v,w,dt)
    T-=P['cool']*(.35+T*T*1.1)*np.clip(T*8,0,1);T=np.maximum(T,0).astype(f4);D*=(.992 if kind!='puff' else .985);D=D.astype(f4);F=F.astype(f4)
    keep.append((T.astype(np.float16),D.astype(np.float16)))
E_={'fire':1.45,'dirt':1.35,'puff':1.25,'lick':1.15,'hit':1.3}[kind];nf={'fire':16,'dirt':16,'puff':12,'lick':8,'hit':8}[kind]
ix=[min(P['steps']-1,int(round((P['steps']-1)*(i/(nf-1))**E_+(.6 if i==0 else 0)))) for i in range(nf)]
np.savez(out,T=np.stack([keep[i][0] for i in ix]),D=np.stack([keep[i][1] for i in ix]));print(kind,seed,ix,round(time.time()-t0,1),'s')
