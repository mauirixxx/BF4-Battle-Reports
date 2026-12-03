'use strict';
(()=>{
 const button=document.getElementById('request-enriched-round');
 if(!button||button.disabled)return;
 const feedback=document.getElementById('enriched-round-feedback');
 const endpoint='manual-report-gateway.php';
 button.addEventListener('click',async()=>{
  button.disabled=true;feedback.textContent='Requesting enrichment…';
  try{
   const tokenResponse=await fetch(endpoint,{credentials:'same-origin',cache:'no-store'});
   if(!tokenResponse.ok)throw Error('Submission service unavailable');
   const token=await tokenResponse.json();
   if(!token.csrf)throw Error('Unable to initialize submission');
   const response=await fetch(endpoint,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-BF4BR-CSRF':token.csrf},body:JSON.stringify({url:button.dataset.url})});
   const body=await response.json();
   if(!response.ok)throw Error(response.status===429?'Submission limit reached. Please try again later.':(body.error||body.detail||'Request failed'));
   if(body.status==='already_complete'){feedback.textContent='Enrichment is already complete. Refreshing…';location.reload();return;}
   if(body.status!=='enrichment_prioritized'&&body.status!=='generic_prioritized')throw Error('Unexpected submission response');
   button.textContent='Enrichment requested';
   feedback.textContent='Round prioritized for player enrichment. Refresh later to view collected data.';
  }catch(error){feedback.textContent=error.message||'Request failed. Please retry.';button.disabled=false;}
 });
})();
