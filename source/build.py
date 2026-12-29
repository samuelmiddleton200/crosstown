# One game, three builds:  web/ (computer page)  web/phone/ (same code, smaller pictures)  Crosstown.html (one offline file)
# Needs: npm install, pip install pillow
import subprocess,os,glob,shutil,hashlib,json,concurrent.futures as cf
from PIL import Image
D='data';F=sorted(glob.glob(D+'/tex/*.webp'));K=[os.path.basename(f)[:-5] for f in F]
open('src/pics.js','w').write(''.join(f"import p{k} from '../data/tex/{k}.webp';" for k in K)+'export default{'+','.join(f"'{k}':p{k}" for k in K)+'};')
def es(args):subprocess.run('npx esbuild src/main.js --bundle --minify --format=esm --log-level=warning '+args,shell=True,check=True)
os.makedirs('web/files',exist_ok=True);os.makedirs('web/phone/files',exist_ok=True)
with cf.ThreadPoolExecutor() as ex:list(ex.map(es,['--loader:.bin=file --loader:.webp=file --asset-names=files/[name] --outfile=web/game.js','--loader:.bin=dataurl --loader:.webp=dataurl --outfile=out.js']))
def small(f): # phone pictures: only made when missing or older than the original
    n=os.path.basename(f);to='web/phone/files/'+n
    if os.path.exists(to) and os.path.getmtime(to)>=os.path.getmtime(f):return
    if not n.endswith('.webp'):shutil.copyfile(f,to);return
    w=2048 if n=='cars.webp' else 1024 if n[0]=='0' and not n[1].isdigit() else 256 if n.endswith('o.webp') else 384
    im=Image.open(f);im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS) if im.width>w else im;im.save(to,quality=86,method=6,exact=True)
with cf.ThreadPoolExecutor(4) as ex:list(ex.map(small,glob.glob('web/files/*')))
shutil.copyfile('web/game.js','web/phone/game.js')
js=open('web/game.js',encoding='utf-8').read();v=hashlib.md5(js.encode()).hexdigest()[:10]
h=open('src/shell.html',encoding='utf-8').read().replace('BUILD',v)
go="const go=()=>{"
page=h.replace('/*INLINE*/','')
open('web/phone/index.html','w',encoding='utf-8',newline='\n').write(page.replace('/*REDIRECT*/',''))
# a phone that opens the main link goes to the phone page, which has the smaller pictures
open('web/index.html','w',encoding='utf-8',newline='\n').write(page.replace('/*REDIRECT*/',"if(navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches){location.replace('phone/');return}"))
one=open('out.js',encoding='utf-8').read().replace('</script','<\\/script')
i=h.index("const s=document.createElement('script');s.type='module'");j=h.index('})()</script>',i)
off=(h[:i]+h[j:]).replace('/*REDIRECT*/','').replace('</body>','<script type="module">'+one+'</script></body>')
open('Crosstown.html','w',encoding='utf-8').write(off)
print('build',v,'page',len(js)//1024,'KB, offline',len(off)//1048576,'MB, computer files',sum(map(os.path.getsize,glob.glob('web/files/*')))//1048576,'MB, phone files',sum(map(os.path.getsize,glob.glob('web/phone/files/*')))//1048576,'MB')
