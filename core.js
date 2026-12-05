(function(root){
'use strict';
const PRODUCTS=['Orange Butter Cake','Classic Chocolate Cake','Pear & Caramel Tart','Caramel Pudding','Maple Pudding','Butter Sablé','Tea Sablé','Sponge Cake'];
const PAYMENTS=['Cash','Venmo','Zelle','Other'];
const uid=()=>globalThis.crypto.randomUUID();
function total(q){if(!Number.isSafeInteger(q)||q<0||q>8000)throw Error('Invalid quantity');return Math.floor(q/3)*1000+(q%3)*400;}
function validate(r){
 if(!r||typeof r.id!=='string'||!r.id||r.id.length>200||typeof r.deviceId!=='string'||typeof r.staff!=='string'||!r.staff.trim()||r.staff.length>100||!PAYMENTS.includes(r.payment)||typeof r.voided!=='boolean'||!Number.isSafeInteger(r.revision)||r.revision<1||!Number.isFinite(Date.parse(r.createdAt))||!Number.isFinite(Date.parse(r.updatedAt)))throw Error('Invalid sale record');
 if(!Array.isArray(r.items)||r.items.length!==8||r.items.some((i,n)=>i.productId!=='p'+(n+1)||typeof i.name!=='string'||!i.name.trim()||i.name.length>100||!Number.isInteger(i.quantity)||i.quantity<0||i.quantity>999))throw Error('Invalid product quantities');
 const q=r.items.reduce((a,i)=>a+i.quantity,0);if(!q||r.totalCents!==total(q))throw Error('Sale total does not match quantities');return r;
}
function sale({deviceId,staff,payment,quantities,names=PRODUCTS,previous=null,voided=false}){
 const now=new Date().toISOString();return validate({id:previous?.id||uid(),deviceId:previous?.deviceId||deviceId,staff:staff.trim(),payment,items:names.map((name,n)=>({productId:'p'+(n+1),name,quantity:quantities[n]})),totalCents:total(quantities.reduce((a,b)=>a+b,0)),createdAt:previous?.createdAt||now,updatedAt:now,revision:(previous?.revision||0)+1,voided});
}
function parseBackup(raw){const b=JSON.parse(raw);if(b.format!=='night-market-offline'||b.schemaVersion!==1||!Array.isArray(b.records)||b.records.length>100000)throw Error('Unsupported backup format. Select a JSON backup from this app.');b.records.forEach(validate);return b.records;}
function rank(r){return [r.revision,r.updatedAt,JSON.stringify(r)];}
function compare(a,b){const x=rank(a),y=rank(b);for(let n=0;n<x.length;n++){if(x[n]>y[n])return 1;if(x[n]<y[n])return -1;}return 0;}
function merge(current,incoming){const m=new Map();for(const r of [...current,...incoming]){validate(r);const old=m.get(r.id);if(!old||compare(r,old)>0)m.set(r.id,r);}return [...m.values()].sort((a,b)=>a.createdAt.localeCompare(b.createdAt)||a.id.localeCompare(b.id));}
function summary(records){const active=records.filter(r=>!r.voided);return {revenue:active.reduce((s,r)=>s+r.totalCents,0),count:active.length,items:active.reduce((s,r)=>s+r.items.reduce((a,i)=>a+i.quantity,0),0),payments:Object.fromEntries(PAYMENTS.map(p=>[p,active.filter(r=>r.payment===p).reduce((s,r)=>s+r.totalCents,0)])),products:PRODUCTS.map((_,n)=>active.reduce((s,r)=>s+r.items[n].quantity,0))};}
const escXML=s=>String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
function csv(records){const cell=v=>'"'+String(v).replace(/^[=+@\-\t\r]/,"'$&").replace(/"/g,'""')+'"';const rows=[['Sale ID','Device ID','Created','Updated','Revision','Staff','Payment','Status','Product ID','Product','Quantity','Sale total USD']];for(const r of records)for(const i of r.items.filter(i=>i.quantity))rows.push([r.id,r.deviceId,r.createdAt,r.updatedAt,r.revision,r.staff,r.payment,r.voided?'VOID':'ACTIVE',i.productId,i.name,i.quantity,(r.totalCents/100).toFixed(2)]);return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n');}
function xml(records){return '<?xml version="1.0" encoding="UTF-8"?>\n<sales currency="USD">'+records.map(r=>'<sale id="'+escXML(r.id)+'" status="'+(r.voided?'VOID':'ACTIVE')+'">'+['deviceId','createdAt','updatedAt','revision','staff','payment','totalCents'].map(k=>'<'+k+'>'+escXML(r[k])+'</'+k+'>').join('')+'<items>'+r.items.map(i=>'<item productId="'+i.productId+'"><name>'+escXML(i.name)+'</name><quantity>'+i.quantity+'</quantity></item>').join('')+'</items></sale>').join('')+'</sales>';}
const api={PRODUCTS,PAYMENTS,total,validate,sale,parseBackup,merge,summary,csv,xml};if(typeof module!=='undefined')module.exports=api;else root.POS=api;
})(globalThis);
