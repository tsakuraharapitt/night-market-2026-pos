'use strict';
let priceRows=[];
function describePricing(p){return [money(p.singleCents)+' each',...p.bundles.filter(b=>b.enabled).sort((a,b)=>a.quantity-b.quantity).map(b=>b.quantity+' for '+money(b.totalCents))].join(' · ');}
function describeCalculation(result){return result.breakdown.map(b=>b.count+' × '+(b.quantity===1?'single':b.quantity+'-piece bundle')+' at '+money(b.totalCents)).join(' + ');}
function renderActivePricing(){const p=editing?(editing.pricing||POS.DEFAULT_PRICING):state.pricing;$('activePriceName').textContent=(editing?'Original sale prices: ':'Active prices: ')+p.name;$('activePriceRules').textContent=describePricing(p);$('settingsPrice').textContent=state.pricing.name+' · '+describePricing(state.pricing);$('priceActivated').textContent='Applied on this phone: '+new Date(state.pricing.activatedAt).toLocaleString();}
function readDraftPricing(){return POS.validatePricing({id:'preview',name:$('planName').value.trim(),singleCents:POS.cents($('singlePrice').value),activatedAt:new Date().toISOString(),bundles:priceRows.map(row=>({quantity:Number(row.quantity.value),totalCents:POS.cents(row.price.value),enabled:row.enabled.checked}))});}
function previewPricing(){try{const plan=readDraftPricing(),q=Number($('previewQuantity').value),result=POS.quote(q,plan);$('pricingPreview').textContent=q+' items: '+money(result.totalCents)+(q?' · '+describeCalculation(result):'');$('pricingPreview').classList.remove('error');$('applyPrices').disabled=blocked;}catch(e){$('pricingPreview').textContent=e.message;$('pricingPreview').classList.add('error');$('applyPrices').disabled=true;}}
function addBundleRow(bundle={quantity:5,totalCents:1500,enabled:true}){
 if(priceRows.length>=10){notice('You can add up to 10 bundle offers.');return;}
 const box=el('div','','bundle-row'),quantity=document.createElement('input'),price=document.createElement('input'),enabled=document.createElement('input'),remove=el('button','Remove bundle');
 quantity.type='number';quantity.min='2';quantity.max='999';quantity.step='1';quantity.value=bundle.quantity;quantity.inputMode='numeric';quantity.required=true;
 price.type='text';price.inputMode='decimal';price.value=(bundle.totalCents/100).toFixed(2);price.required=true;
 enabled.type='checkbox';enabled.checked=bundle.enabled;remove.type='button';
 const qLabel=el('label','Number of items'),pLabel=el('label','Bundle price ($)'),eLabel=el('label','','check-label');qLabel.append(quantity);pLabel.append(price);eLabel.append(enabled,el('span','Offer enabled'));
 const row={box,quantity,price,enabled};priceRows.push(row);for(const input of [quantity,price,enabled])input.oninput=previewPricing;
 remove.onclick=()=>{priceRows=priceRows.filter(r=>r!==row);box.remove();previewPricing();};box.append(qLabel,pLabel,eLabel,remove);$('bundleRows').append(box);previewPricing();
}
function openPricing(){priceRows=[];$('bundleRows').replaceChildren();$('planName').value='';$('singlePrice').value=(state.pricing.singleCents/100).toFixed(2);$('previewQuantity').value='8';for(const bundle of state.pricing.bundles)addBundleRow(bundle);$('priceEditor').hidden=false;previewPricing();$('planName').focus();}
function initPricing(){
 $('newPrices').onclick=openPricing;
 $('cancelPrices').onclick=()=>{$('priceEditor').hidden=true;};
 $('addBundle').onclick=()=>{let n=5;while(priceRows.some(r=>Number(r.quantity.value)===n)&&n<999)n++;addBundleRow({quantity:n,totalCents:Math.min(1000000,n*state.pricing.singleCents),enabled:true});};
 for(const id of ['planName','singlePrice','previewQuantity'])$(id).oninput=previewPricing;
 $('pricingForm').onsubmit=e=>{e.preventDefault();try{if(editing||quantities.some(q=>q>0))throw Error('Finish or clear the current sale before applying new prices.');const p=readDraftPricing();p.id=crypto.randomUUID();p.activatedAt=new Date().toISOString();commit({...state,pricing:p});$('priceEditor').hidden=true;updateTotal();notice('Prices applied to new sales on this phone. Set the same prices on every other phone. Earlier sales keep their original prices.');}catch(err){notice(err.message);}};
 renderActivePricing();
}
