export default async({ev,shot,wait})=>{
console.log(await ev(`(()=>{const g=__g.R.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()`));
await ev(`document.getElementById('go').click()`);await wait(3000);await shot('a1.jpg');
await ev(`(()=>{const v=__g.V().find(v=>v.mine);__g.P.x=v.x+1.8;__g.P.z=v.z;__g.enter()})()`);
// steer along the real route, to exercise driving rather than balance
await ev(`window.auto=setInterval(()=>{const c=__g.P.car;if(!c||__g.G.over)return;const t=window.dest||(__g.fare()&&__g.fare().to);const k=__g.keys;if(!t){k.KeyW=0;k.KeyS=c.vf>.5?1:0;return}
 if(!window.rt||window.rtFor!==t||Math.random()<.02){window.rt=__g.W.route(c.x,c.z,t.x,t.z);window.ri=1;window.rtFor=t}
 while(ri<rt.length-1&&Math.hypot(rt[ri][0]-c.x,rt[ri][1]-c.z)<10)ri++;const d=Math.hypot(t.x-c.x,t.z-c.z),q=d<14?[t.x,t.z]:rt[ri];let a=Math.atan2(q[0]-c.x,q[1]-c.z)-c.h;a=Math.atan2(Math.sin(a),Math.cos(a));
 window.sk=(Math.abs(c.vf)<.6&&d>9)?(window.sk||0)+1:0;if(sk>25){window.bk=18;sk=0}if(window.bk>0){bk--;k.KeyW=0;k.KeyS=1;k.KeyA=a<0?1:0;k.KeyD=a>0?1:0;return}
 const mx=d<9?0:Math.min(17,d*.45,Math.abs(a)>.4?6:17);k.KeyW=c.vf<mx?1:0;k.KeyS=c.vf>mx+1?1:0;k.KeyA=a>.06?1:0;k.KeyD=a<-.06?1:0},50)`);
await ev(`__g.newFare()`);let got=[];for(let i=0;i<40;i++){await wait(2000);const r=JSON.parse(await ev(`JSON.stringify({f:__g.G.fares,on:__g.fare()&&__g.fare().on,c:Math.round(__g.G.cash),hp:__g.P.car&&Math.round(__g.P.car.hp),st:__g.G.stars,say:document.getElementById('say').textContent,fps:Math.round(__g.G.fps||0)})`));got.push(JSON.stringify(r));if(i===6)await shot('a2.jpg');if(r.f>0)break}
console.log([...new Set(got)].slice(-9).join('\n'));await ev(`clearInterval(auto);for(const k in __g.keys)__g.keys[k]=0`);
// Times Square, sunset and night
await ev(`(()=>{const g=__g,c=g.P.car;const v=c||g.V()[0];const p=g.LL(40.7572,-73.9862);v.x=p[0];v.z=p[1];v.vx=v.vz=0;v.h=Math.PI;v.hp=100;g.look.y=Math.PI;g.look.p=-.12;g.look.idle=-99;g.G.hour=12})()`);await wait(4000);await shot('a3.jpg');
await ev(`__g.G.hour=18.5`);await wait(800);await shot('a4.jpg');await ev(`__g.G.hour=22`);await wait(800);await shot('a5.jpg');
// police
await ev(`__g.G.hour=14;__g.look.p=.2;__g.crime(6)`);let c=[];for(let i=0;i<9;i++){await wait(2000);c.push(await ev(`[__g.G.stars,__g.V().filter(v=>v.mode==='cop').length,__g.G.bust.toFixed(1),__g.G.over?document.getElementById('end').textContent:''].join('/')`));if(i===4)await shot('a6.jpg')}console.log('police',c.join('  '));
await wait(3000);await ev(`__g.G.stars=0;__g.G.heat=0;__g.cam`);
// traffic health: do cars keep moving through junctions?
console.log(await ev(`(()=>{const A=__g.V().filter(v=>v.mode==='ai'),a=A.map(v=>[v,v.x,v.z]);for(let i=0;i<60*45;i++)__g.step(1/60);const m=a.map(([v,x,z])=>Math.hypot(v.x-x,v.z-z)).sort((a,b)=>a-b);const n=__g.V().filter(v=>v.mode==='ai');return JSON.stringify({cars:a.length,moved:m.filter(q=>q>40).length,stoppedNow:n.filter(v=>v.sp<.3).length,now:n.length,inWall:__g.PED().filter(p=>__g.W.inBuilding(p.x,p.z)).length,peds:__g.PED().length,nan:__g.V().filter(v=>!(v.x===v.x)).length})})()`));
console.log(await ev(`(()=>{const t=performance.now();for(let i=0;i<300;i++)__g.step(1/60);return 'ms per step '+((performance.now()-t)/300).toFixed(2)+' fps '+Math.round(__g.G.fps)})()`));
}
