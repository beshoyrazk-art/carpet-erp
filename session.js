const sRender=render;
render=function(){sRender();localStorage.sess=JSON.stringify({id:me.id,page,t:Date.now()})};
document.addEventListener('click',e=>{if(e.target.textContent==='خروج')localStorage.removeItem('sess')},true);
const wait=setInterval(()=>{if(!$('#lg'))return;clearInterval(wait);
let s;try{s=JSON.parse(localStorage.sess)}catch{return}
const u=D.users.find(x=>x.id===s.id&&!x.off);
if(u&&Date.now()-s.t<12*3600e3){me=u;page=s.page;render()}},50);
