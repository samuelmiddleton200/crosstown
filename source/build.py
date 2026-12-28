import subprocess,os,sys
import glob
F=sorted(glob.glob('data/tex/*.webp'));K=[os.path.basename(f)[:-5] for f in F]
open('src/pics.js','w').write(''.join(f"import p{k} from '../data/tex/{k}.webp';" for k in K)+'export default{'+','.join(f"'{k}':p{k}" for k in K)+'};')
subprocess.run('npx.cmd esbuild src/main.js --bundle --loader:.bin=binary --loader:.webp=dataurl --minify --format=esm --outfile=out.js --log-level=warning',shell=True,check=True)
js=open('out.js',encoding='utf-8').read().replace('</script','<\\/script')
h=open('src/shell.html',encoding='utf-8').read().replace('/*BUNDLE*/',js)
open('Crosstown.html','w',encoding='utf-8').write(h);print(len(h)//1024,'KB')

# the web version: a small page that downloads the game with a progress bar
import hashlib
js=open('out.js',encoding='utf-8').read();v=hashlib.md5(js.encode()).hexdigest()[:10];os.makedirs('live',exist_ok=True);open('live/game.js','w',encoding='utf-8',newline='').write(js);N=len(js.encode())
shell=open('src/shell.html',encoding='utf-8').read();tag='<script type="module">/*BUNDLE*/</script>';assert tag in shell
load="""<script type="module">const L=document.getElementById('load'),bar=p=>L.innerHTML='<div style="text-align:center"><div id="lt">'+(p<100?'Loading Crosstown':'Building Midtown')+'</div><div style="width:min(320px,60vw);height:12px;margin-top:14px;border-radius:6px;background:#30363c;overflow:hidden"><div style="height:100%;width:'+p+'%;background:#ffb21c"></div></div></div>';
const go=async()=>{bar(0);const r=await fetch('game.js?v=VER');if(!r.ok)throw 0;const q=r.body.getReader(),b=[];let n=0,s=0;for(;;){const{done,value}=await q.read();if(done)break;b.push(value);n+=value.length;const p=Math.min(99,Math.floor(n/SIZE*100));if(p!==s)bar(s=p)}bar(100);await new Promise(f=>setTimeout(f,60));await import(URL.createObjectURL(new Blob(b,{type:'text/javascript'})))};
go().catch(e=>{console.error(e);L.innerHTML='<div style="text-align:center">The download stopped.<br><button onclick="location.reload()" style="margin-top:16px">Try again</button></div>'})</script>""".replace('VER',v).replace('SIZE',str(N))
open('live/index.html','w',encoding='utf-8').write(shell.replace(tag,load));print('live',v)
