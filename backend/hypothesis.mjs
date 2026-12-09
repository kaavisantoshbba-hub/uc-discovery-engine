// Conservative structural/quotation checks. These cannot prove semantic correctness.
const array={type:'array',items:{type:'string'},maxItems:12};
export const hypothesisSchema={type:'object',properties:{hypothesisId:{type:'string'},evidence:{type:'array',maxItems:20,items:{type:'object',properties:{id:{type:'string'},stance:{type:'string',enum:['supports','contradicts','uncertain']},timing:{type:'string',enum:['first_action','after_failure','unknown']},quote:{type:'string'},reason:{type:'string'}},required:['id','stance','timing','quote','reason']}},missingEvidence:array},required:['hypothesisId','evidence','missingEvidence']};
export const hypothesisInstructions=`For hypothesis mode, evaluate the exact hypothesis, not just a related theme. Include hypothesisAssessment with separate supporting, contradicting and uncertain evidence. Quote an exact substring from each source. Never infer a time order or causality. H1 means a known provider or DIY was the FIRST move when a need arose, before Urban Company was considered. Switching after a UC failure is uncertain/related evidence for H1, never support. Past use of a known provider before ever trying UC does not prove the next-service first action. Rebooking alone does not establish going straight to UC. Evidence favouring UC goes in contradicting evidence only when it directly addresses the hypothesis. Unknown timing or a missing premise belongs in uncertain. Insufficient evidence is a valid outcome. Do not infer no UC booking within 90 days. Findings may describe related themes, but must not claim these establish the hypothesis. Each evidence.reason must explain which premise is explicit or missing.`;
export function checkHypothesis(report,rows,hypothesisId){
 const a=report.hypothesisAssessment;if(!a||a.hypothesisId!==hypothesisId||!Array.isArray(a.evidence)||a.evidence.length>20||!Array.isArray(a.missingEvidence)||a.missingEvidence.some(x=>typeof x!=='string'))throw Error('Invalid hypothesis assessment');
 const map=new Map(rows.map(r=>[String(r['Record ID']),r])),seen=new Set(),checks=[];
 let dropped=0;
 const evidence=a.evidence.flatMap(e=>{
  const row=map.get(String(e.id));if(!row||seen.has(String(e.id))||!['supports','contradicts','uncertain'].includes(e.stance)||!['first_action','after_failure','unknown'].includes(e.timing)||typeof e.reason!=='string'||!e.reason.trim()||typeof e.quote!=='string'||e.quote.trim().length<12||!String(row['Review Text']).includes(e.quote)){dropped++;return []}
  seen.add(String(e.id));const result={...e,id:String(e.id)};
  if(hypothesisId==='H1'&&e.stance!=='uncertain'){
   // Conservative: a first-action stance needs an explicit temporal expression.
   const first=/\b(first|straight (?:to|back)|before (?:booking|trying|using|opening)|start(?:ed)? (?:by|with)|initially)\b/i.test(e.quote);
   const failed=/\b(ultimately|after (?:the |a |an |their )?(?:failed|failure|service visit)|failed to (?:fix|resolve)|issue remained.*unresolved)\b/i.test(String(row['Review Text']));
   if(e.timing!=='first_action'||!first||failed){result.stance='uncertain';result.checkNote='Code downgraded this stance: explicit first-action timing was missing or the record describes a service failure. Human review required.';checks.push({id:result.id,from:e.stance,to:'uncertain',reason:result.checkNote})}
  }
  return [result];
 });
 const support=evidence.filter(e=>e.stance==='supports').length,against=evidence.filter(e=>e.stance==='contradicts').length;
 return {...report,limitations:[...(report.limitations||[]),...(dropped?[dropped+' evidence item(s) from the AI were removed by code because the quote was not an exact copy of the review.']:[])],hypothesisAssessment:{...a,evidence,verdict:support&&against?'Mixed evidence':support?'Some supporting evidence':against?'Some contradicting evidence':'Insufficient evidence',checks,method:'Exact quotes and conservative timing checks; semantic correctness requires human review.'}};
}
