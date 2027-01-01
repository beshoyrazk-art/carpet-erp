const pData=data;
data=function(k){const r=pData(k);if(k!=='parties')return r;const l=D.parties.filter(p=>inF({},p.unit));return[[...r[0],'العنوان'],r[1].map((x,i)=>[...x,l[i].address||''])]};
const pSave=save;
save=function(ev){if(page==='parties'){const f=ev.target,name=f.querySelector('[name=name]');name.value=name.value.trim().replace(/\s+/g,' ');
if(!name.value||D.parties.some(p=>p.kind===f.kind.value&&p.name.trim()===name.value)){ev.preventDefault();return alert('الاسم مسجل قبل كده، ميّزه بالاسم التالت أو البلد')}}
return pSave(ev)};
const pSheet=sheetPage;
sheetPage=function(){pSheet();const old=$('#cust'),s=document.createElement('select');s.id='cust';s.style.flex='1';
s.innerHTML='<option value="">اختر العميل</option>'+D.parties.filter(p=>p.kind==='c'&&SCOPE[me.role].includes(p.unit)).sort((a,b)=>a.name.localeCompare(b.name,'ar')).map(p=>`<option value="${esc(p.name)}">${esc(p.name)}${p.phone?' — '+esc(p.phone):''}</option>`).join('');
s.value=current()?cust:'';s.onchange=()=>{if(filled().length&&!confirm('السطور اللي مكتوبة ومتحفظتش هتتمسح، تكمل؟')){s.value=cust;return}cust=s.value;sheetPage()};
old.replaceWith(s);s.insertAdjacentHTML('afterend',`<button onclick="page='parties';render()">+ عميل جديد</button>`)};
const pKeep=saveSheet;
saveSheet=function(btn){if(!$('#cust').value)return alert('اختر العميل الأول');return pKeep(btn)};
const pRender=render;
render=function(){pRender();if(page==='parties')$('#mn form button').insertAdjacentHTML('beforebegin',inp('address','العنوان','text',false))};
