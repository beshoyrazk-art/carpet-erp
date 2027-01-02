Object.assign(U,{F1:'مصنع روما',F2:'جولدن هوس'});
Object.assign(R,{m1:'مدير مصنع روما',m2:'مدير جولدن هوس',fa:'محاسب مصنع روما'});
SCOPE.fa=['F1'];
const fData=data;
data=function(k){const r=fData(k);return k==='parties'?[r[0].filter((x,i)=>i!==3),r[1].map(x=>x.filter((v,i)=>i!==3))]:r};
const fInv=invoice;
invoice=function(id){fInv(id);if(D.docs.find(x=>x.id===id)?.unit!=='F2'||!$('#inv .hd'))return;$('#inv .hd img')?.remove();$('#inv .hd b').textContent='جولدن هوس';$('#inv').dataset.msg=$('#inv').dataset.msg.replace('مصنع روما','جولدن هوس')};
async function openStock(ev){ev.preventDefault();const o=Object.fromEntries(new FormData(ev.target)),id=crypto.randomUUID(),qty=n(o.qty);if(qty<=0)return alert('اكتب الكمية');
if(D.docs.some(d=>!d.void&&d.type==='ostock'&&d.unit===o.unit&&d.item===o.item))return alert('رصيد أول المدة متسجل للصنف ده قبل كده، استخدم الجرد للتعديل');
ev.submitter.disabled=true;const d={id,type:'ostock',unit:o.unit,item:o.item,qty,cost:r2(qty*n(o.price)),date:day(),at:Date.now(),user:me.name,no:'OS-'+id.slice(0,6)};await put('docs',d);await audit('رصيد أول المدة',d);await load();render()}
const fRender=render;
render=function(){RU.splice(0,RU.length,...(me.role==='owner'?['F1','F2']:['F1']));fRender();
const h=$('#hd span');if(h)h.textContent=me.name+' ('+R[me.role]+')';
if(page==='parties'){const s=$('#mn form select[name=unit]');if(s)s.closest('label').outerHTML='<input type="hidden" name="unit" value="F1">'}
if(page==='stock'&&['owner','fa','sa'].includes(me.role))$('#mn h2').insertAdjacentHTML('afterend',`<form onsubmit="openStock(event)"><b style="width:100%">رصيد أول المدة (البضاعة الموجودة دلوقتي)</b>${sel('unit','المكان',SCOPE[me.role].map(u=>[u,U[u]]))+sel('item','الصنف',D.items.map(i=>[i.id,i.name+' ('+i.uom+')']))+inp('qty','الكمية')+(canPrice()?inp('price','تكلفة الوحدة','number',false):'')}<button>حفظ</button></form>`)};
