import test from "node:test";
import assert from "node:assert/strict";
import {fresh,catalog,batch,update,summary,collect} from "../cloud/radar.mjs";
const t=Date.UTC(2026,11,8),p=(a)=>({wsname:a+"/EUR",altname:a+"EUR",aclass_base:"currency",status:"online"});
const quote=(v)=>({a:[String(v*1.001)],b:[String(v)],c:[String(v)],o:"99",v:["0","10000"],p:["0","100"]});
test("Initial catalog is baseline, new pairs are detected and fiat excluded",()=>{
 const s=fresh();catalog(s,{BTC:p("XBT"),USD:p("USD"),A:p("A")},t);assert.equal(s.alerts.length,0);assert.equal(Object.keys(s.registry).length,2);
 catalog(s,{BTC:p("XBT"),A:p("A"),B:p("B")},t+900000);assert.equal(s.alerts.length,1);assert.equal(s.registry.B.newListing,true);
 catalog(s,{BTC:p("XBT"),A:p("A"),B:p("B")},t+1800000);assert.equal(s.alerts.length,1);
});
test("Batches are bounded and rotate",()=>{
 const s=fresh();catalog(s,Object.fromEntries(Array.from({length:121},(_,i)=>["A"+i,p("A"+i)])),t);
 const keys=new Set();for(let i=0;i<3;i++){const b=batch(s,t+i*300000);assert.ok(b.length<=60);for(const x of b)keys.add(x.key)}
 assert.equal(keys.size,121);
});
test("Scores exclude stale, illiquid and wide-spread markets; watch only",()=>{
 const s=fresh();catalog(s,{BTC:p("XBT"),A:p("A"),B:p("B")},t);const b=batch(s,t);
 update(s,b,{BTC:quote(100),A:quote(100),B:quote(100)},t);
 update(s,b,{BTC:quote(101),A:{...quote(101),v:["0","1"]},B:{...quote(101),a:["110"]}},t+300000);
 const r=summary(s,t+300000);assert.equal(r.top.length,1);assert.equal(r.top[0].asset,"BTC");assert.equal(r.top[0].watchOnly,true);
 assert.equal(summary(s,t+2400000).top.length,0);
});

test("526 on original catalog recovers using simpler regional query",async()=>{
 const s=fresh(),calls=[];
 await collect(s,t,async path=>{calls.push(path);if(path==="AssetPairs?aclass_base=currency&country_code=BE")throw Error("Kraken HTTP 526");if(path==="AssetPairs?country_code=BE")return {BTC:p("XBT")};return {BTC:quote(100)}},()=>t);
 assert.equal(s.regionalVerified,true);assert.equal(s.error,null);assert.equal(summary(s,t).covered,1);assert.equal(calls.length,3);
});
test("Unfiltered fallback is observation only, no false listing alert on recovery",async()=>{
 const s=fresh();
 await collect(s,t,async path=>{if(path.includes("country_code"))throw Error("Kraken HTTP 526");if(path==="AssetPairs")return {BTC:p("XBT")};return {BTC:quote(100)}},()=>t);
 assert.equal(summary(s,t).regionalVerified,false);assert.equal(summary(s,t).covered,1);assert.match(s.catalogError,/526/);
 await collect(s,t+300000,async path=>path.startsWith("AssetPairs")?{BTC:p("XBT"),A:p("A")}:{BTC:quote(100),A:quote(100)},()=>t+300000);
 assert.equal(s.regionalVerified,true);assert.equal(s.error,null);assert.equal(s.alerts.length,0);
});
test("Total outage preserves last successful data and attempt time; stale quote not refreshed",async()=>{
 const s=fresh();catalog(s,{BTC:p("XBT")},t);update(s,batch(s,t),{BTC:quote(100)},t);
 await collect(s,t+900000,async()=>{throw Error("Kraken HTTP 526")},()=>t+900000);
 assert.equal(s.lastScan,t);assert.equal(s.catalogAt,t);assert.equal(s.lastAttempt,t+900000);assert.equal(s.regionalVerified,true);assert.match(s.tickerError,/526/);
 assert.throws(()=>update(s,batch(s,t+900000),{},t+900000),/Aucun ticker valide/);assert.equal(s.lastScan,t);
});

test("455 markets covered in four successful scans, at most two batches of 60",async()=>{
 const s=fresh(),pairs=Object.fromEntries(Array.from({length:455},(_,i)=>["A"+i+"EUR",p("A"+i)]));
 catalog(s,pairs,t);let calls=0;
 for(let i=0;i<4;i++){const now=t+i*300000;await collect(s,now,async path=>{
   if(path.startsWith("AssetPairs"))return pairs;
   const keys=path.split("=")[1].split(",");assert.ok(keys.length<=60);calls++;
   return Object.fromEntries(keys.map(k=>[k,quote(100)]));
 },()=>now)}
 assert.equal(summary(s,t+900000).covered,455);assert.equal(calls,8);
});
test("Backup Bitvavo is separate from Kraken, expires and cannot create Kraken signals",async()=>{
 const s=fresh();catalog(s,{BTC:p("XBT")},t);
 await collect(s,t,async()=>{throw Error("Kraken HTTP 526")},()=>t,async()=>[
  {market:"LINK-EUR",timestamp:t,bid:"100",ask:"100.1",last:"100.1",open:"99",volumeQuote:"200000"},
  {market:"OLD-EUR",timestamp:t-600000,bid:"100",ask:"100.1",last:"100.1",open:"99",volumeQuote:"200000"}
 ]);
 const r=summary(s,t);
 assert.equal(r.covered,0);assert.equal(r.top.length,0);assert.equal(r.backup.covered,1);
 assert.equal(r.backup.top[0].asset,"LINK");assert.equal(r.backup.watchOnly,true);
 assert.equal(summary(s,t+660000).backup.top.length,0);
});
