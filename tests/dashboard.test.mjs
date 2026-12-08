import test from "node:test";
import assert from "node:assert/strict";
import worker from "../cloud/worker.mjs";
const now=Date.now();
function node(){
  return {textContent:"",children:[],style:{},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},setAttribute(){},addEventListener(){}};
}
test("Dashboard renders actual state response, six agents, council and radar",async()=>{
  const raw={cash:1000,equity:1000,position:null,trades:[],debates:[{at:now,asset:"BTC",decision:"AVIS PRUDENT",agents:[{name:"Technique",vote:"WAIT",text:"Test",valid:true}]}],day:"",dayStart:1000,rounds:1,dayTrades:0,lastDebate:now,lastTick:now,status:"Surveillance active",history:[[now-300000,1000,100,50,10],[now,1001,101,51,11]]};
  const env={DB:{prepare(sql){return {bind(){return this},async first(){
    if(sql.includes("SELECT state"))return {state:JSON.stringify(raw)};
    if(sql.includes("SELECT paused"))return {paused:0};
    if(sql.includes("SELECT payload"))return null;
    throw Error("Unexpected SQL "+sql);
  }}}}};
  const response=await worker.fetch(new Request("https://example.dev/api/state"),env);
  assert.equal(response.status,200);
  const state=await response.json();
  const html=await (await worker.fetch(new Request("https://example.dev/"),env)).text();
  const ids=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(x=>[x[1],node()]));
  const doc={getElementById(id){assert.ok(ids[id],"Missing DOM id "+id);return ids[id]},createElement:node,createElementNS:node,querySelectorAll(){return []},addEventListener(){},hidden:false};
  const radar={covered:1,active:1,catalogAt:now,lastScan:now,newPairs:[{asset:"TEST",firstSeen:now,volume:100000,spread:.001}],top:[{asset:"TEST",score:70,day:.02,move:.01,minutes:5,volume:100000,spread:.001,at:now}]};
  const fetchMock=async url=>({ok:true,json:async()=>url==="/api/state"?state:radar});
  const script=html.match(/<script>([\s\S]+)<\/script>/)[1];
  assert.ok(script.includes("refresh();refreshRadar();setInterval"));
  const app=new Function("document","fetch","setInterval",script.replace("refresh();refreshRadar();setInterval","setInterval")+"\nreturn {refresh,refreshRadar};")(doc,fetchMock,()=>0);
  await app.refresh();await app.refreshRadar();
  assert.ok(!ids.status.textContent.includes("Erreur"),ids.status.textContent);
  assert.ok(ids.equity.textContent&&ids.equity.textContent!=="—");
  assert.equal(ids.seats.children.length,6);
  for(const id of ["wideBook","councilStats","radarTop","radarNew"])assert.ok(ids[id].children.length,id);
});
