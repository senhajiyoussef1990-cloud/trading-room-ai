import test from "node:test";
import assert from "node:assert/strict";
import * as swing from "../cloud/swing.mjs";
const t=Date.UTC(2026,0,1), hour=3600000;
const quote=(at,price=100)=>({asset:"BTC",at,ask:price*1.0005,bid:price*.9995,spread:.001});
const rising=Array.from({length:25},(_,i)=>[t+i*hour,100+i*.2]);

test("break-even includes both fees and both slippage charges",()=>{
  assert.ok(swing.BREAK_EVEN>.0086&&swing.BREAK_EVEN<.0088);
});
test("signal uses closed contiguous candles, rejects stale, future and flat",()=>{
  assert.equal(swing.signal(rising,60,t+25*hour),true);
  assert.equal(swing.signal(rising,60,t+27*hour),false);
  assert.equal(swing.signal(rising,60,t+24*hour),false);
  assert.equal(swing.signal(rising.filter((_,i)=>i!==10),60,t+25*hour),false);
  assert.equal(swing.signal(rising.map(r=>[r[0],100]),60,t+25*hour),false);
});
test("position size, fees, 24-hour time limit",()=>{
  const b=swing.book(t),q=quote(t);
  swing.tick(b,{BTC:q},t);
  assert.equal(swing.open(b,q,t),true);
  assert.ok(b.position.cost<=250);
  swing.tick(b,{BTC:q},t+600000);
  assert.ok(b.position);
  swing.tick(b,{BTC:quote(t+24*hour)},t+24*hour);
  assert.equal(b.position,null);
  assert.equal(b.closed,1);
  assert.ok(b.net<0&&b.fees>0);
});
test("pause does not liquidate using another asset",()=>{
  const b=swing.book(t),q=quote(t);
  swing.tick(b,{BTC:q},t);
  swing.open(b,q,t);
  swing.tick(b,{ETH:{bid:100}},t+60000,true);
  assert.ok(b.position);
  swing.tick(b,{BTC:quote(t+120000)},t+120000,true);
  assert.equal(b.position,null);
  assert.equal(b.recent[0].reason,"Pause");
});
test("stale quote, high spread and malformed quote block entry",()=>{
  const b=swing.book(t);
  assert.equal(swing.open(b,quote(t),t+120000),false);
  assert.equal(swing.open(b,{...quote(t),spread:.02},t),false);
  assert.equal(swing.open(b,{...quote(t),bid:102},t),false);
});
test("backtest has no trades in flat or discontinuous market",()=>{
  const flat=Array.from({length:719},(_,i)=>[t+i*hour,100,100]);
  assert.ok(swing.backtest(flat,60).every(r=>r.closed===0&&r.net===0));
  const gap=flat.map((r,i)=>[r[0]+i*hour,100+i*.2,100+i*.2]);
  assert.ok(swing.backtest(gap,60).every(r=>r.closed===0));
});
test("backtest separates periods; results finite",()=>{
  const bars=Array.from({length:719},(_,i)=>[t+i*hour,100+i*.2,100+i*.2]);
  const result=swing.backtest(bars,60);
  assert.equal(result.length,2);
  assert.ok(result.every(r=>Number.isFinite(r.net)&&r.closed>=0&&r.fees>=0));
});
test("uncertainty interval stays bounded and shrinks with sample size",()=>{
  assert.equal(swing.wilson(0,0),null);
  const a=swing.wilson(5,10),b=swing.wilson(50,100);
  assert.ok(b[0]>=0&&b[1]<=1&&b[1]-b[0]<a[1]-a[0]);
});
