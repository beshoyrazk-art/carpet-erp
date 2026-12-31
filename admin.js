const baseRender=render;
render=function(){baseRender();
if(me.role!=='owner'||page!=='users')return;
document.querySelectorAll('tbody tr').forEach((tr,i)=>{const u=D.users[i];if(u.id===me.id)return;
let h=` <button onclick="resetPw('${u.id}')">كلمة مرور جديدة</button>`;
if(u.role==='fa')h+=` <button onclick="move('${u.id}','sa')">نقل للمعرض</button>`;
if(u.role==='sa')h+=` <button onclick="move('${u.id}','fa')">نقل للمصنع</button>`;
tr.lastElementChild.insertAdjacentHTML('beforeend',h)})};
async function resetPw(id){const u=D.users.find(x=>x.id===id),p=prompt('كلمة المرور الجديدة لـ '+u.name);
if(p===null)return;if(p.length<4)return alert('لازم 4 حروف على الأقل');
u.pass=await hash(u.id+p);await put('users',u);await audit('إعادة تعيين كلمة مرور',{name:u.name});await load();render();alert('تم')}
async function move(id,role){const u=D.users.find(x=>x.id===id);
if(!confirm(u.name+' هيبقى '+R[role]+'، متأكد؟'))return;
const from=R[u.role];u.role=role;await put('users',u);await audit('نقل محاسب',{name:u.name,from,to:R[role]});await load();render()}
