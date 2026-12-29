/* IQ Scanner V3 strategy and paper accounting engine. No broker orders are submitted. */
(function(root){
const Direction=Object.freeze({BULL:'BULLISH',BEAR:'BEARISH',DOJI:'DOJI'});
function candleDirection(c){return c.close>c.open?Direction.BULL:c.close<c.open?Direction.BEAR:Direction.DOJI}
function resolveDirection(c,doji='skip',previous=null,flip=false){
 let d=candleDirection(c);
 if(d==='DOJI'){if(doji==='previous')d=previous||'SKIP';else d='SKIP'}
 if(d==='SKIP')return 'NO TRADE';
 let out=d==='BULLISH'?'CALL':'PUT';
 if(flip)out=out==='CALL'?'PUT':'CALL';
 return out
}
function processCandle({asset,candle,previous,doji='skip',flip=false,nowMs=Date.now(),maxDelayMs=2500,lastKey=null}){
 const key=asset+':'+candle.epoch;
 if(key===lastKey)return {status:'DUPLICATE',key};
 const expected=candle.epoch*1000;
 if(nowMs>expected+maxDelayMs)return {status:'MISSED',key,expectedAt:expected,actualAt:nowMs,reason:'Candle-open entry window passed'};
 if(nowMs<expected)return {status:'NOT_OPEN',key};
 return {status:'SIGNAL',key,expectedAt:expected,actualAt:nowMs,direction:resolveDirection(candle,doji,previous,flip)}
}
function ema(values,n){let e=values[0],k=2/(n+1);for(let i=1;i<values.length;i++)e+=k*(values[i]-e);return e}
function analyze(c,settings={}){
 if(c.length<30)return {signal:'NO TRADE',reason:'Insufficient closed candles'};
 const a=c.map(x=>x.close),fast=settings.emaFast||9,slow=settings.emaSlow||21,period=settings.rsiPeriod||14,lookback=settings.momentumLookback||3;
 const eFast=ema(a,fast),eSlow=ema(a,slow);let g=0,l=0;
 for(let i=a.length-period;i<a.length;i++){let d=a[i]-a[i-1];g+=Math.max(0,d);l+=Math.max(0,-d)}
 const r=l===0?(g===0?50:100):100-100/(1+g/l),mom=a.at(-1)-a.at(-1-lookback),d=a.at(-1)-a.at(-2);
 let signal=eFast>eSlow&&r>50&&r<70&&mom>0&&d>0?'CALL':eFast<eSlow&&r<50&&r>30&&mom<0&&d<0?'PUT':'NO TRADE';
 if(settings.flip&&signal!=='NO TRADE')signal=signal==='CALL'?'PUT':'CALL';
 return {signal,reason:signal==='NO TRADE'?'Indicators conflict or RSI outside filter':'EMA, RSI and momentum agree',ema9:eFast,ema21:eSlow,rsi:r,momentum:mom}
}
function ceilTo(value,precision){const p=10**precision;return Math.ceil((value-1e-10)*p)/p}
function binaryNextStake({losses,profit,payout,precision=2,base=1,maxStake=Infinity,level=0,maxLevels=Infinity,calculated=true,multiplier=2}){
 if(level>=maxLevels)return {allowed:false,reason:'Maximum recovery levels reached'};
 const raw=calculated?(losses+profit)/payout:base*multiplier**level,stake=ceilTo(Math.max(base,raw),precision);
 if(!Number.isFinite(stake)||payout<=0)return {allowed:false,reason:'Invalid payout'};
 if(stake>maxStake)return {allowed:false,reason:'Maximum stake reached',stake};
 return {allowed:true,stake}
}
function forexNextLot({losses,profitPerLot,base,min,max,step,level=0,maxLevels=Infinity,multiplier=2,calculated=true}){
 if(level>=maxLevels)return {allowed:false,reason:'Maximum recovery levels reached'};
 if(!(profitPerLot>0&&step>0))return {allowed:false,reason:'Invalid lot parameters'};
 const raw=calculated?(losses+profitPerLot*base)/profitPerLot:base*multiplier**level;
 const lots=Math.ceil(Math.max(base,min,raw)/step-1e-10)*step;
 if(lots>max)return {allowed:false,reason:'Maximum lot reached',lots};
 return {allowed:true,lots:Number(lots.toFixed(8))}
}
class RecoveryLedger{
 constructor(){this.binary={loss:0,level:0,net:0};this.forex={loss:0,level:0,net:0};this.dailyLoss=0}
 settle(mode,net,opts={}){
  const b=this[mode];if(!b)throw Error('Unknown execution mode');
  if(!Number.isFinite(net))return {status:'UNRESOLVED',...b};
  b.net+=net;if(net<0){b.loss+=-net;b.level++;this.dailyLoss+=-net}
  else if(net>0){b.loss=Math.max(0,b.loss-net);if(b.loss===0){b.level=0}}
  if(opts.dailyLossLimit>0&&this.dailyLoss>=opts.dailyLossLimit)return {status:'DAILY_LIMIT',...b};
  return {status:net===0?'TIE':net<0?'LOSS':'WIN',...b}
 }
}
root.IQEngine={Direction,candleDirection,resolveDirection,processCandle,analyze,binaryNextStake,forexNextLot,RecoveryLedger}
})(typeof globalThis!=='undefined'?globalThis:this);
