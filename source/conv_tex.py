import sys,site
sys.path.append(site.getusersitepackages())
import json,os,concurrent.futures as cf
from PIL import Image
man=json.load(open('../rbx/man.json'));os.makedirs('data/tex',exist_ok=True)
def go(a):
    i,(n,m)=a;hero=i==0;out=[]
    for l,f in m['tex'].items():
        if 'pistol' in l or 'm156' in l:continue
        im=Image.open('../rbx/dl/'+f);k='o' if 'opac' in l or 'equ' in l else 'h' if 'head' in l else 'b';nrm='_normal' in l
        if k=='o':
            if nrm:continue
            im=im.convert('RGBA');sz=1024 if hero else 512
        else:im=im.convert('RGB');sz=2048 if hero and not nrm else 1024
        im=im.resize((sz,sz),Image.LANCZOS);p=f"data/tex/{i}{k}{'n' if nrm else ''}.webp";im.save(p,quality=88 if hero else 78,method=5,exact=False);out.append((os.path.basename(p),os.path.getsize(p)//1024))
    return n,out
if __name__=='__main__':
    with cf.ThreadPoolExecutor(6) as ex:
        t=0
        for r in ex.map(go,enumerate(man.items())):print(*r);t+=sum(x[1] for x in r[1])
        print('total KB',t)
