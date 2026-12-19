'use strict';
function paint(t){
 const ink='#172137',paper='#fff3d9',blue=field('color'),red='#fa5b38',gold='#ffbf31';
 const days=el('days').validity.valid?Number(field('days')):0;
 const level=clamp((t-.85)/7.15);
 const shown=Math.round(days*(1-(1-level)**1.45));
 function box(x,y,w,h,r,fill){g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function star(x,y,r,col,rot){
  g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=col;g.beginPath();
  for(let j=0;j<8;j++){const a=j*tau/8,d=j%2?r*.29:r;g.lineTo(Math.cos(a)*d,Math.sin(a)*d)}
  g.fill();g.restore()
 }
 g.fillStyle=paper;g.fillRect(0,0,864,1080);
 box(46,54,772,3,0,ink);
 text(field('brand'),432,106,34,ink);
 const finish=clamp((t-8)/.65);
 text(finish>.5?'累计阅读':field('hook'),432,211,55,ink);
 g.save();g.translate(432,360);const scale=1+.06*Math.sin(Math.PI*finish);g.scale(scale,scale);
 const digits=String(shown);const size=digits.length>3?165:210;
 g.font='900 '+size+'px Arial';const width=g.measureText(digits).width;
 text(digits,-40,0,size,blue,'Arial',900);text('天',width/2+9,37,64,ink);
 g.restore();
 for(let i=0;i<10;i++)star(i%2?735+28*Math.sin(i):120+30*Math.cos(i),260+i*62,13+i%3*10,i%3===0?red:blue,t*.5+i);
 box(124,874,616,13,7,ink);
 for(let j=0;j<7;j++){
  const d=t-.24-j*1.1;
  if(d<0)continue;
  const v=clamp(d/.72),flight=1-v*v,bounce=d<.72?0:Math.abs(Math.sin((d-.72)*13))*Math.exp(-7*(d-.72));
  const w=[512,446,482,406,450,396,360][j],h=49;
  const color=[blue,red,gold,ink,'#269985',blue,red][j];
  g.save();g.globalAlpha=clamp(v*4);g.translate(432+Math.sin(j*4)*27+(j%2?1:-1)*flight*430,849-j*51-flight*240-bounce*37);
  g.rotate((j%2?1:-1)*(.36*flight+.04*bounce));
  box(-w/2,-h/2,w,h,12,color);
  if(j%2===0){
   box(-w/2+18,-15,w-16,30,8,'#fffbec');
   for(let k=0;k<3;k++)box(-w/2+36,-9+k*8,w-36,2,1,'#dfcfae');
   box(w/2-93,-15,25,49,1,j===0?red:blue);
  }else{
   for(let x of [-w/2+22,-w/2+32,w/2-32,w/2-22])box(x,-22,3,44,0,paper);
   star(0,0,17,paper,t*.25)
  }
  g.restore()
 }
 for(let j=0;j<38;j++){
  const dt=t-7.73-(j%7)*.07;if(dt<0)continue;
  g.save();g.translate(432+Math.sin(j*12.5)*dt*350,600-(350+j%9*44)*dt+270*dt*dt);g.rotate(dt*6+j);
  box(-5,-10,10,20,1,[blue,gold,red][j%3]);g.restore()
 }
 text(t>8.5?field('cta'):field('period'),432,967,42,ink);
 box(46,1021,772,3,0,ink);seek.value=t;el('clock').textContent=t.toFixed(1)+' / 12s'
}
mount('starshore-motion-reading',['brand','hook','days','cta','period'],{hook:1.7,days:10,cta:10,period:6});
