import{spawn}from'child_process';import fs from'fs';
const port=9300+Math.floor(Math.random()*500),dir=process.cwd().replace(/\\/g,'/'),prof=dir+'/prof_'+port;
const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--use-angle=d3d11','--enable-gpu','--force_high_performance_gpu','--ignore-gpu-blocklist','--mute-audio','--no-first-run','--window-size=1600,900','--remote-debugging-port='+port,'--user-data-dir='+prof,'about:blank'],{stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));let t;for(let i=0;i<60&&!t;i++){await wait(250);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const cb={},errs=[];ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)cb[d.id]?.(d);else if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description?.slice(0,400)||d.params.exceptionDetails.text);else if(d.method==='Log.entryAdded'&&d.params.entry.level==='error')errs.push(d.params.entry.text.slice(0,300));else if(d.method==='Runtime.consoleAPICalled'&&/error|warn/.test(d.params.type))errs.push(d.params.args.map(a=>a.value).join(' ').slice(0,600))};
const send=(method,params={})=>new Promise(r=>{cb[++id]=r;ws.send(JSON.stringify({id,method,params}))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});return r.result.exceptionDetails?'ERR '+r.result.exceptionDetails.exception?.description?.slice(0,400):r.result.result.value};
const shot=async n=>{const r=await send('Page.captureScreenshot',{format:'jpeg',quality:82});fs.writeFileSync(n,Buffer.from(r.result.data,'base64'))};
await send('Runtime.enable');await send('Log.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:+(process.env.VW||844),height:+(process.env.VH||390),deviceScaleFactor:3,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
await send('Page.navigate',{url:'file:///'+dir+'/'+(process.env.PAGE||'Crosstown.html#phone')});
for(let i=0;i<36;i++){await wait(500);if(await ev('!!window.__g&&!document.getElementById("load")'))break}
try{await(await import('file:///'+dir+'/'+process.argv[2])).default({ev,shot,wait,send})}catch(e){console.log('TEST',e.message)}
console.log('errors',errs.length,[...new Set(errs)].slice(0,5).join('\n'));await send('Browser.close');await wait(500);ch.kill();try{fs.rmSync(prof,{recursive:true,force:true})}catch{}process.exit()
