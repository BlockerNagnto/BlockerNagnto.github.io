(function(){
const G=window.G;
G.init();G.loadHash();
let last=performance.now(),acc=0;
function loop(t){
 const dt=Math.min(.05,(t-last)/1000);last=t;
 G.update(dt);G.draw();
 acc+=dt;if(acc>.25){acc=0;G.hud()}
 requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})();