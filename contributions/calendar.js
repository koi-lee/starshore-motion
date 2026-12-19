'use strict';
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),g=canvas.getContext('2d');
const demo={login:'DEMO',days:Array.from({length:365},(_,i)=>[new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10),Math.max(0,Math.round(5*Math.sin(i*29)+4*Math.cos(i/15)+2))])};
const local=location.origin==='http://127.0.0.1:19650';
const palettes={
 jade:['#102f33','#070e20','#77f5bc','#a5bfca','#192e3b','#203c46','#136858','#17966b','#4ada8b','#b1ff97'],
 orbit:['#201952','#080f26','#acb8ff','#d1c9f8','#252445','#35335c','#6555b8','#967eff','#60cefc','#bffaff'],
 amber:['#431d33','#160f21','#ffbf80','#f6cabc','#452638','#603347','#ad4451','#f67351','#ffac53','#ffe68d']
};
let data,frame=null,url,busy=false,restart=true;
function show(raw){
 const days=raw.days,peak=Math.max(...days.map(d=>d[1]));
 let streak=0,best=0,total=0,active=0;
 const cells=days.map(([date,n],i)=>{
  total+=n;active+=Number(n>0);streak=n?streak+1:0;best=Math.max(best,streak);
  return {date,n,level:n?Math.ceil(4*Math.sqrt(n/peak)):0,total,active,best};
 });
 data={simulated:raw===demo,name:raw.login,cells,peak,offset:new Date(days[0][0]).getUTCDay()};
 $('state').textContent=(raw===demo?'模拟数据 · 不代表真实账号。':'已读取 @'+raw.login+' · '+total+' 次贡献。')+(!local?' 要查询真实数据，请在项目目录运行 python3 run_calendar.py，打开终端显示的地址。':'');
 restart=true;paint(10)
}
function box(x,y,w,h,r,color){g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function label(s,x,y,size,color='#edf9f4',weight=600,max=740){
 g.font=weight+' '+size+'px system-ui,sans-serif';g.fillStyle=color;g.fillText(s,x,y,max)
}
function paint(t){
 const theme=$('theme').value||'jade',colors=palettes[theme];
 const bg=g.createLinearGradient(0,0,800,1080);bg.addColorStop(0,colors[0]);bg.addColorStop(1,colors[1]);g.fillStyle=bg;g.fillRect(0,0,864,1080);
 const mint=colors[2],soft=colors[3];
 label('GITHUB   /   YEAR IN REVIEW',54,82,24,mint);
 if(!data){label('等待载入贡献日历',54,490,44);return}
 const {cells,name,offset}=data;
 const cursor=Math.max(0,t)/9.4*cells.length,index=Math.min(cells.length-1,Math.floor(cursor)),now=cells[index];
 label('@'+name,54,157,45);
 label(now.total.toLocaleString('en-US'),48,302,132,'#fff',750,505);
 label('累计贡献',600,292,38,mint);
 label(cells[0].date+'   —   '+now.date,56,363,30,soft);
 for(let i=0;i<cells.length;i++){
  const v=cells[i],pos=i+offset,col=Math.floor(pos/7)%27,row=pos%7+Math.floor(pos/189)*8;
  const x=54+col*28,y=415+row*24,k=cursor-i;
  const color=k<0?colors[4]:colors[5+v.level];
  const flash=k>=0&&k<9&&v.n?1-k/9:0;
  if(theme==='orbit'){
   const r=4+(k<0?0:v.level*1.35)+flash*2;
   if(flash){g.shadowBlur=20;g.shadowColor=mint}
   box(x+11-r,y+10-r,2*r,2*r,r,color);
   g.shadowBlur=0;
   if(flash)box(x+8,y+7,6,6,3,'#ffffff')
  }else if(theme==='amber'){
   const h=k<0?2:3+v.level*3.5+flash*4;
   box(x+2,y+19-h,18,h,2,color);
   if(flash)box(x+2,y+19-h,18,3,1,'#fff3b0')
  }else{
   box(x,y,23,19,4,color);
   if(flash){g.globalAlpha=flash;box(x,y-18*k/9,23,19,4,'#efffee');g.globalAlpha=1}
  }
 }
 const stats=[['活跃天数',now.active],['最长连续天数',now.best],['单日最高贡献',Math.max(...cells.slice(0,index+1).map(c=>c.n))]];
 stats.forEach(([key,n],i)=>{const x=54+i*260;label(String(n),x,870,53,mint);label(key,x,912,25,soft)});
 box(54,956,754,2,1,'#315058');
 label(data.simulated?'模拟数据':'GitHub · 公开日历',54,1015,23,soft);
 label('Starshore Motion',593,1015,23,mint);
 $('seek').value=t;$('clock').textContent=t.toFixed(1)+' / 12s'
}
function stop(){cancelAnimationFrame(frame);frame=null;$('play').textContent='播放'}
function clear(){stop();if(url)URL.revokeObjectURL(url);url=null;$('msg').textContent='';data=null;paint(0);$('save').disabled=$('play').disabled=$('seek').disabled=true}
function lock(flag){
 busy=flag;for(const k of ['theme','reset','user','save','play','seek','load'])$(k).disabled=flag||(!data&&['save','play','seek'].includes(k))||(!local&&k==='load')
}
$('theme').onchange=()=>{
 if(!data)return;

 if(url){URL.revokeObjectURL(url);url=null;$('msg').textContent='风格已更改，请重新导出。'}
 paint(+$('seek').value)
};
function example(){clear();$('user').value='';show(demo);lock(false)}
$('user').oninput=()=>{clear();$('state').textContent='读取后可预览与导出。'};
$('reset').onclick=example;
$('play').onclick=()=>{
 if(frame!==null)return stop();
 const base=restart||+$('seek').value>=12?0:+$('seek').value;
 restart=false;
 $('play').textContent='暂停';
 let start;
 function tick(ms){
  // The first frame timestamp can precede the click handler.
  start??=ms;
  const t=Math.min(12,base+Math.max(0,ms-start)/1000);
  paint(t);
  if(t<12)frame=requestAnimationFrame(tick);else stop()
 }
 frame=requestAnimationFrame(tick)
};
$('seek').oninput=()=>{stop();restart=false;paint(+$('seek').value)};
document.querySelector('form').onsubmit=async e=>{
 e.preventDefault();if(busy||!local)return;
 clear();const login=$('user').value.trim();
 if(!/^[a-z0-9]+(-[a-z0-9]+)*$/i.test(login)){$('state').textContent='用户名只能包含字母、数字和单个连接号。';return}
 lock(true);$('state').textContent='正在读取 GitHub 贡献日历…';
 try{
  const r=await fetch('./calendar',{method:'POST',body:login});
  if(r.status===429){$('state').textContent='查询繁忙，请在 '+(Number(r.headers.get('Retry-After'))||2)+' 秒后重试，也可以先用示例。';return}
  if(r.status===404){$('state').textContent='未找到该账号的公开日历，请检查用户名。';return}
  if(!r.ok)throw Error();
  show(await r.json())
 }catch{$('state').textContent='无法核验公开日历，请稍后重试或使用示例。'}
 finally{lock(false)}
};
$('save').onclick=async()=>{
 stop();lock(true);
 try{if(url)URL.revokeObjectURL(url);url=await exportFrames(canvas,paint,12,$('msg'),'starshore-calendar')}
 finally{lock(false);restart=true;paint(10)}
};
if(!local)document.querySelector('form').hidden=true;
example();
