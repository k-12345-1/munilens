/* Bond math. No AI here. Dates are {y,m,d}. All interest uses a 360-day year of twelve 30-day months. */
export const D=(s)=>{const [y,m,d]=s.split('-').map(Number);return{y,m,d}};
export const iso=(x)=>`${x.y}-${String(x.m).padStart(2,'0')}-${String(x.d).padStart(2,'0')}`;
export const days360=(a,b)=>(b.y-a.y)*360+(b.m-a.m)*30+(Math.min(b.d,30)-Math.min(a.d,30));
const back6=(x)=>x.m>6?{...x,m:x.m-6}:{y:x.y-1,m:x.m+6,d:x.d};
const fwd6=(x)=>x.m>6?{y:x.y+1,m:x.m-6,d:x.d}:{...x,m:x.m+6};
/** Prices are cut off, not rounded, at three decimals. */
export const cut3=(p)=>Math.floor(p*1000+1e-7)/1000;
/** Standard municipal formula: coupons are counted back from the redemption date, and interest since the last one is taken off. */
export function standard({coupon,yld,settle,redeem,rv=100}){
  const S=D(settle),R=D(redeem),h=yld/200,c=coupon/2,dates=[];
  for(let x=R;days360(S,x)>0;x=back6(x))dates.unshift(x);
  const A=dates.length?180-days360(S,dates[0]):0,f=(180-A)/180;
  const flows=dates.map((x,i)=>{const cash=c+(i===dates.length-1?rv:0),df=(1+h)**-(f+i);return{date:iso(x),periods:f+i,cash,df,pv:cash*df}});
  const gross=flows.reduce((s,r)=>s+r.pv,0),accrued=coupon*A/360;
  return{price:gross-accrued,gross,accrued,flows};
}
/** The obvious way: discount the payments the bond really makes, including a short first one and a part-period last one. */
export function actual({coupon,yld,settle,redeem,rv=100,firstPay='2027-02-15'}){
  const S=D(settle),R=D(redeem),h=yld/200,dates=[];
  for(let x=D(firstPay);days360(x,R)>0;x=fwd6(x))dates.push(x);
  dates.push(R);let prev=S;
  const flows=dates.map((x,i)=>{const cash=coupon*days360(prev,x)/360+(i===dates.length-1?rv:0),t=days360(S,x)/180,df=(1+h)**-t;prev=x;return{date:iso(x),periods:t,cash,df,pv:cash*df}});
  const price=flows.reduce((s,r)=>s+r.pv,0);return{price,gross:price,accrued:0,flows};
}
export const SERIES={
  A:{id:'A',principal:300000000,coupon:5,yld:3.99,settle:'2026-10-13',call:'2031-05-15',maturity:'2031-08-15',published:104.193,cusip:'13032U7Y8'},
  B:{id:'B',principal:178035000,coupon:5,yld:4.26,settle:'2026-10-13',call:'2035-05-15',maturity:'2035-08-15',published:105.272,cusip:'13032U7Z5'}};
/** Municipal convention: a callable bond is priced to whichever gives the lower price, its call or its maturity. The calculator and the sensitivity table both use this. */
export function convention(s,yld,settle=s.settle){
  const f=(redeem)=>standard({coupon:s.coupon,yld,settle,redeem}).price,call=f(s.call),maturity=f(s.maturity),to=call<=maturity?'call':'maturity';
  return{call,maturity,to,applied:Math.min(call,maturity)};
}
/* Fiscal year ends August 31. Amounts in thousands of dollars, from the audit and the official statement. */
export const DEBT={schedule:{2027:21255,2028:22300,2029:23375,2030:324530,2031:225715},total:2866120,cpRepaid:200000,A:300000,B:178035};
export function proForma(d=DEBT){
  const add={2031:d.A-d.cpRepaid},rows=Object.entries(d.schedule).map(([y,v])=>({year:+y,audit:v,added:add[y]||0,total:v+(add[y]||0)}));
  const total=d.total+d.A+d.B-d.cpRepaid,near=rows.filter(r=>r.year===2030||r.year===2031).reduce((s,r)=>s+r.total,0);
  return{rows,total,added:total-d.total,near};
}
