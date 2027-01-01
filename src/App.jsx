import{createContext,useContext,useEffect,useMemo,useRef,useState}from'react';
import{Button,Drawer,DrawerCloseButton}from'@salt-ds/core';
import data from'./data/facts.json';import{FINDINGS,ASKS,RECON,OPEN}from'./data/brief.js';
import{SERIES,standard,actual,cut3,proForma,convention}from'./lib/pricing.js';import{connect}from'./lib/ai.js';
import Fold from'./Fold.jsx';import Skyline from'./Skyline.jsx';import Validation from'./Validation.jsx';import Upload from'./Upload.jsx';import Sizing from'./Structuring.jsx';
const{docs,facts}=data,SHORT={os:'Official statement',fs:'Audit',pr:'Proposal'};
const KEY='munilens-v1';const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};
const usd=(n)=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const where=(f)=>/^\d+$/.test(f.printed)||/^A-/.test(f.printed)?`page ${f.printed}`:f.printed;
const Ctx=createContext();
export default function App(){
  const[tab,setTab]=useState(()=>['review','structuring','validation'].includes(location.hash.slice(1))?location.hash.slice(1):'brief');
  const[open,setOpen]=useState(null),[saved,setSaved]=useState(load),[up,setUp]=useState(false),[ai,setAi]=useState(null);
  useEffect(()=>{connect().then(setAi)},[]);
  useEffect(()=>{const h=()=>{const t=location.hash.slice(1);if(['brief','review','structuring','validation'].includes(t))setTab(t)};addEventListener('hashchange',h);return()=>removeEventListener('hashchange',h)},[]);
  useEffect(()=>{document.title=`${{brief:'Coverage Brief',review:'Transaction Review',structuring:'Structuring',validation:'Validation'}[tab]} | MuniLens`},[tab]);
  const save=(p)=>setSaved(s=>{const n={...s,...p};try{localStorage.setItem(KEY,JSON.stringify(n))}catch{}return n});
  const go=(t)=>{setTab(t);history.replaceState(null,'','#'+t);scrollTo(0,0)};
  const marks=saved.marks||{};
  
  const TABS=[['brief','Coverage Brief'],['review','Transaction Review'],['structuring','Structuring'],['validation','Validation']];
  const keys=(e)=>{const i=TABS.findIndex(t=>t[0]===tab),d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;const n=TABS[(i+d+TABS.length)%TABS.length][0];go(n);document.getElementById('tab-'+n)?.focus()};
  return<Ctx.Provider value={{marks,setOpen}}>
    <div className="strip" aria-hidden="true"/>
    <header className="bar"><div className="wrap"><div className="brand">MuniLens<span>Designed and built by Katie Robinson</span></div>
      <div className="nav" role="tablist" aria-label="Sections" onKeyDown={keys}>{TABS.map(([k,l])=><button key={k} id={'tab-'+k} role="tab" aria-selected={tab===k} aria-controls="panel" tabIndex={tab===k?0:-1} onClick={()=>go(k)}>{l}</button>)}</div>
      <Button className="cta" sentiment="accented" onClick={()=>setUp(true)}>Analyze a document <Arrow/></Button></div></header>
    {tab==='brief'?<><div className="intro wrap"><div className="say"><h1>Coverage Brief</h1><p className="about">I built MuniLens to turn bond documents into a two-page client brief.</p></div><div className="who"><p className="case">Case study</p><p className="client">Stanford Health Care</p><p className="formal">330 pages on a $478M hospital bond issue</p></div></div>
      <div className="printonly"><dl className="figs wrap"><div><dt>Aggregate principal</dt><dd>$478.035M</dd></div><div><dt>Gross bond proceeds</dt><dd>$500.000M</dd></div><div><dt>Coupon rate</dt><dd>5.00%</dd></div><div><dt>Scheduled maturities</dt><dd>2031 and 2035</dd></div></dl></div><Skyline open={()=>setOpen('sched')}/></>:<div className="deal"><div className="wrap"><p className="case">Case study: Stanford Health Care</p><h1>{TABS.find(t=>t[0]===tab)[1]}</h1><p className="sub">{tab==='structuring'?'I built this to size a new bond issue, and to check the prices on the last one.':tab==='review'?'I built this view to show where the three Stanford Health Care documents agree, and where they do not.':'I used the Stanford Health Care documents to test how often the AI gets it wrong, and which mistakes my checks catch.'}</p></div></div>}
    <main id="panel" role="tabpanel" aria-labelledby={'tab-'+tab}>
      {tab==='brief'&&<Brief{...{saved,save}}/>}
      {tab==='review'&&<Review{...{setOpen,saved,save}}/>}
      {tab==='structuring'&&<><Sizing Src={Src}/><Pricing/></>}
      {tab==='validation'&&<Validation ai={ai}/>}
    </main>
    <footer><div className="wrap">Designed and built by Katie Robinson with AI coding tools and the open-source Salt Design System. MuniLens is an independent project that uses only public documents. It is not affiliated with or approved by JPMorganChase or Stanford Health Care, and it is not financial advice.</div></footer>
    <Source id={open} close={()=>setOpen(null)} marks={marks} mark={(id,m)=>{const n={...marks};if(m)n[id]=m;else delete n[id];save({marks:n})}}/>
    <Upload open={up} close={()=>setUp(false)} ai={ai}/>
  </Ctx.Provider>}

function Src({ids}){
  const{marks,setOpen}=useContext(Ctx),[all,setAll]=useState(false),list=ids.filter((id,i)=>ids.findIndex(x=>facts[x].doc===facts[id].doc&&facts[x].page===facts[id].page)===i);
  return<div className="srcs">{list.map((id,i)=>{const f=facts[id],m=marks[id];return<button key={id} className={'src'+(i>1&&!all?' extra':'')} onClick={()=>setOpen(id)}>{SHORT[f.doc]}, {where(f)}{m&&<span className={'mark '+(m.s==='flag'?'flag':'')}> ({m.s==='ok'?'analyst verified':m.s==='flag'?'review required':'corrected'})</span>}</button>})}{list.length>2&&!all&&<button className="src morex noprint" onClick={()=>setAll(true)}>{list.length-2} more</button>}</div>}
function Brief({saved,save}){
  const[edit,setEdit]=useState(false),[more,setMore]=useState(false);const asks=saved.asks||{},notes=saved.notes||'';const p=proForma(),max=Math.max(...p.rows.map(r=>r.total));
  const m=(k)=>'$'+(k/1000).toFixed(1)+'M';
  return<><section className="wrap"><h2>What a banker should know about Stanford Health Care</h2>
      <div className={'finds'+(more?' all':'')}>{FINDINGS.map((f,i)=><article className="find" key={f.id}><span className="num" aria-hidden="true">{i+1}</span><h3>{f.title}</h3><p className="short">{f.short}</p><Fold more="Why" less="Close"><p>{f.text}</p><p className="why"><b>Coverage implication:</b> {f.why}</p><Src ids={f.src}/></Fold></article>)}</div>{!more&&<button className="foldb noprint" style={{marginTop:22}} onClick={()=>setMore(true)}>Show 3 more<span className="plus" aria-hidden="true">+</span></button>}</section>
    <section className="wrap printonly"><h2>Pro forma principal by fiscal year</h2><div className="bars">{p.rows.map(r=><FragmentRow key={r.year} r={r} max={max} m={m}/>)}</div><p className="key"><span><i style={{background:'var(--navy)'}}/>Audited schedule</span><span><i style={{background:'var(--sky)'}}/>2026 bonds, net</span><span>Excludes $168.2M of debt subject to remarketing.</span></p></section>
    <section className="beige"><div className="wrap"><div className="top"><div><h2>What to ask Stanford Health Care</h2></div><div className="noprint btns">
          <Button appearance="bordered" onClick={()=>setEdit(!edit)}>{edit?'Done editing':'Edit brief'}</Button><Button sentiment="accented" onClick={()=>{setEdit(false);setTimeout(()=>print(),50)}}>Export as PDF <Arrow/></Button></div></div>
        <div className="asks">{ASKS.map(a=><div className="ask" key={a.id}>{edit?<textarea className="ed" rows={4} aria-label="Edit question" value={asks[a.id]??a.q} onChange={e=>save({asks:{...asks,[a.id]:e.target.value}})}/>:<h3>{asks[a.id]??a.q}</h3>}<div className="late"><p>{a.why}</p><Src ids={a.src}/></div></div>)}
        <div className={'ask'+(notes||edit?'':' noprint')}><h3>Your notes</h3>{edit?<><textarea className="ed" rows={4} aria-label="Your notes" value={notes} onChange={e=>save({notes:e.target.value})}/><Button appearance="transparent" onClick={()=>save({asks:{},notes:''})}>Undo all edits</Button></>:notes?<p style={{whiteSpace:'pre-wrap'}}>{notes}</p>:<><button className="src addnote" onClick={()=>setEdit(true)}>Add a note <Arrow/></button></>}</div></div></div></section></>}
const Arrow=()=><span className="arr" aria-hidden="true">→</span>;
const FragmentRow=({r,max,m})=><><span>FY{r.year}</span><span className="b"><i style={{width:r.audit/max*100+'%'}}/><i style={{width:r.added/max*100+'%'}}/></span><span className="v">{m(r.total)}</span></>;

function Review({setOpen,saved,save}){
  const items=saved.items||{},put=(id,p)=>save({items:{...items,[id]:{...items[id],...p}}});
  const Cell=([t,id])=>id?<button className="cell" onClick={()=>setOpen(id)}>{t}</button>:<span className="mark" style={{fontSize:'inherit'}}>{t}</span>;
  const T=[['Principal','$300,000,000','$178,035,000','terms_a','terms_b'],['Coupon','5.00%','5.00%','terms_a','terms_b'],['Yield','3.99%','4.26%','terms_a','terms_b'],['Offering price','104.193','105.272','terms_a','terms_b'],['First optional call','May 15, 2031','May 15, 2035','call','call'],['Scheduled maturity','August 15, 2031','August 15, 2035','terms_a','terms_b'],['Latest possible maturity','August 15, 2066','August 15, 2066','max_mat','max_mat']];
  const[note,setNote]=useState(null);const only=note==='bad';
  const main=RECON.filter(r=>r.r==='Needs review'||r.r==='Changed').sort((a,b)=>(b.r==='Needs review')-(a.r==='Needs review')),rest=RECON.filter(r=>!main.includes(r));
  const Table=({rows})=><div className="scroll"><table className="t recon"><thead><tr><th>Item</th><th>Preliminary</th><th>Final</th><th>Audit</th><th>Change or status</th></tr></thead><tbody>
      {rows.map(r=><tr key={r.item}><td className="it"><b>{r.item}</b><div className="mark">{r.note}</div></td><td data-l="Preliminary">{Cell(r.pr)}</td><td data-l="Final">{Cell(r.os)}</td><td data-l="Audit">{Cell(r.fs)}</td><td data-l="Status"><span className={'st '+({Matched:'ok',Explained:'ok',Changed:'mid'}[r.r]||'bad')}>{r.chg||(r.r==='Needs review'?'Review required':'Reconciled')}</span></td></tr>)}</tbody></table></div>;
  return<><section className="wrap"><div className="tallys"><div className="bad"><b>1</b>needs review</div><div><b>3</b>changed</div><div><b>5</b>match</div></div>
      <Fold more="Compare all 9 items" less="Hide the comparison"><Table rows={[...main,...rest]}/></Fold></section>
    <section className="wrap todo"><h2>Open items</h2><p className="lead">Assign each item and track it to done. Changes save in your browser.</p>{OPEN.map(o=>{const s=items[o.id]?.s||'Open';return<div className={'item'+(s==='Resolved'?' done':'')} key={o.id}><div><h3>{o.t}</h3><p>{o.why}</p><Src ids={o.src}/></div><label>Owner<input value={items[o.id]?.o||''} placeholder="Add a name" onChange={e=>put(o.id,{o:e.target.value})}/></label><label>Status<select value={s} onChange={e=>put(o.id,{s:e.target.value})}><option>Open</option><option>In progress</option><option>Resolved</option></select></label></div>})}</section>
    <section className="beige"><div className="wrap"><div><h2>When the bonds can change</h2><Timeline/></div>
      <Fold className="gap" more="See all bond terms" less="Hide bond terms"><table className="t"><thead><tr><th/><th className="n">Series A</th><th className="n">Series B</th></tr></thead><tbody>{T.map(([l,a,b,x,y])=><tr key={l}><td>{l}</td><td className="n">{Cell([a,x])}</td><td className="n">{Cell([b,y])}</td></tr>)}</tbody></table></Fold></div></section></>}

function Timeline(){
  const[s,setS]=useState('A-ext');const x=(y)=>(y-2026.78)/(2066.62-2026.78)*100;
  const R={A:{mat:2031.62,call:2031.37,c:'May 15, 2031',m:'August 15, 2031'},B:{mat:2035.62,call:2035.37,c:'May 15, 2035',m:'August 15, 2035'}};const[k,p]=s.split('-'),r=R[k];
  const text={fix:[`Fixed at 5.00% through ${r.m}`,'Interest is paid each February 15 and August 15.',['basis',k==='A'?'terms_a':'terms_b']],
    win:[`Optional call and conversion from ${r.c}`,`From this date, Stanford Health Care can redeem Series ${k} at par, or convert it to a new interest rate period.`,['call','cond1']],
    ext:['Conditional extension',`Series ${k} matures on ${r.m} unless Stanford Health Care converts it. Conversion triggers a mandatory tender. It requires a bond counsel opinion, and enough remarketing proceeds or hospital funds to pay tendering holders. Otherwise the rate and maturity do not change.`,['extend','cond1','cond2','max_mat']]}[p];
  const B=(id,cls,l,w,t,lab)=><button className={cls} aria-pressed={s===id} aria-label={lab} title={lab} style={{left:l+'%',width:w+'%'}} onClick={()=>setS(id)}>{t}</button>;
  return<><div className="tl">{['A','B'].map(q=><div className="row" key={q}><span className="name">Series {q}</span>{B(q+'-fix','fix',0,x(R[q].mat),q==='B'?'Fixed 5.00%':'5.00%',`Series ${q} fixed period`)}{B(q+'-ext','ext',x(R[q].mat),100-x(R[q].mat),'Could be extended to 2066',`Series ${q} possible extension`)}{B(q+'-win','win',x(R[q].call),1,'',`Series ${q} decision window`)}</div>)}
    <div className="axis">{[2027,2031,2035,2045,2055,2066].map(y=><span key={y} style={{left:Math.max(0,x(y+.4))+'%'}}>{y}</span>)}</div></div>
    <p className="key"><span><i style={{background:'var(--navy)'}}/>Current fixed rate</span><span><i style={{background:'var(--sky)'}}/>Call and conversion window</span><span><i style={{background:'#dbe5f1',border:'1px dashed #7189a5',boxSizing:'border-box'}}/>Possible extension</span></p>
    <div className="note" aria-live="polite"><b>Series {k}: {text[0]}</b><br/>{text[1]}<Src ids={text[2]}/></div></>}

function Pricing(){
  const[id,setId]=useState('A'),[v,setV]=useState({yld:'3.99',redeem:'2031-05-15',settle:'2026-10-13'}),[way,setWay]=useState('standard'),[basis,setBasis]=useState('lower');const s=SERIES[id];
  const choose=(i)=>{setId(i);setBasis('lower');setV({yld:String(SERIES[i].yld),redeem:SERIES[i].call,settle:SERIES[i].settle})};
  const day=/^\d{4}-\d\d-\d\d$/,ok=+v.yld>0&&+v.yld<20&&day.test(v.settle)&&v.settle<s.call&&(basis!=='custom'||(day.test(v.redeem)&&v.redeem>v.settle&&v.redeem<'2067'));
  const cv=ok?convention(s,+v.yld,v.settle):null,to=!cv?null:basis==='lower'?cv.to:basis,redeem=to==='call'?s.call:to==='maturity'?s.maturity:v.redeem;
  const a={coupon:s.coupon,yld:+v.yld,settle:v.settle,redeem},same=ok&&+v.yld===s.yld&&v.settle===s.settle;
  const r=useMemo(()=>ok?(way==='standard'?standard(a):actual(a)):null,[id,v.yld,redeem,v.settle,way,ok]);const price=r?cut3(r.price):null,diff=r?price-s.published:0;
  const how=basis==='lower'?`Priced to ${to}, because that gives the lower price. This is the municipal convention for a callable bond.`:basis==='custom'?'Priced to the date you chose.':`Priced to ${to}, because you selected it.`;
  const why=!r?'':way==='actual'?`${how} This method discounts the exact payment dates, including the short first one. ${same&&to==='call'?`It comes out ${diff.toFixed(3)} per $100 above the published price, or about ${usd(diff/100*s.principal)} on this series, because`:'It will not match published prices, because'} the market uses the standard formula.`:same&&to==='call'?`Matches the published price. The unrounded result is ${r.price.toFixed(5)}, cut off at three decimals. ${how} The official statement also prices this series to its par call.`:`${how} ${same?'':'You changed an input, so this will not match the published price.'}`;
  return<section className="night"><div className="wrap"><h2>Pricing check</h2><p className="lead">I built a calculator to recheck both bond prices. Both match the official statement.</p><div className="match">{Object.values(SERIES).map(x=><div key={x.id}><span>Series {x.id}</span><b className="big">{cut3(convention(x,x.yld).applied).toFixed(3)}</b><em>Match</em></div>)}</div><Fold className="gap" more="Open the calculator" less="Close the calculator"><div className="calc"><div>
      <label>Series<select value={id} onChange={e=>choose(e.target.value)}><option value="A">Series A</option><option value="B">Series B</option></select></label>
      <label>Yield (%)<input inputMode="decimal" value={v.yld} onChange={e=>setV({...v,yld:e.target.value})}/></label>
      <Fold more="More inputs" less="Fewer inputs"><label>Settlement date<input type="date" value={v.settle} onChange={e=>setV({...v,settle:e.target.value})}/></label>
      <label>Redemption assumption<select value={basis} onChange={e=>setBasis(e.target.value)}><option value="lower">Lower of call and maturity</option><option value="call">To call</option><option value="maturity">To maturity</option><option value="custom">Another date</option></select></label>
      {basis==='custom'&&<label>Redemption date<input type="date" value={v.redeem} onChange={e=>setV({...v,redeem:e.target.value})}/></label>}
      <label>Method<select value={way} onChange={e=>setWay(e.target.value)}><option value="standard">Standard municipal formula</option><option value="actual">Actual payment dates</option></select></label></Fold>
      <Button appearance="transparent" onClick={()=>{choose(id);setWay('standard')}}>Reset</Button></div>
    <div><div className="pair"><div><span>Applied price{to&&to!=='custom'?`, to ${to}`:''}</span><b className="big">{r?price.toFixed(3):'Check inputs'}</b></div><div><span>Published price</span><b className="big">{s.published.toFixed(3)}</b></div><div><span>Difference</span><b className="big" style={{color:r&&Math.abs(diff)>=.0005?'#ff9d94':'inherit'}}>{r?(Math.abs(diff)<.0005?'0.000':(diff>0?'+':'')+diff.toFixed(3)):'n/a'}</b></div></div>
      {cv&&<dl className="both"><div className={to==='call'?'on':''}><dt>Price to call, {s.call.slice(0,4)}</dt><dd>{cut3(cv.call).toFixed(3)}</dd></div><div className={to==='maturity'?'on':''}><dt>Price to maturity, {s.maturity.slice(0,4)}</dt><dd>{cut3(cv.maturity).toFixed(3)}</dd></div></dl>}
      <div className="note">{r?why:'Enter a yield above zero, and a settlement date before the call date.'}</div>
      {r&&<details><summary>See every step</summary><p style={{fontSize:14}}>{way==='standard'?`Payments are counted back every six months from the payoff date. The total is ${r.gross.toFixed(5)}. Take off ${r.accrued.toFixed(5)} for interest since the last payment date in that pattern, and the price is ${r.price.toFixed(5)}. Municipal prices are cut off at three decimals, not rounded.`:`Interest is counted from settlement, so the first payment is smaller. The total is ${r.price.toFixed(5)}.`} Each year has 360 days, with twelve months of 30 days.</p>
        <div className="scroll"><table className="t"><thead><tr><th>Date</th><th className="n">Six-month periods away</th><th className="n">Payment per $100</th><th className="n">Discount factor</th><th className="n">Value today</th></tr></thead><tbody>{r.flows.map(f=><tr key={f.date}><td>{f.date}</td><td className="n">{f.periods.toFixed(4)}</td><td className="n">{f.cash.toFixed(4)}</td><td className="n">{f.df.toFixed(6)}</td><td className="n">{f.pv.toFixed(5)}</td></tr>)}</tbody></table></div></details>}
      <Src ids={[id==='A'?'terms_a':'terms_b','priced_call','basis']}/></div></div><Sensitivity/></Fold></div></section>}
function Sensitivity(){
  const rows=[-100,-50,0,50,100].map(b=>{const c=['A','B'].map(k=>{const s=SERIES[k],c=convention(s,s.yld+b/100);return{p:cut3(c.applied),to:c.to,s}});return{b,c,v:c.reduce((t,q)=>t+(q.p-q.s.published)/100*q.s.principal,0)}});
  return<div className="sens"><h3>Yield sensitivity at issuance</h3><p>Uses the same convention as the calculator above: the lower of price to call and price to maturity.</p><div className="scroll"><table className="t"><thead><tr><th>Yield change</th><th className="n">Series A price</th><th className="n">Series B price</th><th className="n">Change in combined value</th></tr></thead><tbody>{rows.map(({b,c,v})=><tr key={b}><td>{b===0?'As priced':`${b>0?'+':'-'}${Math.abs(b)} bps`}</td>{c.map(q=><td className="n" key={q.s.id}>{q.p.toFixed(3)}<div className="mark">to {q.to}</div></td>)}<td className="n">{b===0?'$0':`${v>0?'+':'-'}$${(Math.abs(v)/1e6).toFixed(1)}M`}</td></tr>)}</tbody></table></div></div>}

function Source({id,close,marks,mark}){
  const f=id?facts[id]:null,m=id?marks[id]:null,[fix,setFix]=useState(null),box=useRef(null);
  useEffect(()=>{setFix(null)},[id]);
  const d=f&&docs[f.doc],img=useRef(null);
  const see=()=>{const q=box.current?.querySelector('i');q?.scrollIntoView({block:'center'})};
  return<Drawer className="draw" open={!!f} onOpenChange={(o)=>{if(!o)close()}} position="right" aria-label="Source page">{f&&<div ref={box}>
    <DrawerCloseButton onClick={close} aria-label="Close source"/><h2 style={{paddingRight:40}}>{f.label}</h2><p className="lead">{d.name}, {where(f)}</p>
    <dl className="dl"><dt>Source evidence</dt><dd>{m?.s==='fix'?<><s>{f.value}</s><br/>{m.v}</>:f.value}</dd><dt>Verification</dt><dd>Source text matched to this page by code. Code does not judge meaning.</dd></dl>
    <div className="review"><Button sentiment="accented" appearance={m?.s==='ok'?'solid':'bordered'} aria-pressed={m?.s==='ok'} onClick={()=>mark(id,m?.s==='ok'?null:{s:'ok'})}>Mark as verified</Button><Button appearance={m?.s==='fix'?'solid':'bordered'} onClick={()=>setFix(m?.v??f.value)}>Correct</Button><Button appearance={m?.s==='flag'?'solid':'bordered'} aria-pressed={m?.s==='flag'} onClick={()=>mark(id,m?.s==='flag'?null:{s:'flag'})}>Require review</Button></div>
    {fix!==null&&<div style={{marginBottom:14}}><input className="fix" aria-label="Corrected value" value={fix} onChange={e=>setFix(e.target.value)}/><div className="review"><Button sentiment="accented" onClick={()=>{if(fix.trim())mark(id,{s:'fix',v:fix.trim()});setFix(null)}}>Save</Button><Button appearance="transparent" onClick={()=>{mark(id,null);setFix(null)}}>Remove correction</Button></div></div>}
    <p className="mark">Your review is saved in this browser only.</p>
    <div className="page"><img ref={img} src={`./pages/${f.doc}-${f.page}.png`} alt={`${d.name}, ${where(f)}, with the supporting words highlighted`} onLoad={see}/>{f.hl.map((h,i)=><i key={i} style={{left:h[0]*100+'%',top:h[1]*100+'%',width:h[2]*100+'%',height:h[3]*100+'%'}}/>)}</div>
    <p style={{fontSize:14}}><a href={`${d.url}#page=${f.page}`} target="_blank" rel="noopener">Open the original document</a> (PDF page {f.page} of {d.pages})</p></div>}</Drawer>}
