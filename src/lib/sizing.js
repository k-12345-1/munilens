/* Debt sizing. No AI here. One yield is used for every maturity, which is a simplification. */
import{standard,cut3}from'./pricing.js';
const UNIT=5000,START=2027,CALL=10;
/** Price per $100, to the lower of a 10-year par call and maturity. */
export function priceAt(coupon,yld,years){
  const p=n=>standard({coupon,yld,settle:`${START}-02-15`,redeem:`${START+n}-02-15`}).price,m=p(years);
  return cut3(years>CALL?Math.min(m,p(CALL)):m);
}
/** Share of principal repaid each year. Adds up to 1. */
export function shape(kind,coupon,years){
  const r=coupon/100;if(kind==='bullet')return Array.from({length:years},(_,i)=>i===years-1?1:0);
  if(kind==='principal'||r===0)return Array(years).fill(1/years);
  const first=r/((1+r)**years-1);return Array.from({length:years},(_,i)=>first*(1+r)**i);
}
/** Solves for the principal that leaves `need` dollars after paying costs, where cost is a percent of principal. */
export function size({need,yld,years,kind='level',coupon=5,cost=.67}){
  const w=shape(kind,coupon,years),price=w.map((x,i)=>x?priceAt(coupon,yld,i+1):0),avg=w.reduce((s,x,i)=>s+x*price[i],0);
  const raw=need/((avg-cost)/100),parts=w.map(x=>x?Math.ceil(raw*x/UNIT-1e-9)*UNIT:0),par=parts.reduce((a,b)=>a+b,0);
  let left=par;const rows=parts.map((principal,i)=>{const interest=left*coupon/100;left-=principal;return{year:i+1,principal,interest,total:principal+interest}});
  const proceeds=parts.reduce((s,p,i)=>s+p*price[i]/100,0),costs=par*cost/100;
  return{par,price:proceeds/par*100,proceeds,costs,net:proceeds-costs,rows,peak:Math.max(...rows.map(r=>r.total)),interest:rows.reduce((s,r)=>s+r.interest,0)};
}
/** Rebuilds Series B: the principal needed to bring total proceeds to $500M once Series A is set. */
export const solveLast=(target,others,price)=>Math.round((target-others.reduce((s,o)=>s+o.principal*o.price/100,0))/(price/100)/UNIT)*UNIT;
