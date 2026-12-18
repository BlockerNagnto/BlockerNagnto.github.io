(function(){
const G=window.G,rnd=G.rnd,alive=o=>!o.dead&&!o.eaten,hy=(a,b)=>Math.hypot(G.wd(a.x,b.x),G.wd(a.y,b.y));
G.near=(e,f,r)=>{let b=null,bd=r||1e9;for(const o of G.ents){if(o===e||!f(o))continue;const d=hy(e,o);if(d<bd){bd=d;b=o}}return b};
G.burst=(x,y,n,c,v,k)=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),s=rnd(.3,1.3)*(v||60);G.fx.push({k:k||'p',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.7,m:.7,c,r:rnd(0,6)})}};
const eat=(o,by)=>{o.eaten=1;if(by.team===0)G.food+=2+o.max*.3};
G.bite=(e,dt)=>{
 const S=G.SP[e.sp],hx=e.x+Math.cos(e.a)*e.s*.5,hyy=e.y+Math.sin(e.a)*e.s*.5;
 e.biteT=.12;
 if(e.leader&&e.team===0)for(const w of G.wild)if(Math.hypot(G.wd(hx,w.x),G.wd(hyy,w.y))<30){G.wild.splice(G.wild.indexOf(w),1);G.veins.push({x:w.x,y:w.y,r:rnd(0,6)});G.burst(w.x,w.y,30,'#7fffd4',90);G.shake=Math.max(G.shake,4);break}
 for(const o of G.ents){
  if(o===e||o.team===e.team||o.eaten)continue;
  if(Math.hypot(G.wd(hx,o.x),G.wd(hyy,o.y))>o.s*.45+e.s*.1)continue;
  if(o.dead){if(e.leader&&e.team===0){o.eaten=1;G.veins.push({x:o.x,y:o.y,r:rnd(0,6),bone:1});G.burst(o.x,o.y,30,'#9fe8ff',90);G.shake=Math.max(G.shake,4)}continue}
  o.hp-=S.d*e.q*dt*4;
  G.burst(hx,hyy,2,'#b8ff6a',50);G.shake=Math.max(G.shake,o.s>40?3:1.2);
  if(e.leader&&e.team===0){G.mark=o;o.markT=6}
  if(o.sp==='tail'){if(o.hp<=0)o.eaten=1;continue}
  if(o.sp==='gecko'&&o.tail&&o.team===1&&o.hp<o.max*.5){
   o.tail=false;o.flee=6;
   const t=G.spawn('tail',o.x-Math.cos(o.a)*40,o.y-Math.sin(o.a)*40,1,{a:o.a});
   if(G.mark===o){G.mark=t;t.markT=6}
  }
  if(o.hp<=0){
   if(o.zombie){if(o.hp<-o.max*.5)eat(o,e)}
   else if(e.leader){o.team=0;o.zombie=1;o.hp=0;o.leader=0;o.hue=rnd(100,180);G.burst(o.x,o.y,25,'#c9ff4a',80)}
   else if(o.hp<-o.max*.5)eat(o,e);
   else{o.dead=1;o.age=0}
  }
 }
};
G.tickPecks=dt=>{
 for(const p of G.pecks){
  p.t-=dt;if(p.t>0)continue;p.d=1;G.shake=8;
  G.fx.push({k:'c',x:p.x,y:p.y,l:3,m:3,r:rnd(0,99)});G.burst(p.x,p.y,18,'#e8dcc0',120,'f');
  for(const o of G.ents){
   if(o.team===p.team||!alive(o)||o.sp==='tail')continue;
   if(Math.hypot(G.wd(p.x,o.x),G.wd(p.y,o.y))<o.s*.4+34){o.hp-=15;if(o.hp<=0){if(o.zombie){if(o.hp<-o.max*.5)o.eaten=1}else{o.dead=1;o.age=0}}}
  }
 }
 G.pecks=G.pecks.filter(p=>!p.d);
};
const hunt=(e,t,dt)=>{G.move(e,t.x,t.y,dt,1);G.bite(e,dt)};
const bad=o=>o.team===1&&alive(o)&&o.sp!=='tail';
function ours(e,dt){
 if(e.leader){const t=G.near(e,o=>bad(o)&&o.sp!=='bird',220);if(t)hunt(e,t,dt);else G.move(e,G.sh.x+Math.cos(G.t*.1+e.id)*90,G.sh.y+Math.sin(G.t*.13+e.id)*90,dt,.5);return}
 const mk=G.mark&&alive(G.mark)&&G.mark.markT>0&&G.mark.team!==0?G.mark:null;
 if(mk){hunt(e,mk,dt);return}
 const dg=G.near(e,o=>bad(o)&&o.sp!=='ant'&&o.s>=e.s,110);
 if(dg){G.move(e,e.x-G.wd(e.x,dg.x),e.y-G.wd(e.y,dg.y),dt,1.3);return}
 let bf=null,bd=1e9;
 for(const f of G.foods){if(G.ents.some(o=>bad(o)&&hy(o,f)<140))continue;const d=Math.hypot(G.wd(e.x,f.x),G.wd(e.y,f.y));if(d<bd){bd=d;bf=f}}
 if(bf){G.move(e,bf.x,bf.y,dt,1);return}
 const L=G.near(e,o=>o.leader&&o.team===0&&alive(o));
 if(L&&hy(e,L)>40)G.move(e,L.x,L.y,dt,1);
}
function wild(e,dt){
 if(e.flee>0){e.flee-=dt;const t=G.near(e,o=>o.team===0&&alive(o),500);if(t){G.move(e,e.x-G.wd(e.x,t.x),e.y-G.wd(e.y,t.y),dt,1.8);return}}
 const t=G.near(e,o=>o.team===0&&alive(o),e.sp==='ant'?80:e.sp==='beetle'?160:220);
 if(t){hunt(e,t,dt);return}
 if(!(e.wt>0)){e.wt=rnd(1,3);e.wa=rnd(0,6.28)}e.wt-=dt;
 G.move(e,e.x+Math.cos(e.wa)*50,e.y+Math.sin(e.wa)*50,dt,.4);
}
G.ai=(e,dt)=>{
 if(e.sp==='bird'){
  e.pt=(e.pt||1)-dt;
  if(e.pt<=0){const t=G.near(e,o=>o.team!==e.team&&alive(o)&&o.sp!=='tail',700);e.pt=t?.5:1.2;if(t)G.pecks.push({x:t.x+rnd(-20,20),y:t.y+rnd(-20,20),t:.9,team:e.team})}
  return;
 }
 if(e.team===0)ours(e,dt);else wild(e,dt);
};
})();