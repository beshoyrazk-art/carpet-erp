T.raw='الخامات وتكاليفها';
const canRaw=()=>me.role==='owner'||(['fa','sa'].includes(me.role)&&!!D.users.find(u=>u.id===me.id)?.raw);
const isRaw=id=>item(id).kind==='خامة',RU=['F1','F2'];
const rData=data;
data=function(k){if(k==='purchase'){const r=rData(k);if(canRaw())return r;const keep=r[2].map(d=>!isRaw(d.item));return[r[0],r[1].filter((x,i)=>keep[i]),r[2].filter((x,i)=>keep[i])]}
if(k!=='raw')return rData(k);
const l=D.docs.filter(d=>(d.type==='rawcost'||(d.type==='purchase'&&isRaw(d.item)))&&RU.includes(d.unit)&&(!F.unit||d.unit===F.unit)&&(!F.from||d.date>=F.from)&&(!F.to||d.date<=F.to));
return[['التاريخ','الدور','البند','الخامة','الكمية','المبلغ','الحالة','المستخدم','ملاحظات'],l.map(d=>[d.date,U[d.unit],d.kind||'شراء',item(d.item).name,d.qty||'',d.type==='rawcost'?d.amount:r2(d.qty*d.price),d.void?'ملغي: '+d.void:'مرحل',d.user,d.note||'']),l]};
const rFields=fields;
fields=function(t){if(t!=='raw')return rFields(t);
return inp('date','التاريخ','date',true,day())+sel('unit','الدور',RU.map(u=>[u,U[u]]))+sel('kind','البند',['شراء','نقل','مشال','طباعة'].map(v=>[v,v]))+sel('item','الخامة',D.items.filter(i=>i.kind==='خامة').map(i=>[i.id,i.name]))+
sel('party','المورد',D.parties.filter(p=>p.kind==='s').map(p=>[p.id,p.name]))+inp('qty','الكمية')+inp('price','سعر الوحدة')+inp('paid','المدفوع')+inp('amount','مبلغ المصروف')+inp('note','ملاحظات','text',false)};
const rSave=save;
save=async function(ev){if(page!=='raw')return rSave(ev);ev.preventDefault();if(!canRaw())return;
const o=Object.fromEntries(new FormData(ev.target)),buy=o.kind==='شراء',id=crypto.randomUUID();
const base={id,at:Date.now(),date:o.date,unit:o.unit,item:o.item,note:o.note,user:me.name,no:'raw-'+id.slice(0,8)};
if(buy&&(n(o.qty)<=0||n(o.price)<=0||n(o.paid)>r2(o.qty*o.price)))return alert('راجع الكمية والسعر والمدفوع');
if(!buy){if(n(o.amount)<=0)return alert('اكتب المبلغ');if(!(calc().S[o.unit+'|'+o.item]?.q>0))return alert('مفيش رصيد من الخامة دي في الدور ده، سجّل الشراء الأول')}
ev.submitter.disabled=true;const d=buy?{...base,type:'purchase',party:o.party,qty:o.qty,price:o.price,paid:o.paid}:{...base,type:'rawcost',kind:o.kind,amount:n(o.amount)};
await put('docs',d);await audit('خامات - '+o.kind,d);await load();render()};
async function grant(id){const u=D.users.find(x=>x.id===id);u.raw=!u.raw;await put('users',u);await audit(u.raw?'منح صلاحية الخامات':'سحب صلاحية الخامات',{name:u.name});await load();render()}
const rRender=render;
render=function(){if(page==='raw'&&!canRaw())page='home';rRender();
if(!canRaw())document.querySelector('#nv button[onclick*="\'raw\'"]')?.remove();
if(page==='raw'){const f=$('#mn form'),show=()=>{const buy=f.kind.value===''||f.kind.value==='شراء';for(const k of['party','qty','price','paid','amount']){const on=k==='amount'?!buy:buy;f[k].closest('label').hidden=!on;f[k].disabled=!on}};f.kind.onchange=show;show()}
if(page==='purchase'&&!canRaw()){const s=$('#mn form select[name=item]');[...(s?.options||[])].forEach(o=>{if(isRaw(o.value))o.remove()})}
if(page==='users'&&me.role==='owner')document.querySelectorAll('#mn tbody tr').forEach((tr,i)=>{const u=D.users[i];if(u.role==='fa'||u.role==='sa')tr.lastElementChild.insertAdjacentHTML('beforeend',` <button onclick="grant('${u.id}')">${u.raw?'سحب الخامات':'منح الخامات'}</button>`)})};
