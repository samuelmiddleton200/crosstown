export default async({ev,shot,wait})=>{const J=async s=>JSON.parse(await ev(`JSON.stringify(${s})`));await ev(`document.getElementById('go').click()`);await wait(400);await ev(`__g.G.nosave=1;__g.G.cash=2000`);
const put=(i,x,z,r)=>ev(`(()=>{const g=__g,s=g.STORES[${i}],q=s.at(${x},${z});g.P.x=q[0];g.P.z=q[1];g.P.h=g.look.y=s.face+${r};g.look.p=.1})()`);
const loc=i=>J(`__g.STORES[${i}].loc(__g.P.x,__g.P.z).map(v=>+v.toFixed(2))`);
// walk in with W held
await put(0,0,4,Math.PI);await ev(`__g.keys.KeyW=1`);await wait(5000);await ev(`__g.keys.KeyW=0`);console.log('walked into pizza to',await loc(0),'store',await ev(`__g.store()?.kind`));
await ev(`__g.P.hp=40`);await ev(`__g.buy(1)`);await wait(900);await shot('g0.jpg');console.log('hp',await ev('__g.P.hp'),'cash',await ev('__g.G.cash'));await wait(2200);
await ev(`__g.look.y=__g.STORES[0].face;__g.keys.KeyW=1`);await wait(5000);await ev(`__g.keys.KeyW=0`);console.log('walked back out to',await loc(0));
await put(1,0,-4.6,Math.PI);await wait(400);for(let i=0;i<3;i++){await ev(`__g.buy(0)`);await wait(100)}console.log('guns',await J('__g.P.guns'),'cash',await ev('__g.G.cash'));
await put(1,0,5,0);await wait(500);let k=1;for(const n of['pistol','shotgun','rifle']){await ev(`__g.P.gun='${n}';__g.mouse.r=1`);await wait(700);await ev(`__g.mouse.l=2`);await wait(n==='rifle'?600:130);await shot('g'+(k++)+'.jpg');await ev(`__g.mouse.l=0`);await wait(300)}
await ev(`__g.mouse.r=0`);await wait(1400);await shot('g4.jpg');console.log('ammo',await J('__g.P.guns'),'stars',await ev('__g.G.stars'));
// a shot at a car and a person in front
await ev(`(()=>{const g=__g;g.P.gun='pistol';g.look.p=.1;const f=[Math.sin(g.look.y),Math.cos(g.look.y)];window.tp=g.mkPed(g.P.x+f[0]*7,g.P.z+f[1]*7,{wait:0});g.mouse.r=1})()`);await wait(600);for(let i=0;i<4;i++){await ev(`__g.mouse.l=2`);await wait(330)}await ev(`__g.mouse.l=0`);await shot('g5.jpg');console.log('person',await J('({life:tp.life,down:!!tp.down})'),'err',await ev('__g.G.err||0'))}
