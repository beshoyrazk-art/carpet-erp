document.head.insertAdjacentHTML('beforeend',`<style>
#inv{position:fixed;inset:0;overflow:auto;background:#fff;color:#222;padding:14px;z-index:9}
#inv img{width:150px;display:block;margin:auto}#inv h3{text-align:center}
#inv table{font-size:12px}#inv th{background:#3b2a24;color:#f6e3a6}#inv td,#inv th{border:1px solid #bbb;padding:5px}
#inv .s{display:flex;justify-content:space-between;margin:40px 10px}
@media print{body>*:not(#inv){display:none!important}#inv{position:static}#inv button{display:none}#inv th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style>`);
const invRender=render;
render=function(){invRender();if(page!=='sale')return;const l=data('sale')[2];
document.querySelectorAll('tbody tr').forEach((tr,i)=>{if(!l[i].void)tr.lastElementChild.insertAdjacentHTML('beforeend',` <button onclick="invoice('${l[i].id}')">فاتورة</button>`)})};
function invoice(id){const x=D.docs.find(d=>d.id===id),l=D.docs.filter(d=>d.type==='sale'&&!d.void&&d.party===x.party&&d.date===x.date&&SCOPE[me.role].includes(d.unit)),c=party(x.party);
let total=0,paid=0;
const rows=l.map((d,i)=>{const t=r2(d.qty*d.price-n(d.discount));total+=t;paid+=n(d.paid);const it=item(d.item);
return`<tr><td>${i+1}</td><td>${esc(it.name)}</td><td>${esc(d.qty)} ${esc(it.uom)}</td><td>${esc(d.price)}</td><td>${n(d.discount)}</td><td>${t}</td></tr>`}).join('');
document.body.insertAdjacentHTML('beforeend',`<div id="inv"><button onclick="print()">طباعة / PDF</button> <button onclick="this.parentNode.remove()">إغلاق</button>
<img src="logo.png" onerror="this.remove()"><h3>فاتورة بيع</h3>
<p>رقم: ${l[0].id.slice(0,8).toUpperCase()}<br>التاريخ: ${x.date}<br>العميل: ${esc(c.name)}<br>الهاتف: ${esc(c.phone)}</p>
<table><tr><th>م</th><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الخصم</th><th>الإجمالي</th></tr>${rows}</table>
<h4>إجمالي الفاتورة: ${r2(total)} ج.م<br>المدفوع: ${r2(paid)} ج.م<br>المتبقي: ${r2(total-paid)} ج.م<br>رصيد العميل الحالي: ${calc().B[x.party]||0} ج.م</h4>
<div class="s"><span>توقيع المحاسب</span><span>توقيع المستلم</span></div></div>`)}
