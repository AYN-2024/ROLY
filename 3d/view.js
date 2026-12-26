// Connects the 3D scene to the live game. build.mjs places this file inside the
// game's closure. It reads the game state and never changes it. Without WebGL
// `look` stays null and the flat board is drawn as before.
const lookCanvas=document.getElementById('scene');
const lookSharpest=min(2,window.devicePixelRatio||1);
let look=null,lookOrbit=[0,0],lookSeen=0,lookPath=null,lookThud=-9;
try{look=Roly3D.create(lookCanvas)}catch{lookCanvas.hidden=true}

function lookResize(pixels){look?.resize(canvas.getBoundingClientRect(),pixels)}
lookResize(lookSharpest);

// Drop the resolution on a phone that cannot keep up. If that does not help, the
// phone itself is limiting the rate, as in low power mode, so sharpness comes back.
const lookPace={steps:[1.5,1.2,1].filter(n=>n<lookSharpest),gaps:[],now:lookSharpest,before:null,slow:0};
function lookMeasure(now){
 const p=lookPace,gap=now-lookSeen;lookSeen=now;
 if(!p.steps||gap>.2)return;
 p.gaps.push(gap);
 if(p.gaps.length<60)return;
 const middle=p.gaps.sort((a,b)=>a-b)[30];p.gaps=[];
 if(p.before!=null&&middle>p.slow*.9){lookResize(p.before);p.steps=null;return}
 if(middle<.0215||!p.steps.length){p.before=null;return}
 p.before=p.now;p.slow=middle;p.now=p.steps.shift();lookResize(p.now)
}

// Where each tile is, with a full flip while it flies.
function lookTiles(){
 let turn=null;
 if(path.toss&&!action){
  const x=path.toss%5,y=Math.trunc(path.toss/5);
  turn=[x*ca+y*sa,y*ca-x*sa]
 }
 return poses().map(o=>{
  const lift=(o.lift||0)*1.3;
  let flip=null;
  if(turn&&!o.still){
   const k=U((t-startSlide)/(landAt-startSlide))*1.12-.012*(o.from%5+floor(o.from/5));
   flip=[...turn,TAU*S((k-.08)/.84)]
  }
  return {x:o.x,y:o.y,lift,size:o.size,color:o.color,flash:o.flash,flip}
 })
}
// The empty cell that the first decks ask the player to fill.
function lookTargets(){
 if(!openingTip||!guideHold||!tip?.side||lesson||fastIntro)return [];
 return move(state,dir,heading+tip.side).tiles.filter(o=>o.clear&&state[o.to]==='.').map(o=>point(o.to))
}
function lookScene(){
 const now=performance.now()/1000,dt=min(.1,max(0,now-lookSeen));
 lookMeasure(now);
 // Leaning the phone moves the eye a little, so the room has real depth.
 const ease=1-exp(-dt*9),lean=v=>max(-20,min(20,v))*pi/180;
 lookOrbit[0]+=(lean(labTilt.x)*.3-lookOrbit[0])*ease;
 lookOrbit[1]+=(lean(labTilt.y)*.2-lookOrbit[1])*ease;
 // Thrown tiles land with weight.
 if(path!==lookPath||action){
  if(lookPath?.toss&&!lookPath.thud){lookPath.thud=true;lookThud=t;labBuzz(22)}
  lookPath=path
 }
 const hit=t-lookThud,thud=hit>=0&&hit<.5?-.16*sin(hit*21)*exp(-9*hit):0;
 look.paint({
  theta,roll:.24*Math.tanh(angle*1.7/.24),lift:(588-cy)/58+thud,orbit:lookOrbit,time:t,
  tiles:lookTiles(),walls:decks[deckIndex].walls,targets:lookTargets(),events,
  lamps:rollLights(dir,phase,theta).sort((a,b)=>a.edge-b.edge||a.slot-b.slot).map(o=>({...o,lit:o.lit&&!finished()&&!action,done:!!action}))
 })
}
// The flat layer keeps the counters, buttons, words and sparks.
function lookFrame(){
 lookScene();
 c.clearRect(0,0,W,H);
 // A soft shade keeps the prompts readable over the table and its gold line.
 if(guideHold||noRoute&&!spin&&!action||labTossNext||labNote&&t<labNote.until||labWarning()?.[0])scope(()=>{
  c.translate(360,955);c.scale(1,.2);glow(0,0,430,'#030d26',.85)
 });
 V.MatchFX.paint(c,K,onDeck,t,events,true)
}
function lookPaused(){
 lookCanvas.style.opacity=paused&&ui('home').hidden?.3:1;
 if(!paused)return;
 scope(()=>{c.globalCompositeOperation='source-atop';rect(0,0,W,H,0,'#041529c8')})
}
// Behind the home page the tray keeps rocking and turning slowly.
let lookIdling=0;
function lookIdle(){
 cancelAnimationFrame(lookIdling);
 if(!look||document.hidden||ui('home').hidden)return;
 const s=performance.now()/1000;
 lookCanvas.style.opacity=1;
 look.paint({theta:s*.22,roll:.12*sin(s*1.6),lift:.06*sin(s*1.1),orbit:[0,0],time:0,events:[],targets:[],
  walls:decks[deckIndex].walls,
  tiles:[...decks[deckIndex].b].flatMap((color,q)=>color==='.'?[]:[{x:point(q)[0],y:point(q)[1],lift:0,size:1,color,flash:0,flip:null}]),
  lamps:rollLights(1,(s%period),s*.22).sort((a,b)=>a.edge-b.edge||a.slot-b.slot)});
 lookIdling=requestAnimationFrame(lookIdle)
}
document.addEventListener('visibilitychange',lookIdle);
