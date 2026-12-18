(function(){
const CM=8,W=2560,rnd=(a,b)=>a+Math.random()*(b-a);
const G=window.G={W,t:0,n:0,ents:[],fx:[],foods:[],veins:[],wild:[],pecks:[],food:60,spores:0,tech:0,sel:null,mark:null,shake:0,camOn:true,zoom:3,over:false,cam:{x:W/2,y:W/2},inp:{x:0,y:0,bite:false},sh:{x:W/2,y:W/2},spT:10,rnd};
G.SP={ant:{n:'螞蟻',s:.5*CM,hp:3,sp:50,d:1.2},beetle:{n:'甲蟲',s:2*CM,hp:12,sp:38,d:4},gecko:{n:'壁虎',s:10*CM,hp:50,sp:70,d:14},bird:{n:'巨鳥',s:25*CM,hp:300,sp:0,d:0},tail:{n:'尾巴',s:30,hp:8,sp:0,d:0}};
G.wr=v=>(v%W+W)%W;
G.wd=(a,b)=>{let d=b-a;if(d>W/2)d-=W;if(d<-W/2)d+=W;return d};
G.spawn=(sp,x,y,team,o)=>{const S=G.SP[sp],e=Object.assign({id:++G.n,sp,x,y,a:rnd(0,6.28),s:S.s,team,q:rnd(.6,1.4),leader:0,dead:0,age:0,ph:rnd(0,9),hue:team===0?rnd(100,180):rnd(15,45),tail:true},o);e.max=e.hp=S.hp*e.q;G.ents.push(e);return e};
G.move=(e,tx,ty,dt,m)=>{let da=Math.atan2(G.wd(e.y,ty),G.wd(e.x,tx))-e.a;da=Math.atan2(Math.sin(da),Math.cos(da));e.a+=Math.max(-1,Math.min(1,da))*dt*6;const v=G.SP[e.sp].sp*(m||1)*dt;e.x=G.wr(e.x+Math.cos(e.a)*v);e.y=G.wr(e.y+Math.sin(e.a)*v);e.ph+=dt*8};
G.drive=(e,dt)=>{const m=Math.hypot(G.inp.x,G.inp.y);if(m>.12)G.move(e,e.x+G.inp.x*100,e.y+G.inp.y*100,dt,Math.min(1,m))};
G.init=()=>{
 const c=G.sh,far=()=>{let x,y;do{x=rnd(0,W);y=rnd(0,W)}while(Math.hypot(G.wd(c.x,x),G.wd(c.y,y))<300);return[x,y]};
 G.sel=G.spawn('beetle',c.x+60,c.y,0,{leader:1,q:1.2});
 for(let i=0;i<6;i++)G.spawn('ant',c.x+rnd(-70,70),c.y+rnd(-70,70),0);
 for(const[k,n]of[['ant',30],['beetle',12],['gecko',7],['bird',1]])for(let i=0;i<n;i++)G.spawn(k,...far(),1);
 for(let i=0;i<16;i++){const p=far();G.wild.push({x:p[0],y:p[1],r:rnd(0,6)})}
 for(let i=0;i<45;i++)G.foods.push(i<14?{x:c.x+rnd(-250,250),y:c.y+rnd(-250,250)}:{x:rnd(0,W),y:rnd(0,W)});
};
G.update=dt=>{
 if(G.over)return;G.t+=dt;
 const ours=G.ents.filter(e=>e.team===0&&!e.dead&&!e.eaten);
 G.food-=dt*.04*ours.length;
 if(G.food<0){G.food=0;for(const e of ours)e.hp-=dt*.4}
 G.spores+=G.veins.length*.4*dt;
 if(G.tech>0)G.food+=G.veins.length*.3*dt;
 if(G.tech>1&&(G.spT-=dt)<=0){G.spT=10;G.spawn('ant',G.sh.x+rnd(-50,50),G.sh.y+rnd(-50,50),0)}
 if(G.foods.length<45&&Math.random()<dt)G.foods.push({x:rnd(0,W),y:rnd(0,W)});
 for(const e of G.ents){
  e.age+=dt;if(e.biteT>0)e.biteT-=dt;if(e.markT>0)e.markT-=dt;
  if(e.dead||e.eaten)continue;
  if(e.sp==='tail'){e.ph+=dt*14;if(e.age>7)e.eaten=1;continue}
  if(e.team===0){
   if(e.zombie&&e.hp<e.max*.3)e.hp+=dt*.3;
   if(e.hp<-e.max*.5){e.eaten=1;continue}
   for(let i=G.foods.length;i--;){const f=G.foods[i];if(Math.hypot(G.wd(e.x,f.x),G.wd(e.y,f.y))<e.s*.5+8){G.foods.splice(i,1);G.food+=6}}
  }
  if(e===G.sel){G.drive(e,dt);if(G.inp.bite)G.bite(e,dt)}else G.ai(e,dt);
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