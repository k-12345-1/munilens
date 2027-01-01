import test from 'node:test';import assert from 'node:assert/strict';
import{size,shape,solveLast,priceAt}from'../src/lib/sizing.js';import{SERIES}from'../src/lib/pricing.js';
test('rebuilds the real Series B size from a $500M target',()=>assert.equal(solveLast(5e8,[{principal:SERIES.A.principal,price:SERIES.A.published}],SERIES.B.published),SERIES.B.principal));
for(const kind of['level','principal','bullet'])for(const yld of[3,4.5,6])test(`${kind} at ${yld}% raises what is needed and repays everything`,()=>{
  const r=size({need:5e8,yld,years:30,kind});assert.ok(r.net>=5e8-1&&r.net<5e8+2e5,String(r.net));
  assert.equal(r.rows.reduce((s,x)=>s+x.principal,0),r.par);assert.ok(Math.abs(shape(kind,5,30).reduce((a,b)=>a+b,0)-1)<1e-9)});
test('par bonds with no costs need principal equal to the amount raised',()=>{const r=size({need:1e8,yld:5,years:30,cost:0});assert.ok(Math.abs(r.par-1e8)<=2e5);assert.ok(Math.abs(r.rows[0].total/1e6-6.505)<.01);assert.ok(Math.abs(r.interest/1e6-95.15)<.3)});
test('level debt service is level',()=>{const t=size({need:5e8,yld:4.5,years:30}).rows.map(r=>r.total);assert.ok(Math.max(...t)-Math.min(...t)<15000)});
test('level principal costs less interest than level debt service, and a single maturity costs the most',()=>{const f=k=>size({need:5e8,yld:4.5,years:30,kind:k}).interest;assert.ok(f('principal')<f('level')&&f('level')<f('bullet'))});
test('higher yields mean more principal',()=>assert.ok(size({need:5e8,yld:5,years:30}).par>size({need:5e8,yld:4.5,years:30}).par));
test('a premium bond is priced to its call',()=>assert.ok(priceAt(5,4,30)===priceAt(5,4,10)));
