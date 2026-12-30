// Holy Roly: the screen, touch, sound and saves around rules.js. art.js draws the tiles and pops.
{
const $=s=>document.querySelector(s),stage=$('#stage'),canvas=$('#game'),main=canvas.getContext('2d'),R=Rules,SIZES=[4,5,6,7];
const {PI:pi,sin,cos,max,min,abs,round:near,hypot,floor}=Math,U=x=>max(0,min(1,x));
const SAVE='roly.push.v1',data=(()=>{try{return JSON.parse(localStorage.getItem(SAVE))||{}}catch{return {}}})();
data.runs??={};data.bests??={};data.seen??={};data.mix??={music:100,sfx:100,musicOn:true,sfxOn:true};
const keep=()=>{try{localStorage.setItem(SAVE,JSON.stringify(data))}catch{}};
const LOOK='RBYGVTPOLW',look=v=>LOOK[(v-1)%LOOK.length];
let N=SIZES.includes(data.size)?data.size:5;

// ---- The board, seen through the game's own camera ----
// The tray is painted once on a sheet of its own and reused until it tips.
const sheet=document.createElement('canvas'),under=sheet.getContext('2d');let c=main,views,sheetKey='';
let w=1,h=1,K=60,cx=0,cy=0,t=0,lean=[0,0],leanTo=[0,0],shove=[0,0],view,dirty=true,G,held=-1,tiles=[],fx=[],gains=[],big=null,gate=null,still=0;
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
const at=q=>[q%N-(N-1)/2,floor(q/N)-(N-1)/2],DIR=[[1,0],[0,1],[-1,0],[0,-1]];
const slab=(x,y,z,a,b,r,f,s,l=2)=>view.rounded(x,y,z,a,b,r,f,s,l/106);
function size(){
 w=stage.clientWidth;h=stage.clientHeight;if(!w||!h)return;const d=min(2,devicePixelRatio||1);
 for(const x of [canvas,sheet]){x.width=near(w*d);x.height=near(h*d)}
 for(const x of [main,under]){x.setTransform(d,0,0,d,0,0);x.lineJoin=x.lineCap='round'}
 sheetKey='';K=min(w*.91/(N+.62),h*.9/((N+.62)*.78+.35));cx=w/2;cy=h/2+.08*K;
 views=[main,under].map(ctx=>MatchView.paint({K,ctx,P,poly,round:oval,grad,line,face:()=>0}));view=views[0];dirty=true
}
function drawMetal(x,y){
 const top=P(x,y,.14)[1]-.45*K;
 slab(x,y,.004,.954,.96,.075,'#0a1b30','#08192b',2.5);slab(x,y,.054,.91,.91,.077,'#25384d','#122a41',2);
 slab(x,y,.12,.9,.87,.08,grad(top,top+K,'#617d94','#3c566d','#30475e'),'#142c43',2);slab(x,y,.124,.8,.76,.066,null,'#92adc47a',1.7);
 for(const i of [-1,1])for(const j of [-1,1]){const [a,b]=P(x+i*.29,y+j*.27,.13);oval(a,b,.06*K,.05*K,'#12263a','#7893aa',1);oval(a,b-.5,.032*K,.028*K,'#8aa3b7')}
}
const free=()=>G.b.filter(v=>!v).length,low=()=>free()<=max(3,N-2);
function drawTray(){
 const e=N-5,m=N/2+.11,u=(N-1)/2,red=low()||G.over;
 for(let k=5;k;k--){c.save();c.translate(0,.1*K);slab(0,0,-.37,5.44+e+k*.085,5.44+e+k*.085,.14+k*.05,'#0313231f');c.restore()}
 for(const [z,a,b,r,f,s,l] of [[-.37,5.48,5.49,.14,'#061d33'],[-.29,5.51,5.5,.14,'#081527','#061223',3],[-.21,5.54,5.5,.14,'#223753','#142b49',2],[-.13,5.53,5.51,.14,'#345173','#547794',2],[-.042,5.52,5.5,.14,'#172c45','#0d213b',4],[-.032,5.48,5.46,.12,red?'#4a2030':'#203653',red?'#ff7a68':'#688aa4',red?4:1.5],[-.02,5.1,5.1,.047,'#122d49','#071e36',2]])slab(0,0,z,a+e,b+e,r,f,s,l);
 const top=P(0,-N/2)[1],bot=P(0,N/2)[1];
 for(const odd of [0,1]){c.beginPath();
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if((i+j)%2===odd){MatchView.corners.forEach(([a,b,x,y],n)=>{const q=P(i-u+a*.4935+x*.045,j-u+b*.4935+y*.045);n?c.lineTo(...q):c.moveTo(...q)});c.closePath()}
  style(grad(top,bot,...(odd?['#587a98','#4d6f8f']:['#779ab6','#6c8ead'])),'#263e57',.7)}
 // The low side is gold: the tiles went there.
 for(let d=0;d<4;d++){const [dx,dy]=DIR[d],on=G.d===d&&!G.over,O=N/2+.119;
  for(let k=0;k<4;k++){const a=(k-1.5)*N/4.1,x=dx*O-dy*a,y=dy*O+dx*a,l=.88*N/5,g=on?.17:.1;
   if(on)slab(x,y,.006,dx?.24:l+.1,dx?l+.1:.24,.1,'#ffc45c55');
   slab(x,y,.009,dx?g:l,dx?l:g,.05,on?'#ffda52':red?'#8a3a48':'#415b7a',on?'#fff39e':'#091d36',1.5)}}
 for(const i of [-1,1])for(const j of [-1,1]){slab(i*m,j*m,.009,.222,.222,.061,'#485f7a','#101c34',2);oval(...P(i*m,j*m,.014),.03*K,.025*K,'#aac7dd')}
}
const word=(s,x,y,z,f,l=6)=>{c.font=`700 ${z}px TitleBar,Impact`;c.textAlign='center';c.lineWidth=l;c.strokeStyle='#06172c';c.strokeText(s,x,y);c.fillStyle=f;c.fillText(s,x,y)};
function draw(){
 const now=[...lean,G.d,G.over,low(),G.b.map(v=>v<0?1:0).join('')].join();
 if(now!==sheetKey){sheetKey=now;c=under;view=views[1];c.clearRect(0,0,w,h);drawTray();G.b.forEach((v,q)=>v<0&&drawMetal(...at(q)));c=main;view=views[0]}
 c.clearRect(0,0,w,h);c.save();c.translate(...shove);c.drawImage(sheet,0,0,w,h);
 // The door a new tile comes through opens in mint, at the edge behind the push.
 if(gate){const a=U((t-gate.at)/.12)*(1-U((t-gate.at-.4)/.25)),[dx,dy]=DIR[gate.d],[x,y]=at(gate.q),X=x-dx*.62,Y=y-dy*.62;c.globalAlpha=a;
  slab(X,Y,.012,dx?.3:1,dx?1:.3,.09,'#5ffcdc','#d9fff7',3);
  for(const k of [.16,.42]){const o=P(x-dx*k,y-dy*k,.01),l=P(x-dx*(k+.14)-dy*.2,y-dy*(k+.14)+dx*.2,.01),r=P(x-dx*(k+.14)+dy*.2,y-dy*(k+.14)-dx*.2,.01);c.beginPath();c.moveTo(...l);c.lineTo(...o);c.lineTo(...r);c.strokeStyle='#5ffcdc';c.lineWidth=.08*K;c.stroke()}
  c.globalAlpha=1}
 // The tiles that the lifted one can land on.
 if(held>=0)for(let d=0;d<4;d++){const z=R.target(G.b,N,held,d);if(z>=0){const [x,y]=at(z);slab(x,y,.006,1.02,1.02,.12,'#5ffcdc66','#5ffcdc',6)}}
 for(const i of [...tiles].sort((a,b)=>(a.up||0)-(b.up||0)||a.y-b.y||a.x-b.x)){
  if(i.size<.02)continue;const up=i.up||0;if(i.dead)c.globalAlpha=.32;
  if(up>0){oval(...P(i.x,i.y,.02),.4*K,.3*K,'#04101f77');const [a,b]=P(i.x,i.y,.15);c.save();c.translate(a,b-up*K);if(i.turn!=null){c.rotate(i.turn*pi*2*i.way);c.scale(1,max(.12,abs(cos(i.turn*pi*2))))}c.translate(-a,-b)}
  view.box(i.x,i.y,look(i.v),i.size,0,0,i.flash||0);if(up>0)c.restore();c.globalAlpha=1
 }
 MatchView.MatchFX.paint(c,K,(q,z)=>P(...at(q),z),t,fx,false);c.globalAlpha=1;c.restore();
 for(const g of gains){const a=(t-g.at)/.8;if(a<0||a>1)continue;const [x,y]=P(...at(g.q),.5);c.globalAlpha=1-U((a-.55)/.45);word('+'+g.n,x,y-.45*K*a,max(20,.34*K),'#fff3c0');c.globalAlpha=1}
 if(big&&t-big.at<big.time){const a=max(0,t-big.at),n=big.n,col=big.color||['#ffd84d','#ffb02e','#ff8a3c','#ff6a5e','#ff5fa8','#c08bff'][min(5,n-2)],g=.8+.2*min(1,a/.08)+(a<.3?.12*sin(a*21)*(1-a/.3):0);
  c.save();c.globalAlpha=1-U((a-big.time+.3)/.3);c.translate(w/2,h/2);c.rotate(-.06);c.transform(g,0,-.122*g,g,0,0);const z=min(w*.3,60+14*(n||2));
  if(big.n){word('CHAIN',0,-z*.42,z*.46,'#f5fbff',8);word('x'+n,0,z*.62,z*1.15,col,10)}else{word(big.text,0,0,min(w*.15,64),col,10);if(big.sub)word(big.sub,0,w*.13,min(w*.11,46),'#fff3c0',8)}c.restore()}
 if(lesson())drawHand((t-still-.5)%2.6)
}
// A fingertip shows the first push and the first flip, until the player has done them.
const lesson=()=>!busy&&!G.over&&!hand&&t-still>.5&&(!data.seen.push||flipLesson()&&held<0);
const flipLesson=()=>data.seen.push>=6&&!data.seen.flip&&G.flips>0;
function firstFlip(){for(const d of [0,2,1,3])for(const q of G.b.keys())if(G.b[q]>0){const z=R.target(G.b,N,q,d);if(z>=0)return [q,z]}return null}
function drawHand(a){
 let A=[-1.1,0],B=[1.1,0],tap=0;if(data.seen.push){const f=firstFlip();if(!f)return;A=at(f[0]);B=at(f[1]);tap=1}
 const s=U((a-(tap?1:.6))/.7),u=s*s*(3-2*s),[x,y]=P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,.3),down=tap?a>.35&&a<.6||a>.9&&a<1.8:a>.35&&a<1.5;
 c.globalAlpha=U(a/.25)*(1-U((a-2)/.3));if(down)oval(x,y,.5*K,.5*K,null,'#ffffffaa',3);const r=.3*K*(down?.86:1);oval(x,y,r,r,'#fff5e8dd','#06172c',2.5);c.globalAlpha=1
}

// ---- Time. Nothing is drawn while nothing moves. ----
const jobs=new Set();let turn=0,last=0;
const tween=(secs,fn)=>new Promise(ok=>{const my=turn,from=t;jobs.add(()=>{if(my!==turn)return true;const u=U((t-from)/secs);fn?.(u);if(u<1)return false;ok();return true})});
function frame(now){
 requestAnimationFrame(frame);const dt=min(.05,(now-last)/1000||0);last=now;if($('#play').hidden||$('#settings').open)return;t+=dt;
 let live=jobs.size>0||fx.length||gains.length||big||gate||lesson();
 for(const j of [...jobs])if(j())jobs.delete(j);
 const r=1-Math.exp(-dt*15);for(const k of [0,1]){const a=leanTo[k]-lean[k];if(abs(a)>.0004){lean[k]+=a*r;live=true}else lean[k]=leanTo[k];if(abs(shove[k])>.05){shove[k]*=Math.exp(-dt*18);live=true}else shove[k]=0}
 fx=fx.filter(e=>t-e.at<1);gains=gains.filter(e=>t-e.at<.8);if(big&&t-big.at>big.time)big=null;if(gate&&t-gate.at>.7)gate=null;
 if(live||dirty){dirty=false;draw()}
}
const tip=d=>leanTo=d<0?[0,0]:DIR[d].map(x=>x*.12);

// ---- Sound: the game's own ----
const CUES={slideR:[3.41,.98],landR:[4.465,.68],slideL:[5.975,.98],pin1:[8.54,.92],match2:[12.735,1.6],pin4:[18.14,.92],win:[21.34,4.14],landL:[7.03,.68]};
let ac,buf,rolling,music,noise;const mix=data.mix;
function levels(){if(!ac)return;music.gain.value=mix.musicOn?.55*(mix.music/100)**2:0;noise.gain.value=mix.sfxOn?(mix.sfx/100)**2:0}
function openSound(){
 if(ac){if(ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{});return}
 try{ac=new (window.AudioContext||window.webkitAudioContext)();music=ac.createGain();noise=ac.createGain();music.connect(ac.destination);noise.connect(ac.destination);levels();ac.resume().catch(()=>{});
  const get=f=>fetch('game/'+f).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b));
  get('fx.mp3').then(b=>buf=b).catch(()=>{});
  get('music.mp3').then(b=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=b.duration>18.01?1105/48000:0;s.loopEnd=s.loopStart+18;s.connect(music);s.start(0,s.loopStart)}).catch(()=>{})}catch{ac=null}
}
function snd(k,vol=1,pitch=1){if(!mix.sfxOn||!buf||ac.state!=='running')return;const s=ac.createBufferSource(),g=ac.createGain(),[a,l]=CUES[k];s.buffer=buf;s.playbackRate.value=pitch;g.gain.value=vol;s.connect(g);g.connect(noise);s.start(0,a+(buf.duration>25.565?1105/48000:0),l);
 if(k.startsWith('slide')){try{rolling?.stop()}catch{}rolling=s}}
const buzz=x=>{try{navigator.vibrate?.(x)}catch{}};
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume().catch(()=>{})});

// ---- A run. Every board size keeps its own run and its own best score. ----
let busy=false,next=null,shown=0,tell=null;
const best=()=>data.bests[N]||0,mine=()=>data.runs[N];
const save=()=>{data.runs[N]=G;keep()};
const sit=()=>{tiles=[];G.b.forEach((v,q)=>{if(v>0){const [x,y]=at(q);tiles.push({v,q,x,y,size:1})}})};
const ended=()=>R.stuck(G.b,N)&&!(G.flips>0&&R.anyFlip(G.b,N));
function deal(anew){
 turn++;jobs.clear();busy=false;next=null;held=-1;fx=[];gains=[];big=gate=tell=null;const old=mine();
 G=!anew&&old&&!old.over?old:{b:R.begin(N),d:-1,score:0,pushes:0,chain:0,clears:0,flips:1,load:0,earned:0,over:false,old:best()};
 sit();if(!G.pushes)for(const i of tiles){i.size=0;tween(.2,u=>i.size=1-(1-u)**3)}
 lean=[0,0];tip(G.d);still=t;dirty=true;shown=G.score;$('#over').hidden=true;save();panel()
}
// Everything around the board: score, room left, the flip sign and one line of words.
function say(text,secs=2.6,tone=''){tell={text,tone,till:Date.now()+secs*1000};clearTimeout(say.t);say.t=setTimeout(coach,secs*1000+30);coach()}
function coach(){
 const n=free(),s=data.seen,e=$('#coach');let x='',tone='';
 if(G.over);
 else if(held>=0)x='Swipe toward a lit tile. You land on it and it pops.';
 else if(!busy&&R.stuck(G.b,N))x='No push left. Flip a tile to stay alive.',tone='warn';
 else if(tell&&Date.now()<tell.till){x=tell.text;tone=tell.tone}
 else if(low()&&G.pushes)x=n?(n===1?'1 square':n+' squares')+' free. When no tile can move, the run ends.':'Board full. Find a push that moves.',tone='warn';
 else if(!s.push)x='Swipe. Every tile slides to the end.';
 else if(s.push<3)x='A new tile rolls in from behind your push. The spot is luck.';
 else if(s.push<6)x='3 or more of a color that touch pop.';
 else if(flipLesson())x='Flip ready. Tap a tile, then swipe.';
 e.textContent=x;e.className=tone
}
function panel(){
 $('#sc').textContent=shown;$('#best').textContent=max(G.old,G.score);$('#sc').classList.toggle('best',G.old>0&&G.score>G.old);
 $('#room').firstChild.textContent=free();$('#room').classList.toggle('low',low());
 const f=$('#flip'),on=G.flips>0,goal=R.load(G.earned),left=goal-G.load;f.classList.toggle('on',on);f.style.setProperty('--k',(G.flips>=R.HOLD?100:100*G.load/goal)+'%');
 f.children[1].textContent=on?'FLIP READY':'FLIP IN '+left+(left===1?' PUSH':' PUSHES');f.children[2].textContent=G.flips;coach()
}
function count(){const a=shown,b=G.score;panel();if(a===b)return;const e=$('#sc');e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit');tween(.25,u=>{shown=near(a+(b-a)*u);e.textContent=shown})}
function record(){if(G.score>best())data.bests[N]=G.score}
async function show(phases,d){
 for(const [n,p] of phases.entries()){
  if(p.moves){
   const goes=p.moves.map(([a,b])=>{const i=tiles.find(z=>z.q===a&&!z.taken);i.taken=true;const [x,y]=at(b);return {i,x0:i.x,y0:i.y,x,y,b}});for(const g of goes)g.i.taken=false;
   snd(d>1?'slideL':'slideR',.7);
   await tween(n?.14:.13,u=>{const k=u**1.7;for(const g of goes){g.i.x=g.x0+(g.x-g.x0)*k;g.i.y=g.y0+(g.y-g.y0)*k}});
   for(const g of goes)g.i.q=g.b;snd('landR',.55);buzz(8);shove=DIR[d].map((x,k)=>x*K*(k?.035:.05))
  }else{
   pop(p);if(p.link>1){G.chain=max(G.chain,p.link);big={n:p.link,at:t,time:1};shove=DIR[d].map(x=>x*K*.06*min(4,p.link))}
   await tween(p.link>1?.42:.34)
  }
 }
}
function pop(p){
 const gone=p.pops.flat(),hit=tiles.filter(i=>gone.includes(i.q));
 fx.push({at:t+.1,matches:p.pops.map(g=>({cells:g,color:look(hit.find(i=>i.q===g[0]).v)})),cells:hit.map(i=>({q:i.q,color:look(i.v)}))});
 gains.push({q:p.pops[0][floor(p.pops[0].length/2)],n:p.gain,at:t+.12});for(const i of hit)i.q=-9;
 snd('match2',.8,2**([0,2,4,5,7,9,11,12][min(7,p.link-1)]/12));buzz([14,20,20+8*p.link]);
 tween(.24,u=>{for(const i of hit){i.flash=.6*U(u*2.2);i.size=u<.4?1+.12*sin(u/.4*pi):max(0,1-((u-.4)/.6)**2)}}).then(()=>tiles=tiles.filter(i=>!hit.includes(i)))
}
// The whole board is clear: a burst on every square, and the prize.
async function clear(){
 const prize=R.clearPrize(N);big={text:'BOARD CLEAR!',sub:'+'+prize,color:'#5ffcdc',at:t,time:1.7};snd('win',.9);buzz([30,40,60,40,90]);
 fx.push({at:t+.05,matches:[],cells:[...G.b.keys()].filter(q=>G.b[q]>=0&&(q+floor(q/N))%2===0).map((q,i)=>({q,color:LOOK[i%4]}))});await tween(.75)
}
async function swipe(d){
 if(!G||G.over)return;if(busy){next=d;return}if(held>=0)return hop(held,d);
 const r=R.push(G.b,N,d);
 if(!r){shove=DIR[d].map((x,k)=>x*K*(k?.05:.07));buzz(5);dirty=true;return}
 // Worked out and saved at once, so leaving in the middle loses nothing. The drawing follows.
 busy=true;const my=turn,was=R.colors(N,G.pushes),kinds=R.colors(N,G.pushes+1),brand=kinds>was,wipe=R.empty(r.b),in1=R.enter(r.b,N,d,kinds,Math.random,r.links,brand?kinds:0),comes=[in1];let b=in1.b;
 const wipe2=R.empty(b);while(R.empty(b)){const e=R.enter(b,N,d,kinds);comes.push(e);b=e.b}
 let got=false;G.b=b;G.d=d;G.pushes++;G.score+=r.score+in1.score+(wipe+wipe2)*R.clearPrize(N);G.clears+=wipe+wipe2;data.seen.push=(data.seen.push||0)+1;
 if(G.flips<R.HOLD&&++G.load>=R.load(G.earned)){G.load=0;G.earned++;G.flips++;got=true}
 const end=ended(),had=G.old>0&&shown>G.old;G.over=end;record();save();G.over=false;tip(d);coach();
 await show(r.phases,d);if(my!==turn)return;if(wipe){await clear();if(my!==turn)return}
 for(const [n,e] of comes.entries()){await roll(e,d,brand&&!n);if(my!==turn)return;if(!n&&wipe2){await clear();if(my!==turn)return}}
 if(got){const f=$('#flip');f.classList.remove('new');void f.offsetWidth;f.classList.add('new');snd('pin4',.8);buzz([10,30,20]);say('Flip ready. Tap a tile, then swipe.')}
 if(brand)say('A new color joins. It gets harder from here.',3);
 if(!had&&G.old>0&&G.score>G.old)say('New best! Keep going.',3,'win');
 rest(end)
}
function rest(end){
 busy=false;still=t;count();if(end)return finish();if(next!=null){const n=next;next=null;swipe(n)}
}
async function roll(e,d,brand){
 const [x,y]=at(e.to),i={v:e.v,q:e.to,x,y,size:1};
 if(e.rolled){ // It waits a moment outside the edge, then rolls all the way down.
  const [a,b]=at(e.from),X=a-DIR[d][0]*1.15,Y=b-DIR[d][1]*1.15,quick=next!=null;Object.assign(i,{x:X,y:Y,size:.2});gate={q:e.from,d,at:t};tiles.push(i);
  await tween(quick?.05:brand?.3:.12,u=>i.size=.2+.8*u);if(brand){i.flash=.6;tween(.4,u=>i.flash=.6*(1-u))}
  await tween(quick?.1:.17,u=>{const k=u**1.4;i.x=X+(x-X)*k;i.y=Y+(y-Y)*k});snd('landR',.35)
 }else{i.up=.9;tiles.push(i);await tween(.18,u=>i.up=.9*(1-u*u)+.001);i.up=0;snd('landR',.35)}
 dirty=true;if(e.phases.length)await show(e.phases,d)
}
async function finish(){
 G.over=true;save();record();held=-1;coach();const my=turn,rec=G.score>G.old&&G.score>0;tally('run-end');
 shove=[0,K*.08];snd('landL',.9);buzz([40,60,90]);dirty=true;
 // The board goes dark tile by tile, so the end is seen before it is read.
 const all=[...tiles].sort((a,b)=>a.y-b.y||a.x-b.x);await tween(.35);if(my!==turn)return;
 await tween(.7,u=>all.forEach((i,n)=>i.dead=n<u*all.length));if(my!==turn)return;await tween(.25);if(my!==turn)return;
 if(rec)snd('win',.9);const e=$('#over');e.querySelector('h2').textContent=rec?'NEW BEST!':'BOARD FULL';
 $('#why').textContent=rec?'The board filled up and no push moved a tile.':'No push can move a tile, so the run is over.';e.querySelector('strong').textContent=G.score;
 $('#sum').textContent=[N+'x'+N+' board',rec?G.old?'It was '+G.old:'':'Best '+best(),G.chain>1?'Longest chain x'+G.chain:'',G.clears?G.clears+(G.clears>1?' board clears':' board clear'):''].filter(Boolean).join('  •  ');e.hidden=false
}

// ---- The flip ----
function lift(q){
 const i=tiles.find(i=>i.q===held);if(i){const a=i.up||0;tween(.08,u=>i.up=a*(1-u))}
 held=q;still=t;dirty=true;coach();if(q<0)return;const k=tiles.find(i=>i.q===q);snd('pin1',.6);buzz(8);tween(.1,u=>k.up=.3*u)
}
async function hop(q,d){
 const r=R.flip(G.b,N,q,d);if(!r){shove=DIR[d].map(x=>x*K*.04);buzz(5);dirty=true;return}
 busy=true;held=-1;tell=null;const my=turn,i=tiles.find(i=>i.q===q),hit=tiles.find(i=>i.q===r.to),x0=i.x,y0=i.y,[x,y]=at(r.to),far=hypot(x-x0,y-y0),wipe=R.empty(r.b),comes=[];let b=r.b;
 while(R.empty(b)){const e=R.enter(b,N,d,R.colors(N,G.pushes));comes.push(e);b=e.b}
 G.b=b;G.flips--;G.score+=r.score+(wipe?R.clearPrize(N):0);if(wipe)G.clears++;data.seen.flip=1;tally('flip');const end=ended();G.over=end;record();save();G.over=false;coach();
 snd('slideR',.5,1.25);i.way=d===2?-1:1;i.q=-8;
 await tween(.34+.03*far,u=>{const s=u**1.25;i.x=x0+(x-x0)*s;i.y=y0+(y-y0)*s;i.up=.3*(1-u)+(.95+.12*far)*sin(pi*u)+.001;i.turn=u<1?u:null});if(my!==turn)return;
 i.up=0;i.turn=null;i.q=r.to;hit.q=-9;shove=[0,K*.09];
 fx.push({at:t,matches:[],cells:[{q:r.to,color:look(hit.v)}]});gains.push({q:r.to,n:r.gain,at:t+.05});snd('match2',.85);snd('landR',.8);buzz([22,20,40]);
 tween(.1,u=>hit.size=1-u).then(()=>tiles=tiles.filter(z=>z!==hit));
 await tween(.2,u=>i.size=1+.22*sin(u*pi)*(1-u*.5));if(my!==turn)return;i.size=1;
 await show(r.phases,d);if(my!==turn)return;if(wipe){await clear();if(my!==turn)return}
 for(const e of comes){await roll(e,d);if(my!==turn)return}rest(end)
}

// ---- Touch: the push starts as soon as the finger has clearly moved ----
let hand=null;
function cell(x,y){const b=canvas.getBoundingClientRect();let best=-1,far=.62*K;for(let q=0;q<N*N;q++){const [a,e]=P(...at(q),.14),s=hypot(a+b.left-x,(e+b.top-y)/.8);if(s<far){far=s;best=q}}return best}
function tap(x,y,on){
 if(busy||G.over)return;if(on?.closest('#flip')){if(G.flips&&held<0)say('Tap a tile, then swipe.');return}
 const q=cell(x,y);if(held>=0){for(let d=0;d<4;d++)if(q>=0&&R.target(G.b,N,held,d)===q)return hop(held,d);if(q===held||q<0||G.b[q]<1)return lift(-1)}
 if(q<0||G.b[q]<1)return;if(!G.flips){const n=R.load(G.earned)-G.load;say('No flip yet. '+n+(n===1?' more push loads one.':' more pushes load one.'));buzz(5);return}lift(q)
}
$('#play').addEventListener('pointerdown',e=>{openSound();if(hand||e.target.closest('button')||!$('#over').hidden)return;hand={id:e.pointerId,x:e.clientX,y:e.clientY,on:e.target,done:false};dirty=true});
addEventListener('pointermove',e=>{if(!hand||hand.done||e.pointerId!==hand.id)return;const x=e.clientX-hand.x,y=e.clientY-hand.y;if(hypot(x,y)<22)return;hand.done=true;swipe(abs(x)>abs(y)?(x>0?0:2):(y>0?1:3))});
addEventListener('pointerup',e=>{if(hand&&e.pointerId===hand.id){const p=hand;hand=null;still=t;openSound();if(!p.done)tap(p.x,p.y,p.on)}});
addEventListener('pointercancel',e=>{if(hand&&e.pointerId===hand.id)hand=null});
addEventListener('keydown',e=>{if($('#play').hidden||settings.open||!$('#over').hidden)return;const d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);if(d>=0){e.preventDefault();openSound();swipe(d)}});

// ---- The shell: home, how to play, settings ----
const settings=$('#settings');
function home(){
 turn++;jobs.clear();if(G&&!$('#play').hidden)held=-1;$('#play').hidden=true;$('#home').hidden=false;$('#home').dataset.view='home';
 $('#sizes').innerHTML=SIZES.map(n=>`<button type="button" data-n="${n}" aria-pressed="${n===N}">${n}x${n}<small>${data.bests[n]||'New'}</small></button>`).join('');
 const g=mine();$('#homePlay').firstChild.textContent=g&&!g.over&&g.pushes?'CONTINUE':'PLAY'
}
function play(anew){openSound();$('#home').hidden=true;$('#play').hidden=false;data.size=N;deal(anew);size()}
$('#sizes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.n;if(n===N)return play();N=n;data.size=n;keep();home();$(`[data-n="${n}"]`).focus({preventScroll:true})});
$('#homePlay').addEventListener('click',()=>play());$('#back').addEventListener('click',home);$('#overHome').addEventListener('click',home);$('#again').addEventListener('click',()=>deal(true));
for(const id of ['#shellGear','#gear'])$(id).addEventListener('click',()=>{const inGame=!$('#play').hidden;$('#setNew').hidden=!inGame||G.over;unsure();mixer();settings.showModal()});
for(const id of ['#done','#closeSettings'])$(id).addEventListener('click',()=>settings.close());
settings.addEventListener('click',e=>{if(e.target===settings&&e.detail){const b=settings.getBoundingClientRect();if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)settings.close()}});
let from='';$('#howToPlay').addEventListener('click',()=>{from=$('#play').hidden?'home':'play';settings.close();$('#play').hidden=true;$('#home').hidden=false;$('#home').dataset.view='help'});
$('#helpDone').addEventListener('click',()=>{if(from==='play'){$('#home').hidden=true;$('#play').hidden=false;size()}else home()});
// Starting over asks once more, on the button itself.
const unsure=()=>{$('#setNew').textContent='START OVER';$('#setNew').dataset.sure=''};
$('#setNew').addEventListener('click',e=>{if(!e.target.dataset.sure&&G.pushes){e.target.dataset.sure=1;e.target.textContent='TAP AGAIN TO START OVER';return}settings.close();deal(true)});
$('#setShare').addEventListener('click',e=>shareGame(e.currentTarget,best(),N+'x'+N));$('#overShare').addEventListener('click',e=>shareGame(e.currentTarget,G.score,N+'x'+N));
function mixer(){for(const k of ['music','sfx']){$(`#${k}Toggle`).setAttribute('aria-checked',mix[k+'On']);const v=$(`#${k}Volume`);v.value=mix[k];v.style.setProperty('--value',mix[k]+'%');$(`#${k}Value`).textContent=mix[k]+'%'}levels()}
for(const k of ['music','sfx']){$(`#${k}Toggle`).addEventListener('click',()=>{openSound();mix[k+'On']=!mix[k+'On'];keep();mixer()});$(`#${k}Volume`).addEventListener('input',e=>{mix[k]=+e.target.value;if(mix[k])mix[k+'On']=true;keep();mixer()})}
home();const splash=$('#splash'),leave=()=>{if(splash.classList.contains('out'))return;splash.classList.add('out');setTimeout(()=>splash.remove(),300)};
splash.addEventListener('pointerdown',leave);addEventListener('keydown',leave,{once:true});setTimeout(leave,1400);
new ResizeObserver(size).observe(stage);document.fonts?.ready.then(()=>dirty=true);requestAnimationFrame(frame);
window.__roly={get G(){return G},get N(){return N},get tiles(){return tiles},get busy(){return busy},get held(){return held},data,P,at,set(b,x={}){turn++;jobs.clear();busy=false;next=null;held=-1;Object.assign(G,{b,over:false},x);shown=G.score;sit();dirty=true;panel()}}
}
