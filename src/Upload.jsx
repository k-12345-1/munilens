import{useEffect,useRef,useState}from'react';import{Button,Dialog,DialogHeader,DialogContent,DialogCloseButton}from'@salt-ds/core';
import Sample from'./Sample.jsx';import{run,pick,check}from'./lib/engine.js';import{GENERIC}from'./data/questions.js';
const LAB={issuer:'Issuer',borrower:'Who repays the bonds',par:'Total principal',last_maturity:'Final scheduled maturity',call:'First optional call',premium:'Issue premium or discount',ratings:'Ratings',underwriters:'Underwriters',security:'What secures the bonds',unusual:'Extension or forced sale back'};
const ST={supported:['Source matched','ok'],review:['Analyst review required','bad'],missing:['Not found','mid'],unchecked:['Not checked','mid']};
export default function Upload({open,close,ai}){
  const[tab,setTab]=useState('sample'),[st,setSt]=useState({}),pdf=useRef(null),cv=useRef(null),[view,setView]=useState(null);
  async function read(file){
    if(!file)return;setView(null);
    if(file.type!=='application/pdf'&&!/\.pdf$/i.test(file.name))return setSt({err:'Please choose a PDF.'});
    if(file.size>30e6)return setSt({err:'That file is over 30 MB. Please choose a smaller one.'});
    try{setSt({name:file.name,msg:'Opening the document'});
      const lib=await import('pdfjs-dist');lib.GlobalWorkerOptions.workerSrc=(await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
      const doc=pdf.current=await lib.getDocument({data:await file.arrayBuffer()}).promise,pages=[];
      for(let n=1;n<=doc.numPages;n++){const t=await (await doc.getPage(n)).getTextContent();let s='';for(const i of t.items)s+=i.str+(i.hasEOL?'\n':' ');pages.push({n,text:s.replace(/[ \t]+/g,' ')});if(n%10===0)setSt({name:file.name,msg:`Reading page ${n} of ${doc.numPages}`})}
      if(pages.reduce((a,p)=>a+p.text.length,0)<200*Math.min(3,pages.length))return setSt({err:'This looks like a scanned document with no readable text, so it cannot be searched.'});
      const hits=GENERIC.map(q=>({id:q.id,pages:pick(pages,`${q.q} ${q.keys}`,3).map(p=>p.n)}));
      if(!ai)return setSt({name:file.name,count:pages.length,hits});
      setSt({name:file.name,count:pages.length,hits,msg:'Asking the AI ten questions'});
      let rows;
      if(ai.where==='claude')rows=await run({version:'v3',docs:{new:{name:file.name,pages}},questions:GENERIC,ask:ai.ask,size:5,k:4,onStep:(a,b)=>setSt(s=>({...s,msg:`Checked ${a} of ${b} groups`}))});
      else{const want=new Map();for(const q of GENERIC)for(const p of pick(pages,`${q.q} ${q.keys}`,4))want.set(p.n,p);const send=[...want.values()].sort((a,b)=>a.n-b.n);
        const r=await fetch('./api/extract',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:file.name,pages:send})}),d=await r.json();if(!r.ok)throw new Error(d.error);
        rows=GENERIC.map(q=>{const a=d.answers.find(x=>x.id===q.id)||null;return{id:q.id,answer:a,check:check(a,send)}})}
      setSt({name:file.name,count:pages.length,rows});
    }catch(e){setSt({err:e?.name==='PasswordException'?'This PDF is locked with a password.':e?.code==='not_granted'?'The AI was not allowed to run, so nothing was analyzed.':`That did not work. ${e?.message||''}`})}
  }
  useEffect(()=>{if(!view||!pdf.current)return;let off=false;(async()=>{const p=await pdf.current.getPage(view),vp=p.getViewport({scale:1.6}),c=cv.current;if(off||!c)return;c.width=vp.width;c.height=vp.height;await p.render({canvasContext:c.getContext('2d'),canvas:c,viewport:vp}).promise;c.scrollIntoView({block:'nearest'})})().catch(()=>{});return()=>{off=true}},[view]);
  const P=({ns})=><>{ns.map((n,i)=><span key={n}>{i>0&&', '}<button className="cell" onClick={()=>setView(n)}>{n}</button></span>)}</>;
  return<Dialog open={open} onOpenChange={o=>{if(!o)close()}} size="large"><DialogHeader header="Analyze a document"/><DialogContent>
    <div className="seg" role="group" aria-label="Choose what to do">{[['sample','Explore a sample analysis'],['pdf','Use your own PDF']].map(([k,l])=><button key={k} aria-pressed={tab===k} onClick={()=>setTab(k)}>{l}</button>)}</div>
    {tab==='sample'?<Sample/>:<>
    <p className="lead">Choose a public bond document with readable text. {ai?'The pages that look relevant are sent to Claude. The rest stay on your device.':'This public site runs step 1 only: it finds the pages most likely to answer ten standard questions. Your file is read on your device and is not sent anywhere.'}</p>
    <div className="drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();read(e.dataTransfer.files[0])}}><label style={{cursor:'pointer'}}>Drop a PDF here, or <span style={{color:'var(--blue)',textDecoration:'underline'}}>choose a file</span><input type="file" accept="application/pdf,.pdf" aria-label="Choose a PDF" style={{display:'block',margin:'12px auto 0'}} onChange={e=>read(e.target.files[0])}/></label></div>
    <div aria-live="polite">{st.err&&<p style={{color:'var(--red)'}}>{st.err}</p>}{st.msg&&<p>{st.msg}</p>}</div>
    {st.rows&&<><h3 style={{margin:'16px 0 8px'}}>{st.name}, {st.count} pages</h3><div className="scroll"><table className="t"><thead><tr><th>Question</th><th>Answer</th><th>Page</th><th>Check</th></tr></thead><tbody>{st.rows.map(r=>{const[l,c]=ST[r.check.status],a=r.answer;return<tr key={r.id}><td>{LAB[r.id]}</td><td>{a?.found===false||!a?'Not found in the pages it read':a.answer}</td><td>{a?.page&&a.found!==false?<P ns={[r.check.foundOn||a.page]}/>:''}</td><td><span className={'st '+c}>{l}</span><div className="mark">{r.check.why}</div></td></tr>})}</tbody></table></div><p className="mark">A check confirms the words are on the page. It does not prove the answer is right, so a person should still review it.</p></>}
    {!st.rows&&!st.msg&&st.hits&&<><div className="note"><b>Retrieval only.</b> Extraction and verification are off on this public site. See the sample analysis for all three steps.</div><h3 style={{margin:'16px 0 8px'}}>{st.name}, {st.count} pages</h3><table className="t"><thead><tr><th>Question</th><th>Pages to read first</th></tr></thead><tbody>{st.hits.map(h=><tr key={h.id}><td>{LAB[h.id]}</td><td>{h.pages.length?<P ns={h.pages}/>:'None found'}</td></tr>)}</tbody></table></>}
    {view&&<div style={{marginTop:16}}><div className="top"><h3>Page {view}</h3><Button appearance="transparent" onClick={()=>setView(null)}>Hide page</Button></div><div className="page"><canvas ref={cv} aria-label={`Page ${view} of the document`}/></div></div>}
  </>}</DialogContent><DialogCloseButton onClick={close} aria-label="Close"/></Dialog>}
