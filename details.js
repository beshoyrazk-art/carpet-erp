const dData=data;
data=function(k){const r=dData(k);if(k!=='items')return r;return[[...r[0],'اللون','النقشة','المقاس'],r[1].map((x,i)=>{const t=D.items[i];return[...x,t.color||'',t.design||'',t.w&&t.h?t.w+' × '+t.h:'']})]};
const dSave=save;
save=function(ev){if(page==='items'){const f=ev.target,name=f.querySelector('[name=name]');name.value=name.value.trim();
if(D.items.some(i=>i.name.trim()===name.value)){ev.preventDefault();return alert('اسم الصنف مكرر، زوّد اللون أو المقاس في الاسم')}}return dSave(ev)};
const dEdit=edit;
edit=async function(store,id){if(store!=='items')return dEdit(store,id);const o=D.items.find(x=>x.id===id),before={...o};
for(const[k,l]of[['name','الاسم'],['code','الكود'],['color','اللون'],['design','النقشة'],['w','العرض (متر)'],['h','الطول (متر)'],['min','الحد الأدنى']]){const v=prompt(l,before[k]||'');if(v===null)return;o[k]=v.trim()}
if(!o.name||D.items.some(x=>x.id!==id&&(x.name===o.name||x.code===o.code))){Object.assign(o,before);return alert('الاسم أو الكود مكرر')}
await put('items',o);await audit('تعديل صنف',{before,after:o});await load();render()};
const dSheet=sheetPage;
sheetPage=function(){dSheet();$('#its').innerHTML=D.items.map(i=>`<option value="${esc(i.name)}">${esc([i.code,i.color].filter(Boolean).join(' — '))}</option>`).join('')+'<option value="دفعة"><option value="دفعة انستا"><option value="دفعة فودافون">';
$('#rows').addEventListener('change',e=>{if(!e.target.classList.contains('name'))return;const v=e.target.value.trim().toLowerCase(),it=D.items.find(i=>i.name.toLowerCase()===v||String(i.code).toLowerCase()===v);if(!it)return;
e.target.value=it.name;const tr=e.target.closest('tr');if((it.uom||'').includes('متر')&&n(it.w)&&n(it.h)){tr.querySelector('.w').value=it.w;tr.querySelector('.h').value=it.h}sum()});
const c=current();if(!c)return;const l=moves(c.id);
document.querySelectorAll('#rows tr:not(.new)').forEach((tr,i)=>{if(!l[i].void&&(l[i].type==='sale'||l[i].type==='free'))tr.lastElementChild.insertAdjacentHTML('beforeend',` <button onclick="swap('${l[i].id}')">استبدال</button>`)})};
async function swap(id){const count=D.docs.length;await ret(id);if(D.docs.length===count)return;
alert('المرتجع اتسجل. اكتب الصنف البديل في السطر الجديد ودوس حفظ');$('#rows tr.new .name')?.focus()}
const dRender=render;
render=function(){dRender();if(page==='items')$('#mn form button').insertAdjacentHTML('beforebegin',inp('color','اللون','text',false)+inp('design','النقشة','text',false)+inp('w','العرض (متر)','number',false)+inp('h','الطول (متر)','number',false))};
