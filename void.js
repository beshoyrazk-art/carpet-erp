const isAcc=()=>me.role==='fa'||me.role==='sa';
const isToday=d=>new Date(d.at).toLocaleDateString('en-CA')===day();
async function doVoid(d,why){d.void=why;if(negative()){delete d.void;alert('لا يمكن الإلغاء: سيصبح المخزون سالبًا');return false}
delete d.req;await put('docs',d);await audit('إلغاء',d);return true}
cancel=async function(id){const d=D.docs.find(x=>x.id===id);
if(me.role!=='owner'&&!(isAcc()&&isToday(d)&&SCOPE[me.role].includes(d.unit)))return;
const why=prompt('سبب الإلغاء');if(why&&await doVoid(d,why))render()};
async function askVoid(id){const d=D.docs.find(x=>x.id===id),why=prompt('سبب طلب الإلغاء');if(!why)return;
d.req={by:me.name,why};delete d.rejected;await put('docs',d);await audit('طلب إلغاء',d);render()}
async function answer(id,ok){const d=D.docs.find(x=>x.id===id);
if(ok){if(!await doVoid(d,d.req.why+' (طلب '+d.req.by+')'))return}
else{d.rejected=d.req.why;delete d.req;await put('docs',d);await audit('رفض طلب إلغاء',d)}render()}
function accButtons(td,d){if(!isAcc()||d.void||!SCOPE[me.role].includes(d.unit))return;
td.insertAdjacentHTML('beforeend',isToday(d)?` <button onclick="cancel('${d.id}')">إلغاء</button>`:d.req?' بانتظار المالك':(d.rejected?' (اترفض)':'')+` <button onclick="askVoid('${d.id}')">طلب إلغاء</button>`)}
const vSheet=sheetPage;
sheetPage=function(){vSheet();const c=current();if(!c)return;const l=moves(c.id);
document.querySelectorAll('#rows tr:not(.new)').forEach((tr,i)=>accButtons(tr.lastElementChild,l[i]))};
const vRender=render;
render=function(){vRender();
if(T[page]&&page!=='sale'){const l=data(page)[2];document.querySelectorAll('#mn tbody tr').forEach((tr,i)=>accButtons(tr.lastElementChild,l[i]))}
if(me.role!=='owner')return;const q=D.docs.filter(d=>d.req&&!d.void);if(!q.length)return;
$('#mn').insertAdjacentHTML('afterbegin',`<div class="bar" style="display:block"><b>طلبات الإلغاء (${q.length})</b>${q.map(d=>`<p>${esc(d.req.by)} — ${d.date} — ${esc(d.name||item(d.item).name||T[d.type]||'')} — ${esc(party(d.party).name||'')} — ${d.amount||r2((d.qty||0)*(d.price||0))||d.qty}<br>السبب: ${esc(d.req.why)}<br><button onclick="answer('${d.id}',true)">موافقة</button> <button onclick="answer('${d.id}',false)">رفض</button></p>`).join('')}</div>`)};
