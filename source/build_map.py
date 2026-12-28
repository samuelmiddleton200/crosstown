import sys,site;sys.path.append(site.getusersitepackages())
import json,math,re,collections
E=json.load(open('data2/osm.json',encoding='utf-8'))['elements']
LAT0,LON0=40.7580,-73.9855   # Times Square
KY=110574.0+0*1; KY=111132.9-559.8*math.cos(2*math.radians(LAT0)); KX=111412.8*math.cos(math.radians(LAT0))-93.5*math.cos(3*math.radians(LAT0))
A=math.radians(28.9)         # Manhattan's grid is tilted; turn it so avenues run straight up the map
CA,SA=math.cos(A),math.sin(A)
def P(g):
    e=(g['lon']-LON0)*KX; n=(g['lat']-LAT0)*KY
    x=e*CA-n*SA; up=e*SA+n*CA
    return (round(x,1),round(-up,1))   # +x = toward the East River, -z = uptown
def num(v):
    m=re.match(r'\s*(-?[\d.]+)',v or ''); 
    try: return float(m[1]) if m else None
    except: return None
def area(p): return sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))/2
def inside(x,y,p):
    c=False;j=len(p)-1
    for i in range(len(p)):
        a,b=p[i];d,e=p[j]
        if (b>y)!=(e>y) and x<(d-a)*(y-b)/(e-b)+a:c=not c
        j=i
    return c
def simp(p,tol):
    if len(p)<3:return p
    a,b=p[0],p[-1];L=math.hypot(b[0]-a[0],b[1]-a[1]);bi,bd=0,0
    for i in range(1,len(p)-1):
        d=abs((b[0]-a[0])*(a[1]-p[i][1])-(a[0]-p[i][0])*(b[1]-a[1]))/L if L>.01 else math.hypot(p[i][0]-a[0],p[i][1]-a[1])
        if d>bd:bi,bd=i,d
    return simp(p[:bi+1],tol)[:-1]+simp(p[bi:],tol) if bd>tol else [a,b]
def ring(geom):
    p=[P(g) for g in geom if g]
    if len(p)>1 and p[0]==p[-1]:p=p[:-1]
    if len(p)<3:return None
    k=max(range(len(p)),key=lambda i:math.hypot(p[i][0]-p[0][0],p[i][1]-p[0][1]))
    q=simp(p[:k+1],.35)[:-1]+simp(p[k:]+[p[0]],.35)[:-1]
    if len(q)<3 or abs(area(q))<6:return None
    return q if area(q)>0 else q[::-1]
def rings(e):
    if e['type']=='way':return [ring(e.get('geometry',[]))]
    # join outer pieces end to end
    segs=[[P(g) for g in m['geometry'] if g] for m in e.get('members',[]) if m.get('role')in('outer','') and m.get('geometry')]
    out=[]
    while segs:
        c=segs.pop()
        go=True
        while go and c[0]!=c[-1]:
            go=False
            for i,s in enumerate(segs):
                if s[0]==c[-1]:c+=s[1:]
                elif s[-1]==c[-1]:c+=s[::-1][1:]
                else:continue
                segs.pop(i);go=True;break
        if c[0]==c[-1]:c=c[:-1]
        if len(c)>=3 and abs(area(c))>6:out.append(c if area(c)>0 else c[::-1])
    return out
# ---- the island: real river shorelines on both sides, curved ends
N0,S0=-1505,1275
seg=[[P(g) for g in e['geometry'] if g] for e in E if e.get('tags',{}).get('natural')=='coastline']
def chain(pick):
    S=[s for s in seg if pick(s)];c=S.pop(0);go=True
    while go:
        go=False
        for i,s in enumerate(S):
            if s[0]==c[-1]:c=c+s[1:]
            elif s[-1]==c[0]:c=s[:-1]+c
            elif s[-1]==c[-1]:c=c+s[::-1][1:]
            elif s[0]==c[0]:c=s[::-1]+c[1:]
            else:continue
            S.pop(i);go=True;break
    return c
def side(pick,a,z):
    c=chain(pick);c=c if c[0][1]<c[-1][1] else c[::-1];i=next(i for i,p in enumerate(c) if p[1]>a);j=max(i for i,p in enumerate(c) if p[1]<z);print('side',len(c),c[i],c[j]);return simp(c[i:j+1],2.5)
W_=side(lambda s:all(-1700<p[0]<-900 for p in s),-1330,1120);E_=side(lambda s:1500<min(p[0] for p in s)<2010 and max(p[0] for p in s)<2350 ,-1330,1120)
def curve(K):
    out=[]
    for i in range(1,len(K)-2):
        a,b_,c,d=K[i-1:i+3]
        for k in range(8):
            t=k/8;out.append(tuple(round(.5*(2*b_[q]+(c[q]-a[q])*t+(2*a[q]-5*b_[q]+4*c[q]-d[q])*t*t+(3*b_[q]-a[q]-3*c[q]+d[q])*t**3),1) for q in(0,1)))
    return out[1:]
nw,ne,se,sw=W_[0],E_[0],E_[-1],W_[-1]
top=curve([W_[4],nw,(nw[0]+45,-1470),(-1290,-1585),(-1040,-1612),(-760,-1690),(-420,-1655),(-60,-1716),(330,-1690),(700,-1622),(1010,-1668),(1330,-1640),(1610,-1580),(ne[0]-60,-1450),ne,E_[4]])
bot=curve([E_[-5],se,(se[0]-25,1235),(1690,1358),(1420,1392),(1130,1460),(800,1418),(420,1452),(60,1512),(-330,1468),(-660,1420),(-960,1428),(-1230,1372),(sw[0]+60,1262),sw,W_[-5]])
COAST=W_[::-1]+top+E_+bot
COAST=COAST if area(COAST)>0 else COAST[::-1]
def shore(x,y):
    m=1e9
    for i in range(len(COAST)):
        a,b_=COAST[i-1],COAST[i];dx,dy=b_[0]-a[0],b_[1]-a[1];t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy or 1)));m=min(m,math.hypot(x-a[0]-dx*t,y-a[1]-dy*t))
    return m
print('coast',len(COAST),'pts',round(area(COAST)/1e6,2),'km2')
cen=lambda p:(sum(a for a,_ in p)/len(p),sum(b for _,b in p)/len(p))
blds,parts=[],[]
for e in E:
    t=e.get('tags',{})
    if 'building' not in t and 'building:part' not in t:continue
    if t.get('building') in('no','roof') or t.get('building:part')=='no' or t.get('location')=='underground':continue
    H=num(t.get('height')) or (num(t.get('building:levels')) or 4)*3.6
    lo=num(t.get('min_height')) or (num(t.get('building:min_level')) or 0)*3.6
    if H-lo<1.5:continue
    for r in rings(e):
        if not r or not(-1535<cen(r)[1]<1288) or not all(inside(*q,COAST) for q in r):continue
        (parts if 'building:part' in t else blds).append(dict(p=r,h=H,lo=lo,roof=t.get('roof:shape','flat'),rh=num(t.get('roof:height')) or 0,col=t.get('building:colour',''),mat=t.get('building:material',''),name=t.get('name',''),a=abs(area(r)),y=num(t.get('start_date')) or 0))
grid=collections.defaultdict(list)
cen=lambda p:(sum(a for a,_ in p)/len(p),sum(b for _,b in p)/len(p))
for q in parts:
    q['c']=cen(q['p']);grid[int(q['c'][0]//100),int(q['c'][1]//100)].append(q)
keep=list(parts);drop=0
for b in blds:
    xs=[a for a,_ in b['p']];ys=[c for _,c in b['p']];s=0
    for i in range(int(min(xs)//100),int(max(xs)//100)+1):
        for j in range(int(min(ys)//100),int(max(ys)//100)+1):
            for q in grid[i,j]:
                if inside(*q['c'],b['p']):
                    q['name']=q['name'] or b['name'];q['y']=q['y'] or b['y']
                    if q['lo']<4:s+=q['a']
    if s>.5*b['a']:drop+=1
    else:keep.append(b)
NAMED=dict(red='#9c4a3c',brown='#7a5a44',beige='#cdbb9a',white='#e6e3dc',gray='#8d8d8d',grey='#8d8d8d',black='#2e2e32',tan='#c4a883',yellow='#d2b878',blue='#6f8aa0',green='#6f8f7c',silver='#b4b8bc',lightgray='#c4c4c4',darkgray='#5c5c60')
SH={'pyramidal':1,'cone':1,'dome':2,'onion':2,'round':2,'hipped':1,'gabled':1,'mansard':1}
B=[]
for b in keep:
    c=b['col'].lower();c=NAMED.get(c,c)
    if not re.fullmatch(r'#[0-9a-f]{6}',c):c=''
    mat=1 if b['mat'] in('glass','mirror') else 2 if b['mat']=='brick' else 0
    B.append([round(b['lo'],1),round(b['h'],1),SH.get(b['roof'],0),round(b['rh'],1),c[1:],mat,int(b['y']),[round(v*10) for q in b['p'] for v in q]])
# ---- roads
OK={'primary','secondary','tertiary','residential','unclassified','trunk','primary_link','secondary_link','tertiary_link','living_street'}
sig={e['id'] for e in E if e['type']=='node'}
ways=[];use=collections.Counter();pos={}
cuts=set()
def lim(g):
    x,y=P(g);return N0<=y<=S0 and inside(x,y,COAST) and shore(x,y)>11
for e in E:
    t=e.get('tags',{})
    if e['type']!='way' or t.get('highway') not in OK or t.get('tunnel') in('yes','building_passage') or (num(t.get('layer'))or 0)!=0 or t.get('bridge')=='yes' or t.get('area')=='yes' or t.get('name') in('FDR Drive','1st Avenue Tunnel','Park Avenue Tunnel'):continue
    ow=t.get('oneway')in('yes','-1','true') or t.get('junction')=='roundabout';ns=e['nodes'];gs=e['geometry']
    if t.get('oneway')=='-1':ns=ns[::-1];gs=gs[::-1]
    run=[]
    def flush(run=None):pass
    cur=[]
    for n,g in zip(ns,gs):
        if g and lim(g):cur.append(n);pos[n]=P(g)
        else:
            if cur:cuts.add(cur[-1])
            if len(cur)>1:ways.append((cur,t,ow))
            cur=[];cutnext=1;continue
        if len(cur)==1 and n!=ns[0]:cuts.add(n)
    if len(cur)>1:ways.append((cur,t,ow))
for ns,t,ow in ways:
    for i,n in enumerate(ns):use[n]+=1 if i in(0,len(ns)-1) else 2
def spec(t,ow):
    k=t['highway'];ln=num(t.get('lanes'))
    if not ln: ln={'primary':4,'secondary':4,'tertiary':2,'trunk':3}.get(k,1 if ow else 2)
    big=k in('primary','secondary','trunk')
    ln=max(ln,1 if ow else 2);w=ln*3.2+(3.4 if big else 6.4 if 'link' not in k else 1)
    return int(ln),round(min(w,22),1)
segs=[]
for ns,t,ow in ways:
    ln,w=spec(t,ow);cur=[ns[0]]
    for n in ns[1:]:
        cur.append(n)
        if use[n]!=2 or n in sig or n==ns[-1]:
            segs.append([cur,ln,w,ow,t.get('name','')]);cur=[n]
# streets that ran off the edge stop at the last corner instead
while 1:
    dg=collections.Counter(z for s in segs for z in(s[0][0],s[0][-1]))
    bad=[s for s in segs if any(dg[z]==1 and z in cuts for z in(s[0][0],s[0][-1]))]
    if not bad:break
    for s in bad:
        segs.remove(s)
        for z in(s[0][0],s[0][-1]):
            if dg[z]==2:cuts.add(z)
# keep the one connected street network
adj=collections.defaultdict(set)
for s in segs:adj[s[0][0]].add(s[0][-1]);adj[s[0][-1]].add(s[0][0])
best=set();left=set(adj)
while left:
    q=[left.pop()];c=set(q)
    while q:
        for z in adj[q.pop()]:
            if z not in c:c.add(z);q.append(z)
    left-=c;best=max(best,c,key=len)
segs=[s for s in segs if s[0][0] in best]
# merge chains through plain nodes
deg=collections.defaultdict(list)
for s in segs:deg[s[0][0]].append(s);deg[s[0][-1]].append(s)
chg=True
while chg:
    chg=False
    for n,l in list(deg.items()):
        if len(l)==2 and l[0] is not l[1]:
            a,b=l
            if a[4]!=b[4] or a[3]!=b[3]:continue
            if a[3]:
                if a[0][-1]!=n:a,b=b,a
                if a[0][-1]!=n or b[0][0]!=n:continue
                m=a[0]+b[0][1:]
            else:
                x=a[0] if a[0][-1]==n else a[0][::-1];y=b[0] if b[0][0]==n else b[0][::-1];m=x+y[1:]
            s=[m,min(a[1],b[1]),max(a[2],b[2]),a[3],a[4],0]
            for q in(a,b):
                for z in(q[0][0],q[0][-1]):
                    if q in deg[z]:deg[z].remove(q)
                segs.remove(q)
            segs.append(s);deg[m[0]].append(s);deg[m[-1]].append(s);chg=True
nid={};N=[];names=[];R_=[]
sigpos=[pos[s] for s in sig if s in pos]
for s in segs:
    for z in(s[0][0],s[0][-1]):
        if z not in nid:nid[z]=len(N);x,y=pos[z];N.append([x,y,1 if any(math.hypot(x-a,y-b)<26 for a,b in sigpos) else 0])
    if s[4] not in names:names.append(s[4])
    pts=simp([pos[n] for n in s[0]],.3)
    R_.append([nid[s[0][0]],nid[s[0][-1]],s[1],s[2],1 if s[3] else 0,names.index(s[4]),[v for q in pts for v in q]])
parks=[[e['tags'].get('name',''),[v for q in r for v in q]] for e in E if e.get('tags',{}).get('leisure')=='park' for r in rings(e) if r and any(inside(*q,COAST) for q in r)]
water=[[v for q in r for v in q] for e in E if e.get('tags',{}).get('natural')=='water' and e['type']=='way' for r in rings(e) if r and abs(area(r))<2e5 and all(inside(*q,COAST) for q in r)]
steps=[]
out=dict(b=B,n=N,r=R_,names=names,parks=parks,water=water,coast=[v for q in COAST for v in q])
s=json.dumps(out,separators=(',',':'));open('data/map.json','w').write(s)
print('buildings',len(B),'dropped outlines',drop,'nodes',len(N),'roads',len(R_),'parks',len(parks),'water',len(water),'KB',len(s)//1024)
xs=[n[0] for n in N];zs=[n[1] for n in N];print('x',min(xs),max(xs),'z',min(zs),max(zs));print(sorted(names)[:200])
print('tall',sorted(((b['h'],b['name']) for b in keep),reverse=True)[:8])
print('lens',collections.Counter(min(300,int(sum(math.hypot(r[6][i+2]-r[6][i],r[6][i+3]-r[6][i+1]) for i in range(0,len(r[6])-2,2))//20*20)) for r in R_))

from PIL import Image,ImageDraw
im=Image.new('RGB',(1000,900),'#26505f');d=ImageDraw.Draw(im);X=lambda x,y:((x+1700)*.25,(y+1800)*.25)
d.polygon([X(*p) for p in COAST],fill='#556')
for _,f in parks:d.polygon([X(f[i],f[i+1]) for i in range(0,len(f),2)],fill='#3a5')
for q in B:
    f=q[7]
    if q[0]<2.5:d.polygon([X(f[i]/10,f[i+1]/10) for i in range(0,len(f),2)],fill='#889')
for q in R_:
    f=q[6];d.line([X(f[i],f[i+1]) for i in range(0,len(f),2)],fill='#fff',width=2)
im.save('island.png')
