(function(root){
'use strict';
const PRODUCTS=['Orange Butter Cake','Classic Chocolate Cake','Pear & Caramel Tart','Caramel Pudding','Maple Pudding','Butter Sablé','Tea Sablé','Sponge Cake'];
const PAYMENTS=['Cash','Venmo','Zelle','Other'];
const uid=()=>globalThis.crypto.randomUUID();
const DEFAULT_PRICING={id:'original-v5',name:'Original prices',singleCents:400,bundles:[{quantity:3,totalCents:1000,enabled:true}],activatedAt:'2026-12-04T00:00:00.000Z'};
function validatePricing(p){
 if(!p||typeof p.id!=='string'||!p.id||p.id.length>200||typeof p.name!=='string'||!p.name.trim()||p.name.length>100||!Number.isFinite(Date.parse(p.activatedAt))||!Number.isSafeInteger(p.singleCents)||p.singleCents<1||p.singleCents>1000000||!Array.isArray(p.bundles)||p.bundles.length>10)throw Error('Enter a plan name and a single price between $0.01 and $10,000.');
 const seen=new Set();for(const b of p.bundles){if(!b||!Number.isInteger(b.quantity)||b.quantity<2||b.quantity>999||seen.has(b.quantity)||!Number.isSafeInteger(b.totalCents)||b.totalCents<1||b.totalCents>1000000||typeof b.enabled!=='boolean')throw Error('Each bundle needs a unique quantity (2–999) and a price between $0.01 and $10,000.');seen.add(b.quantity);}return p;
}
function cents(value){const s=String(value).trim();if(!/^\d+(?:\.\d{1,2})?$/.test(s))throw Error('Enter prices in dollars with no more than two decimal places.');const n=Math.round(Number(s)*100);if(!Number.isSafeInteger(n)||n<1||n>1000000)throw Error('Prices must be between $0.01 and $10,000.');return n;}
function quote(q,pricing=DEFAULT_PRICING){
 if(!Number.isSafeInteger(q)||q<0||q>8000)throw Error('Invalid quantity');validatePricing(pricing);
 const offers=[...pricing.bundles.filter(b=>b.enabled).map(b=>({quantity:b.quantity,totalCents:b.totalCents})),{quantity:1,totalCents:pricing.singleCents}].sort((a,b)=>b.quantity-a.quantity);
 const costs=Array(q+1).fill(Infinity),groups=Array(q+1).fill(Infinity),choice=Array(q+1);costs[0]=groups[0]=0;
 for(let n=1;n<=q;n++)for(let j=0;j<offers.length;j++){const o=offers[j];if(o.quantity>n)continue;const cost=costs[n-o.quantity]+o.totalCents,count=groups[n-o.quantity]+1;if(cost<costs[n]||(cost===costs[n]&&count<groups[n])){costs[n]=cost;groups[n]=count;choice[n]=j;}}
 const counts=Array(offers.length).fill(0);for(let n=q;n>0;){const j=choice[n];counts[j]++;n-=offers[j].quantity;}
 return {totalCents:costs[q],breakdown:offers.flatMap((o,j)=>counts[j]?[{...o,count:counts[j]}]:[])};
}
function total(q,pricing=DEFAULT_PRICING){return quote(q,pricing).totalCents;}
function validate(r){
 if(!r||typeof r.id!=='string'||!r.id||r.id.length>200||typeof r.deviceId!=='string'||typeof r.staff!=='string'||!r.staff.trim()||r.staff.length>100||!PAYMENTS.includes(r.payment)||typeof r.voided!=='boolean'||!Number.isSafeInteger(r.revision)||r.revision<1||!Number.isFinite(Date.parse(r.createdAt))||!Number.isFinite(Date.parse(r.updatedAt)))throw Error('Invalid sale record');
 if(!Array.isArray(r.items)||r.items.length!==8||r.items.some((i,n)=>i.productId!=='p'+(n+1)||typeof i.name!=='string'||!i.name.trim()||i.name.length>100||!Number.isInteger(i.quantity)||i.quantity<0||i.quantity>999))throw Error('Invalid product quantities');
 if(r.note!==undefined&&(typeof r.note!=='string'||r.note.length>1000||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(r.note)))throw Error('Sale notes must be plain text of 1,000 characters or fewer.');
 const pricing=r.pricing===undefined?DEFAULT_PRICING:validatePricing(r.pricing);
 const q=r.items.reduce((a,i)=>a+i.quantity,0);if(!q||r.totalCents!==total(q,pricing))throw Error('Sale total does not match quantities and saved prices');return r;
}
function sale({deviceId,staff,payment,quantities,names=PRODUCTS,previous=null,voided=false,pricing=DEFAULT_PRICING,note=previous?.note||''}){
 const now=new Date().toISOString(),savedPricing=JSON.parse(JSON.stringify(previous?(previous.pricing||DEFAULT_PRICING):pricing));return validate({id:previous?.id||uid(),deviceId:previous?.deviceId||deviceId,staff:staff.trim(),payment,items:names.map((name,n)=>({productId:'p'+(n+1),name,quantity:quantities[n]})),pricing:savedPricing,note,totalCents:total(quantities.reduce((a,b)=>a+b,0),savedPricing),createdAt:previous?.createdAt||now,updatedAt:now,revision:(previous?.revision||0)+1,voided});
}
function parseBackup(raw){const b=JSON.parse(raw);if(b.format!=='night-market-offline'||![1,2].includes(b.schemaVersion)||!Array.isArray(b.records)||b.records.length>100000)throw Error('Unsupported backup format. Select a JSON backup from this app.');b.records.forEach(validate);return b.records;}
function rank(r){return [r.revision,r.updatedAt,JSON.stringify(r)];}
function compare(a,b){const x=rank(a),y=rank(b);for(let n=0;n<x.length;n++){if(x[n]>y[n])return 1;if(x[n]<y[n])return -1;}return 0;}
function merge(current,incoming){const m=new Map();for(const r of [...current,...incoming]){validate(r);const old=m.get(r.id);if(!old||compare(r,old)>0)m.set(r.id,r);}return [...m.values()].sort((a,b)=>a.createdAt.localeCompare(b.createdAt)||a.id.localeCompare(b.id));}
function summary(records){const active=records.filter(r=>!r.voided);return {revenue:active.reduce((s,r)=>s+r.totalCents,0),count:active.length,items:active.reduce((s,r)=>s+r.items.reduce((a,i)=>a+i.quantity,0),0),payments:Object.fromEntries(PAYMENTS.map(p=>[p,active.filter(r=>r.payment===p).reduce((s,r)=>s+r.totalCents,0)])),products:PRODUCTS.map((_,n)=>active.reduce((s,r)=>s+r.items[n].quantity,0))};}
const escXML=s=>String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
function csv(records){const cell=v=>'"'+String(v).replace(/^[=+@\-\t\r]/,"'$&").replace(/"/g,'""')+'"';const rows=[['Sale ID','Device ID','Created','Updated','Revision','Staff','Payment','Status','Product ID','Product','Quantity','Sale total USD','Price plan','Price plan ID','Single price USD','Bundle offers JSON','Note']];for(const r of records){const p=r.pricing||DEFAULT_PRICING;for(const i of r.items.filter(i=>i.quantity))rows.push([r.id,r.deviceId,r.createdAt,r.updatedAt,r.revision,r.staff,r.payment,r.voided?'VOID':'ACTIVE',i.productId,i.name,i.quantity,(r.totalCents/100).toFixed(2),p.name,p.id,(p.singleCents/100).toFixed(2),JSON.stringify(p.bundles),r.note||'']);}return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n');}
function xml(records){return '<?xml version="1.0" encoding="UTF-8"?>\n<sales currency="USD">'+records.map(r=>{const p=r.pricing||DEFAULT_PRICING;return '<sale id="'+escXML(r.id)+'" status="'+(r.voided?'VOID':'ACTIVE')+'">'+['deviceId','createdAt','updatedAt','revision','staff','payment','totalCents'].map(k=>'<'+k+'>'+escXML(r[k])+'</'+k+'>').join('')+'<note>'+escXML(r.note||'')+'</note><pricing id="'+escXML(p.id)+'"><name>'+escXML(p.name)+'</name><activatedAt>'+escXML(p.activatedAt)+'</activatedAt><singleCents>'+p.singleCents+'</singleCents><bundles>'+p.bundles.map(b=>'<bundle quantity="'+b.quantity+'" enabled="'+b.enabled+'"><totalCents>'+b.totalCents+'</totalCents></bundle>').join('')+'</bundles></pricing><items>'+r.items.map(i=>'<item productId="'+i.productId+'"><name>'+escXML(i.name)+'</name><quantity>'+i.quantity+'</quantity></item>').join('')+'</items></sale>';}).join('')+'</sales>';}
const api={PRODUCTS,PAYMENTS,DEFAULT_PRICING,validatePricing,cents,quote,total,validate,sale,parseBackup,merge,summary,csv,xml};if(typeof module!=='undefined')module.exports=api;else root.POS=api;
})(globalThis);
