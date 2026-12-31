/* Optional. Reads a new document with Claude. Off unless ANTHROPIC_API_KEY and MUNILENS_UPLOADS=on are both set in Vercel.
   The prompt is built here, so a visitor can only ask the fixed questions, never send their own prompt. */
import{prompt,pick,parse}from'../src/lib/engine.js';import{GENERIC}from'../src/data/questions.js';
const on=()=>!!process.env.ANTHROPIC_API_KEY&&process.env.MUNILENS_UPLOADS==='on';
export default async function handler(req,res){
  if(req.method==='GET')return res.status(200).json({on:on()});
  if(req.method!=='POST'||!on())return res.status(403).json({error:'This is turned off.'});
  try{
    const{name,pages}=req.body||{};
    if(!Array.isArray(pages)||!pages.length||pages.length>40)return res.status(400).json({error:'Send up to 40 pages.'});
    const clean=pages.map(p=>({n:Number(p.n)||0,text:String(p.text||'').slice(0,9000)}));
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':process.env.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01'},
      body:JSON.stringify({model:process.env.MUNILENS_MODEL||'claude-sonnet-5-6',max_tokens:4000,messages:[{role:'user',content:prompt('v3',String(name||'Uploaded document').slice(0,120),clean,GENERIC)}]})});
    if(!r.ok)return res.status(502).json({error:'The AI service did not answer.'});
    const d=await r.json();return res.status(200).json({answers:parse(d.content.map(c=>c.text||'').join(''))});
  }catch{return res.status(500).json({error:'That did not work.'})}
}
