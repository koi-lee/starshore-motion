'use strict';
const P=(x,y,z=0)=>[432+40*(x-y),410+20*(x+y)-z];
function poly(c,...a){
 g.beginPath();for(const p of a)g.lineTo(...p);g.closePath();g.fillStyle=c;g.fill()
}
function line(c,w,a,b){
 g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()}
function block(x,y,w,d,z,h,top,left,right){
 const A=P(x,y,z+h),B=P(x+w,y,z+h),C=P(x+w,y+d,z+h),D=P(x,y+d,z+h);
 poly(left,D,C,P(x+w,y+d,z),P(x,y+d,z));
 poly(right,B,C,P(x+w,y+d,z),P(x+w,y,z));
 poly(top,A,B,C,D)
}
const cities=[
 ['布拉格','', 'prague','praha'],
 ['巴黎','埃菲尔铁塔','paris'],
 ['东京','东京塔','tokyo','東京'],
 ['上海','东方明珠','shanghai'],
 ['杭州','西湖与雷峰塔','hangzhou']
];
function cityInfo(){
 const name=field('city').toLowerCase().replace(/市$/,'');
 return cities.find(([city,,...aliases])=>city===name||aliases.includes(name))
}
for(const [city] of cities){
 const button=document.createElement('button');
 button.textContent=city;
 button.onclick=()=>{el('city').value=city;el('city').dispatchEvent(new Event('input',{bubbles:true}))};
 el('cities').append(button)
}
const landscapes=new Map([['杭州','hangzhou'],['东京','tokyo'],['巴黎','paris']]);
const sheets=new Map(),pending=new Set(),failed=new Set();
let importing=false;
let custom=null;
function cityKey(){return cityInfo()?.[0]||field('city').toLowerCase()}
function artwork(){
 if(custom?.key===cityKey())return custom.image;
 const sheet=sheets.get(cityKey());if(sheet?.naturalWidth)return sheet;
}
function refreshScene(){el('city').dispatchEvent(new Event('input',{bubbles:true}))}
el('art').onchange=async e=>{
 const file=e.target.files[0],key=cityKey(),status=el('artStatus');
 e.target.value='';
 if(!file)return;
 if(!key){status.textContent='请先填写城市。';return}
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10*1024*1024){
  status.textContent='请选择不超过 10 MB 的 PNG、JPEG 或 WebP。';return
 }
 const url=URL.createObjectURL(file),image=new Image();
 importing=true;el('art').disabled=el('save').disabled=el('reset').disabled=true;
 try{
  image.src=url;await image.decode();
  if(image.naturalWidth*image.naturalHeight>20000000)throw Error();
  if(cityKey()!==key){status.textContent='城市已切换，请重新选择图片。';return}
  custom={key,image};refreshScene()
 }catch{status.textContent='图片无法读取，请换用有效的 2000 万像素以内图片。'}
 finally{URL.revokeObjectURL(url);el('art').disabled=el('save').disabled=el('reset').disabled=false;importing=false;ensureLandscape()}
};
el('removeArt').onclick=()=>{custom=null;refreshScene()};
document.querySelector('form').addEventListener('reset',()=>{custom=null});
function landmark(name,snow){
 g.save();g.translate(467,589);
 const dark='#253e50',light='#fff5dc';
 if(name==='东方明珠'){
  for(const side of [-1,1])line('#435d75',13,[side*60,0],[0,-112]);
  line(dark,7,[0,-300],[0,-180]);
  for(const x of [-12,0,12])line('#a2bec9',9,[x,0],[x,-217]);
  for(const [y,r] of [[-74,43],[-208,31],[-261,12]]){
   dot(0,y,r+2,dark);dot(0,y,r,'#bd4160');dot(-r*.23,y-r*.25,r*.64,'#ee7280');
   line(dark,r*.31,[-r,y],[r,y]);line('#84ccd9',r*.14,[-r*.94,y],[r*.94,y])
  }
 }else{
  const tokyo=name==='东京塔',metal=tokyo?'#df4826':'#714432';
  const levels=[[0,80],[-35,59],[-72,43],[-108,29],[-146,18],[-185,12],[-225,6],[-254,3]];
  for(let i=1;i<levels.length;i++){
   const [y,w]=levels[i-1],[v,h]=levels[i],c=tokyo&&i%2===0?light:metal;
   for(const side of [-1,1]){
    const a=[side*w,y],b=[side*h,v],d=[side*w*.59,y],e=[side*h*.59,v];
    line(dark,10,a,b);line(c,6,a,b);line(c,5,d,e);line(c,3,a,e);line(c,3,d,b)
   }
  }
  if(!tokyo){g.beginPath();g.arc(0,9,59,Math.PI,tau);g.strokeStyle=metal;g.lineWidth=10;g.stroke()}
  for(const [y,w] of [[-72,55],[-146,30],[-241,12]]){
   const h=tokyo&&y===-146?29:13;
   g.fillStyle=dark;g.fillRect(-w,y-h/2,w*2,h);
   for(let x=-w+4;x<w-3;x+=8)line('#ffda84',4,[x,y-3],[x,y+3]);
   line(snow?light:metal,5,[-w,y-h/2],[w,y-h/2])
  }
  for(let i=0;i<4;i++)line(tokyo&&i%2?light:metal,6,[0,-254-i*10],[0,-264-i*10])
 }
 dot(0,-298,5,'#ffb747');g.restore()
}
function paint(t){
 const sky=field('sky'),snow=sky==='飘雪',rain=sky==='小雨',baseInk='#18374b',white='#fffdf1';
 const night=artwork()&&artwork()===sheets.get(cityKey())?dusk(t):0;
 const ink=night>.49?'#fff9e9':baseInk;
 const bg=g.createLinearGradient(0,0,0,1040);
 bg.addColorStop(0,snow?'#9dbede':rain?'#86a7bb':'#75d6ee');bg.addColorStop(1,snow?'#f4f7fa':rain?'#dae8df':'#fff2cc');
 g.fillStyle=bg;g.fillRect(0,0,864,1080);
 if(night){
  const shade=g.createLinearGradient(0,0,0,1080);
  shade.addColorStop(0,'#101b41');shade.addColorStop(.5,'#534675');shade.addColorStop(1,'#142c47');
  g.globalAlpha=night;g.fillStyle=shade;g.fillRect(0,0,864,1080);g.globalAlpha=1
 }
 const cloud=(x,y,s)=>{
  g.save();g.translate(x,y);g.scale(s,s);
  for(const [a,b,r] of [[-64,0,22],[-29,-12,35],[7,-26,45],[44,-9,32],[72,0,20]])dot(a,b,r,rain?'#cbdde6':'#ffffffb0');g.restore()
 };
 if(!snow&&!rain)dot(733,298,49,night>.5?'#fff8dc':'#ffdd87');
 cloud(135+38*Math.sin(t*tau/12),318,.95);cloud(702+44*Math.cos(t*tau/12),337,.77);
 function label(...args){
  g.save();
  if(night>.25&&night<.78){
   g.shadowColor=night>.49?'#00152b':'#fff';g.shadowBlur=5;
   text(...args)
  }
  text(...args);g.restore()
 }
 label('C I T Y    /    P O S T C A R D',432,72,22,ink,'monospace');
 label(field('city'),432,157,88,ink);
 label(field('date')+'    ·    '+sky+'    '+field('temp')+'°C',432,244,35,ink);
 const art=artwork();
 if(art){
  const scale=Math.min(826/art.naturalWidth,600/art.naturalHeight);
  const w=art.naturalWidth*scale,h=art.naturalHeight*scale;
  if(art===sheets.get(cityKey())){
   const i=el('season').selectedIndex;
   g.save();g.filter=night?'brightness('+(1-night*.38)+')':'none';
   g.drawImage(art,i%2*768,Math.floor(i/2)*512,768,512,432-w/2,603-h/2,w,h);g.restore();
   animateShore(cityKey(),i,t,night)
  }else g.drawImage(art,432-w/2,603-h/2,w,h)
 }else{
 g.save();g.translate(0,5*Math.sin(t*tau/12));
 g.save();g.translate(432,705);g.scale(1,.51);g.shadowColor='#233f5666';g.shadowBlur=44;
 poly('#42678040',[0,-381],[385,0],[0,381],[-385,0]);g.restore();
 const ground=snow?'#e9f7ff':rain?'#96b397':'#bad77f';
 block(0,0,10,10,-53,40,'#79b9cd','#988370','#766254');
 block(0,0,10,5,-13,13,ground,'#c9b698','#b1a388');
 block(0,7.4,10,2.6,-13,13,ground,'#c9b698','#b1a388');
 block(0,5,10,2.4,-14,3,'#4eadca','#307891','#317b97');
 for(let i=0;i<38;i++){
  const x=(i*3.891+t*.5)%9.5,y=5.13+(i*1.31)%2.1;
  line('#d7ffff97',2,P(x,y,-10),P(x+.33,y,-10))
 }
 function tree(x,y,h){
  const [a,b]=P(x,y);line('#77624a',6,[a,b],[a,b-30]);
  for(let i=0;i<3;i++){
   const r=h*(.29-.04*i),top=b-h*(.63+.19*i);
   poly(i===0?'#186257':'#268471',[a-r,top+h*.47],[a,top],[a+r,top+h*.47]);
   if(snow)poly('#ffffff',[a-r*.76,top+h*.34],[a,top],[a+r*.76,top+h*.34],[a+4,top+h*.29],[a-5,top+h*.36])
  }
 }
 function house(x,y,w,d,h,c,roof,tower=false){
  block(x,y,w,d,0,h,'#f8ddbd',c,'#b5927c');
  const glass=rain||snow?'#ffdc84':'#75b5be';
  for(let j=0;j<Math.floor((h-12)/26);j++){
   for(let k=.32;k<w;k+=.52){
    const a=x+k;line('#634f47',10,P(a,y+d,h-12-j*26),P(a,y+d,h-27-j*26));
    line(glass,6,P(a,y+d,h-14-j*26),P(a,y+d,h-24-j*26))
   }
   for(let k=.3;k<d;k+=.55)line('#584e4d',7,P(x+w,y+k,h-12-j*26),P(x+w,y+k,h-26-j*26))
  }
  const A=P(x-.08,y-.08,h),B=P(x+w+.08,y-.08,h),C=P(x+w+.08,y+d+.08,h),D=P(x-.08,y+d+.08,h);
  if(tower){
   const tip=P(x+w/2,y+d/2,h+94);
   poly('#34666a',A,D,tip);poly('#204756',B,C,tip);poly('#438989',D,C,tip);
   line('#916132',3,tip,[tip[0],tip[1]-21]);dot(tip[0],tip[1]-21,6,'#ffcf54');
   const [a,b]=P(x+w/2,y+d,h-36);
   dot(a,b,21,ink);dot(a,b,17,white);line(ink,3,[a,b],[a-8,b-5]);line(ink,3,[a,b],[a,b-12])
  }else{
   const E=P(x,y+d/2,h+35),F=P(x+w,y+d/2,h+35);
   poly(roof,A,B,F,E);poly('#aa4935',B,C,F);poly(roof,D,C,F,E);
   if(snow)poly('#eef9ff',E,F,[C[0]-4,C[1]-7],[D[0]+5,D[1]-6]);
   block(x+.25,y+.27,.19,.19,h+15,26,'#65463a','#d57551','#954434')
  }
 }
 const place=cityKey()==='杭州'?'':cityInfo()?.[1];
 for(const x of (place?[.4,7.2,9.2]:[.4,2.6,5.5,7.2,9.2]))tree(x,.4,82);
 house(.7,1,1.8,1.5,87,'#ffd584','#d45c3c');
 if(!place)house(2.8,1,1.8,1.5,119,'#ffa188','#b94630');
 if(!place)house(5,1,1.8,1.5,91,'#faf0ce','#bf513b');
 house(7.1,1,1.7,1.5,87,'#ffc577','#e87847');
 tree(.5,3.3,91);house(1.1,3,2,1.55,72,'#fff2d6','#e37944');
 tree(3.5,4,69);
 if(place)landmark(place,snow);else house(4.15,3,1.45,1.5,169,'#f5ce96','',true);
 house(place?6.7:6,3,1.5,1.6,83,'#ffc7a3','#ce5231');tree(7.9,4.3,82);tree(8.7,3.4,98);
 const boat=(t/12*10+1.15)%10;
 if(boat<8.75){
  g.save();g.globalAlpha=clamp(Math.min(boat,8.75-boat)*2);
  block(boat,5.9,1.22,.52,-9,13,'#fff4d7','#d64d32','#a13c33');
  block(boat+.27,5.96,.56,.4,4,13,white,'#377793',ink);g.restore()
 }
 for(const y of [5,6.17,7.35])block(4.5,y,1,.2,-10,28,'#b69773','#af8056','#775842');
 block(4.4,4.8,1.2,2.85,14,6,'#e3be87','#976346','#725140');
 poly('#e3be87',P(4.4,7.45,20),P(5.6,7.45,20),P(5.6,8.23),P(4.4,8.23));
 for(const x of [4.4,5.6]){
  for(let k=0;k<8;k++)line(ink,3,P(x,4.8+k*.4,20),P(x,4.8+k*.4,34));
  line(ink,3,P(x,4.8,34),P(x,7.6,34))
 }
 for(const [x,y,h] of [[1,8,65],[2.1,8.9,78],[3.2,8.1,93],[6.6,8,92],[7.2,9,64],[8.2,8.4,110],[9,8,70],[9,9,55]])tree(x,y,h);
 g.restore();
 }
 if(snow||rain)for(let i=0;i<135;i++){
  const y=(i*79.3+t*(rain?320:80))%960,x=(i*293.3+864-t*72+12*Math.cos(i+t*tau/6))%864;
  if(y<269)continue;
  if(rain)line('#f6fcff91',2,[x,y],[x-5,y+20]);else dot(x,y,1.8+i%3,'#ffffffde')
 }
 label(field('note'),432,959,41,ink);label('天气示意   /   手动填写',432,1027,23,ink);
 seek.value=t;el('clock').textContent=t.toFixed(1)+' / 12s'
}
const presets=[
 ['小雨','15','想和你一起听西湖春雨'],
 ['晴天','29','想和你一起看曲院风荷'],
 ['晴天','18','想和你一起看西湖秋色'],
 ['飘雪','-2','想和你一起看西湖初雪']
];
const form=document.querySelector('form');
let previous=3,autoNote=presets[3][2];
const notes=new Map([
 ['杭州',presets.map(row=>row[2])],
 ['东京',['想和你在东京塔下看樱花','一起听东京的夏蝉','想和你去东京看红叶','东京塔下，等一场初雪']],
 ['巴黎',['想和你看塞纳河畔的春花','一起坐船吹吹塞纳河的风','想和你踩过巴黎的落叶','想和你看巴黎的第一场雪']]
]);
function syncSeason(event){
 const builtin=landscapes.has(cityKey())&&custom?.key!==cityKey();
 el('seasonRow').hidden=!builtin;
 el('seasonRow').style.display=builtin?'':'none';

 const change=event?.target===el('season');
 if(!change&&field('sky')==='飘雪')el('season').selectedIndex=3;
 const i=el('season').selectedIndex;
 const nextNote=notes.get(cityKey())?.[i]||'想和你一起去远方';
 if(field('note')===autoNote)el('note').value=nextNote;
 autoNote=nextNote;
 if(change)el('sky').value=presets[i][0];
 if(i!==previous){
  if(field('temp')===presets[previous][1])el('temp').value=presets[i][1];
  if(field('date')==='想象中的'+'春夏秋冬'[previous]+'天')el('date').value='想象中的'+field('season')+'天';
  previous=i;
 }
}
form.addEventListener('input',syncSeason,true);
form.addEventListener('reset',()=>queueMicrotask(()=>{previous=3;autoNote=presets[3][2];syncSeason()}));
mount('weather',['city','date','temp','note'],{});
function promptText(){
 ensureLandscape();
 const info=cityInfo(),place=info?.[1];
 el('removeArt').hidden=!custom;
 el('artStatus').textContent=custom?'已导入 · '+custom.key:'';
 el('scene').textContent=custom?.key===cityKey()?'当前场景 · 本地导入图':landscapes.has(cityKey())?(artwork()?'AI 插画 · '+cityKey()+field('season')+'景 · 地标示意':failed.has(cityKey())?'插画加载失败，暂时无法导出':'正在加载插画…'):place?'当前地标 · '+place+'（示意）':'当前场景 · 通用河畔小镇';
 for(const button of el('cities').children)button.setAttribute('aria-pressed',String(button.textContent===info?.[0]));
 el('feedback').textContent='';
 el('prompt').value=field('city')?'为「'+field('city')+'」绘制一座独立的等距微缩城市景观，'+(place?'突出'+place:'选当地最具辨识度的两处地标')+'，表现'+(landscapes.has(cityKey())?field('season')+'季':'')+field('sky')+'，保留当地建筑、街道与自然风貌。手工黏土质感，柔和日光，精细立体。横版 3:2，完整小岛居中，四周少量留白，透明背景 PNG。不要天空、文字、天气符号或边框。':'';
}
promptText();document.querySelector('form').addEventListener('input',promptText);
document.querySelector('form').addEventListener('reset',()=>queueMicrotask(promptText));
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(el('prompt').value);el('feedback').textContent='已复制'}catch{el('prompt').select();el('feedback').textContent='文字已选中，请手动复制。'}}


function ensureLandscape(){
 const city=cityKey(),key=landscapes.get(city);
 const waiting=!!key&&!artwork();
 el('save').disabled=importing||waiting;
 el('retry').hidden=!waiting||!failed.has(city);
 if(!waiting||pending.has(city)||failed.has(city))return;
 pending.add(city);
 const script=document.createElement('script');
 script.src='inputs/'+key+'.js';
 script.onerror=()=>finishLandscape(city,null);
 document.head.append(script)
}
function finishLandscape(city,image){
 pending.delete(city);
 if(image)sheets.set(city,image);else failed.add(city);
 if(city===cityKey()&&custom?.key!==city)refreshScene()
}
function loadLandscape(key,src){
 const city=[...landscapes.keys()].find(c=>landscapes.get(c)===key);
 if(!pending.has(city))return;
 const image=new Image();
 image.onload=()=>finishLandscape(city,image);
 image.onerror=()=>finishLandscape(city,null);
 image.src=src
}
el('retry').onclick=()=>{failed.delete(cityKey());refreshScene()};
