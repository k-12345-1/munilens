import test from 'node:test';import assert from 'node:assert/strict';
import{standard,actual,cut3,SERIES,proForma,days360,D}from'../src/lib/pricing.js';
for(const s of Object.values(SERIES)){
  const a={coupon:s.coupon,yld:s.yld,settle:s.settle,redeem:s.call};
  test(`Series ${s.id} matches the published price`,()=>assert.equal(cut3(standard(a).price),s.published));
  test(`Series ${s.id} priced to maturity does not match`,()=>assert.notEqual(cut3(standard({...a,redeem:s.maturity}).price),s.published));
  test(`Series ${s.id} real payments give a higher price`,()=>{const x=actual(a).price-s.published;assert.ok(x>.013&&x<.016,String(x))});
}
test('a bond with yield equal to coupon on a coupon date is worth par',()=>assert.ok(Math.abs(standard({coupon:5,yld:5,settle:'2027-02-15',redeem:'2035-02-15'}).price-100)<1e-9));
test('higher yield means lower price',()=>{const p=y=>standard({coupon:5,yld:y,settle:'2026-10-13',redeem:'2031-05-15'}).price;assert.ok(p(4)>p(4.1))});
test('30/360 day count',()=>assert.equal(days360(D('2026-10-13'),D('2027-02-15')),122));
test('par plus premium',()=>{const a=SERIES.A.principal*(SERIES.A.published-100)/100,b=SERIES.B.principal*(SERIES.B.published-100)/100;assert.equal(Math.round(a),12579000);assert.equal(b.toFixed(2),'9386005.20');assert.equal(Math.round(478035000+a+b),500000005)});
test('debt after closing',()=>{const p=proForma();assert.equal(p.total,3144155);assert.equal(p.added,278035);assert.equal(p.near,650245)});
