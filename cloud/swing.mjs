// V6.1: deterministic research portfolio. No AI or exchange credentials.
// Every exported function must stay self-contained (only module constants and
// other exported functions): the dashboard receives this file's code as-is.
export const FEE = 0.004;
export const SLIP = 0.0003;
export const STOP = 0.012;
export const TARGET = 0.03;
export const HOLD = 24 * 3600000;
export const BREAK_EVEN = (1 + SLIP) / ((1 - FEE)**2 * (1 - SLIP)) - 1;
// Live scans must act on a freshly closed candle, like the backtest which buys at the next open.
export const LIVE_MAX_AGE = 15 * 60000;
// Parameter sets compared side by side in the backtest. "standard" is the live portfolio.
export const PROFILES = {
  standard: {label:"Standard (moteur réel) · stop 1,2 % · objectif 3 % · 24 h", stop:STOP, target:TARGET, hold:HOLD},
  large: {label:"Large · stop 1,5 % · objectif 4,5 % · 48 h", stop:0.015, target:0.045, hold:48 * 3600000}
};

export function book(now) {
  return {since:now,cash:1000,equity:1000,peak:1000,dd:0,position:null,closed:0,wins:0,fees:0,net:0,day:"",dayStart:1000,dayTrades:0,recent:[],lastScan:0,scanIndex:0,lastSignal:null,error:null};
}

// Net return of a round trip when the bid moves by `move` from the entry price, all costs included.
export function netReturn(move) {
  return (1 - FEE)**2 * (1 + move) * (1 - SLIP) / (1 + SLIP) - 1;
}

// Win rate needed just to break even with a given stop and target, costs included.
export function breakEvenWinRate(stop, target) {
  const win = netReturn(target), loss = netReturn(-stop);
  return -loss / (win - loss);
}

export function closeOf(row) {
  return row.length >= 5 ? row[4] : row[2];
}

// Momentum strength of the last closed candle, or null when there is no signal.
export function score(rows, interval, now, maxAge) {
  const ms = interval * 60000, age = maxAge || ms, r = rows.slice(-25);
  if(r.length<25||r.some((x,i)=>!Number.isFinite(x[0])||!Number.isFinite(x[1])||x[1]<=0||(i>0&&x[0]-r[i-1][0]!==ms)))return null;
  const end = r.at(-1)[0] + ms;
  if(end>now||now-end>age)return null;
  const p = r.map(x=>x[1]), last = p.at(-1), mean = p.slice(-20).reduce((a,b)=>a+b,0)/20;
  const ret = last/p.at(-5)-1, trend = last/p[0]-1;
  return last>mean && ret>=0.004 && trend>=0.01 && ret<=0.04 ? ret : null;
}

export function signal(rows, interval, now, maxAge) {
  return score(rows, interval, now, maxAge) !== null;
}

export function close(b, bid, now, reason) {
  const p = b.position, gross = p.qty*bid*(1-SLIP), fee = gross*FEE, net = gross-fee, pnl = net-p.cost;
  b.cash += net; b.equity = b.cash; b.position = null; b.closed++; b.wins += pnl>0?1:0; b.fees += p.fee+fee; b.net += pnl;
  b.recent.unshift({asset:p.asset,at:now,openedAt:p.at,pnl,reason});
  b.recent = b.recent.slice(0,20);
}

export function newDay(b, now) {
  const day = new Date(now).toISOString().slice(0,10);
  if(day!==b.day){b.day=day;b.dayStart=b.equity;b.dayTrades=0;}
}

export function tick(b, q, now, paused=false, hold=HOLD) {
  const p = b.position, m = p&&q[p.asset];
  b.equity = b.cash+(p?(m?p.qty*m.bid*(1-SLIP)*(1-FEE):Math.max(0,b.equity-b.cash)):0);
  newDay(b, now);
  if(p&&m){
    const reason = paused?"Pause":m.bid<=p.stop?"Stop":m.bid>=p.target?"Objectif":b.equity<=b.dayStart*.98?"Limite journalière":now-p.at>=hold?"Durée maximale":null;
    if(reason)close(b, m.bid, now, reason);
  }
  b.peak = Math.max(b.peak,b.equity); b.dd = Math.max(b.dd,(b.peak-b.equity)/b.peak);
}

export function open(b, q, now, stop=STOP, target=TARGET) {
  if(b.position||!q||!Number.isFinite(q.ask)||!Number.isFinite(q.bid)||q.ask<=0||q.bid<=0||q.bid>q.ask||q.spread>.0015||now-q.at>90000||b.dayTrades>=3||b.equity<=b.dayStart*.98)return false;
  const cost = Math.min(b.cash*.25, b.equity*.0035/(stop+2*FEE+2*SLIP+q.spread));
  if(cost<20)return false;
  const entry = q.ask*(1+SLIP), fee = cost*FEE, qty = (cost-fee)/entry;
  b.cash -= cost; b.position = {asset:q.asset,at:now,entry,cost,fee,qty,stop:entry*(1-stop),target:entry*(1+target)};
  b.dayTrades++; b.equity = b.cash+qty*q.bid*(1-SLIP)*(1-FEE);
  b.dd = Math.max(b.dd,(b.peak-b.equity)/b.peak);
  return true;
}

export function wilson(w, n) {
  if(!n)return null;
  const p=w/n,z=1.96,z2=z*z,den=1+z2/n,center=(p+z2/(2*n))/den,delta=z*Math.sqrt((p*(1-p)+z2/(4*n))/n)/den;
  return [Math.max(0,center-delta),Math.min(1,center+delta)];
}

// rows: [time, open, high, low, close] (or the older [time, open, close]).
// Entries at the next open after a signal. Inside each candle the stop is assumed
// to be hit before the target whenever both are touched (conservative).
export function backtest(rows, interval, profile) {
  const cfg = profile||PROFILES.standard, spread = .001, bidOf = x=>x*(1-spread/2);
  function run(start, end){
    const b = book(rows[start]?.[0]||0);
    for(let i=start;i<end;i++){
      const r=rows[i], now=r[0], o=r[1], c=closeOf(r), h=r.length>=5?r[2]:Math.max(o,c), l=r.length>=5?r[3]:Math.min(o,c);
      const q = {asset:"TEST",at:now,ask:o*(1+spread/2),bid:bidOf(o),spread};
      const had = !!b.position;
      if(had){
        const p = b.position;
        b.equity = b.cash+p.qty*q.bid*(1-SLIP)*(1-FEE);
        newDay(b, now);
        const reason = i===end-1?"Fin de période":q.bid<=p.stop?"Stop":q.bid>=p.target?"Objectif":b.equity<=b.dayStart*.98?"Limite journalière":now-p.at>=cfg.hold?"Durée maximale":null;
        if(reason)close(b, q.bid, now, reason);
      } else {
        b.equity = b.cash; newDay(b, now);
      }
      if(!had&&!b.position&&i<end-1&&i>=25&&signal(rows.slice(i-25,i).map(x=>[x[0],closeOf(x)]),interval,now))open(b,q,now,cfg.stop,cfg.target);
      const p = b.position;
      if(p&&i<end-1){
        if(bidOf(l)<=p.stop)close(b, p.stop, now, "Stop");
        else if(bidOf(h)>=p.target)close(b, p.target, now, "Objectif");
      }
      b.peak = Math.max(b.peak,b.equity); b.dd = Math.max(b.dd,(b.peak-b.equity)/b.peak);
    }
    return {net:b.cash-1000,closed:b.closed,wins:b.wins,fees:b.fees,dd:b.dd,ci:wilson(b.wins,b.closed),needed:breakEvenWinRate(cfg.stop,cfg.target)};
  }
  const split = Math.floor(rows.length*.6);
  return [run(0,split), run(split,rows.length)];
}
