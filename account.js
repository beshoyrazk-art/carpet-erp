const M=['نقدي','انستا','فودافون كاش','تحويل بنكي'];
document.head.insertAdjacentHTML('beforeend','<style>.sh th{background:#f58220;color:#000}.sh td{padding:3px}.sh input,.sh select{padding:4px}</style>');
const oldCalc=calc;
calc=function(){const r=oldCalc();for(const d of D.docs)if(d.type==='opening'&&!d.void){r.B[d.party]=r2((r.B[d.party]||0)+n(d.amount));r.J.push({date:d.date,no:d.no,unit:d.unit,dr:'العملاء',cr:'أرصدة افتتاحية',amount:n(d.amount)})}
for(const d of D.docs)if(d.type==='free'&&!d.void){const t=r2(d.qty*d.price);r.B[d.party]=r2((r.B[d.party]||0)+t);r.J.push({date:d.date,no:d.no,unit:d.unit,dr:'العملاء',cr:'المبيعات',amount:t})}return r};
const opt=a=>a.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('');
const amt=d=>r2(d.qty*d.price-n(d.discount));
let cust='';
const F2=['w','h','c','p','pay'];
function addRow(){const tr=document.createElement('tr');tr.className='new';
tr.innerHTML=`<td><input class="d" type="date" value="${day()}"></td><td><input class="name" list="its" placeholder="الصنف أو دفعة" style="width:170px"></td><td style="direction:ltr"><input class="w" type="number" step="any" placeholder="1" style="width:56px">×<input class="h" type="number" step="any" placeholder="1" style="width:56px"></td><td><input class="c" type="number" step="any" style="width:60px"></td><td><input class="p" type="number" step="any" style="width:70px"></td><td class="t"></td><td><input class="pay" type="number" step="any" style="width:90px"></td><td class="b"></td><td><select class="u">${opt(SCOPE[me.role].map(u=>[u,U[u]]))}</select></td>`;
const prev=$('#rows tr.new:last-child .u');$('#rows').appendChild(tr);if(prev)tr.querySelector('.u').value=prev.value;
tr.oninput=()=>{if(tr===$('#rows').lastElementChild)addRow();sum()}}
const read=tr=>{const v=k=>tr.querySelector('.'+k).value,w=n(v('w'))||1,h=n(v('h'))||1,c=n(v('c')),p=n(v('p'));return{tr,date:v('d'),name:v('name').trim(),unit:v('u'),w,h,count:c,price:p,qty:Math.round(w*h*c*1000)/1000,total:r2(w*h*c*p),pay:n(v('pay'))}};
const filled=()=>[...document.querySelectorAll('#rows tr.new')].map(read).filter(l=>l.name||l.count||l.price||l.pay);
const current=()=>D.parties.find(p=>p.kind==='c'&&p.name===cust);
function sum(){const c=current(),l=c?ledger(c.id):[];let b=l.length?l.at(-1)[7]:0;
for(const tr of document.querySelectorAll('#rows tr.new')){const x=read(tr);b=r2(b+x.total-x.pay);const on=x.total||x.pay;tr.querySelector('.t').textContent=x.total||'';tr.querySelector('.b').textContent=on?b:''}
$('#bal').textContent=b}
function sheetPage(){const c=current(),old=c?moves(c.id):[];let b=0;
$('#mn').innerHTML=`<h2>حساب العميل</h2><div class="bar"><input id="cust" list="cs" placeholder="اسم العميل (جديد أو مسجل)" value="${esc(cust)}" style="flex:1">${c?`<button onclick="statement('${c.id}')">كشف / طباعة</button>`:''}</div>
<datalist id="cs">${D.parties.filter(p=>p.kind==='c').map(p=>`<option value="${esc(p.name)}">`).join('')}</datalist><datalist id="its">${D.items.map(i=>`<option value="${esc(i.name)}">`).join('')}<option value="دفعة"><option value="دفعة انستا"><option value="دفعة فودافون"></datalist>
<div class="w"><table class="sh"><thead><tr>${[...HEAD,'الدور'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody id="rows">${old.map(d=>`<tr>${[...row(d),b=r2(b+delta(d))].map(v=>`<td>${esc(v)}</td>`).join('')}<td>${U[d.unit]||''} ${d.inv?`<button onclick="invoice('${d.id}')">فاتورة</button>`:''}${me.role==='owner'?`<button onclick="cancel('${d.id}')">إلغاء</button>`:''}</td></tr>`).join('')}</tbody></table></div>
<div class="bar"><b>الرصيد الحالي: <span id="bal">${b}</span></b><button onclick="saveSheet(this)">حفظ</button></div>`;
$('#cust').onchange=e=>{cust=e.target.value.trim();if(filled().length){sum()}else sheetPage()};addRow()}
async function saveSheet(btn){cust=$('#cust').value.trim();const ls=filled();
if(!cust)return alert('اكتب اسم العميل');
if(!ls.length||ls.some(l=>!l.date||(!l.total&&!l.pay)||((l.count||l.price)&&!(l.name&&l.total>0))))return alert('راجع السطور: الصنف والعدد والسعر، أو مبلغ الدفعة');
let c=current();const fresh=!c;if(fresh)c={id:crypto.randomUUID(),name:cust,kind:'c',unit:ls[0].unit,phone:''};
const S=calc().S,need={},miss=[];
for(const l of ls){if(!l.total)continue;const it=D.items.find(x=>x.name===l.name),k=l.unit+'|'+it?.id,have=S[k]?.q||0,want=r2((need[k]||0)+l.qty);
if(it&&want<=have)need[k]=want;else{l.out=true;miss.push(l.name+' ('+U[l.unit]+'): المطلوب '+l.qty+'، المتاح '+(it?r2(have-(need[k]||0)):0))}}
if(miss.length){const m='بضاعة مش موجودة في المخزن:\n'+miss.join('\n');
if(me.role!=='owner')return alert(m+'\nالبيع محتاج موافقة المالك');if(!confirm(m+'\nتبيعها برضه؟'))return}
const inv=crypto.randomUUID(),serial=new Set(D.docs.filter(d=>d.serial).map(d=>d.inv)).size+1,at=Date.now(),sales=ls.some(l=>l.total),docs=[];
ls.forEach((l,i)=>{const base=()=>({id:crypto.randomUUID(),date:l.date,unit:l.unit,party:c.id,user:me.name,at:at+i*2,no:'INV-'+serial,...(sales?{inv,serial}:{})});
if(l.total){const it=D.items.find(x=>x.name===l.name);docs.push({...base(),type:l.out?'free':'sale',item:l.out?undefined:it.id,name:l.name,w:l.w,h:l.h,count:l.count,qty:l.qty,price:l.price,paid:0})}
if(l.pay)docs.push({...base(),at:at+i*2+1,type:'receipt',amount:l.pay,note:l.total?'':l.name.replace(/^دفع[ةه]\s*/,'')})});
D.docs.push(...docs);const bad=negative();D.docs.splice(-docs.length);
if(bad)return alert('فيه صنف مسجل في المخزن ورصيده لا يكفي');
btn.disabled=true;if(fresh)await put('parties',c);for(const d of docs)await put('docs',d);await audit('حساب عميل '+cust,docs);await load();render();
if(sales)invoice(docs[0].id)}
const moves=pid=>D.docs.filter(d=>!d.void&&d.party===pid&&SCOPE[me.role].includes(d.unit)&&['sale','free','receipt','opening','return'].includes(d.type)).sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at);
const delta=d=>d.type==='return'?-amt(d):d.type==='sale'||d.type==='free'?amt(d)-n(d.paid):d.type==='receipt'?-n(d.amount):n(d.amount);
const row=d=>d.type==='return'?[d.date,'مرتجع '+d.name,`${d.w||1} × ${d.h||1}`,d.count,d.price,-amt(d),'']:d.type==='sale'||d.type==='free'?[d.date,d.name||item(d.item).name,`${d.w||1} × ${d.h||1}`,d.count||d.qty,d.price,amt(d),n(d.paid)||'']:d.type==='receipt'?[d.date,'دفعة '+(d.note||''),'','','','',n(d.amount)]:[d.date,'رصيد سابق','','','',n(d.amount),''];
const HEAD=['التاريخ','الصنف','المقاس','العدد','السعر','الإجمالي','الدفعات','الرصيد الحالي'];
function ledger(pid){let b=0;return moves(pid).map(d=>[...row(d),b=r2(b+delta(d))])}
function sheetBox(title,head,rows,foot,extra=''){$('#inv')?.remove();document.body.insertAdjacentHTML('beforeend',`<div id="inv"><button onclick="print()">طباعة / PDF</button> <button onclick="this.parentNode.remove()">إغلاق</button> ${extra}
<img src="logo.png" onerror="this.remove()"><h3>${esc(title)}</h3><div style="overflow:auto"><table><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>${foot}</div>`)}
function statement(pid){const l=ledger(pid);sheetBox('كشف حساب '+party(pid).name,HEAD,l,`<h3>الرصيد: ${l.length?l.at(-1)[7]:0} ج.م</h3>`,`<button onclick="stXlsx('${pid}')">Excel</button>${me.role==='owner'?` <button onclick="opening('${pid}')">رصيد سابق</button>`:''}`)}
function invoice(id){const x=D.docs.find(d=>d.id===id),all=moves(x.party),mine=d=>x.inv?d.inv===x.inv:d.id===x.id,first=all.findIndex(mine);
const prev=r2(all.slice(0,first).reduce((s,d)=>s+delta(d),0)),cur=all.filter(mine),sales=cur.filter(d=>d.type==='sale'||d.type==='free');
const total=r2(sales.reduce((s,d)=>s+amt(d),0)),paid=r2(cur.reduce((s,d)=>s+(d.type==='receipt'?n(d.amount):n(d.paid)),0)),c=party(x.party);
sheetBox('فاتورة بيع '+(x.serial||''),HEAD.slice(1,6),sales.map(d=>row(d).slice(1,6)),`<p>العميل: ${esc(c.name)} — ${esc(c.phone)}<br>التاريخ: ${x.date}</p><h4>الإجمالي الكلي: ${total}<br>الرصيد السابق: ${prev}<br>الدفعة: ${paid}<br>الرصيد الحالي: ${r2(prev+total-paid)}</h4><div class="s"><span>توقيع المحاسب</span><span>توقيع المستلم</span></div>`)}
async function opening(pid){const v=prompt('الرصيد السابق على العميل');if(!n(v))return;const p=party(pid),id=crypto.randomUUID();
await put('docs',{id,type:'opening',party:pid,unit:p.unit,date:day(),at:Date.now(),amount:n(v),no:'OP-'+id.slice(0,6),user:me.name});await audit('رصيد سابق',{name:p.name,v});await load();render();statement(pid)}
async function stXlsx(pid){if(!window.ExcelJS)return alert('افتح البرنامج مرة وأنت متصل');const w=new ExcelJS.Workbook(),s=w.addWorksheet('كشف حساب',{views:[{rightToLeft:true}]});
s.addRows([[party(pid).name],HEAD,...ledger(pid)]);s.mergeCells('A1:H1');for(const i of[1,2]){s.getRow(i).font={bold:true};s.getRow(i).eachCell(c=>c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF58220'}})}
s.columns.forEach((c,i)=>c.width=i===1?32:14);down(new Blob([await w.xlsx.writeBuffer()]),party(pid).name+'.xlsx')}
const acRender=render;
render=function(){acRender();
if(page==='sale')sheetPage();
if(page==='parties'){const l=D.parties.filter(p=>inF({},p.unit)),head=$('#mn thead tr');head.insertAdjacentHTML('beforeend','<th></th>');
document.querySelectorAll('#mn tbody tr').forEach((tr,i)=>tr.insertAdjacentHTML('beforeend',`<td>${l[i].kind==='c'?`<button onclick="statement('${l[i].id}')">كشف حساب</button>`:''}</td>`))}};
