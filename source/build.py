import subprocess,os,sys
import glob
F=sorted(glob.glob('data/tex/*.webp'));K=[os.path.basename(f)[:-5] for f in F]
open('src/pics.js','w').write(''.join(f"import p{k} from '../data/tex/{k}.webp';" for k in K)+'export default{'+','.join(f"'{k}':p{k}" for k in K)+'};')
subprocess.run('npx.cmd esbuild src/main.js --bundle --loader:.bin=binary --loader:.webp=dataurl --minify --format=esm --outfile=out.js --log-level=warning',shell=True,check=True)
js=open('out.js',encoding='utf-8').read().replace('</script','<\\/script')
h=open('src/shell.html',encoding='utf-8').read().replace('/*BUNDLE*/',js)
open('Crosstown.html','w',encoding='utf-8').write(h);print(len(h)//1024,'KB')
