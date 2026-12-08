// Expanded paper-only portfolio. Public EUR market data only.
import * as swing from "./swing.mjs";
export const MIN_AGE=7*86400000, MAX_RADAR_AGE=1800000, MIN_EUR_VOLUME=500000;
export const MAX_CANDIDATES=3;
const CORE=new Set(["BTC","ETH","SOL"]);
export function init(now){return {...swing.book(now),byPair:{},scanResults:[],lastOpportunity:0,quoteMissing:false};}
export function validPair(pair){return typeof pair==="string"&&/^[A-Za-z0-9._-]{3,30}$/.test(pair)&&pair.endsWith("EUR");}
export function shortlist(watch,now){
  if(!watch||watch.regionalVerified!==true||watch.error||!watch.catalogAt||now-watch.catalogAt>1800000||!watch.lastScan||now-watch.lastScan>MAX_RADAR_AGE)return [];
  const seen=new Set(),out=[];
  for(const p of watch.top||[]){
    if(out.length>=MAX_CANDIDATES)break;
    if(CORE.has(p.asset)||!validPair(p.pair)||seen.has(p.pair)||!Number.isFinite(p.firstSeen)||p.firstSeen<=0||p.firstSeen>now||p.recent||now-p.firstSeen<MIN_AGE)continue;
    if(!Number.isFinite(p.at)||now-p.at<0||now-p.at>MAX_RADAR_AGE||!(p.volume>=MIN_EUR_VOLUME)||!(p.spread>=0&&p.spread<=.0015)||!(p.score>=55)||!(p.move>0)||!(p.day>=0&&p.day<=.12))continue;
    seen.add(p.pair);out.push({pair:p.pair,asset:p.asset,key:p.key,score:p.score,firstSeen:p.firstSeen});
  }
  return out;
}
export function parseQuote(raw,p,now){
  if(!validPair(p.pair))return null;
  const x=raw?.[p.key]||raw?.[p.pair];
  if(!x)return null;
  const bid=Number(x.b?.[0]),ask=Number(x.a?.[0]),last=Number(x.c?.[0]),volume=Number(x.v?.[1])*Number(x.p?.[1]);
  if(![bid,ask,last,volume].every(Number.isFinite)||bid<=0||ask<bid||last<=0||volume<0)return null;
  return {asset:p.pair,pair:p.pair,label:p.asset,key:p.key,at:now,bid,ask,last,spread:(ask-bid)/ask,volume};
}
export function inspect(raw,p,now){
  const rr=raw?.[p.key]||raw?.[p.pair];
  if(!Array.isArray(rr))return null;
  const rows=rr.filter(r=>Number(r[0])*1000+3600000<=now).slice(-168).map(r=>[Number(r[0])*1000,Number(r[4]),Number(r[6])]);
  if(rows.length!==168||rows.some((r,i)=>!r.every(Number.isFinite)||r[1]<=0||r[2]<0||(i&&r[0]-rows[i-1][0]!==3600000)))return null;
  const last=rows.at(-1),age=now-last[0]-3600000;
  if(age<0||age>swing.LIVE_MAX_AGE)return null;
  const strength=swing.score(rows.map(r=>[r[0],r[1]]),60,now,swing.LIVE_MAX_AGE);
  const vols=rows.slice(-21,-1).map(r=>r[2]).sort((a,b)=>a-b),median=(vols[9]+vols[10])/2;
  const volumeRatio=median>0?last[2]/median:null,move1h=last[1]/rows.at(-2)[1]-1;
  const eligible=strength!==null&&volumeRatio!==null&&volumeRatio>=1.5&&volumeRatio<=12&&move1h>0&&move1h<=.04;
  return {pair:p.pair,asset:p.asset,key:p.key,at:now,lastClose:last[1],strength,volumeRatio,move1h,eligible,rank:eligible?strength*Math.min(volumeRatio,3):0};
}
export function recordClose(b,previous,now){
  if(!previous||b.position||!b.recent[0]||b.recent[0].at!==now)return;
  const t=b.recent[0],pair=previous.asset;
  const a=b.byPair[pair]||(b.byPair[pair]={n:0,wins:0,net:0,fees:0});
  a.n++;a.wins+=t.pnl>0?1:0;a.net+=t.pnl;a.fees+=b.fees-(previous.feesBefore??b.fees);
}
async function publicGet(path){
  const r=await fetch("https://api.kraken.com/0/public/"+path,{signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error("Kraken HTTP "+r.status);
  const j=await r.json();if(j.error?.length)throw Error(j.error.join(", "));return j.result;
}
export async function cycle(b,now,stop,readRadar,checkPause,get=publicGet,clock=Date.now){
  b.quoteMissing=false;
  const p=b.position;
  if(p){
    try{
      const meta={pair:p.asset,asset:p.label||p.asset,key:p.key};
      const q=parseQuote(await get("Ticker?pair="+encodeURIComponent(meta.pair)),meta,clock());
      if(!q)throw Error("Cours invalide");
      const prev={...p,feesBefore:b.fees},at=clock();
      swing.tick(b,{[p.asset]:q},at,stop);
      recordClose(b,prev,at);b.error=null;
    }catch(e){b.quoteMissing=true;b.error="Position non actualisée : "+String(e).slice(0,100);swing.tick(b,{},clock(),stop)}
    return;
  }
  swing.tick(b,{},now,stop);
  const hour=Math.floor(now/3600000)*3600000;
  if(stop||b.lastScan>=hour||now-hour<60000||now-hour>swing.LIVE_MAX_AGE)return;
  b.lastScan=hour;
  try{
    const watch=await readRadar(),candidates=shortlist(watch,clock());
    b.scanResults=[];
    if(!candidates.length){b.error=null;return}
    const res=await Promise.all(candidates.map(async m=>{
      try{return inspect(await get("OHLC?pair="+encodeURIComponent(m.pair)+"&interval=60&since="+Math.floor((now-170*3600000)/1000)),m,clock())}
      catch(e){return {pair:m.pair,asset:m.asset,at:clock(),eligible:false,error:String(e).slice(0,80)}}
    }));
    b.scanResults=res.filter(Boolean);
    const best=b.scanResults.filter(x=>x.eligible).sort((a,z)=>z.rank-a.rank)[0];
    b.error=null;
    if(!best)return;
    b.lastOpportunity=best.at;
    b.lastSignal={asset:best.asset,pair:best.pair,at:best.at,ok:true,score:best.strength,volumeRatio:best.volumeRatio};
    if(await checkPause())return;
    const q=parseQuote(await get("Ticker?pair="+encodeURIComponent(best.pair)),best,clock());
    if(!q||q.volume<MIN_EUR_VOLUME||q.spread>.0015||Math.abs(q.ask/best.lastClose-1)>.0075||clock()-hour>swing.LIVE_MAX_AGE)return;
    if(swing.open(b,q,clock())){b.position.label=best.asset;b.position.key=best.key;}
  }catch(e){b.error=String(e).slice(0,120)}
}
