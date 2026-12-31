import{proForma}from'./lib/pricing.js';
/* The skyline is a real chart. Each window is $1 million of principal due, and every tower is 13 windows wide, so height shows the amount. */
const COLS=13,W=10,H=10,rnd=(n)=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
const money=(k)=>'$'+(k/1000).toFixed(1)+'M';
const far=(seed,n,lo,hi)=>{let d='M0 400',x=0;for(let i=0;i<n;i++){const w=1600/n,h=lo+rnd(seed+i)*(hi-lo);d+=`V${400-h}`;if(rnd(seed+i+50)>.75)d+=`h${w*.4}v-${h*.16}h${w*.2}v${h*.16}`;x+=w;d+=`H${x}`}return d+'V400Z'};
function Tower({r,i}){
  const n=Math.round(r.total/1000),old=Math.round(r.audit/1000),rows=Math.ceil(n/COLS);
  return<svg viewBox={`0 0 ${COLS*W+4} ${rows*H+4}`} aria-hidden="true"><rect width={COLS*W+4} height={rows*H+4} fill="#0a1524"/>
    {Array.from({length:n},(_,k)=>{const c=k%COLS,y=rows-1-Math.floor(k/COLS),z=rnd(i*999+k);return<rect key={k} className={z>.93?'w tw':'w'} x={c*W+4} y={y*H+4} width={W-4} height={H-4} fill={k>=old?'#a6d8f0':z>.5?'#f6e6cd':'#e9d3b2'} style={{animationDelay:`${(.2+z*1.8).toFixed(2)}s${z>.93?`, ${(3+rnd(k)*6).toFixed(1)}s`:''}`}}/>})}</svg>}
export default function Skyline({open}){
  const rows=proForma().rows;
  return<div className="hero"><div className="scene" aria-hidden="true"><svg viewBox="0 0 1600 400" preserveAspectRatio="none"><path d={far(3,34,170,330)} fill="#7f9dbb" opacity=".45"/><path d={far(80,24,135,215)} fill="#29486a" opacity=".96"/></svg></div>
    <div className="wrap say"><h1>Stanford Health Care</h1><p className="sub">The hospital borrowed $478 million in October 2026. Here is what matters, and what to ask next.</p><p className="formal">California Health Facilities Financing Authority Revenue Bonds, 2026 Series A and B</p></div>
    <div className="wrap towers" role="group" aria-label="Principal due by fiscal year">{rows.map((r,i)=><button key={r.year} onClick={open} aria-label={`Fiscal ${r.year}: ${money(r.total)} due. Show the source.`}><Tower r={r} i={i}/><span className="lab"><b>{money(r.total)}</b>FY{r.year}</span></button>)}</div>
    <div className="ground"><p className="wrap key"><span>Each window is $1 million due.</span><span><i style={{background:'#f6e6cd'}}/>Already owed</span><span><i style={{background:'#a6d8f0'}}/>Added by this deal</span><span>Leaves out $168.2M that holders can sell back early.</span><span>Select a building for its source.</span></p></div></div>}
