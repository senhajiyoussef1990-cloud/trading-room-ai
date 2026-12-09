// Public market monitoring only. No account keys, no orders.
const EXCLUDED=new Set("USD EUR GBP CHF CAD AUD JPY NZD SEK NOK DKK PLN CZK HUF ZAR USDT USDC DAI EURT EURC PYUSD USDS USDG USDE TUSD FDUSD BUSD USDP GUSD RLUSD XAUT PAXG".split(" "));
const MIN_VOLUME=100000,MAX_SPREAD=.003;
export function fresh(){return {catalogAt:0,lastScan:0,registry:{},quotes:{},cursor:0,alerts:[],error:null,catalogError:null,tickerError:null,lastAttempt:0,regionalVerified:null}}
export function catalog(s,raw,now,regionalVerified=true){
 const found=[];
 for(const [key,p] of Object.entries(raw||{})){
  const [base,quote]=String(p.wsname||"").split("/");
  if(quote!=="EUR"||!base||EXCLUDED.has(base)||p.aclass_base!=="currency"||p.status!=="online"||!/^[-A-Za-z0-9._]+$/.test(p.altname||""))continue;
  found.push([key,p.altname,base==="XBT"?"BTC":base]);
 }
 if(!found.length)throw Error("Catalogue EUR vide");
 const baseline=!s.catalogAt||s.regionalVerified!==regionalVerified;
 for(const p of Object.values(s.registry))p.active=false;
 for(const [key,pair,asset] of found){
  const old=Object.hasOwn(s.registry,key)?s.registry[key]:null;
  if(!old){s.registry[key]={key,pair,asset,active:true,firstSeen:now,newListing:!baseline};if(!baseline)s.alerts.unshift({key,asset,at:now,kind:"Nouvelle paire détectée"})}
  else Object.assign(old,{pair,asset,active:true});
 }
 // Remove inactive records only after 30 days since last observation.
 for(const [key,p] of Object.entries(s.registry)){if(p.active)p.lastSeen=now;else if(now-(p.lastSeen||p.firstSeen)>2592000000){delete s.registry[key];delete s.quotes[key]}}
 s.alerts=s.alerts.slice(0,40);s.catalogAt=now;s.regionalVerified=regionalVerified;return s;
}
export function batch(s,now,limit=60){
 const all=Object.values(s.registry).filter(p=>p.active).sort((a,b)=>a.key.localeCompare(b.key));
 if(!all.length)return [];
 const urgent=all.filter(p=>p.newListing&&now-p.firstSeen<172800000).sort((a,b)=>(s.quotes[a.key]?.at||0)-(s.quotes[b.key]?.at||0)).slice(0,15);
 const regular=all.filter(p=>!urgent.some(x=>x.key===p.key));const count=Math.min(limit-urgent.length,regular.length);
 const next=Array.from({length:count},(_,i)=>regular[(s.cursor+i)%regular.length]);s.cursor=regular.length?(s.cursor+count)%regular.length:0;
 return [...urgent,...next];
}
export function update(s,batch,raw,now){
 let count=0;
 for(const p of batch){
  const t=raw?.[p.key]||raw?.[p.pair];if(!t)continue;
  const bid=+t.b?.[0],ask=+t.a?.[0],last=+t.c?.[0],open=+t.o,vol=+t.v?.[1],vwap=+t.p?.[1];
  if(![bid,ask,last,open,vol,vwap].every(Number.isFinite)||bid<=0||ask<bid||last<=0||open<=0||vol<0||vwap<=0)continue;
  const old=s.quotes[p.key],age=old?now-old.at:Infinity,move=old&&age>=240000&&age<=1800000?last/old.last-1:null;
  const spread=(ask-bid)/ask,volume=vol*vwap,day=last/open-1;
  count++;s.quotes[p.key]={at:now,last,spread,volume,day,move,minutes:move===null?null:Math.round(age/60000)};
 }
 if(!count)throw Error("Aucun ticker valide");s.lastScan=now;s.tickerError=null;return count;
}
const clamp=(x)=>Math.max(0,Math.min(1,x));
export function summary(s,now){
 const rows=[],newPairs=[];let active=0,covered=0;
 for(const p of Object.values(s.registry)){
  if(!p.active)continue;active++;
  const q=s.quotes[p.key],freshQuote=q&&now-q.at<=1800000;
  if(freshQuote)covered++;
  const recent=p.newListing&&now-p.firstSeen<7*86400000;
  if(recent)newPairs.push({asset:p.asset,pair:p.pair,firstSeen:p.firstSeen,at:freshQuote?q.at:null,spread:freshQuote?q.spread:null,volume:freshQuote?q.volume:null});
  if(!freshQuote||q.volume<MIN_VOLUME||q.spread>MAX_SPREAD||q.move===null)continue;
  // Rank signal strength, not calibrated probability. Penalize extreme moves.
  const rate=q.move/Math.max(1,q.minutes)*15;
  const raw=40*clamp(rate/.012)+25*clamp(q.day/.06)+20*clamp(Math.log10(q.volume/MIN_VOLUME)/2)+15*clamp(1-q.spread/MAX_SPREAD);
  const penalty=30*clamp((q.day-.12)/.15)+30*clamp((rate-.02)/.04);
  rows.push({key:p.key,asset:p.asset,pair:p.pair,firstSeen:p.firstSeen,at:q.at,score:Math.round(Math.max(0,raw-penalty)),...q,recent,watchOnly:true});
 }
 rows.sort((a,b)=>b.score-a.score||b.volume-a.volume);
 newPairs.sort((a,b)=>b.firstSeen-a.firstSeen);
 return {catalogAt:s.catalogAt,lastScan:s.lastScan,active,covered,top:rows.slice(0,15),newPairs:newPairs.slice(0,30),alerts:s.alerts,error:s.error,catalogError:s.catalogError??null,tickerError:s.tickerError??null,lastAttempt:s.lastAttempt||0,regionalVerified:s.regionalVerified===true,backup:s.backup?{...s.backup,top:now-s.backup.at<=600000?s.backup.top:[],fresh:now-s.backup.at<=600000&&!s.backup.error}:null};
}
async function get(path){const r=await fetch("https://api.kraken.com/0/public/"+path,{headers:{Accept:"application/json"},signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error("Kraken HTTP "+r.status);const j=await r.json();if(j.error?.length)throw Error(j.error.join(", "));if(!j.result||typeof j.result!=="object")throw Error("Réponse Kraken invalide");return j.result}
export function parseBackup(raw,now){
 if(!Array.isArray(raw))throw Error("Réponse Bitvavo invalide");
 const rows=[];
 for(const x of raw){
  if(typeof x.market!=="string"||!/^[-A-Z0-9._]+-EUR$/.test(x.market))continue;
  const asset=x.market.slice(0,-4),at=Number(x.timestamp),bid=Number(x.bid),ask=Number(x.ask),last=Number(x.last),open=Number(x.open),volume=Number(x.volumeQuote);
  if(EXCLUDED.has(asset)||![at,bid,ask,last,open,volume].every(Number.isFinite)||at>now+60000||now-at>300000||bid<=0||ask<bid||last<=0||open<=0||volume<MIN_VOLUME)continue;
  const spread=(ask-bid)/ask,change24h=last/open-1;
  if(spread>MAX_SPREAD||!Number.isFinite(change24h))continue;
  rows.push({asset,market:x.market,at,last,spread,volume,change24h});
 }
 if(!rows.length)throw Error("Aucun marché Bitvavo valide");
 rows.sort((a,b)=>b.change24h-a.change24h||b.volume-a.volume);
 return {source:"Bitvavo",at:now,covered:rows.length,top:rows.slice(0,15),watchOnly:true,error:null};
}
async function backupGet(){
 const r=await fetch("https://api.bitvavo.com/v2/ticker/24h",{headers:{Accept:"application/json"},signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error("Bitvavo HTTP "+r.status);
 return r.json();
}
export async function collect(s,now,getPublic=get,clock=Date.now,getBackup=null){
 s.lastAttempt=now;
 if(!s.catalogAt||now-s.catalogAt>=900000||s.regionalVerified!==true){
  let errors=[],ok=false;
  // Same official HTTPS origin; a simpler regional query is a safe fallback.
  for(const path of ["AssetPairs?aclass_base=currency&country_code=BE","AssetPairs?country_code=BE"]){
   try{catalog(s,await getPublic(path),clock(),true);s.catalogError=null;ok=true;break}
   catch(e){errors.push(String(e).slice(0,80))}
  }
  if(!ok){
   s.catalogError="Catalogue BE : "+errors.join(" / ");
   // Only populate a public observation catalogue if there is no verified one.
   if(!s.catalogAt||s.regionalVerified!==true){
    try{catalog(s,await getPublic("AssetPairs"),clock(),false)}
    catch(e){s.catalogError+=" ; secours : "+String(e).slice(0,80)}
   }
  }
 }
 const b=batch(s,now,120);
 const issues=[];
 if(b.length){
  // At most two batches of 60; a failure in one does not discard the other.
  for(let i=0;i<b.length;i+=60){
   const part=b.slice(i,i+60);
   try{const raw=await getPublic("Ticker?pair="+part.map(p=>encodeURIComponent(p.pair)).join(","));const count=update(s,part,raw,clock());if(count<part.length)issues.push("Lot "+(i/60+1)+" incomplet ("+count+"/"+part.length+")")}
   catch(e){issues.push("Lot "+(i/60+1)+" : "+String(e).slice(0,100))}
  }
  s.tickerError=issues.length?"Cotations : "+issues.join(" / "):null;
 }else s.tickerError="Cotations : catalogue indisponible";
 s.error=[s.catalogError,s.tickerError].filter(Boolean).join(" · ")||null;
 // Independent display only. Never assign Bitvavo data to Kraken quotes or listings.
 if(getBackup&&(!s.lastScan||s.tickerError||clock()-s.lastScan>600000)){
  try{s.backup=parseBackup(await getBackup(),clock())}
  catch(e){s.backup={...(s.backup||{source:"Bitvavo",at:0,covered:0,top:[],watchOnly:true}),error:String(e).slice(0,120)}}
 }
 return s;
}
export async function scan(env){
 const now=Date.now();
 await env.DB.prepare("CREATE TABLE IF NOT EXISTS radar (id INTEGER PRIMARY KEY, payload TEXT NOT NULL, lease INTEGER NOT NULL DEFAULT 0)").run();
 await env.DB.prepare("INSERT OR IGNORE INTO radar(id,payload,lease) VALUES(1,?,0)").bind(JSON.stringify(fresh())).run();
 const lease=now+120000,lock=await env.DB.prepare("UPDATE radar SET lease=? WHERE id=1 AND lease<=?").bind(lease,now).run();if(!lock.meta.changes)return;
 let s;
 try{
  s=JSON.parse((await env.DB.prepare("SELECT payload FROM radar WHERE id=1").first()).payload);
  await collect(s,now,get,Date.now,backupGet);
 }catch(e){if(s)s.error=String(e).slice(0,150);console.error("radar",String(e))}
 finally{if(s)await env.DB.prepare("UPDATE radar SET payload=?,lease=0 WHERE id=1 AND lease=?").bind(JSON.stringify(s),lease).run();else await env.DB.prepare("UPDATE radar SET lease=0 WHERE id=1 AND lease=?").bind(lease).run()}
}
export async function read(env){try{const r=await env.DB.prepare("SELECT payload FROM radar WHERE id=1").first();return summary(r?JSON.parse(r.payload):fresh(),Date.now())}catch(e){return {...summary(fresh(),Date.now()),error:/no such table/i.test(String(e))?"Premier relevé en attente":"Radar indisponible"}}}
