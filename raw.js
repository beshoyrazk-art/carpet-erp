T.raw='الخامات وتكاليفها';
const granted=()=>!!D.users.find(u=>u.id===me.id)?.raw;
const canPrice=()=>me.role==='owner'||(['fa','sa'].includes(me.role)&&granted());
const canRaw=()=>me.role==='owner'||me.role==='fa'||(me.role==='sa'&&granted());
const isRaw=id=>item(id).kind==='خامة',RU=['F1','F2'];
const rawDocs=()=>D.docs.filter(d=>(d.type==='rawcost'||(d.type==='purchase'&&isRaw(d.item)))&&RU.includes(d.unit)&&(!F.unit||d.unit===F.unit)&&(!F.from||d.date>=F.from)&&(!F.to||d.date<=F.to));
const rData=data;
data=function(k){
if(k==='raw'){const l=rawDocs(),p=canPrice();return[['التاريخ','الدور','البند','الخامة','الكمية',...(p?['السعر']:[]),'المبلغ','الحالة','المستخدم','ملاحظات'],l.map(d=>{const buy=d.type==='purchase';return[d.date,U[d.unit],d.kind||'شراء',item(d.item).name,d.qty||'',...(p?[buy?(n(d.price)||'بانتظار التسعير'):'']:[]),buy?(p?r2(d.qty*n(d.price)):'—'):d.amount,d.void?'ملغي: '+d.void:'مرحل',d.user,d.note||'']}),l]}
let r=rData(k);if(canPrice())return r;
if(k==='purchase'){const keep=r[2].map(d=>!isRaw(d.item));return[r[0],r[1].filter((x,i)=>keep[i]),r[2].filter((x,i)=>keep[i])]}
if(k==='stock')return[r[0].slice(0,-1),r[1].map(x=>x.slice(0,-1))];
if(k==='home')return[r[0],r[1].filter(x=>!['تكلفة المبيعات','صافي الربح','قيمة المخزون'].includes(x[0]))];
return r};
const rFields=fields;
fields=function(t){if(t!=='raw')return rFields(t);
return inp('date','التاريخ','date',true,day())+sel('unit','الدور',RU.map(u=>[u,U[u]]))+sel('kind','البند',['شراء','نقل','مشال','طباعة'].map(v=>[v,v]))+sel('item','الخامة',D.items.filter(i=>i.kind==='خامة').map(i=>[i.id,i.name]))+
sel('party','المورد',D.parties.filter(p=>p.kind==='s').map(p=>[p.id,p.name]))+inp('qty','الكمية')+(canPrice()?inp('price','سعر الوحدة','number',false)+inp('paid','المدفوع','number',false):'')+inp('amount','مبلغ المصروف')+inp('note','ملاحظات','text',false)};
const rSave=save;
save=async function(ev){if(page!=='raw')return rSave(ev);ev.preventDefault();if(!canRaw())return;
const o=Object.fromEntries(new FormData(ev.target)),buy=o.kind==='شراء',id=crypto.randomUUID();
const base={id,at:Date.now(),date:o.date,unit:o.unit,item:o.item,note:o.note,user:me.name,no:'raw-'+id.slice(0,8)};
const price=canPrice()?n(o.price):0,paid=canPrice()?n(o.paid):0;
if(buy&&(n(o.qty)<=0||paid>r2(o.qty*price)))return alert('راجع الكمية والمدفوع');
if(!buy){if(n(o.amount)<=0)return alert('اكتب المبلغ');if(!(calc().S[o.unit+'|'+o.item]?.q>0))return alert('مفيش رصيد من الخامة دي في الدور ده، سجّل الشراء الأول')}
ev.submitter.disabled=true;const d=buy?{...base,type:'purchase',party:o.party,qty:o.qty,price,paid}:{...base,type:'rawcost',kind:o.kind,amount:n(o.amount)};
await put('docs',d);await audit('خامات - '+o.kind,d);await load();render()};
async function setPrice(id){if(!canPrice())return;const d=D.docs.find(x=>x.id===id),p=n(prompt('سعر الوحدة — الكمية '+d.qty,d.price||''));if(p<=0)return;
const paid=n(prompt('المدفوع من '+r2(d.qty*p),d.paid||0));if(paid<0||paid>r2(d.qty*p))return alert('المدفوع غير صحيح');
const before={price:d.price,paid:d.paid};d.price=p;d.paid=paid;await put('docs',d);await audit('تسعير خامة',{before,after:d});await load();render()}
async function grant(id){const u=D.users.find(x=>x.id===id);u.raw=!u.raw;await put('users',u);await audit(u.raw?'منح صلاحية التسعير':'سحب صلاحية التسعير',{name:u.name});await load();render()}
const rRender=render;
render=function(){if((page==='raw'&&!canRaw())||(['journal','trial'].includes(page)&&!canPrice()))page='home';rRender();
const hide=[...(canRaw()?[]:['raw']),...(canPrice()?[]:['journal','trial'])];for(const k of hide)document.querySelector(`#nv button[onclick*="'${k}'"]`)?.remove();
if(page==='raw'){const f=$('#mn form'),show=()=>{const buy=f.kind.value===''||f.kind.value==='شراء';for(const k of['party','qty','price','paid','amount']){const el=f.querySelector(`[name=${k}]`);if(!el)continue;const on=k==='amount'?!buy:buy;el.closest('label').hidden=!on;el.disabled=!on}};f.kind.onchange=show;show();
if(canPrice()){const l=data('raw')[2];document.querySelectorAll('#mn tbody tr').forEach((tr,i)=>{const d=l[i];if(d.type==='purchase'&&!d.void)tr.lastElementChild.insertAdjacentHTML('beforeend',` <button onclick="setPrice('${d.id}')">تسعير</button>`)})}}
if(page==='home'&&me.role==='owner'){const w=D.docs.filter(d=>!d.void&&d.type==='purchase'&&isRaw(d.item)&&!n(d.price)).length;if(w)$('#mn h2').insertAdjacentHTML('afterend',`<div class="bar">⚠️ ${w} خامة بانتظار التسعير <button onclick="page='raw';render()">تسعير</button></div>`)}
if(page==='purchase'&&!canPrice()){const s=$('#mn form select[name=item]');[...(s?.options||[])].forEach(o=>{if(isRaw(o.value))o.remove()})}
if(page==='users'&&me.role==='owner')document.querySelectorAll('#mn tbody tr').forEach((tr,i)=>{const u=D.users[i];if(u.role==='fa'||u.role==='sa')tr.lastElementChild.insertAdjacentHTML('beforeend',` <button onclick="grant('${u.id}')">${u.raw?'سحب التسعير':'منح التسعير'}</button>`)})};
