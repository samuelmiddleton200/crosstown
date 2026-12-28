export default async({ev,shot,wait,send})=>{await ev(`document.getElementById('go')?.click();0`);await wait(1200);
await ev(`(()=>{const g=__g,s=g.GAR[1];window.S=s;g.G.owned=[{id:5,k:'ducati',c:'#b80d12'}];const q=s.at(0,-2);g.P.car=null;g.place(q[0],q[1]);g.P.x=q[0];g.P.z=q[1]})()`);await wait(1500);console.log('on foot:',await ev(`document.getElementById('shop').innerText.replace(/\\n+/g,' / ')`));await ev(`__g.buy(0);0`);await wait(900);await shot('la1.png');console.log('took out',await ev(`__g.P.car&&__g.P.car.k`));
// carjack a rider
console.log('rider',await ev(`(()=>{const g=__g;g.leave(true);const P=g.P,q=S.at(2,14),v=g.mk('harley',q[0],q[1],0,'ai');v.keep=1;v.mode='hit';v.wasAI=true;v.rid={av:5,seed:1,sz:1,phase:0,sp:0};P.x=q[0]+1.6;P.z=q[1];const n=g.PED().length;g.enter();for(let i=0;i<420&&!P.car;i++)g.step(1/60);return (P.car&&P.car.k)+' people '+(g.PED().length-n)+' err '+(g.G.err||0)})()`));
// water edge
console.log('edge',await ev(`(()=>{const g=__g,P=g.P,v=P.car;v.x=100;v.z=1380;v.h=0;g.P.inv=1e9;for(let i=0;i<600&&P.car;i++){v.vx=0;v.vz=20;v.h=0;v.hp=100;g.step(1/60)}const c=P.car||v;return g.W.edgeDist(c.x,c.z)[0].toFixed(1)+' m from the water'})()`));
await ev(`document.getElementById('go');0`);await send('Page.reload');await wait(9000);console.log('after restart',await ev(`JSON.stringify(__g.G.owned)+' err '+(__g.G.err||0)`))}
