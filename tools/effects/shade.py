# Turns temperature/soot volumes into sprite frames. Returned colors are premultiplied by alpha
import numpy as np
from scipy.ndimage import gaussian_filter,zoom,map_coordinates
def ramp(t,stops):
    xs=[s[0] for s in stops];return np.stack([np.interp(t,xs,[s[1][c] for s in stops]) for c in range(3)],-1)
FIRE=[(0,(0,0,0)),(.12,(.22,.02,.0)),(.28,(.72,.10,.01)),(.48,(1.05,.30,.02)),(.72,(1.2,.60,.07)),(1.0,(1.35,1.02,.30)),(1.4,(1.5,1.4,.95))]
def up(V,size,seed,amp):
    # sharper detail: every slice is resampled through a little noise
    nx,ny,nz=V.shape;k=size/nx;r=np.random.RandomState(seed);W=[]
    for s,a in((size*.05,1.),(size*.022,.55)):
        W.append([gaussian_filter(r.randn(size,size+0),s)*s*3.5*a for _ in range(2)])
    dx=sum(w[0] for w in W)*amp;dy=sum(w[1] for w in W)*amp
    I,J=np.meshgrid((np.arange(size)+.5)/k-.5,(np.arange(size)+.5)/k-.5,indexing='ij');return I+dx/k,J+dy/k
def volume(T,D,size,seed=0,dens=.55,emit=1.,amb=(.30,.32,.36),key=(1.0,.93,.82),alb=(.42,.40,.38),stops=FIRE,warp=1.,self_=.16,L=(-.55,1,.55),tk=1.):
    T=T.astype(np.float32);D=D.astype(np.float32);nx,ny,nz=T.shape;q=128/nx;sg=D*dens*q
    # light from the upper left front: shadow gathered along that direction, one row at a time from the top
    S=np.zeros_like(D);acc=np.zeros((nx,nz),np.float32);from scipy.ndimage import shift
    for j in range(ny-1,-1,-1):
        acc=shift(acc,(-L[0]/L[1],-L[2]/L[1]),order=1,mode='constant');S[:,j,:]=acc;acc=acc+sg[:,j,:]
    S=gaussian_filter(S,1.0);lit=np.exp(-S*self_*2.2);sky=np.exp(-gaussian_filter(S,3)*self_*.7)
    I,J=up(T,size,seed,warp);C=np.zeros((size,size,3),np.float32);tr=np.ones((size,size),np.float32);amb=np.array(amb);key=np.array(key);alb=np.array(alb)
    s2=np.random.RandomState(seed+5)
    for k in range(nz-1,-1,-1):
        if D[:,:,k].max()<.004 and T[:,:,k].max()<.05:continue
        f=lambda A:map_coordinates(A,(I,J),order=1,mode='constant')
        d=f(sg[:,:,k]);t=f(T[:,:,k])*tk;l=f(lit[:,:,k]);sk=f(sky[:,:,k])
        a=1-np.exp(-d);ea=1-np.exp(-np.clip(t-.1,0,2)*.30*q*emit)
        col=(key*l[...,None]+amb*sk[...,None])*alb;C+=tr[...,None]*(col*a[...,None]+ramp(t,stops)*ea[...,None]);tr*=(1-a)*(1-ea*.75)
    return C.transpose(1,0,2)[::-1],(1-tr).T[::-1]
