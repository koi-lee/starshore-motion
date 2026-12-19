'use strict';
const paper=document.createElement('canvas'),ctx=paper.getContext('2d');
paper.width=720;paper.height=900;
let seed=51,cache='';
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
// Voronoi cells share a single torn edge, traversed in opposite directions.
const sites=Array.from({length:80},(_,i)=>[(i%8+.12+.76*rand())*90,(Math.floor(i/8)+.12+.76*rand())*90]);
const edges=new Map();
function tear(a,b){
 if(a[0]>b[0]+.0001 || (Math.abs(a[0]-b[0])<.0001&&a[1]>b[1]))return tear(b,a).reverse();
 const key=[...a,...b].map(n=>Math.round(n*100)).join(',');
 if(!edges.has(key)){
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  const outer=(Math.abs(dx)<.001&&(a[0]<.001||a[0]>719.999))||(Math.abs(dy)<.001&&(a[1]<.001||a[1]>899.999));
  const n=Math.max(1,Math.floor(len/2.4)),points=[];
  for(let i=0;i<=n;i++){
   const u=i/n,w=outer?0:(rand()-.5)*Math.min(.09,5/len)*Math.sin(Math.PI*u);
   points.push([a[0]+dx*u-dy*w,a[1]+dy*u+dx*w])
  }
  edges.set(key,points)
 }
 return edges.get(key).slice()
}
function cell([x,y]){
 let poly=[[0,0],[720,0],[720,900],[0,900]];
 for(const [u,v] of sites){
  const side=([a,b])=>(a-(x+u)/2)*(u-x)+(b-(y+v)/2)*(v-y);
  const next=[];
  poly.forEach((p,i)=>{
   const q=poly[(i+1)%poly.length],a=side(p),b=side(q);
   if(a<=0)next.push(p);
   if((a>0)!==(b>0))next.push(p.map((n,k)=>n+(q[k]-n)*a/(a-b)))
  });
  poly=next
 }
 const path=new Path2D();
 poly.forEach((p,i)=>tear(p,poly[(i+1)%poly.length]).forEach(([px,py])=>path.lineTo(px-x,py-y)));
 path.closePath();
 const depth=rand(),phase=rand()*tau;
 const delay=y>115&&y<345?2.8+1.4*x/720:Math.hypot(x-395,y-520)/185;
 return {path,x:x-360,y:y-450,depth,phase,r:110+rand()*490,turn:(rand()-.5)*7,
   axis:rand()*.9-.45,flip:(rand()>.5?1:-1)*(.8+rand()*1.7),delay:delay+.48*rand()}
}
const pieces=sites.map(cell);
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const dust=Array.from({length:110},()=>[rand()*864,rand()*1080,rand()*tau]);
const grain=Array.from({length:36000},()=>[rand()*720,rand()*900,rand()]);
const cover=document.createElement('canvas');
cover.width=720;cover.height=900;
function drawCover(){
 const c=cover.getContext('2d');
 c.fillStyle='#fff0cf';c.fillRect(0,0,720,900);
 c.save();c.lineWidth=21;
 for(let i=-920;i<780;i+=40){
  c.strokeStyle=i%80?'#c34d35':'#225870';c.beginPath();c.moveTo(i,0);c.lineTo(i+900,900);c.stroke()
 }
 c.fillStyle='#f8e9c8';c.fillRect(17,17,686,866);
 c.beginPath();c.moveTo(17,17);c.lineTo(703,17);c.lineTo(360,237);c.closePath();
 c.shadowColor='#69330d55';c.shadowBlur=12;c.shadowOffsetY=6;
 c.fillStyle='#fff4da';c.fill();c.restore();
 c.save();c.translate(360,222);c.rotate(-.16);
 for(const [radius,ink] of [[65,'#972e23'],[61,'#dd4931'],[51,'#a93423'],[48,'#c93f2e']]){
  c.fillStyle=ink;c.beginPath();c.arc(0,0,radius,0,tau);c.fill()
 }
 c.fillStyle='#ffe5aa';c.beginPath();c.moveTo(-33,-12);c.lineTo(33,-22);c.lineTo(-3,29);c.lineTo(-7,4);c.fill();
 c.strokeStyle='#b43a26';c.lineWidth=3;c.beginPath();c.moveTo(-7,4);c.lineTo(33,-22);c.stroke();c.restore();
 c.textAlign='center';c.fillStyle='#b04a31';c.font='bold 24px system-ui';c.fillText('A I R   M A I L     /     海 上 来 信',360,385);
 c.fillStyle='#142f42';c.font='bold 80px system-ui';c.fillText(field('to'),360,510,602);
 c.fillStyle='#17465b';c.fillRect(72,561,576,2);
 c.font='32px system-ui';c.fillText(field('who'),360,635,555);
 for(let j=0;j<4;j++){
  c.beginPath();c.strokeStyle='#427985';c.lineWidth=4;
  for(let x=215;x<=505;x++)c.lineTo(x,748+j*15+8*Math.sin(x/21));
  c.stroke()
 }
 for(const [x,y,b] of grain){c.fillStyle=b>.5?'#20190714':'#fff6d91f';c.fillRect(x,y,1.6,1.6)}
}

function design(){
 const key=JSON.stringify(['to','line','end','who'].map(field));
 if(key===cache)return;
 cache=key;drawCover();
 const c=ctx;
 c.fillStyle='#fff1d1';c.fillRect(0,0,720,900);
 c.fillStyle='#ff5935';c.beginPath();c.arc(494,462,159,0,tau);c.fill();
 for(let i=0;i<6;i++){
  c.fillStyle=['#8fc5bb','#58acae','#208597','#11617b','#103e5a','#102d46'][i];
  c.beginPath();c.moveTo(0,900);
  for(let x=0;x<=720;x+=2)c.lineTo(x,493+i*59+Math.sin(x/112+i*.8)*39+Math.sin(x/48+i)*11);
  c.lineTo(720,900);c.fill()
 }
 c.fillStyle='#102d46';c.beginPath();c.moveTo(193,556);c.lineTo(312,556);c.lineTo(288,574);c.lineTo(215,574);c.fill();
 c.beginPath();c.moveTo(256,546);c.lineTo(256,402);c.lineTo(176,546);c.fill();
 c.fillStyle='#fff5db';c.beginPath();c.moveTo(265,546);c.lineTo(265,436);c.lineTo(324,546);c.fill();
 function type(s,x,y,size,max,ink='#102d46',weight=700){
  c.fillStyle=ink;c.font=weight+' '+size+'px system-ui';c.fillText(s,x,y,max)
 }
 type(field('to'),48,74,28,390);type('AIR MAIL',526,72,25,145,'#d64224');
 c.fillStyle='#102d46';c.fillRect(48,100,624,2);
 type(field('line'),42,205,78,630);type(field('end'),42,297,78,630);
 type(field('who'),48,845,31,450,'#fff1d1');type('海 上 来 信',509,843,25,162,'#fff1d1');
 c.save();c.strokeStyle='#183e5190';c.lineWidth=2;
 for(let j=0;j<3;j++){
  c.beginPath();c.moveTo(95+j*47,392-j*14);c.quadraticCurveTo(107+j*47,388-j*14,113+j*47,397-j*14);
  c.quadraticCurveTo(118+j*47,388-j*14,131+j*47,385-j*14);c.stroke()
 }
 c.restore();
 for(const [x,y,b] of grain){c.fillStyle=b>.5?'#20190714':'#fff6d91f';c.fillRect(x,y,1.6,1.6)}
}
function paint(t){
 design();
 const loop=t*tau/12,light=g.createRadialGradient(340,350,10,432,540,740);
 light.addColorStop(0,'#255465');light.addColorStop(1,'#071925');
 g.fillStyle=light;g.fillRect(0,0,864,1080);
 for(const [x,y,a] of dust){
  g.fillStyle='rgba(255,231,178,'+(.16+.1*Math.cos(loop+a))+')';
  g.fillRect(x+21*Math.cos(loop+a),y+38*Math.sin(loop+a),2.1,2.1)
 }
 g.save();g.translate(432,540);
 const hold=ease((t-7.25)/.18);
 const sealed=1-ease((t-.54)/.13);
 g.rotate(-.078*(1-ease(t/2.6)));
 g.translate(0,-14*Math.sin(t*2)*(1-ease(t/2)));
 if(sealed===1){g.drawImage(cover,-360,-450)}
 const zoom=0.93+.084*ease(t/2)+.041*ease((t-7)/5);
 g.scale(zoom,zoom);
 const moving=pieces.map(p=>{
  const depart=.69+(p.x+360)/860+.22*p.depth;
  const flying=ease((t-depart)/(1.04+.38*p.depth));
  const f=flying*(1-ease((t-2.48-.55*p.delay)/2.16));
  return {p,f,z:f*(.1+p.depth)}
 }).sort((a,b)=>a.z-b.z);
 if(hold<1&&sealed<1)for(const {p,f,z} of moving){
  const {x,y,r,path,turn,phase,axis,flip}=p;
  const angle=phase+.83*Math.sin(loop)+.55*loop*(1-t/12)+f*.8;
  const lift=Math.sin(f*Math.PI);
  const dx=x*(1-f)+f*r*Math.cos(angle)+lift*55*Math.sin(phase);
  const dy=y*(1-f)+f*r*1.13*Math.sin(angle)-lift*86;
  const tilt=Math.PI*(1-ease((t-1.32-p.depth*.72)/2.35))+f*(flip*.68+.45*Math.sin(loop*3+phase))+.36*lift;
  const scale=1+f*(p.depth-.45)*.93+.18*lift;
  const face=Math.cos(tilt);
  g.save();g.translate(dx,dy);
  g.rotate(turn*f+f*.47*Math.cos(phase+2*loop)+axis);
  g.scale(scale*Math.abs(face),scale);g.rotate(-axis);
  if(f>.005){
   g.shadowColor='rgba(0,8,22,.42)';g.shadowBlur=2+z*13;g.shadowOffsetX=6*z;g.shadowOffsetY=11*z;
   g.fillStyle='#decca9';g.fill(path);g.shadowColor='transparent';
   g.strokeStyle='#fff4dc';g.lineWidth=1+f*1.8;g.stroke(path)
  }
  // Bleed the original print across subpixel cracks only as pieces settle.
  if(f<.018){
   g.save();g.translate(-360-x,-450-y);
   g.beginPath();g.rect(0,0,720,900);g.clip();
   g.strokeStyle=g.createPattern(face<0?cover:paper,'no-repeat');
   g.lineWidth=2.6;g.globalAlpha=1-ease(f/.018);
   const edge=new Path2D();
   edge.addPath(path,new DOMMatrix().translate(360+x,450+y));
   g.stroke(edge);g.restore()
  }
  g.clip(path);
  g.drawImage(face<0?cover:paper,-x-360,-y-450);
  if(f>.001){
   const shade=g.createLinearGradient(-70,-45,65,35);
   shade.addColorStop(0,'rgba(255,246,205,'+(.29*f)+')');
   shade.addColorStop(.54,'rgba(38,38,51,'+(.28*f*(1-face))+')');
   shade.addColorStop(1,'rgba(5,25,43,'+(.38*f)+')');
   g.fillStyle=shade;g.fillRect(-175,-175,350,350)
  }
  g.restore()
 }
 if(sealed>0&&sealed<1){g.globalAlpha=sealed;g.drawImage(cover,-360,-450)}
 if(hold>0){g.globalAlpha=hold;g.drawImage(paper,-360,-450)}
 g.restore();seek.value=t;el('clock').textContent=t.toFixed(1)+' / 12s'
}
mount('starshore-letter',['to','line','end','who'],{to:10,line:10,end:10,who:10})
