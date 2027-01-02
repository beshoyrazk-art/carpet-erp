const lCalc=calc;
calc=function(){const r=lCalc();for(const d of D.docs)if(d.type==='sopening'&&!d.void){r.B[d.party]=r2((r.B[d.party]||0)-n(d.amount));r.J.push({date:d.date,no:d.no,unit:d.unit,dr:'أرصدة افتتاحية',cr:'الموردون',amount:n(d.amount)})}return r};
const lData=data;
data=function(k){const r=lData(k);if(k!=='parties')return r;const l=D.parties.filter(p=>inF({},p.unit));return[[...r[0],'سقف الآجل'],r[1].map((x,i)=>[...x,l[i].kind==='c'?n(l[i].limit):''])]};
const lSave=save;
save=async function(ev){if(page!=='parties')return lSave(ev);const ids=new Set(D.parties.map(p=>p.id)),bal=n(ev.target.openbal.value);
await lSave(ev);const p=D.parties.find(x=>!ids.has(x.id));if(!p||!bal)return;
const id=crypto.randomUUID();await put('docs',{id,type:p.kind==='c'?'opening':'sopening',party:p.id,unit:p.unit,date:day(),at:Date.now(),amount:bal,no:'OP-'+id.slice(0,6),user:me.name});await audit('رصيد سابق',{name:p.name,bal});await load();render()};
async function setLimit(id){const p=D.parties.find(x=>x.id===id),v=prompt('سقف الآجل لـ '+p.name,p.limit||0);if(v===null||v===''||!(+v>=0))return;const before=n(p.limit);p.limit=+v;await put('parties',p);await audit('سقف الآجل',{name:p.name,before,after:p.limit});await load();render()}
async function decide(id,ok){const p=D.parties.find(x=>x.id===id);if(ok)p.req.ok=p.req.bal;else delete p.req;await put('parties',p);await audit(ok?'موافقة تجاوز السقف':'رفض تجاوز السقف',{name:p.name});await load();render()}
const KEYS=['d','name','w','h','c','p','pay','u'];
const lSheet=sheetPage;
sheetPage=function(){lSheet();const c=current(),table=$('#rows').closest('.w'),bar=table.nextElementSibling;
if(!c){table.hidden=bar.hidden=true;table.insertAdjacentHTML('beforebegin','<div class="bar">اختر العميل الأول عشان تعمل الفاتورة</div>');return}
const b=calc().B[c.id]||0,lim=n(c.limit);
table.insertAdjacentHTML('beforebegin',`<div class="bar"><span>سقف الآجل: <b>${lim}</b></span><span>الرصيد: <b>${b}</b></span><span style="color:${lim-b<0?'#b00':'#1a6'}">المتاح: <b>${r2(lim-b)}</b></span>${c.req?`<b>${c.req.ok!=null?'✅ المالك وافق، راجع السطور ودوس حفظ':'⏳ بانتظار موافقة المالك'}</b>`:''}</div>`);
if(c.req?.ok!=null){for(const row of c.req.rows){const tr=$('#rows').lastElementChild;KEYS.forEach((k,i)=>tr.querySelector('.'+k).value=row[i]);addRow()}sum()}};
const lKeep=saveSheet;
saveSheet=async function(btn){const c=current();if(!c)return alert('اختر العميل الأول');
const ls=filled(),total=r2(ls.reduce((a,l)=>a+l.total,0)),nb=r2((calc().B[c.id]||0)+total-ls.reduce((a,l)=>a+l.pay,0)),lim=n(c.limit),over=total>0&&nb>lim;
if(over){const msg='الرصيد هيبقى '+nb+' والسقف '+lim+'\nلازم دفعة على الأقل '+r2(nb-lim);
if(me.role==='owner'){if(!confirm(msg+'\nتوافق على الفاتورة؟'))return}
else if(!(c.req?.ok!=null&&nb<=c.req.ok)){if(!confirm('مرفوض: '+msg+'\nتبعت طلب موافقة للمالك؟'))return;
c.req={by:me.name,bal:nb,total,rows:ls.map(l=>KEYS.map(k=>l.tr.querySelector('.'+k).value))};await put('parties',c);await audit('طلب تجاوز السقف',{name:c.name,nb,lim});await load();return render()}}
const count=D.docs.length,id=c.id;await lKeep(btn);
const p=D.parties.find(x=>x.id===id);if(D.docs.length>count&&p.req){delete p.req;await put('parties',p);await load();render()}};
const lRender=render;
render=function(){lRender();
if(page==='parties'){$('#mn form button').insertAdjacentHTML('beforebegin',inp('openbal','الرصيد السابق','number',true,0)+(me.role==='owner'?inp('limit','سقف الآجل (للعميل)','number',false):''));
if(me.role==='owner'){const l=D.parties.filter(p=>inF({},p.unit));document.querySelectorAll('#mn tbody tr').forEach((tr,i)=>{if(l[i].kind==='c')tr.lastElementChild.insertAdjacentHTML('beforeend',` <button onclick="setLimit('${l[i].id}')">السقف</button>`)})}}
if(me.role!=='owner')return;const q=D.parties.filter(p=>p.req&&p.req.ok==null);if(!q.length)return;
$('#mn').insertAdjacentHTML('afterbegin',`<div class="bar" style="display:block"><b>طلبات تجاوز السقف (${q.length})</b>${q.map(p=>`<p>${esc(p.name)} — ${esc(p.req.by)}<br>${p.req.rows.filter(r=>r[1]||r[6]).map(r=>esc(r[1]+' | عدد '+(r[4]||'-')+' × '+(r[5]||'-')+(r[6]?' | دفعة '+r[6]:''))).join('<br>')}<br>الإجمالي ${p.req.total}، الرصيد هيبقى ${p.req.bal}، السقف ${n(p.limit)}<br><button onclick="decide('${p.id}',true)">موافقة</button> <button onclick="decide('${p.id}',false)">رفض</button></p>`).join('')}</div>`)};
