const m2Calc=calc;
calc=function(){const r=m2Calc(),e=(d,dr,cr,a)=>{a=r2(a);if(a)r.J.push({date:d.date,no:d.no,unit:d.unit,dr,cr,amount:a})};
for(const d of D.docs){if(d.void||(d.type!=='return'&&d.type!=='adjust'))continue;
if(d.item){const x=r.S[d.unit+'|'+d.item]??={u:d.unit,i:d.item,q:0,v:0};x.q=r2(x.q+d.qty);x.v+=n(d.cost)}
if(d.type==='return'){const t=r2(d.qty*d.price);r.B[d.party]=r2((r.B[d.party]||0)-t);e(d,'مرتجعات المبيعات','العملاء',t);e(d,'المخزون','تكلفة البضاعة المباعة',d.cost)}
else if(d.cost<0)e(d,'فروقات الجرد','المخزون',-d.cost);else e(d,'المخزون','فروقات الجرد',d.cost)}
return r};
const newDoc=(o)=>{const id=crypto.randomUUID();return{id,at:Date.now(),date:day(),user:me.name,no:o.type+'-'+id.slice(0,6),...o}};
function avg(u,i,before){const all=D.docs;if(before)D.docs=all.filter(x=>x.at<before);const x=calc().S[u+'|'+i];D.docs=all;return x&&x.q>0?x.v/x.q:0}
async function ret(id){const s=D.docs.find(d=>d.id===id),count=s.count||s.qty,done=D.docs.filter(d=>d.ref===id&&!d.void).reduce((a,d)=>a+d.count,0),max=r2(count-done);
const c=n(prompt('العدد المرتجع (المتاح '+max+')'));if(c<=0||c>max)return;const qty=Math.round(s.qty/count*c*1000)/1000;
const d=newDoc({type:'return',ref:id,unit:s.unit,party:s.party,item:s.item,name:s.name||item(s.item).name,w:s.w,h:s.h,count:c,qty,price:s.price,cost:s.item?r2(avg(s.unit,s.item,s.at)*qty):0});
await put('docs',d);await audit('مرتجع',d);await load();render()}
async function stocktake(u,i){const now=calc().S[u+'|'+i].q,v=prompt(item(i).name+' — الدفتري '+now+'، اكتب الفعلي');if(v===null||v===''||n(v)<0)return;
const diff=r2(n(v)-now);if(!diff)return alert('مطابق');
const d=newDoc({type:'adjust',unit:u,item:i,qty:diff,cost:r2(avg(u,i)*diff)});await put('docs',d);await audit('تسوية جرد',d);await load();render()}
async function edit(store,id){const o=D[store].find(x=>x.id===id),name=prompt('الاسم',o.name);if(!name?.trim())return;
if(D[store].some(x=>x.id!==id&&x.name===name.trim()))return alert('الاسم مكرر');
const old={...o},v=prompt(store==='items'?'الحد الأدنى':'الهاتف',(store==='items'?o.min:o.phone)||'');if(v===null)return;
o.name=name.trim();o[store==='items'?'min':'phone']=v;await put(store,o);await audit('تعديل',{before:old,after:o});await load();render()}
const vVoid=doVoid;
doVoid=async function(d,why){if(D.docs.some(r=>r.ref===d.id&&!r.void)){alert('الغي المرتجع المرتبط الأول');return false}return vVoid(d,why)};
const m2Data=data;
data=function(k){if(k!=='home'||me.role[0]==='m')return m2Data(k);
const{S,J}=calc(),us=SCOPE[me.role].filter(u=>!F.unit||u===F.unit),sum=(u,a)=>J.filter(x=>x.unit===u&&inF(x)).reduce((t,x)=>t+(x.dr===a?x.amount:x.cr===a?-x.amount:0),0);
const row=(t,f)=>[t,...us.map(u=>r2(f(u))),r2(us.reduce((a,u)=>a+f(u),0))];
const sales=u=>-sum(u,'المبيعات')-sum(u,'مرتجعات المبيعات'),cost=u=>sum(u,'تكلفة البضاعة المباعة'),exp=u=>sum(u,'المصروفات')+sum(u,'فروقات الجرد');
return[['البيان',...us.map(u=>U[u]),'الإجمالي'],[row('صافي المبيعات',sales),row('تكلفة المبيعات',cost),row('المصروفات والفروقات',exp),row('صافي الربح',u=>sales(u)-cost(u)-exp(u)),
row('الخزينة (كل الفترات)',u=>J.filter(x=>x.unit===u).reduce((t,x)=>t+(x.dr==='الخزينة'?x.amount:x.cr==='الخزينة'?-x.amount:0),0)),
row('قيمة المخزون',u=>Object.values(S).filter(x=>x.u===u).reduce((a,x)=>a+x.v,0))]]};
function period(p){const t=day();F.to=p?t:'';F.from=p==='d'?t:p==='m'?t.slice(0,8)+'01':p==='y'?t.slice(0,5)+'01-01':'';render()}
const m2Sheet=sheetPage;
sheetPage=function(){m2Sheet();const c=current();if(!c)return;const l=moves(c.id);
document.querySelectorAll('#rows tr:not(.new)').forEach((tr,i)=>{if(!l[i].void&&(l[i].type==='sale'||l[i].type==='free'))tr.lastElementChild.insertAdjacentHTML('beforeend',` <button onclick="ret('${l[i].id}')">مرتجع</button>`)})};
const m2Render=render;
render=function(){m2Render();
if(page==='home'){const[h,rows]=data('home'),B=calc().B,debt=r2(D.parties.filter(p=>p.kind==='c'&&SCOPE[me.role].includes(p.unit)).reduce((a,p)=>a+Math.max(0,B[p.id]||0),0));
const q={};for(const x of Object.values(calc().S))if(SCOPE[me.role].includes(x.u))q[x.i]=(q[x.i]||0)+x.q;const low=D.items.filter(i=>n(i.min)>(q[i.id]||0));
const cards=rows.map(r=>[r[0],r.at(-1)]);if(me.role[0]!=='m')cards.push(['مديونية العملاء',debt]);
$('#mn h2').insertAdjacentHTML('afterend',`<div class="bar">${[['d','اليوم'],['m','الشهر'],['y','السنة'],['','الكل']].map(([p,t])=>`<button onclick="period('${p}')">${t}</button>`).join('')}</div><div class="cards">${cards.map(([t,v])=>`<div><small>${t}</small><b>${Number(v).toLocaleString('en')}</b></div>`).join('')}</div>${low.length?`<div class="bar">⚠️ تحت الحد الأدنى: ${low.map(i=>esc(i.name)).join('، ')}</div>`:''}`)}
const addCol=(list,btn)=>{$('#mn thead tr').insertAdjacentHTML('beforeend','<th></th>');document.querySelectorAll('#mn tbody tr').forEach((tr,i)=>tr.insertAdjacentHTML('beforeend',`<td>${btn(list[i])}</td>`))};
if(page==='items'&&me.role==='owner')addCol(D.items,x=>`<button onclick="edit('items','${x.id}')">تعديل</button>`);
if(page==='parties')addCol(D.parties.filter(p=>inF({},p.unit)),x=>`<button onclick="edit('parties','${x.id}')">تعديل</button>`);
if(page==='stock'&&['owner','fa','sa'].includes(me.role))addCol(Object.values(calc().S).filter(x=>inF({},x.u)),x=>`<button onclick="stocktake('${x.u}','${x.i}')">جرد</button>`)};
document.head.insertAdjacentHTML('beforeend','<style>.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:10px}.cards div{background:#fff;border-radius:10px;border-top:4px solid #e3c77a;padding:10px;display:grid}.cards b{font-size:21px}</style>');
