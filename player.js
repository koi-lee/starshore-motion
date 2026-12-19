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
function stop(){cancelAnimationFrame(raf);playing=false;el('play').textContent='播放'}
function run(t,done){
 stop();restart=false;playing=true;el('play').textContent='暂停';const a=performance.now();
 function frame(now){const s=Math.min(12,t+(now-a)/1000);paint(s);if(s<12)raf=requestAnimationFrame(frame);else{stop();done?.()}}
 raf=requestAnimationFrame(frame)
}
el('play').onclick=()=>playing?stop():run(restart||+seek.value>=12?0:+seek.value);
seek.oninput=()=>{stop();restart=false;paint(+seek.value)};
function clearLink(){if(down){URL.revokeObjectURL(down);down=null;el('msg').textContent='内容已更改，请重新导出。'}}
document.querySelector('form').oninput=e=>{stop();restart=true;el('play').textContent='从头播放';clearLink();paint(cues[e.target.id]??+seek.value)};
el('reset').onclick=()=>{if(confirm('清除当前修改并恢复示例？')){HTMLFormElement.prototype.reset.call(document.querySelector('form'));stop();clearLink();paint(10);restart=true;el('play').textContent='从头播放'}};
function lock(on){recording=on;document.querySelectorAll('button,input,select').forEach(e=>e.disabled=on)}
el('save').onclick=async()=>{
 const msg=el('msg');stop();clearLink();
 for(const id of fields)if(!field(id)||!el(id).validity.valid){msg.textContent='请检查空白字段与数字范围。';el(id).focus();return}
 lock(true);
 try{down=await exportFrames(canvas,paint,12,msg,name)}finally{lock(false);paint(10);restart=true;el('play').textContent='从头播放'}
};
paint(10);restart=true;el('play').textContent='从头播放'
}
