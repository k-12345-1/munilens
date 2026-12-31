/* Finds an AI to use. Inside Claude it uses the viewer's own account. On the public site it asks the server, which stays off unless the owner turns it on. */
let found;
export function connect(){return found??=(async()=>{
  try{if(window.claude?.use){const s=await window.claude.use('sample');if(s)return{where:'claude',db:()=>window.claude.use('db').catch(()=>null),ask:async(p,tier='default')=>{const r=await s(p,{modelTier:tier});if(r.truncated)throw new Error('The answer was cut short.');last=r.modelApplied||last;return r.text}}}}catch{}
  try{const r=await fetch('./api/extract');if(r.ok&&(await r.json()).on)return{where:'server',ask:null}}catch{}
  return null})()}
let last=null;export const model=()=>last;
