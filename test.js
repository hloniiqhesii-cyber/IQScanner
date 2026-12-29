function analyze(c){
 if(c.length<30)return {signal:'NO TRADE',reason:'Insufficient closed candles'};
 const a=c.map(x=>x.close), ema=(n)=>{let e=a[0];for(let i=1;i<a.length;i++)e+=2/(n+1)*(a[i]-e);return e};
 const e9=ema(9),e21=ema(21);let g=0,l=0;for(let i=a.length-14;i<a.length;i++){let d=a[i]-a[i-1];g+=Math.max(0,d);l+=Math.max(0,-d)}
 let r=l===0?(g===0?50:100):100-100/(1+g/l),m=a.at(-1)-a.at(-4),d=a.at(-1)-a.at(-2);
 let signal=e9>e21&&r>50&&r<70&&m>0&&d>0?'CALL':e9<e21&&r<50&&r>30&&m<0&&d<0?'PUT':'NO TRADE';
 return {signal,reason:signal==='NO TRADE'?'Indicators conflict or RSI outside filter':'EMA, RSI and momentum agree',ema9:e9,ema21:e21,rsi:r,momentum:m};
}
const assert=require('assert'), c=a=>a.map((x,i)=>({close:x,epoch:i*60}));
assert.equal(analyze(c(Array.from({length:100},(_,i)=>i))).signal,'NO TRADE');assert.equal(analyze(c(Array(100).fill(5))).signal,'NO TRADE');
let seed=42,found;for(let j=0;j<10000;j++){let a=[100];for(let i=1;i<100;i++){seed=(seed*1664525+1013904223)>>>0;a.push(a[i-1]+((seed/4294967296)-.45)*.1)}if(analyze(c(a)).signal==='CALL'){found=a;break}}
assert(found);assert.equal(analyze(c(found.map(x=>200-x))).signal,'PUT');console.log('4 checks passed');
