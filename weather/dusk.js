// Coordinates in the 432 × 275 landscape viewport, excluding the postcard text.
const shores=new Map([
 ['杭州',{pools:[[151,207,40,16],[307,202,43,15],[225,246,62,7]],route:[122,175,213],lights:[[131,62],[175,165],[227,217]]}],
 ['东京',{pools:[[163,211,22,12],[217,224,37,12],[270,221,21,7]],lights:[[124,79],[94,199],[301,150],[235,178],[354,182]]}],
 ['巴黎',{pools:[[246,207,49,13],[263,232,36,9]],route:[215,281,216],lights:[[128,93],[148,151],[189,150],[270,137],[298,140],[351,151]]}]
]);
function dusk(t){
 const u=clamp(Math.min((t-3)/4,(12-t)/2),0,1);
 return u*u*(3-2*u)
}
function animateShore(city,season,t,n){
 const {pools,route,lights}=shores.get(city);
 g.save();g.translate(0,328);g.scale(2,2);
 function glow(x,y,r,k){
  const halo=g.createRadialGradient(x,y,0,x,y,r);
  halo.addColorStop(0,'#fff6b4');halo.addColorStop(.25,'#ffad39ab');halo.addColorStop(1,'#ff842000');
  g.globalAlpha=k;dot(x,y,r,halo);g.globalAlpha=1
 }
 for(const [x,y] of lights)glow(x,y,17,n*.85);
 for(const [x,y,w,h] of pools){
  for(let i=0;i<22;i++){
   const a=t*tau/3+i*7.7;
   const px=x+w*.8*Math.sin(i*31.7)+2*Math.cos(a),py=y+h*.7*Math.cos(i*19.4)+Math.sin(a);
   g.globalAlpha=.12+.38*(1+Math.sin(a))/2;
   line(i%3?'#dcfaff':'#ffca78',.8,[px-3,py],[px+3+2*Math.sin(a),py])
  }
  for(let i=0;i<2;i++){
   const f=(t/2+i*.5)%1;
   g.globalAlpha=.55*(1-f);g.strokeStyle='#fcf7dd';g.lineWidth=.8;
   g.beginPath();g.ellipse(x+i*8-4,y,w*.52*f,h*.55*f,0,0,tau);g.stroke()
  }
  g.globalAlpha=1
 }
 if(route){
  const [start,end,y]=route;
  const x=start+(end-start)*t/12;
  g.save();g.translate(x,y+Math.sin(t*tau/3)*1.2);
  g.globalAlpha=Math.min(1,t,12-t);
  for(const d of [-1,1])line('#ffffdfb0',.8,[-9,0],[-20,d*3]);
  poly('#402622',[-13,-4],[13,-4],[9,0],[-9,0]);
  g.fillStyle='#df883d';g.fillRect(-7,-10,13,6);
  for(let i=-6;i<6;i+=4){g.fillStyle='#fff5bc';g.fillRect(i,-9,3,4)}
  poly('#253744',[-10,-10],[-6,-13],[6,-13],[9,-10]);
  for(let i=0;i<4;i++)line('#ffb448a0',1,[-5+i,2+i*1.4],[5-i,2+i*1.4]);
  glow(0,-7,9,n*.8*g.globalAlpha);g.restore()
 }
 if(season===2||season===0){
  for(let i=0;i<24;i++){
   const u=(i*.618+t/6)%1,a=i+t*tau/3;
   g.save();g.translate(42+(i*79)%328+18*Math.sin(a),65+(i*23)%44+143*u);
   g.rotate(a);g.scale(1,.25+.75*Math.abs(Math.sin(a*2)));
   g.globalAlpha=Math.sin(Math.PI*u);
   poly(season===0?'#ffe1ee':i%2?'#ffcc49':'#fd6320',[-5,0],[0,-2.5],[5,0],[0,2.5]);g.restore()
  }
 }
 g.restore()
}
