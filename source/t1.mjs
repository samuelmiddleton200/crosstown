export default async({ev,shot,wait})=>{
console.log(await ev(`(()=>{const g=__g.R.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)+' screens '+__g.nScreens})()`));
await wait(1500);await shot('s0.jpg');
await ev(`document.getElementById('go').click()`);await wait(3500);await shot('s1.jpg');
await ev(`__g.keys.KeyF=0;(()=>{const v=__g.V().find(v=>v.mine);if(v){__g.P.x=v.x+1.8;__g.P.z=v.z}})();__g.enter();`);await wait(1500);await shot('s2.jpg');
await ev(`__g.G.hour=18.4;__g.look.idle=0;__g.look.p=.05`);await wait(1200);await shot('s3.jpg');
await ev(`__g.G.hour=22;__g.look.p=.05;__g.look.idle=-99`);await wait(1200);await shot('s4.jpg');
console.log(await ev(`JSON.stringify({fps:__g.G.fps,cars:__g.V().length,ped:__g.PED().length,ai:__g.V().filter(v=>v.mode==='ai').length,calls:__g.R.info.render.calls,P:[__g.P.x,__g.P.z],car:__g.P.car&&__g.P.car.k})`));
}
