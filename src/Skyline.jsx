import{useEffect,useRef,useState}from'react';import{start}from'./lib/scene.js';import{proForma}from'./lib/pricing.js';
/* The front buildings are a real chart. Each lit window is $1 million of principal due, and each building is 13 windows wide.
   scene/towers.py renders the picture, and prints where each building lands so the labels line up. */
const AT={2027:[303,591,776],2028:[673,961,776],2029:[1042,1330,776],2030:[1453,1741,228],2031:[1863,2152,204]},BASE=851;
const money=(k)=>'$'+(k/1000).toFixed(1)+'M';
export default function Skyline({open}){
  const q='(max-width:640px)',[small,setSmall]=useState(()=>matchMedia(q).matches);
  useEffect(()=>{const m=matchMedia(q),f=()=>setSmall(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f)},[]);
  const cv=useRef(null),view=small?[800,0,1420,1080]:[0,60,2400,960];
  useEffect(()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;let stop,off=false;start(cv.current,view).then(s=>{if(off)s?.();else stop=s}).catch(()=>{});return()=>{off=true;stop?.()}},[small]);
  return<div className="hero"><div className="stage"><img src="./img/city.webp" alt="" style={small?{width:240000/1420+'%',left:-80000/1420+'%',top:0}:{width:'100%',left:0,top:'-6.25%'}}/><canvas ref={cv} key={small?'s':'l'} aria-hidden="true"/><svg className={'pic'+(small?' sm':'')} viewBox={view.join(' ')} preserveAspectRatio="xMidYMid slice" role="group" aria-label="San Francisco at dusk. Five buildings in front show the principal due each year.">
      {proForma().rows.map(r=>{const[a,b,t]=AT[r.year];return<g key={r.year} className={'tw'+(t>700?' low':'')} role="button" tabIndex={0} aria-label={`Fiscal ${r.year}: ${money(r.total)} due. Show the source.`} onClick={open} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}}>
        <rect className="hit" x={a-8} y={t-10} width={b-a+16} height={BASE-t+10}/><text className="amt" x={a} y={t-(small?92:t>700?52:70)}>{money(r.total)}</text><text className="fy" x={a} y={t-(small?40:t>700?18:34)}>FY{r.year}</text></g>})}</svg></div>
    <div className="under wrap"><div className="say"><h1>Coverage Brief</h1><p className="sub">Stanford Health Care borrowed $478 million in October 2026. Here is what matters, and what to ask next.</p><p className="formal">California Health Facilities Financing Authority Revenue Bonds, 2026 Series A and B</p></div>
      <div className="key"><b>Each window in the five front buildings is $1 million due.</b><span><i style={{background:'#ecd0a4'}}/>Already owed</span><span><i style={{background:'#5fb0e4'}}/>Added by this deal</span><span className="fine">Leaves out $168.2M that holders can sell back early. Select a building for its source. The city is not to scale.</span></div></div></div>}
