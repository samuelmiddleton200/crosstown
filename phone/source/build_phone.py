# Builds the phone version into the folder given (default ..). Needs: npm install, Pillow
import subprocess,os,sys,glob,shutil,time
from PIL import Image
D=os.environ.get('DATA','data');out=sys.argv[1];os.makedirs('small/tex',exist_ok=True)
def shrink(f,to,w):
    if os.path.exists(to):return
    im=Image.open(f);im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS) if im.width>w else im;im.save(to,quality=86,method=6,exact=True)
for f in glob.glob(D+'/tex/*.webp'):
    n=os.path.basename(f);hero=n[0]=='0' and not n[1].isdigit();shrink(f,'small/tex/'+n,1024 if hero else 256 if n.endswith('o.webp') else 384)
shrink(D+'/cars.webp','small/cars.webp',1536)
for n in os.listdir(D):
    if os.path.isfile(D+'/'+n) and n!='cars.webp':shutil.copy(D+'/'+n,'small/'+n)
shutil.rmtree('tmp',ignore_errors=True);os.makedirs('tmp');shutil.copytree('src','tmp/src');shutil.copytree('small','tmp/data')
subprocess.run(['npx','esbuild','tmp/src/main.js','--bundle','--loader:.bin=file','--loader:.webp=file','--asset-names=files/[name]','--minify','--format=esm','--outfile='+out+'/game.js','--log-level=warning'],check=True,shell=os.name=='nt')
h=open('src/shell.html',encoding='utf-8').read().replace('BUILD',str(int(time.time())))
open(out+'/index.html','w',encoding='utf-8').write(h);shutil.rmtree('tmp')
