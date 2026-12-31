# Shades the simulated volumes in five styles and packs each into a sheet: color on top, opacity below
import numpy as np,json,sys,os
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates,binary_dilation,zoom,label
from shade import volume,ramp,FIRE
W,H=2048,1536;HERE=os.path.dirname(os.path.abspath(__file__));OUT=HERE+'/../../src/fx';NAME={4:'arcade'};os.chdir(HERE);os.makedirs(OUT,exist_ok=True)
VOL={}
def load(n):
    if n not in VOL:
        VOL.clear()
        z=np.load(f'v/{n}.npz');T=z['T'];D=z['D'];m=(T.max((0,3))>.10)|(D.max((0,3))>.05);x=np.where(m.any(1))[0];y=np.where(m.any(0))[0];x0,x1,y0,y1=x[0],x[-1]+1,y[0],y[-1]+1;s=int(max(x1-x0,y1-y0)*1.04)+2;nx,ny=T.shape[1:3];a=(x0+x1-s)//2;b=(y0+y1-s)//2
        T,D=[np.pad(q,((0,0),(s,s),(s,s),(0,0)))[:,a+s:a+2*s,b+s:b+2*s] for q in(T,D)]
        cy={'fire':.36,'dirt':.05,'puff':.46,'lick':.36,'hit':.5}[n[:-1]]*ny;VOL[n]=(T,D,round((s/2-(nx/2-a))/s,3),round((s/2-(cy-b))/s,3))
    return VOL[n]
# ---------------------------------------------------------------- shading
def real(T,D,S,seed,fr,**k):return volume(T,D,S,seed=seed,**k)
def glow(T,D,S,seed,fr,emit=1.,smoke=.5,**k):
    c,a=volume(T,D*0,S,seed=seed,emit=.55*emit,stops=[(0,(0,0,0)),(.10,(.30,.03,.02)),(.3,(.85,.17,.03)),(.55,(1.1,.48,.08)),(.85,(1.25,.9,.35)),(1.3,(1.4,1.35,1.1))],warp=.6);s,b=volume(T*0,gaussian_filter(D,(1.2,1.2,1.2)),S,seed=seed,dens=.13*smoke*np.clip((fr-.30)/.35,.05,1),alb=(.62,.64,.68),self_=.5,warp=.6)
    g=np.stack([gaussian_filter(c[...,i],S*.035) for i in range(3)],-1);c=c*.85+g*.55;e=np.clip(a*.25,0,1);return c+s*(1-e[...,None]),np.clip(e+b*(1-e),0,1)
def surf(T,D,thr,b=1.5):
    t=gaussian_filter(T,b);d=gaussian_filter(D,b);m=np.maximum(d*1.0,t*1.25);nz=m.shape[2];hit=m>thr;any_=hit.any(2);z=nz-1-np.argmax(hit[:,:,::-1],2);I,J=np.indices(z.shape);ts=np.maximum.reduce([t[I,J,np.clip(z-q,0,nz-1)] for q in(0,2,4)]);z=np.where(any_,z,0).astype(np.float32);return any_,z,ts,m
def big(A,S,o=1):
    n=A.shape[0];g=(np.arange(S)+.5)*n/S-.5;I,J=np.meshgrid(g,g,indexing='ij');return map_coordinates(A.astype(np.float32),(I,J),order=o,mode='nearest')
CEL=dict(hot=[(1.0,(1,.98,.86)),(.70,(1,.86,.30)),(.44,(1,.52,.10)),(.22,(.64,.16,.06))],sm=[(.40,.35,.33),(.255,.215,.21),(.135,.11,.115)],line=(.16,.05,.04))
def cel(T,D,S,seed,fr,thr=.20,sm=None,line=None,b=1.7,ol=.010,bands=(.5,.05)):
    f=max(0,(fr-.55)/.45);th=thr*(1+f*f*9);T=T*(1-.75*f);on,z,ts,m=surf(T,D,th,b)
    if not on.any():return np.zeros((S,S,3)),np.zeros((S,S))
    # crisp edge at sprite resolution: threshold of the smoothly enlarged field
    pk=big(m.max(2),S);A=pk>th;zz=np.where(on,z,np.nan);from scipy.ndimage import distance_transform_edt as edt
    ix=edt(~on,return_distances=False,return_indices=True);z=z[tuple(ix)];ts=ts[tuple(ix)];zs=gaussian_filter(z,1.3);zb=big(zs,S);tb=big(gaussian_filter(ts,.8),S);k=S/T.shape[0];gx,gy=np.gradient(gaussian_filter(zb,S*.008));gx*=k;gy*=k;l=1/np.sqrt(1+gx*gx+gy*gy);L=(-.50,.68,.54);lit=(-gx*L[0]-gy*L[1]+L[2])*l
    C=np.zeros((S,S,3),np.float32);sm=sm or CEL['sm'];C[:]=sm[2];C[lit>bands[1]]=sm[1];C[lit>bands[0]]=sm[0]
    w=tb+.16*(lit-.4)
    for q,c in CEL['hot'][::-1]:C[w>q]=c
    # ink: outline and folds
    o=max(1,int(round(S*ol)));er=~binary_dilation(~A,iterations=o,border_value=0);zr=big(z,S);gx,gy=np.gradient(zr);fold=(np.hypot(gx,gy)*k>5.2)&(tb<.62);ink=(A&~er&(tb<.85))|(A&fold)
    lc=np.where((tb>.42)[...,None],(.62,.13,.04),line or CEL['line']);C=np.where(ink[...,None],lc,C);C*=A[...,None];return C.transpose(1,0,2)[::-1],A.T[::-1].astype(np.float32)
PAL=np.array([(255,250,214),(255,226,104),(255,176,40),(240,108,20),(186,56,16),(112,30,20),(52,34,34),(84,74,70),(126,114,104),(170,158,144)],np.float32)/255
GREY=np.array([(255,255,255),(224,224,224),(186,186,188),(146,146,150),(106,106,112),(72,72,78)],np.float32)/255
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
def pixel(T,D,S,seed,fr,px=48,pal=PAL,thr=.42,**k):
    c,a=volume(T,D,px*3,seed=seed,**k);c=c.reshape(px,3,px,3,3).mean((1,3));a=a.reshape(px,3,px,3).mean((1,3));f=max(0,(fr-.45)/.55);b=np.tile(BAY,(px//4+1,px//4+1))[:px,:px];A=a>thr+f*f*.52+b*(.10+f*.5)
    A&=~(~np.pad(A,1)[2:,1:-1]&~np.pad(A,1)[:-2,1:-1]&~np.pad(A,1)[1:-1,2:]&~np.pad(A,1)[1:-1,:-2]);c=c/np.maximum(a[...,None],.05);c=np.clip((c-.08)*1.12+b[...,None]*.13,0,1.2);d=((c[:,:,None]-pal[None,None])**2*np.array([.9,1.2,.8])).sum(-1);C=pal[d.argmin(-1)]*A[...,None];r=S//px;C=np.repeat(np.repeat(C,r,0),r,1);A=np.repeat(np.repeat(A,r,0),r,1);p=S-C.shape[0];return np.pad(C,((p//2,p-p//2),(p//2,p-p//2),(0,0))),np.pad(A.astype(np.float32),((p//2,p-p//2),(p//2,p-p//2)))
# ---------------------------------------------------------------- flat shapes: muzzle tongues and flash stars
def nz(sh,s,r):q=gaussian_filter(r.randn(*sh),s);return q/q.std()
def heat(t,style):
    if style==1:c=ramp(t,[(0,(0,0,0)),(.1,(.25,.04,.02)),(.35,(.9,.25,.05)),(.7,(1.2,.75,.25)),(1.1,(1.4,1.35,1.1))]);return c*np.clip(t*2,0,1)[...,None],np.clip(t*.25,0,.3)
    if style==2:
        c=np.zeros(t.shape+(3,));a=t>.14
        for q,k in[(.14,(.80,.20,.07)),(.30,(1,.52,.10)),(.52,(1,.86,.30)),(.80,(1,.98,.86))]:c[t>q]=k
        return c,a.astype(float)
    if style==4:
        q=4;t=t[:t.shape[0]//q*q,:t.shape[1]//q*q];h,w=t.shape[0]//q,t.shape[1]//q;t=t.reshape(h,q,w,q).mean((1,3));t=t+np.tile(BAY,(h//4+1,w//4+1))[:h,:w]*.07;c=np.zeros((h,w,3));a=t>.16
        for v,k in[(.16,PAL[4]),(.30,PAL[3]),(.46,PAL[2]),(.64,PAL[1]),(.88,PAL[0])]:c[t>v]=k
        return np.repeat(np.repeat(c,q,0),q,1),np.repeat(np.repeat(a,q,0),q,1).astype(float)
    a=np.clip(t*2.6-.12,0,1);c=ramp(t*1.15,FIRE)*a[...,None]*(1 if style==0 else np.array([.92,.86,.84]));return np.clip(c,0,1.3),a*.85
def muzzle(style,v,f):
    r=np.random.RandomState(40+v*7+f);h,w=128,256;x=(np.arange(w)+.5)/w;y=((np.arange(h)+.5)/h-.5)*2;Y,X=np.meshgrid(y,x,indexing='ij');n=nz((h,w),7,r);m=nz((h,w),3.2,r);L=[.80,.95,.88][f];wd=[.55,.74,.84][f]
    prof=np.clip(X/.05,0,1)**.6*np.clip((L-X)/L,0,1)**.65*(.42+.58*np.exp(-((X-.30)/.26)**2));q=np.abs(Y+.10*n*X)/(wd*prof+.012);t=np.clip(1.22-q*(1+.18*m),0,1.3)*(1.15-.5*X/L)
    t=np.maximum(t,np.clip(1-np.abs(Y)/.86,0,1)**.7*np.exp(-((X-.085-.10*np.abs(Y)+.02*n)/(.045*(1.2-np.abs(Y)).clip(.1)))**2)*(1.05 if f<2 else 0))# side vents
    if f==2:t=np.clip(t-.24-.24*np.clip(m,-1,1.4),0,1)*(X>.10)
    if f==1:t=np.clip(t-.08*np.clip(m,0,2),0,1.3)
    return heat(t*np.clip((1-X)/.04,0,1),style)
def star(style,v):
    r=np.random.RandomState(90+v);S=192;g=((np.arange(S)+.5)/S-.5)*2;Y,X=np.meshgrid(g,g,indexing='ij');R=np.hypot(X,Y);a=np.arctan2(Y,X);n=[9,7,11][v];t=np.zeros((S,S))
    for i in range(n):
        th=i/n*6.283+r.uniform(-.25,.25);l=r.uniform(.45,.95);w=r.uniform(.05,.10)*(1.3 if style in(2,4) else 1);u=X*np.cos(th)+Y*np.sin(th);p=np.abs(-X*np.sin(th)+Y*np.cos(th));t=np.maximum(t,np.clip(1-p/(w*np.clip(1-u/l,0,1)+.002),0,1)*(u>0)*np.clip(1.15-u/l*.8,0,1))
    t=np.maximum(t,np.clip(1.5-R/.24,0,1.2));return heat(t*np.clip((1-R)/.05,0,1),style)
# ---------------------------------------------------------------- the five sheets
b0=lambda n:{'fire':'boom','dirt':'boom'}.get(n[:-1],n[:-1])
def put(P,A,x,y,c,a):h,w=a.shape;P[y:y+h,x:x+w]=c;A[y:y+h,x:x+w]=a
def sheet(i,only=None):
    P=np.zeros((H,W,3),np.float32);A=np.zeros((H,W),np.float32);meta={}
    fire=dict(alb=(.2,.19,.18));SH={
     0:dict(boom=(['fire1','fire2'],lambda *q:real(*q,**fire)),puff=(['puff1','puff2','puff3'],lambda *q:real(*q,alb=(.86,.86,.86),amb=(.30,.32,.35),dens=.5,self_=.2)),lick=(['lick1','lick2','lick3'],lambda *q:real(*q,alb=(.2,.18,.17))),hit=(['hit1','hit2','hit3'],lambda *q:real(*q,alb=(.34,.32,.30),emit=1.3))),
     1:dict(boom=(['fire1','fire2'],glow),puff=(['puff1','puff2','puff3'],lambda *q:real(*q,alb=(.9,.9,.9),amb=(.5,.5,.52),dens=.10,self_=.5,warp=.5)),lick=(['lick1','lick2','lick3'],lambda *q:glow(*q,smoke=.15)),hit=(['hit1','hit2','hit3'],lambda *q:glow(*q,emit=1.6,smoke=.6))),
     2:dict(boom=(['fire1','fire2'],cel),puff=(['puff1','puff2','puff3'],lambda *q:cel(*q,thr=.17,sm=[(1,1,1),(.70,.70,.72),(.44,.43,.47)],line=(.20,.19,.22),b=2.0)),lick=(['lick1','lick2','lick3'],lambda *q:cel(*q,ol=.014)),hit=(['hit1','hit2','hit3'],lambda *q:cel(*q,ol=.014,thr=.16))),
     3:dict(boom=(['dirt1','fire2'],lambda T,D,S,s,f:real(T,D,S,s,f,alb=(.37,.31,.25),dens=.95,self_=.2,warp=1.5) if s<20 else real(T,D*1.8,S,s,f,alb=(.15,.14,.135),dens=.6,emit=.62)),puff=(['puff1','puff2','puff3'],lambda *q:real(*q,alb=(.88,.83,.76),amb=(.26,.26,.27),dens=1.1,self_=.24,warp=1.4)),lick=(['lick1','lick2','lick3'],lambda *q:real(*q,alb=(.12,.11,.10),emit=.75)),hit=(['dirt2','dirt3','hit1'],lambda T,D,S,s,f:real(T,D,S,s,f,alb=(.46,.40,.33),dens=1.,self_=.18,warp=1.5))),
     4:dict(boom=(['fire1','fire2'],lambda *q:pixel(*q,px=64,alb=(.46,.43,.41),dens=.5)),puff=(['puff1','puff2','puff3'],lambda *q:pixel(*q,px=42,pal=GREY,alb=(.95,.95,.97),amb=(.26,.27,.30),dens=.7)),lick=(['lick1','lick2','lick3'],lambda *q:pixel(*q,px=42,alb=(.34,.31,.29))),hit=(['hit1','hit2','hit3'],lambda *q:pixel(*q,px=42,alb=(.40,.37,.35),emit=1.4)))}[i]
    for g,(vs,fn) in SH.items():
        S=192 if g=='boom' else 128;nf={'boom':16,'puff':12,'lick':8,'hit':8}[g];st={'boom':0,'puff':0,'lick':36,'hit':60}[g];meta[g]=[]
        for v,n in enumerate(vs):
            T,D,ax,ay=load(n);meta[g].append([ax,ay]);m=len(T)
            for f in range(nf):
                q=f if m==nf else min(m-1,[0,1,2,3,4,6,9,13][f]);c,a=fn(T[q].astype(np.float32),D[q].astype(np.float32),S,(3 if g!='boom' or v==0 else 23),f/(nf-1));k=st+v*nf+f
                if g=='boom':x,y=k%10*192,k//10*192
                else:x,y=k%16*128,768+k//16*128
                put(P,A,x,y,c,a)
    for v in range(3):c,a=star(i,v);k=32+v;put(P,A,k%10*192,k//10*192,c,a)
    for v in range(2):
        for f in range(3):k=84+(v*3+f)*2;c,a=muzzle(i,v,f);put(P,A,k%16*128,768+k//16*128,c,a)
    im=np.concatenate([np.clip(P,0,1),np.repeat(np.clip(A,0,1)[...,None],3,2)],0);im=Image.fromarray((im*255+.5).astype(np.uint8))
    if i in(2,4):im.save(f'{OUT}/{NAME.get(i,i)}.webp',lossless=True,method=6)
    else:im.save(f'{OUT}/{NAME.get(i,i)}.webp',quality=82,method=6)
    json.dump(meta,open(f'{OUT}/{NAME.get(i,i)}.json','w'));bg=np.array([.42,.42,.40]);pv=np.clip(P+(1-A[...,None])*bg,0,1);Image.fromarray((pv*255).astype(np.uint8)).resize((W//2,H//2),Image.LANCZOS if i not in(4,) else Image.NEAREST).save(f'pv{i}.png');print(i,os.path.getsize(f'{OUT}/{NAME.get(i,i)}.webp')//1024,'KB',meta,flush=True)
if __name__=='__main__':
    for a in sys.argv[1:]:sheet(int(a))
