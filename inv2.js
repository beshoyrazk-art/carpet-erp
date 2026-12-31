document.head.insertAdjacentHTML('beforeend',`<style>@page{size:A5;margin:7mm}
#inv .hd{display:flex;gap:10px;align-items:center;border-bottom:3px solid #3b2a24;padding-bottom:6px}#inv .hd img{width:120px;margin:0}
#inv .box{border:1px solid #3b2a24;border-radius:6px;padding:6px 10px;margin:8px 0;line-height:1.8}#inv .box input{border:0;border-bottom:1px dotted #777;padding:2px;width:130px;background:none;color:#222}
#inv .big{font-size:19px;font-weight:bold}#inv table{width:100%;border-collapse:collapse}</style>`);
const ONE=['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة','أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'],
TEN=['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'],HUN=['','مائة','مائتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانمائة','تسعمائة'];
const u3=x=>{const r=x%100;return[HUN[x/100|0],r<20?ONE[r]:[ONE[r%10],TEN[r/10|0]].filter(Boolean).join(' و')].filter(Boolean).join(' و')};
const grp=(x,o,t,p,a)=>!x?'':x===1?o:x===2?t:u3(x)+' '+(x%100>=3&&x%100<=10?p:x%100>=11?a:o);
function words(v){const c=Math.round(v*100),e=Math.floor(c/100),q=c%100;
const s=[grp(e/1e6|0,'مليون','مليونان','ملايين','مليوناً'),grp((e/1000|0)%1000,'ألف','ألفان','آلاف','ألفاً'),u3(e%1000)].filter(Boolean).join(' و')||'صفر';
return'فقط '+s+' جنيهاً'+(q?' و'+u3(q)+' قرشاً':'')+' لا غير'}
const shop=()=>{try{return JSON.parse(localStorage.shop)}catch{return{}}};
function setShop(id){const a=prompt('عنوان المصنع',shop().a||'');if(a===null)return;const t=prompt('أرقام التليفون',shop().t||'');if(t===null)return;const r=prompt('شروط الاسترجاع',shop().r||'');if(r===null)return;localStorage.shop=JSON.stringify({a,t,r});invoice(id)}
async function keep(id,k,v){const d=D.docs.find(x=>x.id===id);if(k==='phone'){const p=party(d.party);p.phone=v;await put('parties',p)}else{d[k]=v;await put('docs',d)}}
invoice=function(id){const x=D.docs.find(d=>d.id===id),all=moves(x.party),mine=d=>x.inv?d.inv===x.inv:d.id===x.id,cur=all.filter(mine),sales=cur.filter(d=>d.type==='sale'||d.type==='free');
if(!sales.length)return alert('الفاتورة ملغاة');
const first=all.findIndex(mine),prev=r2(all.slice(0,first).reduce((s,d)=>s+delta(d),0)),total=r2(sales.reduce((s,d)=>s+amt(d),0)),pays=cur.filter(d=>d.type==='receipt'),paid=r2(pays.reduce((s,d)=>s+n(d.amount),0)+sales.reduce((s,d)=>s+n(d.paid),0)),left=r2(prev+total-paid),how=pays.map(d=>d.note).filter(Boolean).join('، '),c=party(x.party),S=shop(),head=sales[0],meter=sales.some(d=>n(d.w||1)*n(d.h||1)!==1);
const rows=sales.map((d,i)=>`<tr><td>${i+1}</td><td>${esc(d.name||item(d.item).name)}</td><td>${d.w||1}×${d.h||1}</td><td>${d.count||d.qty}</td>${meter?`<td>${d.qty}</td>`:''}<td>${d.price}</td><td>${amt(d)}</td></tr>`).join('');
const field=(k,l,v)=>`${l}: <input value="${esc(v)}" onchange="keep('${k==='phone'?id:head.id}','${k}',this.value)">`;
$('#inv')?.remove();document.body.insertAdjacentHTML('beforeend',`<div id="inv"><button onclick="print()">طباعة / PDF</button> <button onclick="wa('${id}')">واتساب</button> ${me.role==='owner'?`<button onclick="setShop('${id}')">بيانات المصنع</button> `:''}<button onclick="this.parentNode.remove()">إغلاق</button>
<div class="hd"><img src="logo.png" onerror="this.remove()"><div><b>مصنع روما للصناعات النسيجية</b><br>${esc(S.a)}<br>${esc(S.t)}<br>فاتورة رقم <b>${x.serial||'-'}</b> — ${x.date}</div></div>
<div class="box">العميل: <b>${esc(c.name)}</b><br>${field('phone','الهاتف',c.phone||'')}</div>
<table><tr><th>م</th><th>الصنف</th><th>المقاس</th><th>العدد</th>${meter?'<th>الأمتار</th>':''}<th>السعر</th><th>الإجمالي</th></tr>${rows}</table>
<div class="box">إجمالي الفاتورة: <b>${total}</b><br>${words(total)}<br>الرصيد السابق: ${prev}<br>الدفعة: ${paid} ${esc(how)}<br><span class="big">الرصيد الحالي: ${left} ج.م</span></div>
<div class="box">${field('drv','السائق',head.drv||'')}<br>${field('car','رقم العربية',head.car||'')}</div>
<div class="s"><span>توقيع المحاسب</span><span>توقيع المستلم</span></div><p>${esc(S.r)}</p></div>`);
$('#inv').dataset.msg=`مصنع روما\nفاتورة ${x.serial||''} بتاريخ ${x.date}\nالعميل: ${c.name}\nإجمالي الفاتورة: ${total}\nالمدفوع: ${paid}\nالرصيد الحالي: ${left} ج.م`};
function wa(id){let p=(party(D.docs.find(d=>d.id===id).party).phone||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'');
if(!p)return alert('اكتب هاتف العميل في الفاتورة الأول');if(p[0]==='0')p='2'+p;open_('https://wa.me/'+p+'?text='+encodeURIComponent($('#inv').dataset.msg))}
const open_=u=>window.location.assign(u);
