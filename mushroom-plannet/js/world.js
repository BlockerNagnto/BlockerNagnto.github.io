(function(){
const CM=8,W=2560,rnd=(a,b)=>a+Math.random()*(b-a);
const G=window.G={W,t:0,n:0,ents:[],fx:[],foods:[],veins:[],wild:[],pecks:[],food:60,spores:0,tech:0,sel:null,mark:null,shake:0,camOn:true,zoom:3,over:false,cam:{x:W/2,y:W/2},inp:{x:0,y:0,bite:false,tap:false},sh:{x:W/2,y:W/2},spT:10,rnd};
G.SP={ant:{n:'螞蟻',s:.5*CM,hp:5,sp:34,d:1},beetle:{n:'甲蟲',s:2*CM,hp:14,sp:30,d:3},gecko:{n:'壁虎',s:10*CM,hp:50,sp:60,d:8},bird:{n:'巨鳥',s:150,hp:300,sp:0,d:0},tail:{n:'尾巴',s:30,hp:8,sp:0,d:0}};
G.wr=v=>(v%W+W)%W;
G.wd=(a,b)=>{let d=b-a;if(d>W/2)d-=W;if(d<-W/2)d+=W;return d};
G.spawn=(sp,x,y,team,o)=>{const S=G.SP[sp],e=Object.assign({id:++G.n,sp,x,y,hx:x,hy:y,a:rnd(0,6.28),s:S.s,team,q:rnd(.7,1.3),leader:0,dead:0,age:0,cd:0,carry:0,ph:rnd(0,9),hue:team===0?rnd(100,180):rnd(15,45),tail:true},o);e.max=e.hp=S.hp*e.q;G.ents.push(e);return e};
G.move=(e,tx,ty,dt,m)=>{let da=Math.atan2(G.wd(e.y,ty),G.wd(e.x,tx))-e.a;da=Math.atan2(Math.sin(da),Math.cos(da));e.a+=Math.max(-1,Math.min(1,da))*dt*6;const v=G.SP[e.sp].sp*(m||1)*dt;e.x=G.wr(e.x+Math.cos(e.a)*v);e.y=G.wr(e.y+Math.sin(e.a)*v);e.ph+=dt*8};
G.drive=(e,dt)=>{const m=Math.hypot(G.inp.x,G.inp.y);if(m>.12)G.move(e,e.x+G.inp.x*100,e.y+G.inp.y*100,dt,Math.min(1,m))};
G.circ=e=>{const n=e.sp==='gecko'?5:3,h=e.s*.35,r=e.s*.14,c=[];for(let i=0;i<n;i++){const o=(i/(n-1)-.5)*2*h;c.push({x:e.x+Math.cos(e.a)*o,y:e.y+Math.sin(e.a)*o,r})}return c};
G.feet=o=>[-1,1].map(sy=>({x:G.wr(o.x+Math.cos(o.a)*30-Math.sin(o.a)*sy*40),y:G.wr(o.y+Math.sin(o.a)*30+Math.cos(o.a)*sy*40),r:38}));
G.init=()=>{
 const c=G.sh,far=()=>{let x,y;do{x=rnd(0,W);y=rnd(0,W)}while(Math.hypot(G.wd(c.x,x),G.wd(c.y,y))<350);return[x,y]};
 G.sel=G.spawn('gecko',c.x+70,c.y,0,{leader:1,q:1.2,a:0});
 for(let i=0;i<5;i++)G.spawn('ant',c.x+rnd(-70,70),c.y+rnd(-70,70),0);
 for(const[k,n]of[['ant',30],['beetle',10],['gecko',5],['bird',3]])for(let i=0;i<n;i++)G.spawn(k,...far(),1);
 for(let i=0;i<16;i++){const p=far();G.wild.push({x:p[0],y:p[1],r:rnd(0,6)})}
 for(let i=0;i<45;i++)G.foods.push(i<14?{x:c.x+rnd(-250,250),y:c.y+rnd(-250,250)}:{x:rnd(0,W),y:rnd(0,W)});
};
G.update=dt=>{
 if(G.over)return;G.t+=dt;
 const ours=G.ents.filter(e=>e.team===0&&!e.dead&&!e.eaten),nodes=G.veins.concat([{x:G.sh.x,y:G.sh.y,R:80}]);
 G.food-=dt*.04*ours.length;
 if(G.food<0){G.food=0;for(const e of ours)e.hp-=dt*.4}
 G.spores+=G.veins.length*.4*dt;
 if(G.tech>0)G.food+=G.veins.length*.3*dt;
 if(G.tech>1&&(G.spT-=dt)<=0){G.spT=10;G.spawn('ant',G.sh.x+rnd(-50,50),G.sh.y+rnd(-50,50),0)}
 if(G.foods.length<45&&Math.random()<dt)G.foods.push({x:rnd(0,W),y:rnd(0,W)});
 for(const e of G.ents){
  e.age+=dt;if(e.biteT>0)e.biteT-=dt;if(e.markT>0)e.markT-=dt;if(e.cd>0)e.cd-=dt;
  if(e.dead||e.eaten)continue;
  if(e.sp==='tail'){e.ph+=dt*14;if(e.age>7)e.eaten=1;continue}
  if(e.team===0){
   if(e.hp<-e.max*.5){e.eaten=1;continue}
   for(let i=G.foods.length;i--;){const f=G.foods[i];if(Math.hypot(G.wd(e.x,f.x),G.wd(e.y,f.y))<e.s*.5+8){G.foods.splice(i,1);e.carry+=6}}
   for(const n of nodes)if(Math.hypot(G.wd(e.x,n.x),G.wd(e.y,n.y))<(n.R||22)+e.s*.3){
    if(e.carry>0){G.food+=e.carry;e.carry=0}
    if(e.hp<e.max){
     if(e===G.sel){if(G.food>0){const h=Math.min(e.max-e.hp,6*dt);e.hp+=h;G.food-=h*.5}}
     else e.hp=Math.min(e.max,e.hp+.6*dt);
    }
   }
  }
  if(e===G.sel){if(!G.grapple(e,dt)){G.drive(e,dt);if(G.inp.bite||G.inp.tap){G.bite(e);G.inp.tap=false}}}
  else G.ai(e,dt);
 }
 const bodies=G.ents.filter(e=>!e.dead&&!e.eaten&&e.sp!=='tail'&&e.sp!=='bird'&&!e.grab);
 for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
  const a=bodies[i],b=bodies[j];
  if(Math.hypot(G.wd(a.x,b.x),G.wd(a.y,b.y))>(a.s+b.s)*.5)continue;
  const ca=G.circ(a),cb=G.circ(b);
  for(const p of ca)for(const q of cb){
   const dx=G.wd(p.x,q.x),dy=G.wd(p.y,q.y),d=Math.hypot(dx,dy),m=p.r+q.r;
   if(d<m&&d>0){const k=(m-d)/d,wa=b.s/(a.s+b.s),wb=a.s/(a.s+b.s);a.x=G.wr(a.x-dx*k*wa);a.y=G.wr(a.y-dy*k*wa);b.x=G.wr(b.x+dx*k*wb);b.y=G.wr(b.y+dy*k*wb)}
  }
 }
 G.ents=G.ents.filter(e=>!e.eaten&&!(e.dead&&e.age>90));
 if(!G.sel||G.sel.eaten||G.sel.dead||G.sel.team!==0)G.sel=G.ents.find(e=>e.team===0&&!e.dead)||null;
 G.tickPecks(dt);
 for(const p of G.fx){p.l-=dt;if(p.k==='p'||p.k==='f'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96}}
 G.fx=G.fx.filter(p=>p.l>0).slice(-500);
 G.shake*=Math.pow(.01,dt);
 const c=G.camOn&&G.sel?G.sel:G.sh;
 G.cam.x=G.wr(G.cam.x+G.wd(G.cam.x,c.x)*Math.min(1,dt*6));
 G.cam.y=G.wr(G.cam.y+G.wd(G.cam.y,c.y)*Math.min(1,dt*6));
};
})();