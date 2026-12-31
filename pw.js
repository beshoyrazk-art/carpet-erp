function pw(){
$('#mn').innerHTML=`<form id="pf" style="flex-direction:column;max-width:360px"><h3>تغيير كلمة المرور</h3>${inp('old','كلمة المرور الحالية','password')+inp('a','الجديدة','password')+inp('b','تأكيد الجديدة','password')}<button>حفظ</button></form>`;
$('#pf').onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));
if(await hash(me.id+o.old)!==me.pass)return alert('كلمة المرور الحالية غلط');
if(o.a.length<4)return alert('الجديدة لازم 4 حروف على الأقل');
if(o.a!==o.b)return alert('التأكيد مش مطابق');
me.pass=await hash(me.id+o.a);await put('users',me);await audit('تغيير كلمة المرور',{});await load();alert('تم تغيير كلمة المرور');render()}}
