'use strict';
const el=id=>document.getElementById(id),canvas=document.querySelector('canvas'),g=canvas.getContext('2d');
const seek=el('seek'),tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x));
const field=id=>el(id).value.trim();
function text(s,x,y,size,col,font='system-ui',weight=650){
 g.font=weight+' '+size+'px '+font;g.fillStyle=col;g.textBaseline='middle';g.textAlign='center';
 g.fillText(s,x,y,770)
}
function mount(name,fields,cues){
let restart=true,raf,playing=false,down,recording=false;
const track=el('track'),music=el('music');
function syncLabel(){el('save').textContent=music.checked?'导出带声 WebM ↓':'导出无声 WebM ↓'}
function stop(){cancelAnimationFrame(raf);track.pause();playing=false;el('play').textContent='播放'}
function run(t){
 stop();restart=false;playing=true;el('play').textContent='暂停';
 const start=performance.now(),audible=music.checked;
 if(audible){
  track.currentTime=t;
  track.play().catch(err=>{
   if(err.name==='AbortError')return;
   stop();el('msg').textContent='试听未能开始，请检查 sea.ogg 或取消配乐后播放。'
  })
 }
 function frame(now){
  if(!playing)return;
  const s=audible?(track.ended?12:track.currentTime):Math.min(12,t+(now-start)/1000);
  paint(s);if(s<12)raf=requestAnimationFrame(frame);else stop()
 }
 raf=requestAnimationFrame(frame)
}
el('play').onclick=()=>playing?stop():run(restart||+seek.value>=12?0:+seek.value);
seek.oninput=()=>{stop();restart=false;paint(+seek.value)};
const video=el('viewer').querySelector('video');
el('review').onclick=()=>{
 if(!down)return;
 stop();video.src=down.url;el('viewer').showModal();
 video.play().catch(()=>{});
};
el('viewer').onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
el('closeVideo').onclick=()=>el('viewer').close();
const manualShare='在下载列表找到 WebM 文件，手动发送给朋友。';
function showResult(){
 el('result').hidden=false;
 let supported=false;
 try{supported=!!navigator.share && !!navigator.canShare?.({files:[down.file]})}catch{}
 el('share').hidden=!supported;
 el('shareNote').textContent=supported?'先查看成片，确认署名和寄语适合分享。':manualShare;
}
el('share').onclick=async()=>{
 const current=down;
 if(!current)return;
 try{
  await navigator.share({files:[current.file]});
  if(current===down)el('shareNote').textContent='请在目标应用确认是否已发送。';
 }catch(err){
  if(current===down)el('shareNote').textContent=err.name==='AbortError'?'已取消分享。':manualShare;
 }
};
function clearLink(){if(down){el('result').hidden=true;URL.revokeObjectURL(down.url);down=null;el('msg').textContent='内容已更改，请重新导出。'}}
document.querySelector('form').oninput=e=>{
 syncLabel();

 stop();restart=true;el('play').textContent='从头播放';clearLink();paint(cues[e.target.id]??+seek.value)};
el('reset').onclick=()=>{if(confirm('清除当前修改并恢复示例？')){HTMLFormElement.prototype.reset.call(document.querySelector('form'));syncLabel();stop();clearLink();paint(name==='launch'?6:10);restart=true;el('play').textContent='从头播放'}};
function lock(on){recording=on;document.querySelectorAll('button,input,select').forEach(e=>e.disabled=on)}
el('save').onclick=async()=>{
 const msg=el('msg');stop();clearLink();
 for(const id of fields)if(!field(id)||!el(id).validity.valid){msg.textContent='请检查空白字段与数字范围。';if(el('more')?.contains(el(id)))el('more').open=true;el(id).focus();return}
 lock(true);
 try{down=await exportFrames(canvas,paint,12,msg,name,music.checked);if(down){showResult()}}finally{lock(false);paint(name==='launch'?6:10);restart=true;el('play').textContent='从头播放'}
};
paint(name==='launch'?6:10);restart=true;el('play').textContent='从头播放'
}
