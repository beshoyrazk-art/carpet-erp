document.head.insertAdjacentHTML('beforeend',`<style>@page{size:A5 landscape;margin:6mm}
#inv th{background:#f58220;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact}#inv td{text-align:center;font-weight:bold}#inv th{text-align:center}
#inv .x{overflow-x:auto}#inv .x table{font-size:11px}#inv .x td,#inv .x th{padding:3px;border:1px solid #444;white-space:nowrap}#inv .x .nm{white-space:normal;min-width:90px}
#inv .hd img{background:#3b2a24;border-radius:6px;width:110px}#inv .ttl{font-size:17px}</style>`);
invoice=function(id){const x=D.docs.find(d=>d.id===id),all=moves(x.party),mine=d=>x.inv?d.inv===x.inv:d.id===x.id,cur=all.filter(mine),sales=cur.filter(d=>d.type==='sale'||d.type==='free');
if(!sales.length)return alert('الفاتورة ملغاة');
const prev=r2(all.slice(0,all.findIndex(mine)).reduce((s,d)=>s+delta(d),0)),total=r2(sales.reduce((s,d)=>s+amt(d),0));
const pays=cur.filter(d=>d.type==='receipt').concat(sales.filter(d=>n(d.paid)).map(d=>({date:d.date,amount:d.paid}))),paid=r2(pays.reduce((s,d)=>s+n(d.amount),0)),c=party(x.party),S=shop(),head=sales[0];
let bal=prev;const tr=a=>`<tr>${a.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`;
let rows=tr(['','رصيد سابق','','','','','','',prev]);
rows+=sales.map(d=>`<tr><td>${d.date}</td><td class="nm">${esc(d.name||item(d.item).name)}</td><td dir="ltr">${d.w||1} × ${d.h||1}</td><td>${d.count||d.qty}</td><td>${d.price}</td><td>${amt(d)}</td><td></td><td></td><td>${bal}</td></tr>`).join('');
bal=r2(bal+total);rows+=tr(['','الإجمالي','','','','',total,'',bal]);
for(const p of pays){bal=r2(bal-n(p.amount));rows+=tr([p.date,'دفعة '+(p.note||''),'','','','','',p.amount,bal])}
const field=(k,l,v)=>`${l}: <input value="${esc(v)}" onchange="keep('${k==='phone'?id:head.id}','${k}',this.value)">`;
$('#inv')?.remove();document.body.insertAdjacentHTML('beforeend',`<div id="inv"><button onclick="print()">طباعة / PDF</button> <button onclick="wa('${id}')">واتساب</button> ${me.role==='owner'?`<button onclick="setShop('${id}')">بيانات المصنع</button> `:''}<button onclick="this.parentNode.remove()">إغلاق</button>
<div class="hd"><img src="logo.png" onerror="this.remove()"><div><b>مصنع روما للصناعات النسيجية</b><br>${esc(S.a)}<br>${esc(S.t)}<br>فاتورة رقم <b>${x.serial||'-'}</b> — ${x.date}</div></div>
<div class="x"><table><tr><th colspan="9" class="ttl">${esc(c.name)}</th></tr><tr>${['التاريخ','الصنف','المقاس','العدد','السعر','الإجمالي','الإجمالي الكلي','الدفعات','الرصيد الحالي'].map(h=>`<th>${h}</th>`).join('')}</tr>${rows}</table></div>
<div class="box">${words(total)}<br><span class="big">الرصيد الحالي: ${bal} ج.م</span></div>
<div class="box">${field('phone','الهاتف',c.phone||'')}<br>${field('drv','السائق',head.drv||'')}<br>${field('car','رقم العربية',head.car||'')}</div>
<div class="s"><span>توقيع المحاسب</span><span>توقيع المستلم</span></div><p>${esc(S.r)}</p></div>`);
$('#inv').dataset.msg=`مصنع روما\nفاتورة ${x.serial||''} بتاريخ ${x.date}\nالعميل: ${c.name}\nإجمالي الفاتورة: ${total}\nالمدفوع: ${paid}\nالرصيد الحالي: ${bal} ج.م`};
