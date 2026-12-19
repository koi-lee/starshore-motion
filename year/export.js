'use strict';
// Video keyframes start clusters. Opus uses 20 ms packets with 312 samples of pre-skip.
function packWebm(frames,width,height,seconds,sound){
 const bytes=(x,n)=>Uint8Array.from({length:n},(_,i)=>Math.floor(x/256**(n-i-1))&255);
 function tag(id,...parts){
  const body=new Blob(parts);
  if(body.size>=0xfffffff)throw Error('WebM too large');
  return new Blob([bytes(id,Math.ceil(Math.log2(id+1)/8)),bytes(0x10000000+body.size,4),body])
 }
 const num=(id,x)=>tag(id,bytes(x,x<256?1:4));
 const header=tag(0x1a45dfa3,num(0x4286,1),num(0x42f7,1),num(0x42f2,4),num(0x42f3,8),tag(0x4282,'webm'),num(0x4287,2),num(0x4285,2));
 const duration=new DataView(new ArrayBuffer(8));duration.setFloat64(0,seconds*1000);
 const info=tag(0x1549a966,num(0x2ad7b1,1000000),tag(0x4d80,'Starshore Motion'),tag(0x5741,'Starshore Motion'),tag(0x4489,duration));
 const decode=str=>Uint8Array.from(atob(str),c=>c.charCodeAt(0));
 const rate=new DataView(new ArrayBuffer(8));rate.setFloat64(0,48000);
 const audio=sound?tag(0xae,num(0xd7,2),num(0x73c5,2),num(0x83,2),
  tag(0x86,'A_OPUS'),tag(0x63a2,decode(opus[0])),num(0x56aa,6500000),
  num(0x56bb,80000000),tag(0xe1,tag(0xb5,rate),num(0x9f,2))):new Blob();
 let packet=0;
 const tracks=tag(0x1654ae6b,tag(0xae,num(0xd7,1),num(0x73c5,1),num(0x83,1),tag(0x86,'V_VP8'),num(0x23e383,33333333),tag(0xe0,num(0xb0,width),num(0xba,height))),audio);
 const clusters=[],cues=[];
 let offset=info.size+tracks.size;
 for(let i=0;i<frames.length;){
  const start=frames[i].ms,blocks=[];
  if(!frames[i].key)throw Error('Missing keyframe');
  do{
   const {ms,key,data}=frames[i++];
   blocks.push(tag(0xa3,bytes(129,1),bytes(ms-start,2),bytes(key?128:0,1),data))
  }while(i<frames.length&&!frames[i].key);
  const end=frames[i]?.ms??Infinity;
  const interleaved=[];
  if(sound){
   let j=i-blocks.length;
   while(packet<opus.length-1 && packet*20<end){
    const ms=packet*20;
    while(j<i && frames[j].ms<=ms)interleaved.push(blocks[j++-(i-blocks.length)]);
    const data=decode(opus[++packet]);
    const last=packet===opus.length-1;
    const block=tag(last?0xa1:0xa3,bytes(130,1),bytes(ms-start,2),bytes(last?0:128,1),data);
    // Drop the padded 648 samples in the final packet.
    interleaved.push(last?tag(0xa0,block,num(0x75a2,13500000)):block)
   }
   interleaved.push(...blocks.slice(j-(i-blocks.length)))
  }
  const cluster=tag(0x1f43b675,num(0xe7,start),...(sound?interleaved:blocks));
  cues.push(tag(0xbb,num(0xb3,start),tag(0xb7,num(0xf7,1),num(0xf1,offset))));
  clusters.push(cluster);offset+=cluster.size
 }
 return new Blob([header,tag(0x18538067,info,tracks,...clusters,tag(0x1c53bb6b,...cues))],{type:'video/webm'})
}

async function exportFrames(canvas,draw,seconds,msg,name,sound){
 const {width,height}=canvas,frames=[],count=seconds*30;
 const stamp=i=>Math.round(i*1000000/30);
 let failure,encoder,hidden=document.hidden;
 const check=()=>{hidden ||= document.hidden};
 document.addEventListener('visibilitychange',check);
 try{
  msg.textContent=tr('准备逐帧导出…','Preparing export…');
  await document.fonts.ready;
  encoder=new VideoEncoder({error:e=>failure=e,output:chunk=>{
   const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);
   frames.push({ms:Math.round(chunk.timestamp/1000),key:chunk.type==='key',data})
  }});
  encoder.configure({codec:'vp8',width,height,framerate:30,bitrate:5500000,latencyMode:'quality'});
  for(let i=0;i<count;i++){
   if(failure||hidden)throw failure||Error('Interrupted');
   draw(i/30);
   const frame=new VideoFrame(canvas,{timestamp:stamp(i),duration:stamp(i+1)-stamp(i)});
   try{encoder.encode(frame,{keyFrame:i%30===0})}finally{frame.close()}
   if(i%10===0)msg.textContent=tr('正在导出 ','Exporting ')+Math.floor(i*100/count)+tr('% · 请保持前台','% · Keep this tab visible');
   while(!failure&&!hidden&&encoder.encodeQueueSize>5)await new Promise(resolve=>setTimeout(resolve,4))
  }
  await encoder.flush();
  if(hidden||failure||frames.length!==count||frames.some((f,i)=>f.ms!==Math.round(i*1000/30)))throw failure||Error('Incomplete export');
  const a=document.createElement('a');
  const file=new File([packWebm(frames,width,height,seconds,sound)],name+'.webm',{type:'video/webm'});
  a.href=URL.createObjectURL(file);
  a.download=name+'.webm';a.textContent=tr('再次下载','Download again');msg.replaceChildren(tr('导出完成。','Export complete. '),a);a.click();
  return {url:a.href,file}
 }catch(e){
  console.error(e);
  msg.textContent=hidden?tr('导出中断，请保持前台重试。','Keep this tab visible and try again.'):tr('逐帧导出失败，请使用支持 VP8 编码的新版桌面 Chrome 重试。','Export failed. Try a recent desktop Chrome with VP8 support.')
 }finally{
  document.removeEventListener('visibilitychange',check);
  if(encoder&&encoder.state!=='closed')encoder.close()
 }
}
