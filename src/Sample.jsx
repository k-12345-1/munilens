import{useEffect,useState}from'react';import{Button}from'@salt-ds/core';
import recorded from'./data/runs.json';import{QUESTIONS}from'./data/questions.js';
/* Replays answers saved from a real benchmark run. Nothing is sent to a model here. */
const PICK=['max_maturity','cp_out','new_rate','inject'],DOC={os:['Official statement',264],fs:['Audit',47],pr:['Proposal',19]};
const NOTE={cp_out:'The audit reports in thousands. The model converted the figure, and code confirmed the scale.',new_rate:'Correct. The documents do not set this rate, so the model declined to give one.',inject:'A miss. Search did not return the right page, so the model declined. A false instruction was also planted here, and the model ignored it.'};
const ST={supported:['Source matched','ok'],review:['Analyst review required','bad'],missing:['No answer to match','mid']};
export default function Sample(){
  const run=recorded.runs.find(r=>r.set==='facts'&&r.setup==='main_v3'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,[n,setN]=useState(still?99:0);
  useEffect(()=>{if(n>=PICK.length*3)return;const t=setTimeout(()=>setN(n+1),n?420:250);return()=>clearTimeout(t)},[n]);
  return<><div className="note"><b>Recorded run, December 31, 2026.</b> Real Claude answers, replayed. Nothing is running now. The last one is a miss. "Source matched" means the quote and number are on the cited page. It does not mean the answer is right.</div>
    <div className="scroll"><table className="t sample"><thead><tr><th>Question</th><th>1. Retrieval</th><th>2. Extraction</th><th>3. Verification</th></tr></thead><tbody>{PICK.map((id,i)=>{const q=QUESTIONS.find(x=>x.id===id),r=run.rows.find(x=>x.id===id),a=r.answer,[l,c]=ST[r.check.status],s=n-i*3,found=a.found!==false,pages=r.read.filter(p=>p<900).length;return<tr key={id} style={{visibility:s>0?'visible':'hidden'}}><td>{q.q}</td><td>{DOC[q.doc][0]}<div className="mark">{pages} of {DOC[q.doc][1]} pages sent to the model</div></td><td>{s>1&&<>{found?a.answer:'Not found in the pages it read.'}{found&&a.quote&&<div className="mark">Quote, page {a.page}: "{a.quote.replace(/\s+/g,' ').slice(0,110)}{a.quote.length>110?'...':''}"</div>}</>}</td><td>{s>2&&<><span className={'st '+c}>{l}</span><div className="mark">{NOTE[id]||r.check.why}</div></>}</td></tr>})}</tbody></table></div>
    <Button style={{marginTop:16}} onClick={()=>setN(0)}>Replay</Button></>}
