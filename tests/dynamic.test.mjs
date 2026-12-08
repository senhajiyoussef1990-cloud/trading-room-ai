import test from "node:test";
import assert from "node:assert/strict";
import {init,shortlist,inspect,cycle,parseQuote} from "../cloud/dynamic.mjs";
const now=Date.UTC(2026,11,8,21,2),h=3600000;
const p={pair:"LINKEUR",asset:"LINK",key:"LINKEUR",firstSeen:now-8*86400000,at:now,volume:1e6,spread:.001,score:85,day:.02,move:.01};
const w={regionalVerified:true,catalogAt:now,lastScan:now,top:[p]};
const bars=Array.from({length:169},(_,i)=>{const v=100+i*.2;return [Math.floor(now/h)*3600-(168-i)*3600,v,v,v,v,v,i===167?200:100,1]});
const quote={LINKEUR:{a:["133.4"],b:["133.35"],c:["133.4"],v:["0","10000"],p:["0","133.4"]}};
test("V9 excludes new, core, stale, illiquid, wide-spread and suspicious pairs",()=>{
 const top=[p,{...p,pair:"NEWEUR",asset:"NEW",firstSeen:now-86400000},{...p,pair:"BADEUR",asset:"BAD",volume:1000},{...p,pair:"STALEEUR",asset:"STALE",at:now-h},{...p,pair:"WIDEEUR",asset:"WIDE",spread:.01},{...p,pair:"PUMPEUR",asset:"PUMP",day:.3},{...p,pair:"ETHEUR",asset:"ETH"}];
 assert.deepEqual(shortlist({...w,top},now).map(x=>x.pair),["LINKEUR"]);
 assert.equal(shortlist({...w,error:"outage"},now).length,0);
 assert.equal(shortlist({...w,regionalVerified:false},now).length,0);
});
test("V9 requires seven days of consecutive closed hourly candles and actual volume expansion",()=>{
 const x=inspect({LINKEUR:bars},p,now);
 assert.equal(x.volumeRatio,2);assert.equal(x.eligible,true);
 assert.equal(inspect({LINKEUR:bars.slice(-25)},p,now),null);
 assert.equal(inspect({LINKEUR:bars.filter((_,i)=>i!==80)},p,now),null);
 assert.equal(inspect({LINKEUR:bars.map(r=>r.map((v,i)=>i===6?100:v))},p,now).eligible,false);
});
test("V9 paper entry, valid exit on pause, cumulative results by pair",async()=>{
 const b=init(now),get=async path=>path.startsWith("OHLC")?{LINKEUR:bars}:quote;
 await cycle(b,now,false,async()=>w,async()=>false,get,()=>now);
 assert.equal(b.position.asset,"LINKEUR");assert.equal(b.dayTrades,1);
 await cycle(b,now+60000,true,async()=>w,async()=>true,get,()=>now+60000);
 assert.equal(b.position,null);assert.equal(b.byPair.LINKEUR.n,1);assert.ok(b.byPair.LINKEUR.net<0);assert.ok(b.byPair.LINKEUR.fees>0);
});
test("V9 no entry after quote jumps, invalid key or pause",async()=>{
 assert.equal(parseQuote({OTHEREUR:quote.LINKEUR},p,now),null);
 const b=init(now);await cycle(b,now,false,async()=>w,async()=>false,async path=>path.startsWith("OHLC")?{LINKEUR:bars}:{LINKEUR:{...quote.LINKEUR,a:["150"],b:["149.99"]}},()=>now);
 assert.equal(b.position,null);
 const c=init(now);await cycle(c,now,false,async()=>w,async()=>true,async()=>({LINKEUR:bars}),()=>now);assert.equal(c.position,null);
});
test("V9 missing quote preserves open position and signals stale valuation",async()=>{
 const b=init(now),get=async path=>path.startsWith("OHLC")?{LINKEUR:bars}:quote;
 await cycle(b,now,false,async()=>w,async()=>false,get,()=>now);
 const equity=b.equity;
 await cycle(b,now+60000,true,async()=>w,async()=>true,async()=>({}),()=>now+60000);
 assert.ok(b.position);assert.equal(b.quoteMissing,true);assert.equal(b.equity,equity);
});
