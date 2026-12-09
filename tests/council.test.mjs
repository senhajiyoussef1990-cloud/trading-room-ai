import test from "node:test";
import assert from "node:assert/strict";
import worker from "../cloud/worker.mjs";
const now=Date.UTC(2026,11,8,21,2),hour=3600000;
const quotes={XXBTZEUR:{a:["100"],b:["99.95"],c:["100"],o:"99",h:["101","102"],l:["98","97"]},XETHZEUR:{a:["50"],b:["49.98"],c:["50"],o:"49",h:["51","52"],l:["48","47"]},SOLEUR:{a:["10"],b:["9.99"],c:["10"],o:"9",h:["11","12"],l:["8","7"]}};
const candles={XXBTZEUR:Array.from({length:31},(_,i)=>{const p=95+i*.2;return [Math.floor(now/hour)*3600-(30-i)*3600,p,p,p,p,p,10,1]}),last:1};
function setup(pauseOnCommit=false,failAI=false){
  let room={state:JSON.stringify({cash:950,equity:950,position:null,trades:[],debates:[{at:123,agents:[]}],day:"",dayStart:950,rounds:0,dayTrades:0,lastDebate:0,lastTick:0,price:null,status:"Initialisation",lastError:null}),lease:0};
  let paused=0,calls=[],checkpoint=null;
  const DB={prepare(sql){let args=[];return {bind(...a){args=a;return this},async first(){
    if(sql.includes("SELECT state"))return {state:room.state};
    if(sql.includes("SELECT paused"))return {paused};
    throw Error("Unexpected read "+sql);
  },async run(){
    if(sql.startsWith("UPDATE room SET lease=?")){if(room.lease>args[1])return {meta:{changes:0}};room.lease=args[0];return {meta:{changes:1}}}
    if(sql.startsWith("UPDATE room SET state=")){
      if(room.lease!==args[1])return {meta:{changes:0}};
      if(sql.includes("NOT EXISTS")){if(pauseOnCommit)paused=1;if(paused)return {meta:{changes:0}}}
      room.state=args[0];if(sql.includes("lease=0"))room.lease=0;else checkpoint=JSON.parse(room.state);
      return {meta:{changes:1}};
    }
    if(sql.startsWith("UPDATE room SET lease=0")){if(room.lease===args[0])room.lease=0;return {meta:{changes:1}}}
    throw Error("Unexpected write "+sql);
  }}}};
  const AI={async run(model,body){const prompt=body.messages[1].content;calls.push(prompt);if(failAI)throw Error("daily quota exceeded");return {response:prompt.includes("Votes permis OK,VETO")?"OK|test":"BUY|test"}}};
  return {env:{DB,AI,BOT_ENABLED:"1"},get:()=>({state:JSON.parse(room.state),lease:room.lease,calls,checkpoint})};
}
async function cycle(t,options){
  t.mock.method(Date,"now",()=>now);
  t.mock.method(globalThis,"fetch",async url=>({ok:true,json:async()=>String(url).includes("alternative.me")?{data:[{value:"42",timestamp:String(now/1000)}]}:{error:[],result:String(url).includes("Ticker")?quotes:String(url).includes("Depth")?{XXBTZEUR:{bids:[[99,1],[98,1],[97,1]],asks:[[100,1],[101,1],[102,1]]}}:candles}}));
  const a=setup(...options);let p;worker.scheduled({},a.env,{waitUntil(v){p=v}});await p;return a.get();
}
test("V7: six agents exchange sequentially, two books, no AI orders, preserve history",async t=>{
  const r=await cycle(t,[]);
  assert.equal(r.calls.length,6);assert.ok(r.calls[5].includes("Contradicteur"));
  assert.equal(r.state.debates.length,2);assert.equal(r.state.cash,950);
  assert.ok(r.state.swing.position&&r.state.swingWide.position);
  assert.equal(r.state.position,null);assert.equal(r.state.council.pending.length,1);
  assert.equal(r.checkpoint.swing.position,null);assert.equal(r.checkpoint.swingWide.position,null);
  assert.equal(r.lease,0);
});
test("V7: concurrent emergency pause cancels both new entries",async t=>{
  const r=await cycle(t,[true,false]);
  assert.equal(r.state.swing.position,null);assert.equal(r.state.swingWide.position,null);
  assert.equal(r.state.swing.cash,1000);assert.equal(r.state.swingWide.cash,1000);assert.equal(r.lease,0);
});
test("V7: quota blocks AI, not mathematical strategy",async t=>{
  const r=await cycle(t,[false,true]);
  assert.equal(r.calls.length,1);assert.ok(r.state.aiBudget.blocked);
  assert.equal(r.state.health.aiErrors,1);assert.ok(r.state.swing.position);assert.equal(r.lease,0);
});

test("Explicitly stopped worker does not schedule any bot or radar task",()=>{
 for(const cron of ["* * * * *","*/5 * * * *"]){for(const env of [{},{BOT_ENABLED:"0"}])worker.scheduled({cron},env,{waitUntil(){assert.fail("Stopped worker scheduled a task")}})}
});
