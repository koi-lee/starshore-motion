'use strict';
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),g=canvas.getContext('2d');
let en=false;
const tr=(zh,english)=>en?english:zh;
const audio=$('track');
let data,frame=null,url,busy=false,restart=true,version=0;
const demo={year:2026,hours:Array(24).fill(0),days:{},files:{TypeScript:213,Python:138,Swift:94,CSS:55}};
for(let i=0;i<346;i++){
 if(i%9<2||i%17===0)continue;
 let n=1+i*13%5;
 demo.days[new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10)]=n;
 demo.hours[(i*7%13+10)%24]+=n;
}
const sum=a=>a.reduce((x,y)=>x+y,0);
function analyze(d){
 const {year,hours,days,files}=d;
 const dates=Object.keys(days).sort(),langs=Object.entries(files).sort((a,b)=>b[1]-a[1]);
 if(!Number.isInteger(year)||year<1970||year>9999||!Array.isArray(hours)||hours.length!==24||
 !dates.length||dates.length>366||Array.isArray(files)||langs.length>100||
 !hours.every(n=>Number.isSafeInteger(n)&&n>=0)||
 ![...Object.values(days),...Object.values(files)].every(n=>Number.isSafeInteger(n)&&n>0&&n<=1e8)||
 !langs.every(([s])=>/^[A-Za-z0-9+#. -]{1,20}$/.test(s))||sum(hours)!==sum(Object.values(days)))throw Error();
 let prior=0,run=0,best=0;
 for(const date of dates){
  const ms=Date.parse(date);
  if(!date.startsWith(year+'-')||new Date(ms).toISOString().slice(0,10)!==date)throw Error();
  run=ms-prior===86400000?run+1:1;prior=ms;best=Math.max(best,run)
 }
 return {year,hours,langs,total:sum(hours),active:dates.length,best,peak:Math.max(...hours),count:sum(Object.values(files)),demo:d===demo}
}
const ink='#10102b',lime='#d3ff72',white='#faf9ff',lav='#b5abff',rose='#ff967c';
function rect(x,y,w,h,c,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function txt(s,x,y,n,c=white,w=740,align='left'){
 g.textAlign=align;g.fillStyle=c;g.font='bold '+n+'px system-ui,sans-serif';g.fillText(s,x,y,w)
}
function center(s,y,n,c,w){txt(s,432,y,n,c,w,'center')}
function ease(v){return 1-(1-Math.min(1,Math.max(0,v)))**3}
function paint(t){
 $('seek').value=t;$('clock').textContent=t.toFixed(1)+' / 12s';
 const bg=g.createRadialGradient(420,465,5,432,500,690);
 bg.addColorStop(0,'#30255e');bg.addColorStop(1,ink);rect(0,0,864,1080,bg);
 if(!data){center(tr('等待导入有效汇总','Import a valid summary'),540,44);return}
 const {year,hours,langs,total,active,best,peak,count}=data;
 const ties=hours.filter(n=>n===peak).length;
 const hour=String(hours.indexOf(peak)).padStart(2,'0');
 const winners=hours.flatMap((v,h)=>v===peak?[h+tr(' 点',':00')]:[]);
 const high=ties===1?hour+':00 – '+hour+':59':ties<=3?winners.join(tr('、',', ')):ties+tr(' 个时段并列',' hours tied');
 const time=Math.min(10,t);
 function rays(x,y,r,n){
  g.save();g.translate(x,y);
  for(let i=0;i<n;i++){
   g.rotate(2*Math.PI/n);
   const h=(.19+.12*Math.sin(i*4+time*3)+.16*Math.cos(i*7-time*2)**2)*r;
   rect(-3,r,6,h,i%6===0?lime:i%3===0?rose:'#9386ed',3)
  }
  g.restore()
 }
 function scene(i){
  const start=[0,2.7,5.6,8.4][i],a=time-start;
  g.save();
  if(i){g.translate(0,125*(1-ease(a*2)));g.globalAlpha=ease(a*2.6)}
  if(i<3)g.globalAlpha*=ease(([2.7,5.6,8.4][i]-time)*3);
  if(i===0){
   rays(432,513,208+28*ease(a),108);
   center(Math.round(total*ease(a+.08)).toLocaleString('en-US'),548,144,lime,425);
   center(tr('次提交','commits'),624,37);
   center(tr('这一年，有 '+active+' 天留下了提交记录',active+' active '+(active===1?'day':'days')),937,41)
  }else if(i===1){
   center(tr('我最常在几点提交？','My peak commit hours'),264,60);
   center(high,404,76,lime);
   hours.forEach((n,j)=>{
    const h=6+275*n/peak*ease((a-.12-j*.029)*1.5);
    rect(72+j*30,793-h,21,h,n===peak?lime:'#978bff',7)
   });
   for(let j=0;j<24;j+=6)txt(String(j).padStart(2,'0')+':00',72+j*30,846,26,lav);
   center(en?'Author local time · '+peak+(ties>1?' commits per peak hour':' commits at peak'):'按作者当地时间统计  ·  '+(ties>1?'并列时段各 ':'高峰时段累计 ')+peak+tr(' 次',''),950,28,white)
  }else if(i===2){
   center(tr('常改的源码文件','Top file types'),271,65);
   center(tr('按扩展名归类  /  改动次数前三','Total file changes by extension'),341,29,lav);
   if(!count)center(tr('没有匹配的源码文件','No recognized file types'),610,42);
   langs.slice(0,3).forEach(([name,n],j)=>{
    const y=470+j*173,c=[lime,lav,rose][j];
    txt(name,70,y,50,c,460);txt(n+tr(' 次',''),794,y,41,white,230,'right');
    rect(70,y+34,724,32,'#49416b',16);
    const width=724*n/count*ease((a-.15-j*.22)*1.25);
    if(width)rect(70,y+34,width,32,c,16)
   })
  }else{
   rect(52,149,760,811,white,42);
   txt(tr('我的开发年报','My Git Year'),95,242,49,ink);
   rays(678,286,61,36);txt(year,678,299,31,ink,112,'center');
   txt(total.toLocaleString('en-US'),90,413,129,ink,440);
   txt(tr('次提交','commits'),97,475,34,ink);
   rect(91,525,682,2,'#d7d4ea');
   for(const [j,key,value] of [[0,tr('活跃天数','Active days'),active+tr(' 天','')],[1,tr('最长连续提交','Longest streak'),best+tr(' 天',best===1?' day':' days')],[2,tr('提交高峰','Peak hours'),high],[3,tr('改动最多的源码类型','Top file type'),!count?tr('暂无数据','No data'):langs[1]?.[1]===langs[0][1]?tr('多项并列','Tie'):langs[0][0]]]){
    const y=613+j*90;
    txt(key,94,y,31,'#554f73',292);txt(value,768,y,40,ink,362,'right')
   }
  }
  g.restore()
 }
 const i=time<2.7?0:time<5.6?1:time<8.4?2:3;
 scene(i);
 for(const cut of [2.7,5.6,8.4]){
  const q=(time-cut+.33)/.66;
  if(q>0&&q<1){
   g.save();g.translate(0,2750*q-1450);g.rotate(-.12);
   rect(-30,0,1100,1350,lav);rect(-30,60,1100,1230,lime);
   txt(year+'    ✦    DEV RECAP',64,710,75,ink);g.restore()
  }
 }
 txt(year+'   /   DEV RECAP',54,81,30,lime);
 txt($('user').value.trim()||'My Git Year',810,81,33,white,405,'right');
 for(let j=0;j<4;j++)rect(54+j*191,111,181,5,j<=i?lime:'#544b7d',2);
 txt(data.demo?tr('模拟数据  /  DEMO','SAMPLE DATA'):tr('本地 Git  /  单仓库','LOCAL GIT  /  ONE REPO'),54,1031,24,lav);
 txt('Starshore Motion',810,1031,24,white,300,'right')
}
function stop(){audio.pause();cancelAnimationFrame(frame);frame=null;$('play').textContent=tr('播放','Play')}
function clear(){stop();if(url)URL.revokeObjectURL(url);url=null;$('msg').textContent='';data=null;paint(0);$('save').disabled=$('card').disabled=$('play').disabled=$('seek').disabled=true}
function lock(flag){
 busy=flag;for(const k of ['lang','sound','card','reset','user','save','play','seek','load'])$(k).disabled=flag||(!data&&['card','save','play','seek'].includes(k))
}
$('play').onclick=()=>{
 if(frame!==null)return stop();
 const base=restart||+$('seek').value>=12?0:+$('seek').value;
 restart=false;
 $('play').textContent=tr('暂停','Pause');
 if($('sound').checked){
  audio.currentTime=base;
  audio.play().catch(e=>{if(e.name!=='AbortError')$('msg').textContent=tr('配乐预览失败','Audio preview unavailable')})
 }
 let start;
 function tick(ms){
  // The first frame timestamp can precede the click handler.
  start??=ms;
  const t=Math.min(12,base+Math.max(0,ms-start)/1000);
  if(!audio.paused&&Math.abs(audio.currentTime-t)>.12)audio.currentTime=t;
  paint(t);
  if(t<12)frame=requestAnimationFrame(tick);else stop()
 }
 frame=requestAnimationFrame(tick)
};
$('seek').oninput=()=>{stop();restart=false;paint(+$('seek').value)};
$('save').onclick=async()=>{
 stop();lock(true);
 try{if(url)URL.revokeObjectURL(url);url=(await exportFrames(canvas,paint,12,$('msg'),'starshore-year', $('sound').checked))?.url}
 finally{lock(false);restart=true;paint(10)}
};
function show(d){
 data=analyze(d);showCurrent()
}
function showCurrent(){
 restart=true;paint(10);lock(false);
 $('state').textContent=data.demo?tr('模拟数据 · 可导入自己的汇总。','Sample data. Import your JSON to personalize it.'):data.year+tr(' 年 · ',' · ')+data.total+tr(' 次提交 · 仅在本机处理。',' commits · Processed locally.')
}
$('reset').onclick=()=>{version++;clear();$('load').value='';$('user').value='Demo';show(demo)};
$('load').onchange=async()=>{
 const file=$('load').files[0];if(!file)return;
 const id=++version;clear();$('load').value='';
 try{
  if(file.size>100000)throw Error();
  const raw=JSON.parse(await file.text());if(id!==version)return;
  if($('user').value==='Demo')$('user').value='';
  show(raw)
 }catch{if(id===version)$('state').textContent=tr('无法读取汇总，请重新生成 JSON 或恢复示例。','Invalid summary. Regenerate your JSON or load the demo.')}
};
$('user').oninput=()=>{
 if(url){URL.revokeObjectURL(url);url=null;$('msg').textContent=tr('署名已修改，请重新导出。','Name changed. Export again.')}
 paint(+$('seek').value)
};
function settings(){
 stop();restart=true;
 if(url)URL.revokeObjectURL(url);
 url=null;$('msg').textContent='';
 document.documentElement.lang=en?'en':'zh-CN';
 document.title=tr('我的开发年报','My Git Year')+' · Starshore Motion';
 $('lang').textContent=tr('English','中文');
 $('user').placeholder=tr('可留空','Optional');
 $('seek').setAttribute('aria-label',tr('播放进度','Playback position'));
 canvas.setAttribute('aria-label',tr('开发年报预览','Report preview'));
 $('save').textContent=$('sound').checked?tr('导出带声 WebM','Export WebM with audio'):tr('导出静音 WebM','Export silent WebM');
 if(data)showCurrent();else{paint(0);$('state').textContent=tr('请导入有效汇总或恢复示例。','Import a valid summary or load the demo.')}
}
$('lang').onclick=()=>{en=!en;settings()};
$('sound').onchange=settings;
show(demo);settings();

$('card').onclick=()=>{
 if(!data||busy)return;
 stop();restart=true;paint(10);
 const a=document.createElement('a');
 a.download='dev-recap-'+data.year+'.png';a.href=canvas.toDataURL();a.click()
};
