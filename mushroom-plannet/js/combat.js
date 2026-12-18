(function(){
const G=window.G,rnd=G.rnd,alive=o=>!o.dead&&!o.eaten,hy=(a,b)=>Math.hypot(G.wd(a.x,b.x),G.wd(a.y,b.y)),CD={ant:.8,beetle:.9,gecko:1.1};
G.near=(e,f,r)=>{let b=null,bd=r||1e9;for(const o of G.ents){if(o===e||!f(o))continue;const d=hy(e,o);if(d<bd){bd=d;b=o}}return b};
G.burst=(x,y,n,c,v,k)=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),s=rnd(.3,1.3)*(v||60);G.fx.push({k:k||'p',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:.7,m:.7,c,r:rnd(0,6)})}};
const eat=(o,by)=>{o.eaten=1;if(by&&by.team===0)G.food+=2+o.max*.3};
function hurt(o,amt,e){
 o.hp-=amt;
 if(o.hp>0)return;
 if(o.zombie){if(o.hp<-o.max*.5)eat(o,e)}
 else if(e&&e.leader){o.team=0;o.zombie=1;o.hp=0;o.leader=0;o.hue=rnd(100,180);G.burst(o.x,o.y,25,'#c9ff4a',80)}
 else if(o.hp<-o.max*.5)eat(o,e);
 else{o.dead=1;o.age=0}
}
G.bite=e=>{
 if(e.cd>0)return;
 const S=G.SP[e.sp],hx=e.x+Math.cos(e.a)*e.s*.5,hyy=e.y+Math.sin(e.a)*e.s*.5,pl=e===G.sel;
 e.biteT=.15;
 if(pl){e.cdm=.4;e.cd=.4}
 if(e.leader&&e.team===0)for(const w of G.wild)if(Math.hypot(G.wd(hx,w.x),G.wd(hyy,w.y))<30){G.wild.splice(G.wild.indexOf(w),1);G.veins.push({x:w.x,y:w.y,r:rnd(0,6)});G.burst(w.x,w.y,30,'#7fffd4',90);G.shake=Math.max(G.shake,4);break}
 for(const o of G.ents){
  if(o===e||o.team===e.team||o.eaten)continue;
  let hit=false,fi=0;
  if(o.sp==='bird'){const F=G.feet(o);for(let i=0;i<2;i++)if(Math.hypot(G.wd(hx,F[i].x),G.wd(hyy,F[i].y))<F[i].r){hit=true;fi=i;break}}
  else for(const c of G.circ(o))if(Math.hypot(G.wd(hx,c.x),G.wd(hyy,c.y))<c.r+e.s*.12){hit=true;break}
  if(!hit)continue;
  if(o.dead){if(e.leader&&e.team===0){o.eaten=1;G.veins.push({x:o.x,y:o.y,r:rnd(0,6),bone:1});G.burst(o.x,o.y,30,'#9fe8ff',90);G.shake=Math.max(G.shake,4);break}continue}
  if(!pl){e.cdm=CD[e.sp]||1;e.cd=e.cdm}
  const d=Math.min(S.d*e.q,o.max*.34);
  G.burst(hx,hyy,3,'#b8ff6a',50);G.shake=Math.max(G.shake,o.s>40?3:1.2);
  if(e.team===0&&o.team===1&&o.sp!=='tail'){o.prov=8;o.tg=e}
  if(e.leader&&e.team===0&&o.sp!=='bird'){G.mark=o;o.markT=6}
  if(o.sp==='tail'){o.hp-=d;if(o.hp<=0)o.eaten=1;break}
  hurt(o,d,e);
  if(o.sp==='bird'&&pl&&o.team===1&&alive(o))e.grab={o,i:fi};
  if(o.sp==='gecko'&&o.tail&&o.team===1&&alive(o)&&o.hp<o.max*.5){
   o.tail=false;o.flee=6;
   const t=G.spawn('tail',o.x-Math.cos(o.a)*40,o.y-Math.sin(o.a)*40,1,{a:o.a});
   if(G.mark===o){G.mark=t;t.markT=6}
  }
  break;
 }
};
G.grapple=(e,dt)=>{
 const g=e.grab;if(!g)return false;
 const o=g.o;
 if(!G.inp.bite||!alive(o)||o.team===e.team){e.grab=null;return false}
 const f=G.feet(o)[g.i];
 e.x=G.wr(f.x-Math.cos(e.a)*e.s*.5);e.y=G.wr(f.y-Math.sin(e.a)*e.s*.5);
 e.biteT=.15;e.cdm=.4;e.cd=.4;
 hurt(o,G.SP[e.sp].d*e.q*1.2*dt,e);
 if(Math.random()<dt*12)G.burst(f.x,f.y,2,'#b8ff6a',50);
 G.shake=Math.max(G.shake,2);
 return true;
};
G.tickPecks=dt=>{
 for(const p of G.pecks){
  p.t-=dt;if(p.t>0)continue;p.d=1;G.shake=Math.max(G.shake,p.stomp?6:8);
  G.fx.push({k:'c',x:p.x,y:p.y,l:3,m:3,r:rnd(0,99)});G.burst(p.x,p.y,p.stomp?8:18,'#e8dcc0',120,'f');
  const R=p.r||34;
  for(const o of G.ents){
   if(o.team===p.team||!alive(o)||o.sp==='tail'||o.sp==='bird'||(o.grab&&o.grab.o===p.by))continue;
   if(G.circ(o).some(c=>Math.hypot(G.wd(p.x,c.x),G.wd(p.y,c.y))<R+c.r))hurt(o,p.stomp?10:12,null);
  }
 }
 G.pecks=G.pecks.filter(p=>!p.d);
};
const bad=o=>o.team===1&&alive(o)&&o.sp!=='tail';
const node=e=>{let b=null,bd=1e9;for(const n of G.veins.concat([{x:G.sh.x,y:G.sh.y}])){const d=hy(e,n);if(d<bd){bd=d;b=n}}return b};
function steer(e,tx,ty,dt,m){
 let dx=G.wd(e.x,tx),dy=G.wd(e.y,ty);const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;
 for(const o of G.ents){
  if(o===e||!bad(o)||o.sp==='ant')continue;
  const r=o.s*.6+110,d=hy(e,o);
  if(d<r&&d>0){const k=(r-d)/r*3;dx-=G.wd(e.x,o.x)/d*k;dy-=G.wd(e.y,o.y)/d*k}
 }
 G.move(e,e.x+dx*100,e.y+dy*100,dt,m||1);
}
function ours(e,dt){
 if(e.hp<e.max*.35)e.rest=1;else if(e.hp>e.max*.75)e.rest=0;
 const dg=G.near(e,o=>bad(o)&&o.sp!=='ant'&&o.s>e.s&&hy(e,o)<o.s*.6+70,250);
 if(dg){G.move(e,e.x-G.wd(e.x,dg.x),e.y-G.wd(e.y,dg.y),dt,1.5);return}
 if(e.rest||e.carry>0){const n=node(e);if(hy(e,n)>10)steer(e,n.x,n.y,dt,1);return}
 if(e.leader){G.move(e,G.sh.x+Math.cos(G.t*.1+e.id)*90,G.sh.y+Math.sin(G.t*.13+e.id)*90,dt,.5);return}
 const mk=G.mark&&alive(G.mark)&&G.mark.markT>0&&G.mark.team!==0?G.mark:null;
 if(mk){G.move(e,mk.x,mk.y,dt,1);G.bite(e);return}
 let bf=null,bd=1e9;
 for(const f of G.foods){
  if(G.ents.some(o=>bad(o)&&o.sp!=='ant'&&hy(o,f)<o.s*.6+150))continue;
  const d=Math.hypot(G.wd(e.x,f.x),G.wd(e.y,f.y));if(d<bd){bd=d;bf=f}
 }
 if(bf){steer(e,bf.x,bf.y,dt,1);return}
 const L=G.near(e,o=>o.leader&&o.team===0&&alive(o));
 if(L&&hy(e,L)>40)steer(e,L.x,L.y,dt,1);
}
function wild(e,dt){
 if(e.flee>0){e.flee-=dt;const t=G.near(e,o=>o.team===0&&alive(o),500);if(t){G.move(e,e.x-G.wd(e.x,t.x),e.y-G.wd(e.y,t.y),dt,1.4);return}}
 if(e.prov>0){e.prov-=dt;const t=e.tg;if(t&&alive(t)&&hy(e,t)<320){G.move(e,t.x,t.y,dt,.75);G.bite(e);return}}
 const t=G.near(e,o=>o.team===0&&alive(o),e.s*.6+16);
 if(t){e.prov=3;e.tg=t;return}
 if(!(e.wt>0)){e.wt=rnd(1,3);e.wa=rnd(0,6.28)}e.wt-=dt;
 let ax=e.x+Math.cos(e.wa)*50,ay=e.y+Math.sin(e.wa)*50;
 if(Math.hypot(G.wd(e.hx,e.x),G.wd(e.hy,e.y))>200){ax=e.hx;ay=e.hy}
 G.move(e,ax,ay,dt,.4);
}
function hopTo(e,tx,ty,wind){
 let dx=G.wd(e.hx,tx),dy=G.wd(e.hy,ty);const L=Math.hypot(dx,dy);
 if(L>260){dx*=260/L;dy*=260/L}
 const nx=G.wr(e.hx+dx),ny=G.wr(e.hy+dy);
 if(Math.hypot(G.wd(e.x,nx),G.wd(e.y,ny))<20){e.bt=.6;return}
 const a1=Math.atan2(G.wd(e.y,ny),G.wd(e.x,nx));
 e.hop={sx:e.x,sy:e.y,x:nx,y:ny,a0:e.a,da:Math.atan2(Math.sin(a1-e.a),Math.cos(a1-e.a))};
 for(const s of[-1,1])G.pecks.push({x:G.wr(nx+Math.cos(a1)*30-Math.sin(a1)*s*40),y:G.wr(ny+Math.sin(a1)*30+Math.cos(a1)*s*40),t:wind+.4,r:44,stomp:1,team:e.team,by:e});
 e.bs=1;e.bt=wind;
}
function birdAI(e,dt){
 if(e.bs===undefined){e.bs=0;e.bt=rnd(.5,2)}
 e.air=0;
 if(e.bs===1){e.bt-=dt;if(e.bt<=0){e.bs=2;e.bt=.4}return}
 if(e.bs===2){
  e.bt-=dt;const p=Math.max(0,Math.min(1,1-e.bt/.4)),h=e.hop;
  e.x=G.wr(h.sx+G.wd(h.sx,h.x)*p);e.y=G.wr(h.sy+G.wd(h.sy,h.y)*p);e.a=h.a0+h.da*p;e.air=1;
  if(e.bt<=0){e.bs=0;e.air=0;e.bt=G.ents.some(o=>o.grab&&o.grab.o===e)?.5:1.2}
  return;
 }
 e.bt-=dt;if(e.bt>0)return;
 if(G.ents.some(o=>o.grab&&o.grab.o===e)){hopTo(e,e.x+rnd(-100,100),e.y+rnd(-100,100),.35);return}
 const t=G.near(e,o=>o.team!==e.team&&alive(o)&&o.sp!=='tail'&&o.sp!=='bird'&&hy(e,o)<260,260);
 if(!t){e.bt=.8;return}
 const d=hy(e,t);
 if(d>150){const k=Math.min(110,d-40)/d;hopTo(e,e.x+G.wd(e.x,t.x)*k,e.y+G.wd(e.y,t.y)*k,.7);return}
 G.pecks.push({x:t.x,y:t.y,t:.9,team:e.team,by:e},{x:t.x,y:t.y,t:1.4,team:e.team,by:e});
 e.bt=3.2;
}
G.ai=(e,dt)=>{
 if(e.grab&&e!==G.sel)e.grab=null;
 if(e.sp==='bird'){birdAI(e,dt);return}
 if(e.team===0)ours(e,dt);else wild(e,dt);
};
})();