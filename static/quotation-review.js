// Customers can request a draft while keeping measurement uncertainty explicit.
(()=>{
const panel=document.createElement('section');panel.className='quotation-measurements';
panel.innerHTML='<h3>Prepare your quotation request</h3><p id="quote-size"></p><label><input type="radio" name="quote-measurement" id="quote-measured"> I have checked these dimensions against my measurements.</label><label><input type="radio" name="quote-measurement" id="quote-survey"> Measurements still need checking — prepare a draft.</label><button id="quote-edit-size">Edit floor-plan dimensions</button><p class="muted">Unverified furniture sizes and missing supplier prices stay flagged for review. A draft is not a final priced quotation.</p>';
$('quote').before(panel);$('quote').textContent='Check & prepare quotation request';$('export').textContent='Download quotation request';
const hint=document.createElement('p');hint.className='muted';hint.textContent='Continue to the quotation bot to upload your supplier Excel/PDF, calculate prices and review the quotation. The design request downloads separately; it is not automatically imported into the bot.';$('export').after(hint);
const continueBot=document.createElement('button');continueBot.className='primary wide';continueBot.textContent='Continue to quotation bot →';$('export').before(continueBot);
continueBot.onclick=async()=>{
// Open synchronously from the click to avoid popup blocking after validation.
const next=window.open('about:blank','_blank');if(next)next.opener=null;
continueBot.disabled=true;
try{const quote=await readiness();const payload={schema_version:1,project_id:project.id||null,project_name:project.name,design_version:project.version,room:project.room,reference:project.reference,...quote};
const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='mocof-renovation-handoff.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
const target='https://mocof-ai-quotation-converter-2siq.vercel.app/';if(next)next.location.replace(target);else{const link=document.createElement('a');link.href=target;link.target='_blank';link.rel='noopener';link.textContent='Open quotation bot';$('quote-result').append(link);}
const message=document.createElement('p');message.textContent='Your design request was downloaded. In the quotation bot, upload the supplier Excel/PDF to calculate prices, then review the results against this design. Sample products and missing prices require supplier matching.';$('quote-result').append(message);
}catch(error){if(next)next.close();notify(error.message);}finally{continueBot.disabled=false;}
};
function choose(confirmed){project.room.confirmed=confirmed;changed();$('quote-result').innerHTML='<p>Measurement status updated. Click Check & prepare quotation request.</p>';}
$('quote-measured').onchange=()=>choose(true);$('quote-survey').onchange=()=>choose(false);
$('quote-edit-size').onclick=()=>{showStep(0);$('rw').focus();};
const previous=draw;draw=function(){previous();$('quote-size').textContent=`Current floor plan: ${project.room.width.toFixed(2)} × ${project.room.depth.toFixed(2)} m`;$('quote-measured').checked=!!project.room.confirmed;$('quote-survey').checked=!project.room.confirmed;};
readiness=async function(){
const output=$('quote-result');output.setAttribute('aria-live','polite');
if(!project.items.length){output.innerHTML='<p>Add at least one product before preparing a quotation request.</p><button id="quote-add-products">Choose products</button>';$('quote-add-products').onclick=()=>showStep(2);throw Error('Add at least one product to your request.');}
output.textContent='Checking your design…';$('quote').disabled=true;
try{const quote=await request('/api/quote',project);project.quote=quote;output.innerHTML=`<strong>${quote.flags.length?'Draft request ready · review needed':'Request ready for supplier pricing'}</strong><p>${quote.items.length} item lines included. ${project.room.confirmed?'Floor-plan measurements confirmed by you.':'Floor-plan measurements remain unconfirmed.'}</p>${quote.flags.length?'<details><summary>View '+quote.flags.length+' review notes</summary><ul>'+quote.flags.map(f=>'<li>'+escape(f)+'</li>').join('')+'</ul></details>':''}<p>Next: download your quotation request. The team or quotation bot must confirm product matches, prices and any outstanding measurements.</p>`;return quote;}
catch(error){output.textContent='Could not prepare this request: '+error.message;throw error;}
finally{$('quote').disabled=false;}
};
const review=document.querySelector('.summary .review');if(review){const staff=document.createElement('details');staff.innerHTML='<summary>Staff review (optional)</summary>';review.before(staff);staff.append(review);review.querySelector('h3').textContent='Internal design review';}
const style=document.createElement('style');style.textContent='.quotation-measurements{padding:16px;background:#f7f4ed;border:1px solid #d9cfbd;border-radius:10px;margin:18px 0}.quotation-measurements h3{margin:0 0 12px;font-size:18px}.quotation-measurements label{display:flex;align-items:start;gap:9px;font-size:14px;margin:14px 0;line-height:1.5}.quotation-measurements input{width:auto!important;margin-top:5px}.quotation-measurements button{font-size:13px;padding:8px 12px}.summary #quote-result:not(:empty){padding:15px;background:#f0f5eb;border-radius:8px;margin:15px 0}.summary #quote-result details{font-size:13px}.summary>details>summary{cursor:pointer;font-size:14px;padding:14px 0}';document.head.append(style);draw();
})();
