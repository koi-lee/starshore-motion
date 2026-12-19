function paint(t){
 const n=t<3.5?0:t<8.5?1:2,local=t-[0,3.5,8.5][n],u=1-(1-clamp(local/.79))**4;
 const c=field('color'),fg='#fffaf0',bg='#101817';
 g.fillStyle=bg;g.fillRect(0,0,864,1080);
 const glow=g.createRadialGradient(432,430,0,432,430,540);
 glow.addColorStop(0,c+'45');glow.addColorStop(1,c+'00');g.fillStyle=glow;g.fillRect(0,0,864,1080);
 text(field('brand'),432,90,41,fg);
 g.save();g.translate(432,433);g.rotate(.14*Math.sin(t*.8));
 const shift=clamp((t-3.1)/.86),exit=clamp((t-8.1)/.86);
 const phase=(1-Math.cos(Math.PI*shift))/2-(1-Math.cos(Math.PI*exit))/2;
 const grow=1-.025*phase-.13*exit;
 g.scale(grow,grow);g.rotate(phase*.63+exit*.8);
 for(let i=0;i<72;i++){
  g.rotate(tau/72);g.fillStyle=i%6?c+'70':fg;g.fillRect(-1,-256,2,i%6?9:21)
 }
 for(let i=0;i<3;i++){
  g.save();g.rotate(i*(1.05-.93*phase)+t*.16);g.scale(1,.39+.09*Math.sin(t+i));g.beginPath();g.arc(0,0,301,0,tau);g.strokeStyle=c+'a0';g.lineWidth=2;g.stroke();
  const a=t*(i+2)*.58+i*2;g.translate(301*Math.cos(a),301*Math.sin(a));g.scale(1,1/(.39+.09*Math.sin(t+i)));
  g.beginPath();g.arc(0,0,9+i*2,0,tau);g.fillStyle=fg;g.fill();g.restore()
 }
 const radius=151+48*phase+12*Math.sin(t*1.8)+22*(1-u);
 const orb=g.createRadialGradient(-55,-73,7,0,0,radius);
 orb.addColorStop(0,'#fff6df');orb.addColorStop(.46,c);orb.addColorStop(.94,'#15201f');orb.addColorStop(1,c);
 g.beginPath();g.arc(0,0,radius,0,tau);g.fillStyle=orb;g.fill();g.clip();
 for(let j=-20;j<=20;j++){g.beginPath();g.ellipse(0,j*10+5*Math.sin(t),180,36,-.48,0,tau);g.strokeStyle='#151d1a36';g.stroke()}
 g.restore();
 text('0'+(n+1)+'   /   03',432,784,24,fg,'monospace',400);
 g.save();g.globalAlpha=.12+.88*u;g.translate(0,42*(1-u));
 text(field(['hook','value','cta'][n]),432,875,68,fg);
 if(n===2)text(field('site'),432,967,33,fg,'system-ui',450);
 else for(let i=0;i<3;i++){
 g.fillStyle=i===n?fg:'#ffffff38';g.beginPath();g.roundRect(361+i*50,963,42,7,3);g.fill()
 }g.restore();
 g.fillStyle='#ffffff28';g.fillRect(58,1030,748,5);g.fillStyle=c;g.fillRect(58,1030,748*t/12,5);
 seek.value=t;el('clock').textContent=t.toFixed(1)+' / 12s'
}

mount('launch',['brand','hook','value','cta','site'],{hook:1.7,value:6,cta:10,site:10});
