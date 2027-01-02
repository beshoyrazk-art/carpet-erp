const acc=()=>['fa','sa'].includes(me.role);
const hasOpen=id=>D.docs.some(d=>d.party===id&&!d.void&&(d.type==='opening'||d.type==='sopening'));
const findP=id=>D.parties.find(p=>p.id===id);
async function addOpen(p,v){const id=crypto.randomUUID();await put('docs',{id,type:p.kind==='c'?'opening':'sopening',party:p.id,unit:p.unit,date:day(),at:Date.now(),amount:v,no:'OP-'+id.slice(0,6),user:me.name});await audit('رصيد سابق',{name:p.name,v})}
async function propose(p,o){p.pend={...p.pend,...o,by:me.name};await put('parties',p);await audit('بانتظار موافقة المالك',{name:p.name,...o})}
const aOpen=opening;
opening=async function(id){if(!acc())return aOpen(id);const p=findP(id);if(hasOpen(id)||p.pend?.open!=null)return alert('الرصيد السابق متسجل قبل كده');
const v=n(prompt('الرصيد السابق على '+p.name));if(!v)return;await propose(p,{open:v});await load();render();alert('اتبعت للمالك للموافقة')};
const aLimit=setLimit;
setLimit=async function(id){if(!acc())return aLimit(id);const p=findP(id),v=prompt('سقف الآجل المقترح لـ '+p.name,p.limit||0);if(v===null||v===''||!(+v>=0))return;await propose(p,{limit:+v});await load();render();alert('اتبعت للمالك للموافقة')};
const aStatement=statement;
statement=function(id){aStatement(id);if(acc()&&!hasOpen(id)&&findP(id).pend?.open==null)$('#inv button').insertAdjacentHTML('beforebegin',`<button onclick="opening('${id}')">رصيد سابق</button> `)};
save=async function(ev){if(page!=='parties')return lSave(ev);const f=ev.target,ids=new Set(D.parties.map(p=>p.id)),bal=n(f.openbal.value),lim=f.limit?n(f.limit.value):0,owner=me.role==='owner';
if(!owner&&f.limit)f.limit.value='';
await lSave(ev);const p=D.parties.find(x=>!ids.has(x.id));if(!p)return;
if(owner){if(bal)await addOpen(p,bal)}else if(bal||lim)await propose(p,{...(bal?{open:bal}:{}),...(lim?{limit:lim}:{})});
await load();render()};
async function approve(id,ok){const p=findP(id),q=p.pend;if(ok){if(q.open!=null&&!hasOpen(id))await addOpen(p,q.open);if(q.limit!=null)p.limit=q.limit}delete p.pend;delete p.req;await put('parties',p);await audit(ok?'موافقة المالك':'رفض المالك',{name:p.name,...q});await load();render()}
async function seen(id){const p=findP(id);delete p.alerts;await put('parties',p);await load();render()}
function notifyOwner(msg){let t=localStorage.ownerTel||prompt('رقم واتساب المالك');if(!t)return;t=t.replace(/\D/g,'');if(!t)return alert('اكتب الرقم بالأرقام الإنجليزي');localStorage.ownerTel=t;if(t[0]==='0')t='2'+t;window.open('https://wa.me/'+t+'?text='+encodeURIComponent(msg),'_blank')}
saveSheet=async function(btn){const c=current();if(!c)return alert('اختر العميل الأول');
const ls=filled(),total=r2(ls.reduce((a,l)=>a+l.total,0)),bal=r2((calc().B[c.id]||0)+total-ls.reduce((a,l)=>a+l.pay,0)),lim=n(c.limit),over=total>0&&bal>lim,count=D.docs.length,id=c.id;
await lKeep(btn);if(!over||D.docs.length===count)return;
const p=findP(id);p.alerts=[...(p.alerts||[]),{date:day(),by:me.name,total,bal,lim}];await put('parties',p);await audit('فاتورة فوق السقف',{name:p.name,total,bal,lim});await load();render();
const msg=`تنبيه: العميل ${p.name} تعدى سقف الآجل\nفاتورة: ${total}\nالرصيد: ${bal}\nالسقف: ${lim}\nالمحاسب: ${me.name}`;
const b=document.createElement('button');b.textContent='⚠️ إبلاغ المالك واتساب';b.onclick=()=>notifyOwner(msg);$('#inv')?.prepend(b)};
const aRender=render;
render=function(){aRender();
if(page==='parties'&&acc()){$('#mn form button').insertAdjacentHTML('beforebegin',inp('limit','سقف الآجل المقترح','number',false));
const l=D.parties.filter(p=>inF({},p.unit));document.querySelectorAll('#mn tbody tr').forEach((tr,i)=>{if(l[i].kind==='c')tr.lastElementChild.insertAdjacentHTML('beforeend',` <button onclick="setLimit('${l[i].id}')">السقف</button>`)})}
if(me.role!=='owner')return;
const q=D.parties.filter(p=>p.pend),a=D.parties.filter(p=>p.alerts);if(!q.length&&!a.length)return;
$('#mn').insertAdjacentHTML('afterbegin',`<div class="bar" style="display:block;border:2px solid #f58220"><b>🔔 إشعارات المالك (${q.length+a.length})</b>
${a.map(p=>`<p>⚠️ ${esc(p.name)} فوق السقف<br>${p.alerts.map(x=>`${x.date} — ${esc(x.by)}: فاتورة ${x.total}، الرصيد ${x.bal}، السقف ${x.lim}`).join('<br>')}<br><button onclick="seen('${p.id}')">تم الاطلاع</button></p>`).join('')}
${q.map(p=>`<p>${esc(p.name)} — ${esc(p.pend.by)}<br>${p.pend.open!=null?'رصيد سابق: '+p.pend.open+'<br>':''}${p.pend.limit!=null?'سقف الآجل: '+p.pend.limit+'<br>':''}<button onclick="approve('${p.id}',true)">موافقة</button> <button onclick="approve('${p.id}',false)">رفض</button></p>`).join('')}</div>`)};
