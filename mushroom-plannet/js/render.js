(function(){
const G=window.G,cv=document.getElementById('c'),ctx=cv.getContext('2d'),TAU=6.2832;
let w,h,dpr;const V={x:0,y:0};
G.resize=()=>{dpr=Math.min(devicePixelRatio||1,2);w=cv.width=innerWidth*dpr;h=cv.height=innerHeight*dpr};
addEventListener('resize',G.resize);G.resize();
const T=512,tile=document.createElement('canvas');tile.width=tile.height=T;
{const c=tile.getContext('2d');c.fillStyle='#06100d';c.fillRect(0,0,T,T);c.lineCap='round';c.shadowColor='#2cffc0';c.shadowBlur=8;
 for(let i=0;i<50;i++){let x=Math.random()*T,y=Math.random()*T,a=Math.random()*TAU,wd=2;
  for(let s=0;s<20;s++){const nx=x+Math.cos(a)*14,ny=y+Math.sin(a)*14,na=a+(Math.random()-.5)*.9;
   c.strokeStyle='rgba(60,255,190,'+(.15+.3*Math.random())+')';c.lineWidth=wd;
   for(const ox of[-T,0,T])for(const oy of[-T,0,T]){c.beginPath();c.moveTo(x+ox,y+oy);c.quadraticCurveTo(x+ox+Math.cos(a)*9,y+oy+Math.sin(a)*9,nx+ox,ny+oy);c.stroke()}
   x=nx;y=ny;a=na;wd*=.95}}}
const amb=[];for(let i=0;i<70;i++)amb.push({x:Math.random()*G.W,y:Math.random()*G.W,v:5+Math.random()*10,r:Math.random()*6});
const P=(x,y)=>[G.cam.x+G.wd(G.cam.x,x),G.cam.y+G.wd(G.cam.y,y)];
const glow=(x,y,r,col,a)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=1};
function cap(x,y,rx,ry,hue,t){
 ctx.save();ctx.translate(x,y);
 ctx.globalCompositeOperation='lighter';glow(0,0,rx*2.2,`hsla(${hue},100%,60%,.6)`,.5+.2*Math.sin(t*2));ctx.globalCompositeOperation='source-over';
 const g=ctx.createRadialGradient(0,-ry*.2,rx*.1,0,0,rx);g.addColorStop(0,`hsl(${hue},90%,70%)`);g.addColorStop(.7,`hsl(${hue},70%,40%)`);g.addColorStop(1,`hsl(${hue+30},60%,18%)`);
 ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,TAU);ctx.fill();
 ctx.strokeStyle=`hsla(${hue},100%,85%,.35)`;ctx.lineWidth=rx*.012+.4;
 for(let i=0;i<28;i++){const a=i/28*TAU;ctx.beginPath();ctx.moveTo(Math.cos(a)*rx*.3,Math.sin(a)*ry*.3);ctx.lineTo(Math.cos(a)*rx*.95,Math.sin(a)*ry*.95);ctx.stroke()}
 ctx.fillStyle='rgba(255,255,255,.55)';
 for(let i=0;i<7;i++){const a=i*2.4;ctx.beginPath();ctx.ellipse(Math.cos(a)*rx*(.3+.08*i),Math.sin(a)*ry*(.3+.08*i),rx*.07,ry*.06,a,0,TAU);ctx.fill()}
 ctx.restore();
}
function vein(v,t){
 const p=P(v.x,v.y),d=[G.wd(v.x,G.sh.x),G.wd(v.y,G.sh.y)],L=Math.hypot(d[0],d[1])||1,k=Math.sin(v.r*9)*L*.18;
 const mx=p[0]+d[0]/2-d[1]/L*k,my=p[1]+d[1]/2+d[0]/L*k;
 ctx.lineCap='round';ctx.setLineDash([]);ctx.strokeStyle='rgba(40,200,150,.22)';ctx.lineWidth=4;
 ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.quadraticCurveTo(mx,my,p[0]+d[0],p[1]+d[1]);ctx.stroke();
 ctx.globalCompositeOperation='lighter';ctx.setLineDash([8,18]);ctx.lineDashOffset=-t*40-v.r*50;ctx.strokeStyle='rgba(150,255,225,.9)';ctx.lineWidth=1.6;ctx.stroke();
 ctx.setLineDash([]);ctx.globalCompositeOperation='source-over';
 cap(p[0],p[1],8,6,v.bone?200:160,t);
 if(v.bone){ctx.strokeStyle='rgba(235,240,225,.8)';ctx.lineWidth=.8;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.arc(p[0]+i*3,p[1],5,.3,2.8);ctx.stroke()}}
}
function ant(e){
 const c=`hsl(${e.hue},50%,${e.team===0?32:22}%)`;
 ctx.strokeStyle=c;ctx.lineWidth=.5;ctx.lineCap='round';
 for(let i=0;i<3;i++)for(const sy of[-1,1]){const k=Math.sin(e.ph+i*2+(sy>0?3:0))*1.2;ctx.beginPath();ctx.moveTo(-.5+i*1.5,0);ctx.quadraticCurveTo(-.5+i*1.5+k,sy*3,-1.5+i*2+k,sy*5);ctx.stroke()}
 ctx.fillStyle=c;
 for(const[x,rx,ry]of[[-3.5,2.6,1.9],[-.5,1.5,1.1],[2.6,1.4,1.2]]){ctx.beginPath();ctx.ellipse(x,0,rx,ry,0,0,TAU);ctx.fill()}
 ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.ellipse(-3.8,-.7,1.6,.6,0,0,TAU);ctx.fill();
 ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(3.6,.5);ctx.quadraticCurveTo(5,2,6,1.4);ctx.moveTo(3.6,-.5);ctx.quadraticCurveTo(5,-2,6,-1.4);ctx.stroke();
}
function beetle(e){
 const c=`hsl(${e.hue},40%,${e.team===0?26:18}%)`;
 ctx.strokeStyle=c;ctx.lineWidth=.9;ctx.lineCap='round';
 for(let i=0;i<3;i++)for(const sy of[-1,1]){const k=Math.sin(e.ph+i*2.1+(sy>0?3:0))*1.8;ctx.beginPath();ctx.moveTo(-2+i*3.5,sy*4);ctx.quadraticCurveTo(-2+i*3.5+k,sy*8,-3+i*4+k,sy*11);ctx.stroke()}
 const g=ctx.createLinearGradient(0,-7,0,7);g.addColorStop(0,`hsl(${e.hue},55%,38%)`);g.addColorStop(1,`hsl(${e.hue},50%,14%)`);
 ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(-1,0,8.5,6.5,0,0,TAU);ctx.fill();
 ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(7.2,0,2.6,3,0,0,TAU);ctx.fill();
 ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(-9.3,0);ctx.lineTo(7,0);ctx.stroke();
 for(const i of[-1,1])for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(-6+k*3.5,i*3,1.6,i>0?0:Math.PI,i>0?Math.PI:TAU);ctx.stroke()}
 ctx.strokeStyle=c;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(9,-1.2);ctx.quadraticCurveTo(11,-2.5,12,-.6);ctx.moveTo(9,1.2);ctx.quadraticCurveTo(11,2.5,12,.6);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.2)';ctx.beginPath();ctx.ellipse(-3,-2.5,4,1.5,0,0,TAU);ctx.fill();
}
function gecko(e){
 const c1=`hsl(${e.hue},45%,26%)`,c2=`hsl(${e.hue},55%,40%)`,tw=Math.sin(e.ph*.7)*10;
 ctx.fillStyle=c1;
 for(const[lx,sy,ph]of[[18,1,0],[18,-1,3],[-16,1,3],[-16,-1,0]]){ctx.save();ctx.translate(lx,sy*8);ctx.scale(1,sy);ctx.rotate(-(.4+Math.sin(e.ph+ph)*.35));
  ctx.beginPath();ctx.moveTo(-3,0);ctx.quadraticCurveTo(-4,12,-2,18);ctx.lineTo(-7,24);ctx.lineTo(-2,22);ctx.lineTo(0,27);ctx.lineTo(2,22);ctx.lineTo(7,24);ctx.lineTo(3,18);ctx.quadraticCurveTo(5,10,3,0);ctx.fill();ctx.restore()}
 const g=ctx.createLinearGradient(0,-14,0,14);g.addColorStop(0,c2);g.addColorStop(1,c1);ctx.fillStyle=g;
 ctx.beginPath();ctx.moveTo(40,0);ctx.bezierCurveTo(38,-10,22,-13,2,-11);ctx.bezierCurveTo(-18,-9,-32,-5,-50,tw*.3-3);
 if(e.tail){ctx.quadraticCurveTo(-68,tw*.8,-82,tw);ctx.quadraticCurveTo(-66,tw*.8+3,-50,tw*.3+3)}else ctx.lineTo(-50,tw*.3+3);
 ctx.bezierCurveTo(-32,6,-18,10,2,12);ctx.bezierCurveTo(22,14,38,10,40,0);ctx.fill();
 ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=.8;
 for(let i=0;i<9;i++)for(let j=-1;j<=1;j++){ctx.beginPath();ctx.arc(30-i*6,j*5,2.2,0,Math.PI);ctx.stroke()}
 ctx.fillStyle='#2b8f6c';ctx.fillRect(-4,-1.5,6,3);
 ctx.save();ctx.translate(-4,0);ctx.shadowColor='#3dffc4';ctx.shadowBlur=10;ctx.fillStyle='hsl(300,70%,60%)';ctx.beginPath();ctx.ellipse(0,0,9,12,0,0,TAU);ctx.fill();
 ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.7)';for(const[x,y]of[[-3,-4],[3,2],[-2,5]]){ctx.beginPath();ctx.ellipse(x,y,1.6,1.2,0,0,TAU);ctx.fill()}ctx.restore();
 for(const sy of[-1,1]){const r=ctx.createRadialGradient(28,sy*7-1,.5,29,sy*7,4);r.addColorStop(0,'#eee');r.addColorStop(.5,'#778');r.addColorStop(1,'#222');ctx.fillStyle=r;ctx.beginPath();ctx.ellipse(29,sy*7,3.6,3.6,0,0,TAU);ctx.fill()}
}
function tailEnt(e){const wv=Math.sin(e.ph)*5;ctx.fillStyle=`hsl(${e.hue},45%,30%)`;ctx.beginPath();ctx.moveTo(15,-5);ctx.quadraticCurveTo(0,-3+wv,-15,wv);ctx.quadraticCurveTo(0,3+wv,15,5);ctx.fill()}
function bird(e){
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=1;
 for(let i=0;i<6;i++){ctx.save();ctx.rotate(-.5+i*.2);ctx.beginPath();ctx.ellipse(-140,0,70,12,0,0,TAU);ctx.fill();ctx.beginPath();ctx.moveTo(-205,0);ctx.lineTo(-75,0);ctx.stroke();ctx.restore()}
 for(const sy of[-1,1]){
  ctx.save();ctx.translate(0,sy*50);
  const g=ctx.createLinearGradient(0,-12,0,12);g.addColorStop(0,'#d9b45a');g.addColorStop(1,'#7a5a1e');ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(-100,-10);ctx.lineTo(-10,-14);ctx.lineTo(-10,14);ctx.lineTo(-100,10);ctx.fill();
  ctx.strokeStyle='rgba(60,40,10,.55)';for(let k=0;k<10;k++){ctx.beginPath();ctx.arc(-95+k*9,0,11,-1.4,1.4);ctx.stroke()}
  for(const an of[-.5,0,.5]){
   ctx.save();ctx.translate(-10,0);ctx.rotate(an);ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(70,-6);ctx.lineTo(70,6);ctx.lineTo(0,11);ctx.fill();
   ctx.strokeStyle='rgba(60,40,10,.55)';for(let k=0;k<6;k++){ctx.beginPath();ctx.arc(8+k*11,0,6-k*.6,-1.3,1.3);ctx.stroke()}
   ctx.fillStyle='#2a2018';ctx.beginPath();ctx.moveTo(68,-6);ctx.quadraticCurveTo(95,-4,100,10);ctx.quadraticCurveTo(88,2,68,6);ctx.fill();ctx.restore();
  }
  ctx.restore();
 }
}
function corpse(e){
 const st=e.age<8?0:e.age<20?1:e.age<40?2:3,L=e.s*.5,wd=e.s*.2*(st===1?1.35:1);
 if(st<3){ctx.fillStyle=['#8a8f7a','#7c9a5a','#4d3b2a'][st];ctx.beginPath();ctx.ellipse(0,0,L,wd,0,0,TAU);ctx.fill();
  if(st===2){ctx.globalCompositeOperation='lighter';glow(0,0,L,'rgba(120,255,160,.6)',.4);ctx.globalCompositeOperation='source-over'}}
 else{ctx.strokeStyle='rgba(235,230,210,.8)';ctx.lineWidth=Math.max(.6,e.s*.015);ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(L,0);ctx.stroke();
  for(let i=-3;i<=3;i++){ctx.beginPath();ctx.arc(i*L*.25,0,wd*.9,.3,2.8);ctx.stroke();ctx.beginPath();ctx.arc(i*L*.25,0,wd*.9,3.5,6)}ctx.stroke()}
}
function ent(e,t){
 const p=P(e.x,e.y);if(Math.abs(p[0]-G.cam.x)>V.x+e.s||Math.abs(p[1]-G.cam.y)>V.y+e.s)return;
 ctx.save();ctx.translate(p[0],p[1]);
 if(!e.dead&&(e===G.sel||e.leader)){ctx.globalCompositeOperation='lighter';glow(0,0,e.s*.9+8,e===G.sel?'rgba(120,255,255,1)':'rgba(255,220,90,1)',.35+.15*Math.sin(t*4));ctx.globalCompositeOperation='source-over'}
 ctx.rotate(e.a);
 if(e.dead)corpse(e);
 else{
  ctx.save();
  if(e.sp==='ant'){ctx.scale(e.s/10,e.s/10);ant(e)}else if(e.sp==='beetle'){ctx.scale(e.s/16,e.s/16);beetle(e)}else if(e.sp==='gecko')gecko(e);else if(e.sp==='bird')bird(e);else tailEnt(e);
  ctx.restore();
  if(e.biteT>0){ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(200,255,130,.9)';ctx.lineWidth=e.s*.04+.8;ctx.beginPath();ctx.arc(e.s*.5,0,e.s*.3+4,-1,1);ctx.stroke();ctx.globalCompositeOperation='source-over'}
 }
 ctx.restore();
 if(!e.dead&&e.sp!=='tail'&&(e.hp<e.max||e.zombie)){
  const bw=Math.max(14,Math.min(e.s*.7,60)),bx=p[0]-bw/2,by=p[1]-e.s*.5-7,r=Math.max(-1,Math.min(1,e.hp/e.max));
  ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(bx,by,bw,3);ctx.fillStyle=r>0?`hsl(${r*120},80%,50%)`:'#b04dff';ctx.fillRect(bx,by,bw*(r>0?r:-r*2),3);
 }
}
G.draw=()=>{
 const t=G.t,z=G.zoom*dpr,cam=G.cam;V.x=w/z/2+120;V.y=h/z/2+120;
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#050b09';ctx.fillRect(0,0,w,h);
 ctx.setTransform(z,0,0,z,w/2-cam.x*z+(Math.random()-.5)*G.shake*dpr,h/2-cam.y*z+(Math.random()-.5)*G.shake*dpr);
 ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(cam.x-V.x,cam.y-V.y,V.x*2,V.y*2);
 for(const v of G.veins)vein(v,t);
 ctx.globalCompositeOperation='lighter';
 for(const f of G.foods){const p=P(f.x,f.y);glow(p[0],p[1],7,'rgba(230,255,90,1)',.8)}
 for(const a of amb){a.x=G.wr(a.x+Math.sin(t+a.r)*4*.016);a.y=G.wr(a.y-a.v*.016);const p=P(a.x,a.y);glow(p[0],p[1],3,'rgba(150,255,220,1)',.6)}
 ctx.globalCompositeOperation='source-over';
 for(const m of G.wild){const p=P(m.x,m.y);cap(p[0],p[1],12,9,210,t+m.r)}
 {const p=P(G.sh.x,G.sh.y);cap(p[0],p[1],90,70,310,t)}
 const L=G.ents.slice().sort((a,b)=>(b.dead?1:0)-(a.dead?1:0)||a.s-b.s);
 for(const e of L)ent(e,t);
 for(const k of G.pecks){const p=P(k.x,k.y),r=34+k.t/.9*40;ctx.fillStyle='rgba(255,60,40,.12)';ctx.beginPath();ctx.ellipse(p[0],p[1],34,34,0,0,TAU);ctx.fill();ctx.strokeStyle='rgba(255,90,60,.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p[0],p[1],r,0,TAU);ctx.stroke()}
 for(const f of G.fx){
  const p=P(f.x,f.y),a=f.l/f.m;
  if(f.k==='c'){ctx.strokeStyle=`rgba(20,10,5,${Math.min(1,a*2)})`;ctx.lineWidth=1.4;for(let i=0;i<8;i++){let x=p[0],y=p[1],an=i*.785+Math.sin(f.r+i);ctx.beginPath();ctx.moveTo(x,y);for(let s=0;s<3;s++){an+=Math.sin(f.r*i+s)*.6;x+=Math.cos(an)*9;y+=Math.sin(an)*9;ctx.lineTo(x,y)}ctx.stroke()}}
  else if(f.k==='f'){ctx.fillStyle=`rgba(232,220,192,${a})`;ctx.beginPath();ctx.ellipse(p[0],p[1],3,1,f.l*9+f.r,0,TAU);ctx.fill()}
  else{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.fillStyle=f.c;ctx.beginPath();ctx.ellipse(p[0],p[1],1.6,1.6,0,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
 }
 ctx.setTransform(1,0,0,1,0,0);
 const g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.7)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
};
})();