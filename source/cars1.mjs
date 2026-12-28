export default async({ev,shot,wait})=>{console.log(await ev(`(()=>{const g=window.__g;return[g.V().length,g.G.err||0,[...new Set(g.V().map(v=>v.k))].join(' ')].join(' | ')})()`));
await ev(`document.getElementById('go')?.click();0`);await wait(2500);await shot('c1_street.png');console.log(await ev(`[__g.G.fps,__g.G.err||0].join()`))}
