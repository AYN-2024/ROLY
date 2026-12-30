// Swipe to the end: the page around rules.js. art.js holds the game's own tiles and pops.
{
const $=s=>document.querySelector(s),stage=$('#stage'),canvas=$('#game'),main=canvas.getContext('2d'),R=Rules,SIZES=[4,5,6];let N=5;
const {PI:pi,sin,cos,max,min,abs,round:near,hypot,floor}=Math,U=x=>max(0,min(1,x));
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
// Six switches. Flip is the one part that is a second move, not a change to the push.
const PARTS=[['join','Join','Two of the same join into the next one.'],
 ['pop','Pop 3','Three or more of the same that touch pop.'],
 ['chain','Chains','After a pop the rest slide on, and can pop again.'],
 ['metal','Metal','Blocks that never move. Tiles stop against them.'],
 ['lean','Lean','The new tile rolls in with your push.'],
 ['flip','Flip','Tap a tile, then swipe. It jumps on the next one and pops it.']];
// Step on the ladder -> look. After 11 the looks start again, the number keeps counting.
const LOOK='RBYGVTPOLWK',look=v=>LOOK[(v-1)%LOOK.length];

// ---- The board on the screen, with the game's own camera ----
// The tray is painted once on a sheet of its own and reused until it tips.
const sheet=document.createElement('canvas'),under=sheet.getContext('2d');let c=main,views,sheetKey='';
let w=1,h=1,K=60,cx=0,cy=0,t=0,lean=[0,0],leanTo=[0,0],shove=[0,0],view,dirty=true,G,o;
const grad=(a,b,...k)=>{const g=c.createLinearGradient(0,a,0,b);k.forEach((v,i)=>g.addColorStop(i/(k.length-1),v));return g};
const style=(f,s,l)=>{if(f){c.fillStyle=f;c.fill()}if(s&&l){c.strokeStyle=s;c.lineWidth=l;c.stroke()}};
const poly=(p,f,s,l)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();style(f,s,l)};
const line=(a,b,s,l)=>{c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=s;c.lineWidth=l;c.stroke()};
const oval=(x,y,a,b,f,s,l)=>{if(a<=0||b<=0)return;c.beginPath();c.ellipse(x,y,a,b,0,0,pi*2);style(f,s,l)};
function P(x,y0,z=0){
 const y=y0*cos(lean[1])+z*sin(lean[1]);z=z*cos(lean[1])-y0*sin(lean[1]);
 const a=x*cos(lean[0])+z*sin(lean[0]),b=z*cos(lean[0])-x*sin(lean[0]),p=K*24/(24-y*.656059-b*.75471);
 return [cx+a*p,cy+(y*.75471-b*.656059)*p]
}
const at=q=>[q%N-(N-1)/2,floor(q/N)-(N-1)/2];
const slab=(x,y,z,a,b,r,f,s,l=2)=>view.rounded(x,y,z,a,b,r,f,s,l/106);
function size(){
 w=stage.clientWidth;h=stage.clientHeight;const d=min(2,devicePixelRatio||1);
 if(canvas.width!==near(w*d)||canvas.height!==near(h*d)){canvas.width=near(w*d);canvas.height=near(h*d)}
 sheet.width=canvas.width;sheet.height=canvas.height;sheetKey='';for(const x of [main,under]){x.setTransform(d,0,0,d,0,0);x.lineJoin=x.lineCap='round'}
 K=min(w*.93/(N+.62),h*.93/((N+.62)*.78+.35));cx=w/2;cy=h/2;
 views=[main,under].map(ctx=>MatchView.paint({K,ctx,P,poly,round:oval,grad,line,face:()=>0,step:()=>o?.join}));view=views[0];dirty=true
}
function drawMetal(x,y){
 const z=0,top=P(x,y,z+.14)[1]-.45*K;
 slab(x,y,z+.004,.954,.96,.075,'#0a1b30','#08192b',2.5);slab(x,y,z+.054,.91,.91,.077,'#25384d','#122a41',2);
 slab(x,y,z+.12,.9,.87,.08,grad(top,top+K,'#617d94','#3c566d','#30475e'),'#142c43',2);slab(x,y,z+.124,.8,.76,.066,null,'#92adc47a',1.7);
 for(const i of [-1,1])for(const j of [-1,1]){const [a,b]=P(x+i*.29,y+j*.27,z+.13);oval(a,b,.06*K,.05*K,'#12263a','#7893aa',1);oval(a,b-.5,.032*K,.028*K,'#8aa3b7')}
}
function drawTray(){
 const e=N-5,m=N/2+.11,u=(N-1)/2;
 for(let k=5;k;k--){c.save();c.translate(0,.1*K);slab(0,0,-.37,5.44+e+k*.085,5.44+e+k*.085,.14+k*.05,'#0313231f');c.restore()}
 for(const [z,a,b,r,f,s,l] of [[-.37,5.48,5.49,.14,'#061d33'],[-.29,5.51,5.5,.14,'#081527','#061223',3],[-.21,5.54,5.5,.14,'#223753','#142b49',2],[-.13,5.53,5.51,.14,'#345173','#547794',2],[-.042,5.52,5.5,.14,'#172c45','#0d213b',4],[-.032,5.48,5.46,.12,'#203653','#688aa4',1.5],[-.02,5.1,5.1,.047,'#122d49','#071e36',2]])slab(0,0,z,a+e,b+e,r,f,s,l);
 const top=P(0,-N/2)[1],low=P(0,N/2)[1];
 for(const odd of [0,1]){c.beginPath();
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if((i+j)%2===odd){MatchView.corners.forEach(([a,b,x,y],n)=>{const q=P(i-u+a*.4935+x*.045,j-u+b*.4935+y*.045);n?c.lineTo(...q):c.moveTo(...q)});c.closePath()}
  style(grad(top,low,...(odd?['#587a98','#4d6f8f']:['#779ab6','#6c8ead'])),'#263e57',.7)}
 // With Lean on, the low side is gold.
 for(let d=0;d<4;d++){const dx=[1,0,-1,0][d],dy=[0,1,0,-1][d],on=o.lean&&G.d===d&&!G.over,O=N/2+.119;
  for(let k=0;k<4;k++){const a=(k-1.5)*N/4.1,x=dx*O-dy*a,y=dy*O+dx*a,l=.88*N/5,g=on?.17:.1;
   if(on)slab(x,y,.006,dx?.24:l+.1,dx?l+.1:.24,.1,'#ffc45c55');
   slab(x,y,.009,dx?g:l,dx?l:g,.05,on?'#ffda52':'#415b7a',on?'#fff39e':'#091d36',1.5)}}
 for(const i of [-1,1])for(const j of [-1,1]){slab(i*m,j*m,.009,.222,.222,.061,'#485f7a','#101c34',2);oval(...P(i*m,j*m,.014),.03*K,.025*K,'#aac7dd')}
}
let held=-1,tiles=[],fx=[],gains=[],big=null;
function draw(){
 const now=[...lean,o.lean?G.d:-1,G.over,G.b.map(v=>v<0?1:0).join('')].join();
 if(now!==sheetKey){sheetKey=now;c=under;view=views[1];c.clearRect(0,0,w,h);drawTray();G.b.forEach((v,q)=>v<0&&drawMetal(...at(q)));c=main;view=views[0]}
 c.clearRect(0,0,w,h);c.save();c.translate(...shove);c.drawImage(sheet,0,0,w,h);
 // The tiles that the lifted one can land on.
 if(held>=0)for(let d=0;d<4;d++){const z=R.target(G.b,N,held,d);if(z>=0){const [x,y]=at(z);slab(x,y,.006,1.02,1.02,.12,'#5ffcdc66','#5ffcdc',6)}}
 for(const i of [...tiles].sort((a,b)=>(a.up||0)-(b.up||0)||a.y-b.y||a.x-b.x)){
  if(i.size<.02)continue;const up=i.up||0,air=up>0;
  if(air){oval(...P(i.x,i.y,.02),.4*K,.3*K,'#04101f77');const [a,b]=P(i.x,i.y,.15);c.save();c.translate(a,b-up*K);if(i.turn!=null){c.rotate(i.turn*pi*2*i.way);c.scale(1,max(.12,abs(cos(i.turn*pi*2))))}c.translate(-a,-b)}
  view.box(i.x,i.y,look(i.v),i.size,0,0,i.flash||0);
  if(o.join){const s=i.size,[a,b]=P(i.x,i.y,.3*s),n=''+i.v,f=(n.length>1?.29:.33)*K*s;
   c.save();c.translate(a,b+(look(i.v)==='R'?.05*K*s:0));c.scale(1,.86);c.font=`700 ${f}px TitleBar,Impact`;c.textAlign='center';c.fillStyle=MatchView.palettes[look(i.v)][4];c.fillText(n,0,f*.36);c.restore()}
  if(air)c.restore()}
 MatchView.MatchFX.paint(c,K,(q,z)=>P(...at(q),z),t,fx,false);c.globalAlpha=1;c.restore();
 for(const g of gains){const a=(t-g.at)/.8;if(a<0||a>1)continue;const [x,y]=P(...at(g.q),.5);c.globalAlpha=1-U((a-.55)/.45);c.font=`700 ${.34*K}px TitleBar,Impact`;c.textAlign='center';c.lineWidth=6;c.strokeStyle='#06172c';c.strokeText('+'+g.n,x,y-.45*K*a);c.fillStyle='#fff3c0';c.fillText('+'+g.n,x,y-.45*K*a);c.globalAlpha=1}
 if(big&&t-big.at<.9){const a=max(0,t-big.at),n=big.n,col=['#ffd84d','#ffb02e','#ff8a3c','#ff6a5e','#ff5fa8','#c08bff'][min(5,n-2)],z=min(w*.36,70+16*n),g=.86+.14*min(1,a/.07);
  c.save();c.globalAlpha=.92*(1-U((a-.5)/.35));c.translate(w/2,h/2);c.rotate(-.06);c.transform(g,0,-.122*g,g,0,0);c.font=`bold ${z}px TitleBar,Impact`;c.textAlign='center';c.lineWidth=9;c.strokeStyle='#06172c';c.strokeText('x'+n,0,z*.36+4);c.fillStyle=col;c.fillText('x'+n,0,z*.36);c.restore()}
}

// ---- Time. Nothing is drawn while nothing moves. ----
const jobs=new Set();let turn=0,last=0;
const tween=(secs,fn)=>new Promise(ok=>{const my=turn,from=t;jobs.add(()=>{if(my!==turn)return true;const u=U((t-from)/secs);fn?.(u);if(u<1)return false;ok();return true})});
function frame(now){
 const dt=min(.05,(now-last)/1000||0);last=now;t+=dt;let live=jobs.size>0||fx.length||gains.length||big;
 for(const j of [...jobs])if(j())jobs.delete(j);
 const r=1-Math.exp(-dt*15);for(const k of [0,1]){const a=leanTo[k]-lean[k];if(abs(a)>.0004){lean[k]+=a*r;live=true}else lean[k]=leanTo[k];if(abs(shove[k])>.05){shove[k]*=Math.exp(-dt*18);live=true}else shove[k]=0}
 fx=fx.filter(e=>t-e.at<1);gains=gains.filter(e=>t-e.at<.8);if(big&&t-big.at>.9)big=null;
 if(live||dirty){dirty=false;draw()}requestAnimationFrame(frame)
}
const DIR=[[1,0],[0,1],[-1,0],[0,-1]],tip=d=>leanTo=!o.lean||d<0?[0,0]:DIR[d].map(x=>x*.12);

// ---- Sound: the game's own ----
const CUES={slideR:[3.41,.98],landR:[4.465,.68],slideL:[5.975,.98],pin1:[8.54,.92],match2:[12.735,1.6],pin4:[18.14,.92],win:[21.34,4.14],landL:[7.03,.68]};
let ac,buf,sound=read('swipe.sound',true),rolling;
function openSound(){
 if(!sound)return;if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return}
 try{ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{});const get=f=>fetch(f).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b));
  get('fx.mp3').then(b=>buf=b).catch(()=>{});
  get('music.mp3').then(b=>{const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=.55;s.buffer=b;s.loop=true;s.loopStart=b.duration>18.01?1105/48000:0;s.loopEnd=s.loopStart+18;s.connect(g);g.connect(ac.destination);s.start(0,s.loopStart)}).catch(()=>{})}catch{ac=null}
}
function snd(k,vol=1,pitch=1){if(!sound||!buf||ac.state!=='running')return;const s=ac.createBufferSource(),g=ac.createGain(),[a,l]=CUES[k];s.buffer=buf;s.playbackRate.value=pitch;g.gain.value=vol;s.connect(g);g.connect(ac.destination);s.start(0,a+(buf.duration>25.565?1105/48000:0),l);
 if(k.startsWith('slide')){try{rolling?.stop()}catch{}rolling=s}}
const buzz=x=>{try{navigator.vibrate?.(x)}catch{}};
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():sound&&ac.resume()});

// ---- A run. Every mix of switches keeps its own run and its own best score. ----
const runs=read('swipe.runs',{}),bests=read('swipe.bests',{});
o=read('swipe.parts',{join:false,pop:true,chain:true,metal:true,lean:true,flip:true});
const key=()=>PARTS.filter(p=>o[p[0]]).map(p=>p[0]).join('-')+(N===4?'':'@'+N);
N=SIZES.includes(read('swipe.size',5))?read('swipe.size',5):5;
let busy=false,next=null,shown=0;
const save=()=>{runs[key()]=G;keep('swipe.runs',runs)};
const lay=()=>{tiles=[];G.b.forEach((v,q)=>{if(v>0){const [x,y]=at(q);tiles.push({v,q,x,y,size:1})}})};
function open(anew){
 turn++;jobs.clear();busy=false;next=null;held=-1;fx=[];gains=[];big=null;const old=runs[key()];
 G=!anew&&old&&!old.over?old:{b:R.begin(N,o),d:-1,score:0,moves:0,chain:0,ms:0,over:false};G.old??=bests[key()]||0;G.flips??=1;G.load??=0;
 lay();if(!G.moves)for(const i of tiles){i.size=0;tween(.2,u=>i.size=1-(1-u)**3)}
 tip(G.d);sheetKey='';dirty=true;$('#say').textContent='';$('#over').hidden=true;save();words(1)
}
function words(now){
 charge(); if(now)shown=G.score;$('#score').textContent=shown;$('#best').textContent=max(G.old||0,G.score);
 $('#sw').innerHTML=PARTS.map(([k,n,say])=>`<button role="switch" data-k="${k}" aria-checked="${!!o[k]}">${n}<i></i><p>${say}</p></button>`).join('');const z=$('#size');z.textContent=N+'x'+N;z.setAttribute('aria-label','Board size '+N+' by '+N+'. Tap to change.');$('#waves').style.display=sound?'':'none'
}
function charge(){const e=$('#flips');e.hidden=!o.flip;e.firstChild.textContent=G.flips;e.lastChild.style.setProperty('--k',(G.flips>=R.HOLD?100:G.load/R.LOAD*100)+'%')}
function count(){const a=shown,b=G.score;if(a===b)return;tween(.25,u=>{shown=near(a+(b-a)*u);$('#score').textContent=shown});$('#best').textContent=max(G.old||0,b)}
const spring=u=>1+.2*sin(u*pi)*(1-u*.4);
// Draws what the rules worked out, one phase after the other.
async function show(phases,d){
 for(const [n,p] of phases.entries()){
  if(p.moves.length){
   const goes=p.moves.map(([a,b,j])=>{const i=tiles.find(z=>z.q===a&&!z.taken);i.taken=true;const [x,y]=at(b);return {i,x0:i.x,y0:i.y,x,y,b,j}});
   for(const g of goes){g.i.taken=false;g.i.next=g.b}
   snd(d>1?'slideL':'slideR',.7);
   await tween(n?.12:.13,u=>{const k=u**1.7;for(const g of goes){g.i.x=g.x0+(g.x-g.x0)*k;g.i.y=g.y0+(g.y-g.y0)*k}});
   for(const g of goes)g.i.q=g.b;
   snd('landR',.55);buzz(8);shove=DIR[d].map((x,k)=>x*K*(k?.035:.05))
  }
  if(p.fused.length)join(p);
  if(p.pops.length){pop(p);await tween(.34)}
  if(p.link>1&&o.chain&&(p.fused.length||p.pops.length)){big={n:p.link,at:t};G.chain=max(G.chain,p.link);if(p.fused.length)await tween(.16)}
  dirty=true
 }
}
function join(p){
 for(const q of p.fused){const both=tiles.filter(i=>i.q===q),i=both[0];tiles=tiles.filter(z=>z.q!==q||z===i);i.v=p.b[q];tween(.18,u=>{i.size=spring(u);i.flash=.45*(1-u)});gains.push({q,n:2**i.v*(o.chain?p.link:1),at:t})}
 snd('pin4',.75,2**(min(12,max(...p.fused.map(q=>p.b[q])))/12));buzz(14)
}
function pop(p){
 const gone=p.pops.flat(),hit=tiles.filter(i=>gone.includes(i.q));
 fx.push({at:t+.1,matches:p.pops.map(g=>({cells:g,color:look(hit.find(i=>i.q===g[0]).v)})),cells:hit.map(i=>({q:i.q,color:look(i.v)}))});
 gains.push({q:p.pops[0][floor(p.pops[0].length/2)],n:p.gain,at:t+.12});for(const i of hit)i.q=-9;
 snd('match2',.8,2**([0,2,4,5,7,9,11,12][min(7,p.link-1)]/12));buzz([14,20,20+6*p.link]);
 tween(.24,u=>{for(const i of hit){i.flash=.6*U(u*2.2);i.size=u<.4?1+.12*sin(u/.4*pi):max(0,1-((u-.4)/.6)**2)}}).then(()=>tiles=tiles.filter(i=>!hit.includes(i)))
}
async function swipe(d){
 if(G.over)return;if(busy){next=d;return}if(held>=0)return hop(held,d);
 const r=R.swipe(G.b,N,d,o);
 if(!r){shove=DIR[d].map((x,k)=>x*K*(k?.05:.07));buzz(5);dirty=true;return}
 busy=true;const my=turn,f=R.fresh(r.b,N,d,o,Math.random,r.links);
 // Counted and saved at once, so leaving in the middle loses nothing.
 let end=f.b;const more=[];while(end.every(v=>v<1)){const e=R.fresh(end,N,-1,{...o,lean:false});more.push(e);end=e.b}
 G.ms+=min(20000,Date.now()-(swipe.at||Date.now()));swipe.at=Date.now();
 G.b=end;G.d=d;G.score+=r.score+f.score;G.moves++;if(o.flip&&G.flips<R.HOLD&&++G.load>=R.LOAD){G.load=0;G.flips++}G.over=ended();const done=G.over,k=key();tip(d);
 if((bests[k]||0)<G.score){bests[k]=G.score;keep('swipe.bests',bests)}save();G.over=false;charge();
 await show(r.phases,d);if(my!==turn)return;
 for(const e of [f,...more])await enter(e,d);if(my!==turn)return;
 count();
 busy=false;if(done)return finish();if(o.flip&&R.stuck(G.b,N,o))$('#say').textContent='No push left. Tap a tile and flip.';if(next!=null){const n=next;next=null;swipe(n)}
}
const ended=()=>R.stuck(G.b,N,o)&&!(o.flip&&G.flips>0&&R.anyFlip(G.b,N));
// ---- The flip ----
function lift(q){
 const i=tiles.find(i=>i.q===held);if(i){const my=turn,a=i.up||0;tween(.08,u=>i.up=a*(1-u))}
 held=q;if(q<0){dirty=true;return}const k=tiles.find(i=>i.q===q);snd('pin1',.6);buzz(8);tween(.1,u=>k.up=.3*u)
}
async function hop(q,d){
 const r=R.flip(G.b,N,q,d,o);if(!r){shove=DIR[d].map(x=>x*K*.04);buzz(5);dirty=true;return}
 busy=true;held=-1;const my=turn,i=tiles.find(i=>i.q===q),hit=tiles.find(i=>i.q===r.to),x0=i.x,y0=i.y,[x,y]=at(r.to),far=hypot(x-x0,y-y0);
 G.b=r.b;G.flips--;G.score+=r.score;G.chain=max(G.chain,r.links>1?r.links:0);while(G.b.every(v=>v<1))G.b=R.fresh(G.b,N,-1,{...o,lean:false}).b;
 G.over=ended();const done=G.over,k=key();if((bests[k]||0)<G.score){bests[k]=G.score;keep('swipe.bests',bests)}save();G.over=false;charge();$('#say').textContent='';
 snd('slideR',.5,1.25);i.way=d===2?-1:1;i.q=-8;
 await tween(.34+.03*far,u=>{const s=u**1.25;i.x=x0+(x-x0)*s;i.y=y0+(y-y0)*s;i.up=.3*(1-u)+(.95+.12*far)*sin(pi*u)+.001;i.turn=u<1?u:null});
 i.up=0;i.turn=null;i.q=r.to;hit.q=-9;shove=[0,K*.09];
 fx.push({at:t,matches:[],cells:[{q:r.to,color:look(hit.v)}]});gains.push({q:r.to,n:r.gain,at:t+.05});snd('match2',.85);snd('landR',.8);buzz([22,20,40]);
 tween(.1,u=>hit.size=1-u).then(()=>tiles=tiles.filter(z=>z!==hit));
 await tween(.2,u=>i.size=1+.22*sin(u*pi)*(1-u*.5));i.size=1;
 await show(r.phases,d);if(my!==turn)return;
 if(tiles.filter(z=>z.q>=0).length!==G.b.filter(v=>v>0).length)lay();
 count();busy=false;dirty=true;if(done)return finish();if(next!=null){const n=next;next=null;swipe(n)}
}
// The square under the finger, or -1.
function cell(x,y){const b=canvas.getBoundingClientRect();let best=-1,far=.6*K;for(let q=0;q<N*N;q++){const [a,c]=P(...at(q),.14),s=hypot(a+b.left-x,(c+b.top-y)/.8);if(s<far){far=s;best=q}}return best}
function tap(x,y){
 if(!o.flip||busy||G.over)return;const q=cell(x,y);
 if(held>=0){for(let d=0;d<4;d++)if(q>=0&&R.target(G.b,N,held,d)===q)return hop(held,d);if(q===held||q<0||G.b[q]<1)return lift(-1)}
 if(q<0||G.b[q]<1)return;if(!G.flips){$('#say').textContent='No flip yet. Keep pushing to load one.';buzz(5);return}lift(q)
}
async function enter(f,d){
 const [x,y]=at(f.to),i={v:f.v,q:f.to,x,y,size:1};
 if(f.from===f.to&&!(o.lean&&d>=0&&!f.join&&R.step(f.from,(d+2)%4,N)<0)){i.size=0;tiles.push(i);const a=tween(.13,u=>i.size=1-(1-u)**2);if(f.phases.some(p=>p.pops.length))await a}
 else{ // Over the high side, then all the way down.
  const [a,b]=at(f.from),X=a-DIR[d][0]*.9,Y=b-DIR[d][1]*.9;i.x=X;i.y=Y;i.size=.5;tiles.push(i);
  await tween(.15,u=>{const k=u**1.4;i.x=X+(x-X)*k;i.y=Y+(y-Y)*k;i.size=min(1,.5+u*1.5)});snd('landR',.3)}
 const rest=f.phases.filter((p,n)=>n||p.fused.length);if(rest.length)await show(rest,max(d,0))
}
function finish(){
 G.over=true;save();tip(-1);dirty=true;const k=key(),top=max(...G.b),rec=G.score>G.old;note(k);
 snd(rec?'win':'landL',.9);buzz(rec?[30,40,60]:40);const my=turn;
 tween(.55).then(()=>{if(my!==turn)return;const e=$('#over');e.children[0].textContent=rec?'New best!':'No way left';e.children[1].textContent=G.score;
  e.children[2].textContent=[rec?(G.old?'It was '+G.old:''):'To beat: '+bests[k],o.join?'Highest tile '+top:'',G.chain>1?'Chain x'+G.chain:''].filter(Boolean).join('  ·  ');e.hidden=false})
}

// ---- Touch: the push starts as soon as the finger has clearly moved ----
let hand=null,eat=false; // A swipe may start on a switch: then it is a swipe, not a press.
const app=$('#app');
app.addEventListener('pointerdown',e=>{if(hand)return;const b=e.target.closest('button');if(b&&!b.dataset.k)return;eat=false;openSound();hand={id:e.pointerId,x:e.clientX,y:e.clientY,done:false,on:!!b}});
addEventListener('pointermove',e=>{
 if(!hand||hand.done||e.pointerId!==hand.id)return;const x=e.clientX-hand.x,y=e.clientY-hand.y;if(hypot(x,y)<22)return;
 hand.done=true;eat=hand.on;openSound();swipe(abs(x)>abs(y)?(x>0?0:2):(y>0?1:3))
});
addEventListener('pointerup',e=>{if(hand&&e.pointerId===hand.id){const h=hand;hand=null;if(!h.done&&!h.on)tap(h.x,h.y)}});addEventListener('pointercancel',e=>{if(hand&&e.pointerId===hand.id)hand=null});
addEventListener('keydown',e=>{const d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);if(d>=0){e.preventDefault();openSound();swipe(d)}});
let sure;const calm=()=>{clearTimeout(sure);sure=0;const b=$('#new');b.classList.remove('sure');if(b.dataset.i)b.innerHTML=b.dataset.i};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;if(eat&&b.dataset.k&&e.detail){eat=false;return}openSound();
 if(b.id==='new'){if(!sure&&G.moves&&!G.over){b.dataset.i=b.innerHTML;b.textContent='New run?';b.classList.add('sure');sure=setTimeout(calm,2500)}else{calm();if(!G.over)note(key(),true);open(true)}return}
 calm();if(b.id==='go')open(true);
 else if(b.id==='size'){N=SIZES[(SIZES.indexOf(N)+1)%SIZES.length];keep('swipe.size',N);snd('pin1',.6);open();size()}
 else if(b.id==='mute'){sound=!sound;keep('swipe.sound',sound);if(sound)openSound();else ac?.suspend();words()}
 else if(b.dataset.k){const k=b.dataset.k;o[k]=!o[k];let extra='';
  // Something has to clear the board: Join, Pop 3 or both.
  if(!o.join&&!o.pop){const other=k==='join'?'pop':'join';o[other]=true;extra=other==='pop'?' Pop 3 came on.':' Join came on.'}
  keep('swipe.parts',o);snd('pin1',.6);open();$('#say').textContent=extra.trim();document.querySelector(`[data-k=${k}]`)?.focus({preventScroll:true})}
});

// ---- Finished runs are saved with the page, per mix ----
const wait=[];let db=null,saving=false;
function note(k,quit){if(!G.moves)return;wait.push([k,{score:G.score,moves:G.moves,top:max(...G.b),chain:G.chain,secs:near(G.ms/1000),at:new Date().toISOString(),...(quit?{quit}:{})}]);send()}
async function send(){
 if(!db||saving)return;saving=true;
 try{while(wait.length){const k=wait[0][0],mine=wait.filter(x=>x[0]===k),d=db.doc('runs/'+k.replace('@','-size')),s=await d.get(),old=s.exists?s.data().runs||[]:[];
  await d.set({runs:[...old,...mine.map(x=>x[1])].slice(-200)});for(const x of mine)wait.splice(wait.indexOf(x),1)}}catch{}saving=false
}
window.claude?.use?.('db').then(x=>{db=x;send()}).catch(()=>{});

open();size();new ResizeObserver(size).observe(stage);document.fonts?.ready.then(()=>dirty=true);requestAnimationFrame(frame);
window.__swipe={get N(){return N},get G(){return G},get tiles(){return tiles},get busy(){return busy},get o(){return o},get held(){return held},P,at,set(b,x={}){turn++;jobs.clear();busy=false;held=-1;Object.assign(G,{b,over:false},x);lay();dirty=true}}
}
