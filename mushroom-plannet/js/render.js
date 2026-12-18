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
function blob(x,y,rx,ry,n,s){
 const p=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=1+Math.sin(a*3+s)*.08;p.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k])}
 ctx.beginPath();
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(!i)ctx.moveTo(mx,my);else ctx.quadraticCurveTo(a[0],a[1],mx,my)}
 const a=p[0],b=p[1];ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);ctx.closePath();
}
function seg(ax,ay,bx,by,wa,wb){const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;ctx.beginPath();ctx.moveTo(ax+nx*wa,ay+ny*wa);ctx.lineTo(bx+nx*wb,by+ny*wb);ctx.lineTo(bx-nx*wb,by-ny*wb);ctx.lineTo(ax-nx*wa,ay-ny*wa);ctx.closePath();ctx.fill()}
function leg(ax,ay,jx,jy,fx,fy,w){seg(ax,ay,jx,jy,w,w*.75);seg(jx,jy,fx,fy,w*.75,w*.3)}
function sc(x,y,r){ctx.beginPath();ctx.moveTo(x-r,y-r);ctx.quadraticCurveTo(x-r,y+r*1.3,x,y+r*1.3);ctx.quadraticCurveTo(x+r,y+r*1.3,x+r,y-r);ctx.closePath();ctx.fill()}
function feather(l,wd){ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(l*.3,-wd,l*.75,-wd*.9,l,0);ctx.bezierCurveTo(l*.75,wd*.9,l*.3,wd,0,0);ctx.fill()}
function cap(x,y,rx,ry,hue,t){
 ctx.save();ctx.translate(x,y);
 ctx.globalCompositeOperation='lighter';glow(0,0,rx*2.2,`hsla(${hue},100%,60%,.6)`,.5+.2*Math.sin(t*2));ctx.globalCompositeOperation='source-over';
 const g=ctx.createRadialGradient(0,-ry*.2,rx*.1,0,0,rx);g.addColorStop(0,`hsl(${hue},90%,70%)`);g.addColorStop(.7,`hsl(${hue},70%,40%)`);g.addColorStop(1,`hsl(${hue+30},60%,18%)`);
 ctx.fillStyle=g;blob(0,0,rx,ry,14,hue);ctx.fill();
 ctx.fillStyle=`hsla(${hue},100%,85%,.3)`;
 for(let i=0;i<28;i++){const a=i/28*TAU;seg(Math.cos(a)*rx*.3,Math.sin(a)*ry*.3,Math.cos(a)*rx*.95,Math.sin(a)*ry*.95,rx*.008+.2,rx*.004+.1)}
 ctx.fillStyle='rgba(255,255,255,.55)';
 for(let i=0;i<7;i++){const a=i*2.4;blob(Math.cos(a)*rx*(.3+.08*i),Math.sin(a)*ry*(.3+.08*i),rx*.08,ry*.07,6,i);ctx.fill()}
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
 if(v.bone){ctx.fillStyle='rgba(235,240,225,.85)';for(let i=-2;i<=2;i++)seg(p[0]+i*3,p[1]-4,p[0]+i*3,p[1]+4,.5,.3)}
}
function ant(e){
 const c=`hsl(${e.hue},50%,${e.team===0?34:24}%)`,d=`hsl(${e.hue},50%,${e.team===0?20:13}%)`;
 ctx.fillStyle=d;
 for(let i=0;i<3;i++)for(const sy of[-1,1]){const k=Math.sin(e.ph+i*2.1+(sy>0?3:0))*.9,ax=1-i*1.4;leg(ax,sy*.5,ax+(i-1)*.9+k,sy*2.8,ax+(i-1)*1.8+k*1.6,sy*4.8,.45)}
 for(const sy of[-1,1]){seg(3.8,sy*.5,5.4,sy*1.9,.25,.2);seg(5.4,sy*1.9,6.6,sy*1.4,.2,.12)}
 ctx.fillStyle=c;
 ctx.beginPath();ctx.moveTo(-1.6,-.5);ctx.bezierCurveTo(-3,-2.5,-5.3,-2.3,-5.5,0);ctx.bezierCurveTo(-5.3,2.3,-3,2.5,-1.6,.5);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(-1.5,-.5);ctx.bezierCurveTo(-.8,-1.8,.8,-1.7,1.6,-.4);ctx.lineTo(1.6,.4);ctx.bezierCurveTo(.8,1.7,-.8,1.8,-1.5,.5);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(1.4,-.5);ctx.bezierCurveTo(2.2,-1.6,3.9,-1.4,4.3,-.2);ctx.lineTo(4.3,.2);ctx.bezierCurveTo(3.9,1.4,2.2,1.6,1.4,.5);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.moveTo(-4,-1.5);ctx.quadraticCurveTo(-3,-2,-2,-1.2);ctx.quadraticCurveTo(-3,-1.4,-4,-1.5);ctx.fill();
}
function beetle(e){
 const hu=e.hue,c=`hsl(${hu},40%,${e.team===0?28:20}%)`;
 ctx.fillStyle=`hsl(${hu},35%,12%)`;
 for(let i=0;i<3;i++)for(const sy of[-1,1]){const k=Math.sin(e.ph+i*2.1+(sy>0?3:0))*1.6,ax=3-i*4;leg(ax,sy*3.5,ax+(i-1)*1.8+k,sy*8,ax+(i-1)*3.4+k*1.5,sy*11.5,.9)}
 for(const sy of[-1,1]){seg(9,sy*1,11,sy*3,.3,.25);seg(11,sy*3,12,sy*3.6,.7,.5)}
 const g=ctx.createLinearGradient(0,-8,0,8);g.addColorStop(0,`hsl(${hu},55%,40%)`);g.addColorStop(1,`hsl(${hu},50%,14%)`);ctx.fillStyle=g;
 ctx.beginPath();ctx.moveTo(5,0);ctx.bezierCurveTo(5,-6.5,-2,-7.8,-8,-4.6);ctx.bezierCurveTo(-9.6,-2,-9.6,2,-8,4.6);ctx.bezierCurveTo(-2,7.8,5,6.5,5,0);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(0,0,0,.3)';
 for(let k=0;k<4;k++)for(const sy of[-1,1]){const x=2-k*3;ctx.beginPath();ctx.moveTo(x,sy*.8);ctx.quadraticCurveTo(x-1.4,sy*4,x-2.8,sy*5.8-k*.4);ctx.quadraticCurveTo(x-.6,sy*3.6,x,sy*.8);ctx.fill()}
 ctx.fillStyle='rgba(0,0,0,.55)';seg(4.6,0,-9.4,0,.25,.1);
 ctx.fillStyle=c;
 ctx.beginPath();ctx.moveTo(4.6,-4);ctx.quadraticCurveTo(7.6,-3.2,7.6,0);ctx.quadraticCurveTo(7.6,3.2,4.6,4);ctx.quadraticCurveTo(5.6,0,4.6,-4);ctx.fill();
 ctx.beginPath();ctx.moveTo(7.4,-1.8);ctx.quadraticCurveTo(9.5,-2,10,0);ctx.quadraticCurveTo(9.5,2,7.4,1.8);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.2)';ctx.beginPath();ctx.moveTo(-6,-3);ctx.quadraticCurveTo(-2,-5.8,2,-4.2);ctx.quadraticCurveTo(-2,-4.6,-6,-3);ctx.fill();
}
function gecko(e){
 const hu=e.hue,c1=`hsl(${hu},45%,24%)`,c2=`hsl(${hu},55%,40%)`,tw=Math.sin(e.ph*.7)*9,tx=e.tail?-84:-52,cx=-30+(tx+30)*.55;
 ctx.fillStyle=c1;
 for(const[lx,sy,ph]of[[18,1,0],[18,-1,3],[-18,1,3],[-18,-1,0]]){
  const k=Math.sin(e.ph+ph)*5,fx=lx+k+4,fy=sy*25;
  leg(lx,sy*8,lx+k*.5+6,sy*17,fx,fy,3.2);
  for(const a of[-.7,-.25,.25,.7]){const an=sy*1.4+a;seg(fx,fy,fx+Math.cos(an)*7,fy+Math.sin(an)*7,1.3,.5)}
 }
 const g=ctx.createLinearGradient(0,-13,0,13);g.addColorStop(0,c2);g.addColorStop(1,c1);ctx.fillStyle=g;
 ctx.beginPath();ctx.moveTo(24,-8);ctx.bezierCurveTo(10,-13,-10,-12,-30,-6);ctx.quadraticCurveTo(cx,tw*.6-2,tx,tw);ctx.quadraticCurveTo(cx,tw*.6+2,-30,6);ctx.bezierCurveTo(-10,12,10,13,24,8);ctx.closePath();ctx.fill();
 ctx.fillStyle=c2;ctx.beginPath();ctx.moveTo(20,-9);ctx.bezierCurveTo(30,-12,40,-7,43,0);ctx.bezierCurveTo(40,7,30,12,20,9);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(0,0,0,.22)';
 for(let i=0;i<9;i++)for(let j=-1;j<=1;j++){const x=14-i*6,y=j*5;ctx.beginPath();ctx.moveTo(x+3,y);ctx.lineTo(x,y+2);ctx.lineTo(x-3,y);ctx.lineTo(x,y-2);ctx.fill()}
 ctx.fillStyle='#2b8f6c';seg(0,0,-6,0,2.2,2.6);
 ctx.save();ctx.shadowColor='#3dffc4';ctx.shadowBlur=8;ctx.fillStyle='hsl(300,70%,58%)';blob(-6,0,11,13,12,e.id);ctx.fill();ctx.restore();
 ctx.fillStyle='rgba(255,255,255,.75)';for(const[x,y]of[[-9,-5],[-3,3],[-8,6],[-2,-6]]){const px=-6+x*.5;ctx.beginPath();ctx.moveTo(px+1.5,y);ctx.lineTo(px,y+1.5);ctx.lineTo(px-1.5,y);ctx.lineTo(px,y-1.5);ctx.fill()}
 for(const sy of[-1,1]){
  ctx.fillStyle='#111';blob(30,sy*7,5,5,8,sy);ctx.fill();
  const r=ctx.createRadialGradient(29,sy*7-1,.5,30,sy*7,4);r.addColorStop(0,'#fff');r.addColorStop(.4,'#8a93a0');r.addColorStop(1,'#1c1f26');ctx.fillStyle=r;ctx.beginPath();ctx.arc(30,sy*7,3.8,0,TAU);ctx.fill();
 }
}
function tailEnt(e){const wv=Math.sin(e.ph)*5;ctx.fillStyle=`hsl(${e.hue},45%,30%)`;ctx.beginPath();ctx.moveTo(15,-5);ctx.quadraticCurveTo(0,-3+wv,-15,wv);ctx.quadraticCurveTo(0,3+wv,15,5);ctx.fill()}
function bird(e){
 ctx.scale(.8,.8);
 if(e.air){
  ctx.fillStyle='rgba(0,0,0,.35)';for(const sy of[-1,1]){blob(44,sy*50+16,55,20,10,sy);ctx.fill()}
  ctx.scale(1.12,1.12);
 }
 ctx.fillStyle='rgba(0,0,0,.28)';
 for(let i=0;i<7;i++){ctx.save();ctx.rotate(Math.PI-.6+i*.2);feather(130,14);ctx.restore()}
 for(const sy of[-1,1]){
  ctx.save();ctx.translate(0,sy*50);
  const g=ctx.createLinearGradient(0,-14,0,14);g.addColorStop(0,'#d9b45a');g.addColorStop(1,'#7a5a1e');ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(-105,-9);ctx.lineTo(-10,-15);ctx.lineTo(-10,15);ctx.lineTo(-105,9);ctx.closePath();ctx.fill();
  for(let r=-1;r<=1;r++)for(let k=0;k<10;k++){ctx.fillStyle=(k+r)%2?'rgba(70,45,10,.45)':'rgba(255,230,150,.18)';sc(-100+k*9,r*7,4.2)}
  for(const an of[-.55,0,.55]){
   ctx.save();ctx.translate(-10,0);ctx.rotate(an);
   for(let k=0;k<3;k++){ctx.fillStyle=g;seg(k*24,0,k*24+21,0,12-k*2.5,10-k*2.5);ctx.fillStyle='rgba(70,45,10,.5)';for(let j=0;j<3;j++)sc(k*24+4+j*6,-3,2.6)}
   ctx.fillStyle='#2a2018';ctx.beginPath();ctx.moveTo(66,-5);ctx.quadraticCurveTo(95,-4,102,10);ctx.quadraticCurveTo(88,1,66,5);ctx.closePath();ctx.fill();
   ctx.restore();
  }
  ctx.restore();
 }
}
function corpse(e){
 const st=e.age<8?0:e.age<20?1:e.age<40?2:3,L=e.s*.5,wd=e.s*.2*(st===1?1.35:1);
 if(st<3){ctx.fillStyle=['#8a8f7a','#7c9a5a','#4d3b2a'][st];blob(0,0,L,wd,10,e.id);ctx.fill();
  if(st===2){ctx.globalCompositeOperation='lighter';glow(0,0,L,'rgba(120,255,160,.6)',.4);ctx.globalCompositeOperation='source-over'}}
 else{ctx.fillStyle='rgba(235,230,210,.85)';const q=e.s*.012+.25;seg(-L,0,L,0,q*1.4,q);for(let i=-3;i<=3;i++)for(const sy of[-1,1])seg(i*L*.25,0,i*L*.25+wd*.3,sy*wd*.9,q,q*.4)}
}
function jaws(e){
 const op=e.cd>0&&e.cdm?Math.max(0,1-e.cd/e.cdm):1,L=e.s*.14,an=op*.55+.05;
 ctx.save();ctx.translate(e.s*.5,0);ctx.fillStyle='rgba(255,225,190,.9)';
 for(const sy of[-1,1]){ctx.save();ctx.rotate(sy*an);seg(0,0,L,0,e.s*.012+.3,e.s*.004+.1);ctx.restore()}
 ctx.restore();
}
function ent(e,t){
 const p=P(e.x,e.y);if(Math.abs(p[0]-G.cam.x)>V.x+e.s||Math.abs(p[1]-G.cam.y)>V.y+e.s)return;
 ctx.save();ctx.translate(p[0],p[1]);
 if(!e.dead&&e.sp!=='bird'&&(e===G.sel||e.leader)){ctx.globalCompositeOperation='lighter';glow(0,0,e.s*.9+8,e===G.sel?'rgba(120,255,255,1)':'rgba(255,220,90,1)',.35+.15*Math.sin(t*4));ctx.globalCompositeOperation='source-over'}
 ctx.rotate(e.a);
 if(e.dead)corpse(e);
 else{
  ctx.save();
  if(e.sp==='ant'){ctx.scale(e.s/11,e.s/11);ant(e)}else if(e.sp==='beetle'){ctx.scale(e.s/16,e.s/16);beetle(e)}else if(e.sp==='gecko')gecko(e);else if(e.sp==='bird')bird(e);else tailEnt(e);
  ctx.restore();
  if(e.sp!=='tail'&&e.sp!=='bird')jaws(e);
  if(e.biteT>0&&e.sp!=='bird'){ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(200,255,130,.9)';ctx.lineWidth=e.s*.04+.8;ctx.beginPath();ctx.arc(e.s*.5,0,e.s*.3+4,-1,1);ctx.stroke();ctx.globalCompositeOperation='source-over'}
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
 for(const a of amb){a.x=G.wr(a.x+Math.sin(t+a.r)*.06);a.y=G.wr(a.y-a.v*.016);const p=P(a.x,a.y);glow(p[0],p[1],3,'rgba(150,255,220,1)',.6)}
 ctx.globalCompositeOperation='source-over';
 for(const m of G.wild){const p=P(m.x,m.y);cap(p[0],p[1],12,9,210,t+m.r)}
 {const p=P(G.sh.x,G.sh.y);cap(p[0],p[1],90,70,310,t)}
 for(const k of G.pecks){const p=P(k.x,k.y),R=k.r||34,r=R+Math.min(k.t,.9)/.9*30;ctx.fillStyle='rgba(255,60,40,.14)';ctx.beginPath();ctx.arc(p[0],p[1],R,0,TAU);ctx.fill();ctx.strokeStyle='rgba(255,90,60,.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p[0],p[1],r,0,TAU);ctx.stroke()}
 const L=G.ents.slice().sort((a,b)=>(b.dead?1:0)-(a.dead?1:0)||a.s-b.s);
 for(const e of L)ent(e,t);
 for(const f of G.fx){
  const p=P(f.x,f.y),a=f.l/f.m;
  if(f.k==='c'){ctx.strokeStyle=`rgba(20,10,5,${Math.min(1,a*2)})`;ctx.lineWidth=1.4;for(let i=0;i<8;i++){let x=p[0],y=p[1],an=i*.785+Math.sin(f.r+i);ctx.beginPath();ctx.moveTo(x,y);for(let s=0;s<3;s++){an+=Math.sin(f.r*i+s)*.6;x+=Math.cos(an)*9;y+=Math.sin(an)*9;ctx.lineTo(x,y)}ctx.stroke()}}
  else if(f.k==='f'){ctx.fillStyle=`rgba(232,220,192,${a})`;ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(f.l*9+f.r);feather(7,1.8);ctx.restore()}
  else{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.fillStyle=f.c;ctx.beginPath();ctx.arc(p[0],p[1],1.6,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
 }
 ctx.setTransform(1,0,0,1,0,0);
 const g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.7)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
};
})();