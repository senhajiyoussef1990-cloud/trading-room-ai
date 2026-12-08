// V6: deterministic research portfolio. No AI or exchange credentials.
export const FEE = 0.004;
export const SLIP = 0.0003;
export const STOP = 0.012;
export const TARGET = 0.03;
export const HOLD = 24 * 3600000;
export const BREAK_EVEN = (1 + SLIP) / ((1 - FEE)**2 * (1 - SLIP)) - 1;

export function book(now) {
  return {since:now,cash:1000,equity:1000,peak:1000,dd:0,position:null,closed:0,wins:0,fees:0,net:0,day:"",dayStart:1000,dayTrades:0,recent:[],lastScan:0,scanIndex:0,lastSignal:null,error:null};
}

export function signal(rows, interval, now) {
  const ms=interval*60000, r=rows.slice(-25);
  if(r.length<25||r.some((x,i)=>!Number.isFinite(x[0])||!Number.isFinite(x[1])||x[1]<=0||(i>0&&x[0]-r[i-1][0]!==ms)))return false;
  const end=r.at(-1)[0]+ms;
  if(end>now||now-end>ms)return false;
  const p=r.map(x=>x[1]), last=p.at(-1), mean=p.slice(-20).reduce((a,b)=>a+b,0)/20;
  const ret=last/p.at(-5)-1, trend=last/p[0]-1;
  return last>mean && ret>=0.004 && trend>=0.01 && ret<=0.04;
}

export function tick(b,q,now,paused=false) {
  const p=b.position, m=p&&q[p.asset];
  b.equity=b.cash+(p?(m?p.qty*m.bid*(1-SLIP)*(1-FEE):Math.max(0,b.equity-b.cash)):0);
  const day=new Date(now).toISOString().slice(0,10);
  if(day!==b.day){b.day=day;b.dayStart=b.equity;b.dayTrades=0;}
  if(p&&m){
    const reason=paused?"Pause":m.bid<=p.stop?"Stop":m.bid>=p.target?"Objectif":b.equity<=b.dayStart*.98?"Limite journalière":now-p.at>=HOLD?"Durée 24h":null;
    if(reason){
      const gross=p.qty*m.bid*(1-SLIP), fee=gross*FEE, net=gross-fee, pnl=net-p.cost;
      b.cash+=net;b.equity=b.cash;b.position=null;b.closed++;b.wins+=pnl>0?1:0;b.fees+=p.fee+fee;b.net+=pnl;
      b.recent.unshift({asset:p.asset,at:now,openedAt:p.at,pnl,reason});
      b.recent=b.recent.slice(0,20);
    }
  }
  b.peak=Math.max(b.peak,b.equity);b.dd=Math.max(b.dd,(b.peak-b.equity)/b.peak);
}

export function open(b,q,now) {
  if(b.position||!q||!Number.isFinite(q.ask)||!Number.isFinite(q.bid)||q.ask<=0||q.bid<=0||q.bid>q.ask||q.spread>.0015||now-q.at>90000||b.dayTrades>=3||b.equity<=b.dayStart*.98)return false;
  const cost=Math.min(b.cash*.25,b.equity*.0035/(STOP+2*FEE+2*SLIP+q.spread));
  if(cost<20)return false;
  const entry=q.ask*(1+SLIP), fee=cost*FEE, qty=(cost-fee)/entry;
  b.cash-=cost;b.position={asset:q.asset,at:now,entry,cost,fee,qty,stop:entry*(1-STOP),target:entry*(1+TARGET)};
  b.dayTrades++;b.equity=b.cash+qty*q.bid*(1-SLIP)*(1-FEE);
  b.dd=Math.max(b.dd,(b.peak-b.equity)/b.peak);
  return true;
}

export function wilson(w,n) {
  if(!n)return null;
  const p=w/n,z=1.96,z2=z*z,den=1+z2/n,center=(p+z2/(2*n))/den,delta=z*Math.sqrt((p*(1-p)+z2/(4*n))/n)/den;
  return [Math.max(0,center-delta),Math.min(1,center+delta)];
}

export function backtest(rows,interval) {
  const ms=interval*60000;
  function run(start,end){
    const b=book(rows[start]?.[0]||0);
    for(let i=start;i<end;i++){
      const r=rows[i],now=r[0], price=r[1],q={asset:"TEST",at:now,ask:price*1.0005,bid:price*.9995,spread:.001};
      const had=!!b.position;
      tick(b,{TEST:q},now,i===end-1);
      if(!had&&!b.position&&i<end-1&&i>=25&&signal(rows.slice(i-25,i).map(x=>[x[0],x[2]]),interval,now))open(b,q,now);
    }
    return {net:b.cash-1000,closed:b.closed,wins:b.wins,fees:b.fees,dd:b.dd,ci:wilson(b.wins,b.closed)};
  }
  const split=Math.floor(rows.length*.6);
  return [run(25,split),run(Math.max(25,split),rows.length)];
}
