import test from "node:test";
import assert from "node:assert/strict";
import {fresh,catalog,batch,update,summary} from "../cloud/radar.mjs";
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
