import{useId,useState}from'react';
/* Keeps detail one click away. Printing always shows it. */
export default function Fold({more,less='Show less',open=false,children,className=''}){
  const[on,set]=useState(open),id=useId();
  return<div className={className}><button className="foldb noprint" aria-expanded={on} aria-controls={id} onClick={()=>set(!on)}>{on?less:more}<span className="plus" aria-hidden="true">{on?'\u2212':'+'}</span></button><div id={id} className={'fold'+(on?' on':'')}>{children}</div></div>}
