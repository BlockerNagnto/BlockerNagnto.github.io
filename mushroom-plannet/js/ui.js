(function(){
const G=window.G,$=id=>document.getElementById(id),pn=$('pn'),cv=$('c');
let mode='',pid=null,ox=0,oy=0;
cv.addEventListener('pointerdown',e=>{if(pid!==null)return;pid=e.pointerId;ox=e.clientX;oy=e.clientY;cv.setPointerCapture(pid)});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;let dx=(e.clientX-ox)/50,dy=(e.clientY-oy)/50;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}G.inp.x=dx;G.inp.y=dy});
const up=e=>{if(e.pointerId===pid){pid=null;G.inp.x=G.inp.y=0}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const b=$('bite');
b.addEventListener('pointerdown',e=>{G.inp.bite=true;G.inp.tap=true;e.preventDefault()});
['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,()=>G.inp.bite=false));
const K={};
addEventListener('keydown',e=>{K[e.key]=1;if(e.key===' '){G.inp.bite=true;G.inp.tap=true}key()});
addEventListener('keyup',e=>{K[e.key]=0;if(e.key===' ')G.inp.bite=false;key()});
function key(){G.inp.x=(K.d||K.ArrowRight?1:0)-(K.a||K.ArrowLeft?1:0);G.inp.y=(K.s||K.ArrowDown?1:0)-(K.w||K.ArrowUp?1:0)}
const TT=[['礦化',20],['生靈',50],['孢子船',120]];
const mine=()=>G.ents.filter(e=>e.team===0&&!e.dead&&!e.eaten);
function render(){
 if(mode==='ro'){
  let s='';
  for(const k of['ant','beetle','gecko','bird']){
   const a=mine().filter(e=>e.sp===k).sort((x,y)=>y.q-x.q);if(!a.length)continue;
   s+=`<h4>${G.SP[k].n}</h4>`;
   for(const e of a)s+=`<div class=r><span>品質${Math.round(e.q*100)}${e.leader?' ★首領':''}</span><button data-a=L data-i=${e.id}>首領</button><button data-a=P data-i=${e.id}>操作</button><button data-a=S data-i=${e.id}>獻祭</button></div>`;
  }
  pn.innerHTML=s||'沒有生物';
 }else if(mode==='te'){
  pn.innerHTML=`<div>孢子 ${Math.floor(G.spores)}</div>`+TT.map((t,i)=>`<div class=r><span>${t[0]}　孢子${t[1]}</span><button data-a=T data-i=${i} ${G.tech>i?'disabled':''}>${G.tech>i?'完成':'研發'}</button></div>`).join('');
 }else if(mode==='cr'&&!pn.firstChild){
  pn.innerHTML='<div class=r><select id=cs><option value=ant>螞蟻<option value=beetle>甲蟲<option value=gecko>壁虎</select><input id=ch type=range min=0 max=360 value=140><button data-a=C>生成</button></div><div id=qr></div>';
 }
}
function show(m){mode=mode===m?'':m;pn.hidden=!mode;pn.innerHTML='';render()}
$('bRo').onclick=()=>show('ro');$('bTe').onclick=()=>show('te');$('bCr').onclick=()=>show('cr');
$('bSw').onclick=()=>{const l=mine();if(l.length)G.sel=l[(l.indexOf(G.sel)+1)%l.length]};
$('bCam').onclick=()=>{G.camOn=!G.camOn;$('bCam').style.opacity=G.camOn?1:.5};
$('bZ').onclick=()=>{G.zoom=G.zoom>2.5?2:G.zoom>1.5?1.2:3};
$('bR').onclick=()=>location.reload();
pn.addEventListener('click',ev=>{
 const t=ev.target.closest('button');if(!t)return;
 const a=t.dataset.a,e=G.ents.find(o=>o.id==t.dataset.i);
 if(a==='L'&&e){e.leader=e.leader?0:1}
 if(a==='P'&&e)G.sel=e;
 if(a==='S'&&e){e.eaten=1;G.spores+=e.q*8}
 if(a==='T'){const i=+t.dataset.i;if(i===G.tech&&G.spores>=TT[i][1]){G.spores-=TT[i][1];G.tech++;if(G.tech>=3)G.over=true}}
 if(a==='C'){
  const sp=$('cs').value,hu=+$('ch').value,q=Math.round(60+Math.random()*80);
  G.spawn(sp,G.sh.x+40,G.sh.y+40,0,{hue:hu,q:q/100});
  const url=location.href.split('#')[0]+'#c='+sp+','+hu+','+q;
  $('qr').innerHTML='';if(window.QRCode)new QRCode($('qr'),{text:url,width:160,height:160});else $('qr').textContent=url;
 }
 if(mode!=='cr')render();
});
G.loadHash=()=>{
 if(!location.hash.startsWith('#c='))return;
 const[sp,hu,q]=location.hash.slice(3).split(',');
 if(G.SP[sp]&&sp!=='bird'&&sp!=='tail')G.spawn(sp,G.sh.x+40,G.sh.y+40,0,{hue:+hu||140,q:(+q||100)/100});
};
G.hud=()=>{
 $('hf').textContent='食物 '+Math.floor(G.food);$('hs').textContent='孢子 '+Math.floor(G.spores);$('hn').textContent='族群 '+mine().length;
 if(G.over){$('et').textContent='星球耗盡，蘑菇榮光不息';$('end').hidden=false}
 else if(!G.sel){$('et').textContent='菌群覆滅';$('end').hidden=false}
 if(mode==='ro'||mode==='te')render();
};
})();