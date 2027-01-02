// Holy Roly: the screen, touch, sound and saves around rules.js. art.js draws the tiles and pops.
{
const $=s=>document.querySelector(s),stage=$('#stage'),canvas=$('#game'),main=canvas.getContext('2d'),R=Rules,SIZES=[4,5,6,7];
const {PI:pi,sin,cos,max,min,abs,round:near,hypot,floor}=Math,U=x=>max(0,min(1,x));
const SAVE='roly.push.v1',NEW=/[?&]new\b/.test(location.search),data=(()=>{try{if(NEW)return {};return JSON.parse(localStorage.getItem(SAVE))||{}}catch{return {}}})();
data.runs??={};data.bests??={};data.seen??={};data.learn??={};data.mix??={music:100,sfx:100,musicOn:true,sfxOn:true};
// ?new=1 plays as somebody who has never opened the game, and leaves the real saves alone.
const keep=()=>{try{if(!NEW)localStorage.setItem(SAVE,JSON.stringify(data))}catch{}};
const LOOK='RBYGVTPOLW',look=v=>LOOK[(v-1)%LOOK.length];
// ---- The package: a level, the daily board, or null for endless play ----
let MODE=null,tinting=null;data.stars??={};data.days??={};data.look??='night';
const slot=()=>MODE?MODE.kind==='level'?'L'+MODE.n:'D'+MODE.key:N,luck=k=>MODE?Levels.rng(MODE.seed,k):Math.random,kindsAt=p=>MODE?.k||R['colors'](N,p);
const left=g=>g.t==='pop'?max(0,g.n-(G.got?.[g.v]||0)):g.t==='score'?max(0,g.n-G.score):g.t==='chain'?+(G.chain<g.n):+(G.clears<1);
const won=()=>MODE.goals.length>0&&MODE.goals.every(g=>!left(g)),out=()=>G.pushes>=MODE.limit;
// A look turns the tray and its metal around the color wheel. Tiles never change, so they stay as easy to tell apart.
const looks={night:{name:'NIGHT',need:0},lagoon:{name:'MINT',need:8,h:-42,s:1.25},dusk:{name:'DUSK',need:30,h:66,s:1.1},ember:{name:'EMBER',need:80,h:152,s:.95}};
const tinted={};
function tint(x){
 const L=tinting;if(!L?.h||typeof x!=='string'||x[0]!=='#')return x;const key=L.h+x;if(tinted[key])return tinted[key];
 const [r,g,b]=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255),M=max(r,g,b),m=min(r,g,b),d=M-m,l=(M+m)/2;let H=0;if(d)H=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;
 // Gold, mint and the red warning keep their color: only the blues turn.
 if(!d||H<2.9||H>4.3||x.startsWith('#5ffcdc'))return tinted[key]=x;
 const S=min(1,d/(1-abs(2*l-1))*L.s);return tinted[key]=`hsla(${(H*60+L.h+360)%360},${S*100}%,${l*100}%,${x.length>7?parseInt(x.slice(7),16)/255:1})`
}

let N=SIZES.includes(data.size)?data.size:5;

// ---- The board, seen through the game's own camera ----
// The tray is painted once on a sheet of its own and reused until it tips.
const sheet=document.createElement('canvas'),under=sheet.getContext('2d');let c=main,views,sheetKey='';
let w=1,h=1,K=60,cx=0,cy=0,t=0,lean=[0,0],leanTo=[0,0],shove=[0,0],view,dirty=true,G,held=-1,tiles=[],fx=[],gains=[],big=null,gate=null,rings=null,still=0;
const grad=(a,b,...k)=>{const g=c.createLinearGradient(0,a,0,b);k.forEach((v,i)=>g.addColorStop(i/(k.length-1),tint(v)));return g};
const style=(f,s,l)=>{f=tint(f);s=tint(s);if(f){c.fillStyle=f;c.fill()}if(s&&l){c.strokeStyle=s;c.lineWidth=l;c.stroke()}};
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
const free=()=>G.b.filter(v=>!v).length-(G.coming?1:0),low=()=>free()<=max(3,N-2);
function drawTray(){
 const e=N-5,m=N/2+.11,u=(N-1)/2,red=low()||G.over&&!G.won;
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
 const now=[data.look,...lean,G.d,G.over,low(),G.b.map(v=>v<0?1:0).join('')].join();
 if(now!==sheetKey){sheetKey=now;c=under;view=views[1];c.clearRect(0,0,w,h);tinting=looks[data.look];drawTray();G.b.forEach((v,q)=>v<0&&drawMetal(...at(q)));tinting=null;c=main;view=views[0]}
 c.clearRect(0,0,w,h);c.save();c.translate(...shove);c.drawImage(sheet,0,0,w,h);
 // The door a new tile comes through opens in mint, at the edge behind the push.
 if(gate){const a=U((t-gate.at)/.12)*(1-U((t-gate.at-gate.open)/.25)),[dx,dy]=DIR[gate.d],[x,y]=at(gate.q),X=x-dx*.62,Y=y-dy*.62;c.globalAlpha=a;
  slab(X,Y,.012,dx?.3:1,dx?1:.3,.09,'#5ffcdc','#d9fff7',3);
  for(const k of [.16,.42]){const o=P(x-dx*k,y-dy*k,.01),l=P(x-dx*(k+.14)-dy*.2,y-dy*(k+.14)+dx*.2,.01),r=P(x-dx*(k+.14)+dy*.2,y-dy*(k+.14)-dx*.2,.01);c.beginPath();c.moveTo(...l);c.lineTo(...o);c.lineTo(...r);c.strokeStyle='#5ffcdc';c.lineWidth=.08*K;c.stroke()}
  c.globalAlpha=1}
 // Where the tile rolling in will stop if nobody pushes.
 if(roller?.e.rolled){const [x,y]=at(roller.e.path.at(-1));slab(x,y,.006,.9,.9,.12,'#5ffcdc22','#5ffcdcaa',3)}
 // The tiles that the lifted one can land on.
 if(held>=0)for(let d=0;d<4;d++){const z=R.target(G.b,N,held,d);if(z>=0){const [x,y]=at(z);slab(x,y,.006,1.02,1.02,.12,'#5ffcdc66','#5ffcdc',6)}}
 for(const i of [...tiles].sort((a,b)=>(a.up||0)-(b.up||0)||a.y-b.y||a.x-b.x)){
  if(i.size<.02)continue;const up=i.up||0;if(i.dead)c.globalAlpha=.32;
  if(up>0){oval(...P(i.x,i.y,.02),.4*K,.3*K,'#04101f77');const [a,b]=P(i.x,i.y,.15);c.save();c.translate(a,b-up*K);if(i.turn!=null){c.rotate(i.turn*pi*2*i.way);c.scale(1,max(.12,abs(cos(i.turn*pi*2))))}c.translate(-a,-b)}
  view.box(i.x,i.y,look(i.v),i.size,0,0,i.flash||0);if(up>0)c.restore();c.globalAlpha=1
 }
 {const m=rings?rings.cells:G.first&&!G.pushes&&!busy?[...G.b.keys()].filter(q=>G.b[q]===1):[],k=.5+.5*sin(t*7);for(const q of m){const [x,y]=at(q);slab(x,y,.3,1.02+.07*k,1.02+.07*k,.16,null,'#ffffff',5)}}
 MatchView.MatchFX.paint(c,K,(q,z)=>P(...at(q),z),t,fx,false);c.globalAlpha=1;c.restore();
 for(const g of gains){const a=(t-g.at)/.8;if(a<0||a>1)continue;const [x,y]=P(...at(g.q),.5);c.globalAlpha=1-U((a-.55)/.45);word('+'+g.n,x,y-.45*K*a,max(20,.34*K),'#fff3c0');c.globalAlpha=1}
 if(big&&t-big.at<big.time){const a=max(0,t-big.at),n=big.n,col=big.color||['#ffd84d','#ffb02e','#ff8a3c','#ff6a5e','#ff5fa8','#c08bff'][min(5,n-2)],g=.8+.2*min(1,a/.08)+(a<.3?.12*sin(a*21)*(1-a/.3):0);
  c.save();c.globalAlpha=1-U((a-big.time+.3)/.3);c.translate(w/2,h/2);c.rotate(-.06);c.transform(g,0,-.122*g,g,0,0);const z=min(w*.3,60+14*(n||2));
  if(big.n){word('CHAIN',0,-z*.42,z*.46,'#f5fbff',8);word('x'+n,0,z*.62,z*1.15,col,10)}else{word(big.text,0,0,min(w*.15,64),col,10);if(big.sub)word(big.sub,0,w*.13,min(w*.11,46),'#fff3c0',8)}c.restore()}
 if(lesson())drawHand((t-still-.5)%2.6)
}
// A fingertip shows the first push and the first flip, until the player has done them. In the first
// pushes it also comes back when the player stops, and shows a push that pops.
const lesson=()=>!busy&&!roller&&!G.over&&!hand&&(!data.seen.push?t-still>.5:flipLesson()?held<0&&t-still>.5:data.seen.push<START&&t-still>2.5&&popWay()>=0);
const flipLesson=()=>data.seen.push>=START&&!data.seen.flip&&G.flips>0;
const START=8,popWay=(b=G.b)=>[0,1,2,3].findIndex(d=>R.push(b,N,d)?.links);
function firstFlip(){for(const d of [0,2,1,3])for(const q of G.b.keys())if(G.b[q]>0){const z=R.target(G.b,N,q,d);if(z>=0)return [q,z]}return null}
function drawHand(a){
 const D=DIR[max(0,popWay())];let A=D.map(x=>-1.1*x),B=D.map(x=>1.1*x),tap=0;if(flipLesson()){const f=firstFlip();if(!f)return;A=at(f[0]);B=at(f[1]);tap=1}
 const s=U((a-(tap?1:.6))/.7),u=s*s*(3-2*s),[x,y]=P(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,.3),down=tap?a>.35&&a<.6||a>.9&&a<1.8:a>.35&&a<1.5;
 c.globalAlpha=U(a/.25)*(1-U((a-2)/.3));if(down)oval(x,y,.5*K,.5*K,null,'#ffffffaa',3);const r=.3*K*(down?.86:1);oval(x,y,r,r,'#fff5e8dd','#06172c',2.5);c.globalAlpha=1
}

// ---- Time. Nothing is drawn while nothing moves. ----
const jobs=new Set();let turn=0,last=0;
const tween=(secs,fn)=>new Promise(ok=>{const my=turn,from=t;jobs.add(()=>{if(my!==turn)return true;const u=U((t-from)/secs);fn?.(u);if(u<1)return false;ok();return true})});
function frame(now){
 requestAnimationFrame(frame);const dt=min(.05,(now-last)/1000||0);last=now;if($('#play').hidden||$('#settings').open)return;t+=dt;
 let live=jobs.size>0||fx.length||gains.length||big||gate||rings||roller||lesson();
 for(const j of [...jobs])if(j())jobs.delete(j);
 const r=1-Math.exp(-dt*15);for(const k of [0,1]){const a=leanTo[k]-lean[k];if(abs(a)>.0004){lean[k]+=a*r;live=true}else lean[k]=leanTo[k];if(abs(shove[k])>.05){shove[k]*=Math.exp(-dt*18);live=true}else shove[k]=0}
 fx=fx.filter(e=>t-e.at<1);gains=gains.filter(e=>t-e.at<.8);if(big&&t-big.at>big.time)big=null;if(gate&&t-gate.at>gate.open+.3)gate=null;if(rings&&t>rings.till)rings=null;
 if(live||dirty){dirty=false;draw()}
}
// A beat to look at something. A swipe that is waiting cuts it short.
const pause=secs=>new Promise(ok=>{const my=turn,from=t;jobs.add(()=>{if(my!==turn)return true;if(t-from<secs&&next==null)return false;ok();return true})});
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
// busy: tiles are sliding or popping, a swipe waits in `next`. roller: the new tile is on its way in,
// and a swipe catches it on the square it is on. wish: a flip that waits until that tile has landed.
let busy=false,next=null,shown=0,tell=null,roller=null,flow=0,wish=null,counting=0;
const best=()=>data.bests[slot()]||0,mine=()=>data.runs[slot()];
const save=()=>{data.runs[slot()]=G;keep()};
// The longest chain is noted with the move that makes it, before the save, not when it is drawn.
const chained=(r,hit)=>{if(r.links>1)G.chain=max(G.chain,r.links);G.got??={};if(hit)G.got[hit]=(G.got[hit]||0)+1;for(const p of r.phases)p.pops?.forEach((g,i)=>G.got[p.colors[i]]=(G.got[p.colors[i]]||0)+g.length)};
const sit=()=>{tiles=[];G.b.forEach((v,q)=>{if(v>0){const [x,y]=at(q);tiles.push({v,q,x,y,size:1})}})};
const ended=()=>MODE&&(won()||out())||R.stuck(G.b,N)&&!(G.flips>0&&R.anyFlip(G.b,N));
const stop=()=>{turn++;flow++;jobs.clear();busy=false;next=roller=wish=null;held=-1};
// The very first board: 3 reds on a slant, with their rows and columns kept clear, so they meet and
// pop whichever way it is pushed. That leaves room for less metal than in later runs.
function first(){
 const Math=Object.assign(Object.create(globalThis.Math),{random:MODE?luck(-2):globalThis.Math.random});
 const pick=a=>a.splice(floor(Math.random()*a.length),1)[0],r=floor(Math.random()*(N-2)),l=floor(Math.random()*(N-2)),way=Math.random()<.5,b=Array(N*N).fill(0);
 for(let i=0;i<3;i++)b[(r+i)*N+l+(way?i:2-i)]=1;
 const rest=[...b.keys()].filter(q=>(floor(q/N)<r||floor(q/N)>r+2)&&(q%N<l||q%N>l+2)),edge=x=>x===0||x===N-1,room=rest.filter(q=>!(edge(q%N)&&edge(floor(q/N))));
 for(let k=0;k<R.SETUP[N].metal&&room.length;){const q=pick(room);if([0,1,2,3].every(d=>{const w=R.step(q,d,N);return w<0||b[w]>=0})){b[q]=-1;k++}}
 const open=rest.filter(q=>!b[q]);for(let i=0;i<N-3&&open.length;i++)b[pick(open)]=2+i%2;return b
}
function deal(anew){
 stop();fx=[];gains=[];big=gate=rings=tell=null;const old=mine(),start=(MODE?MODE.n===1:!data.seen.push)&&first();
 G=!anew&&old&&!old.over?old:{b:start||R.begin(N,luck(-1)),first:!!start,d:-1,score:0,pushes:0,chain:0,clears:0,flips:1,load:0,earned:0,over:false,old:MODE?.kind==='level'?0:best()};
 while(G.coming)land();
 sit();if(!G.pushes)for(const i of tiles){i.size=0;tween(.2,u=>i.size=1-(1-u)**3)}
 lean=[0,0];tip(G.d);still=t;dirty=true;shown=G.score;$('#over').hidden=true;record();save();panel();if(ended())finish()
}
// Everything around the board: score, room left, the flip sign and one line of words.
function say(text,secs=2.6,tone=''){tell={text,tone,till:Date.now()+secs*1000};clearTimeout(say.t);say.t=setTimeout(coach,secs*1000+30);coach()}
function coach(){
 if(MODE)goals();const n=free(),s=data.seen,e=$('#coach');let x='',tone='';
 if(G.over);
 else if(MODE&&(won()||out()));
 else if(held>=0)x='Swipe toward a lit tile. You land on it and it pops.';
 else if(!busy&&!roller&&R.stuck(G.b,N))x='No push left. Flip a tile to stay alive.',tone='warn';
 else if(tell&&Date.now()<tell.till){x=tell.text;tone=tell.tone}
 else if(!s.push)x='Swipe any way. Make 3 of a color touch.',tone='teach';
 else if(low()&&G.pushes)x=n>0?(n===1?'1 square':n+' squares')+' free. When no tile can move, the run ends.':'Board full. Find a push that moves.',tone='warn';
 else if(flipLesson())x='Flip ready. Tap a tile, then swipe.',tone='teach';
 else if(s.push<START)x='Push so that 3 of a color touch.',tone='teach';
 e.textContent=x;e.className=tone
}
function panel(){
 $('#sc').textContent=shown;$('#best').textContent=max(G.old,G.score);$('#sc').classList.toggle('best',G.old>0&&G.score>G.old);
 $('#room').firstChild.textContent=free();$('#room').classList.toggle('low',low());
 const f=$('#flip'),on=G.flips>0,goal=R.load(G.earned),left=goal-G.load;f.classList.toggle('on',on);f.style.setProperty('--k',(G.flips>=R.HOLD?100:100*G.load/goal)+'%');
 f.children[1].textContent=on?'FLIP READY':'FLIP IN '+left+(left===1?' PUSH':' PUSHES');f.children[2].textContent=G.flips;coach()
}
function count(){const a=shown,b=G.score;panel();if(a===b)return;const e=$('#sc');e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit');const my=++counting;tween(.25,u=>{if(my!==counting)return;shown=near(a+(b-a)*u);e.textContent=shown})}
function record(){if(G.score>best())data.bests[slot()]=G.score}
async function show(phases,d){
 for(const [n,p] of phases.entries()){
  if(p.moves){
   const goes=p.moves.map(([a,b])=>{const i=tiles.find(z=>z.q===a&&!z.taken);i.taken=true;const [x,y]=at(b);return {i,x0:i.x,y0:i.y,x,y,b}});for(const g of goes)g.i.taken=false;
   snd(d>1?'slideL':'slideR',.7);
   await tween(n?.14:.13,u=>{const k=u**1.7;for(const g of goes){g.i.x=g.x0+(g.x-g.x0)*k;g.i.y=g.y0+(g.y-g.y0)*k}});
   for(const g of goes)g.i.q=g.b;snd('landR',.55);buzz(8);shove=DIR[d].map((x,k)=>x*K*(k?.035:.05))
  }else{
   // The first pops hold for a beat, with the tiles that touch ringed, so the reason is seen.
   const L=data.learn;L.pop=(L.pop||0)+1;if(L.pop<4){if(L.pop<2)say('3 of the same color touch, so they pop.',3,'teach');rings={cells:p.pops.flat(),at:t,till:t+(L.pop<2?.75:.3)};await pause(L.pop<2?.75:.3);rings=null}
   if(L.pop===1&&p.link<2)big={text:'3 OF A COLOR',sub:'TOUCH = POP!',color:'#5ffcdc',at:t,time:1.5};
   pop(p);if(p.link>1){if(!L.chain){L.chain=1;say('The rest slid on and popped again. That is a chain, it pays x2.',4,'teach')}big={n:p.link,at:t,time:1};shove=DIR[d].map(x=>x*K*.06*min(4,p.link))}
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
// A push. While the new tile rolls in, the push takes it from the square it is on.
async function swipe(d){
 if(!G||G.over||MODE&&(won()||out()))return;if(busy){next=d;return}if(held>=0)return hop(held,d);
 let b=G.b,q=-1;
 if(roller){const e=roller.e;if(e.rolled&&d===e.d)return;q=e.path[roller.k];b=R.put(b,q,e.v)}
 const r=R.push(b,N,d);
 if(!r){if(roller){next=d;roller.rush=true;return}shove=DIR[d].map((x,k)=>x*K*(k?.05:.07));buzz(5);dirty=true;return}
 // Worked out and saved at once, so leaving in the middle loses nothing. The drawing follows.
 busy=true;next=null;
 if(roller){ // Caught.
  const i=roller.i,x0=i.x,y0=i.y,[x,y]=at(q),seen=t-roller.at>.15;flow++;roller=null;gate=null;i.q=q;i.up=0;i.size=1;tween(.3,u=>i.flash=.7*(1-u));if(seen)buzz(12);
  if(!r.phases[0].moves.some(m=>m[0]===q))tween(.08,u=>{i.x=x0+(x-x0)*u;i.y=y0+(y-y0)*u});
  if(seen&&!data.learn.catch){data.learn.catch=1;say('Caught it! It stops where you push it.',3,'teach')}
 }
 const was=kindsAt(G.pushes),kinds=kindsAt(G.pushes+1),brand=kinds>was,wipe=R.empty(r.b);let got=false;
 chained(r);G.b=r.b;G.d=d;G.pushes++;G.score+=r.score+wipe*R.clearPrize(N);G.clears+=+wipe;data.seen.push=(data.seen.push||0)+1;G.coming={...arrive(r,d,kinds,brand),links:r.links,brand};
 if(G.flips<R.HOLD&&++G.load>=R.load(G.earned)){G.load=0;G.earned++;G.flips++;got=true}
 record();save();tip(d);coach();
 await show(r.phases,d);if(wipe)await clear();
 if(got){const f=$('#flip');f.classList.remove('new');void f.offsetWidth;f.classList.add('new');snd('pin4',.8);buzz([10,30,20]);say('Flip ready. Tap a tile, then swipe.')}
 if(brand)say('A new color joins. It gets harder from here.',3);
 count();roll()
}
// The tile that comes in is luck. Only in a new player's first pushes it is one that leaves a pop to make.
function arrive(r,d,kinds,brand){
 const roll1=luck(G.pushes),one=()=>R.door(r.b,N,d,kinds,roll1,brand?kinds:0);let e=one();
 if(data.seen.push<=START&&(!MODE||MODE.n===1))for(let k=0;k<60;k++){const x=one(),l=R.land(r.b,N,x);if(!l.phases.length&&popWay(l.b)>=0){e=x;break}}
 return e
}
function rest(end){
 busy=false;still=t;count();if(G.old>0&&G.score>G.old&&!G.told){G.told=true;say('New best! Keep going.',3,'win')}if(end)return finish();
 if(wish){const [q,d]=wish;wish=null;if(held===q)return hop(q,d)}
 if(next!=null){const n=next;next=null;swipe(n)}
}
// The new tile waits at the door, then rolls square by square. The controls stay open all the way.
async function roll(){
 const e=G.coming,my=++flow,d=e.d,L=data.learn,[a,b]=at(e.path[0]),i={v:e.v,q:-5,size:.2},end=R.land(G.b,N,e,e.links).b;
 // When landing there would end the run and a push can still save it, it rolls slowly.
 const doom=R.stuck(end,N)&&!(G.flips&&R.anyFlip(end,N))&&e.path.some(q=>[0,1,2,3].some(k=>R.push(R.put(G.b,q,e.v),N,k)));
 const teach=!L.catch&&data.seen.push>2&&e.path.length>1&&(L.tries||0)<6,slow=doom||teach||!L.tile,wait=slow?.5:e.brand?.45:.24,each=slow?.24:.125;
 const back=e.rolled?1.15:0,place=p=>{i.x=a+DIR[d][0]*p;i.y=b+DIR[d][1]*p};place(-back);if(!e.rolled)i.up=.9;
 roller={i,e,k:0,at:t,rush:false};tiles.push(i);if(e.rolled)gate={q:e.path[0],d,at:t,open:wait+.15};busy=false;dirty=true;
 if(doom)say('Last chance! Swipe before it lands.',2.5,'warn');
 else if(!L.tile){L.tile=1;say('After every push a new tile rolls in.',3,'teach')}
 else if(teach){L.tries=(L.tries||0)+1;say('Swipe while it rolls in to choose where it stops.',2.6,'teach')}else coach();
 const n=next;next=null;if(n!=null){swipe(n);if(my!==flow)return}
 const run=turn,far=e.path.length-1;let p=-back,was=t,left=wait;
 await new Promise(ok=>jobs.add(()=>{
  if(run!==turn||my!==flow)return true;let dt=(t-was)*(roller.rush||wish?4:1);was=t;i.size=min(1,.2+(t-roller.at)/.1);if(e.brand)i.flash=.6*(1-U((t-roller.at)/.6));
  if(left>0){left-=dt;if(!e.rolled)i.up=.9*U(left/wait);return left<=0&&!e.rolled?(ok(),true):false}
  p=min(far,p+dt/each);place(p);roller.k=max(0,min(far,near(p)));if(p<far)return false;ok();return true}));
 busy=true;roller=null;i.q=e.path[far];i.up=0;i.size=1;i.flash=0;place(far);snd('landR',.35);
 const r=land();record();save();if(r.phases.length&&held>=0)lift(-1);dirty=true;coach();
 await show(r.phases,d);if(r.wipe)await clear();if(G.coming){count();return roll()}rest(ended())
}
// The rules of landing: it may pop, and an empty board pays and gets another tile.
function land(){
 const e=G.coming,r=R.land(G.b,N,e,e.links);G.coming=null;chained(r);G.b=r.b;G.score+=r.score;r.wipe=R.empty(r.b);
 if(r.wipe){G.score+=R.clearPrize(N);G.clears++;G.coming={...R.door(r.b,N,e.d,kindsAt(G.pushes),luck(G.pushes+5000)),links:0}}return r
}
async function finish(){
 if(MODE)return finishMode();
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
 if(roller){wish=[q,d];return}
 const r=R.flip(G.b,N,q,d);if(!r){shove=DIR[d].map(x=>x*K*.04);buzz(5);dirty=true;return}
 busy=true;held=-1;tell=null;const i=tiles.find(i=>i.q===q),hit=tiles.find(i=>i.q===r.to),x0=i.x,y0=i.y,[x,y]=at(r.to),far=hypot(x-x0,y-y0),wipe=R.empty(r.b);
 chained(r,G.b[r.to]);G.b=r.b;G.flips--;G.score+=r.score+(wipe?R.clearPrize(N):0);if(wipe){G.clears++;G.coming={...R.door(r.b,N,d,kindsAt(G.pushes),luck(G.pushes+5000)),links:0}}data.seen.flip=1;tally('flip');record();save();coach();
 snd('slideR',.5,1.25);i.way=d===2?-1:1;i.q=-8;
 await tween(.34+.03*far,u=>{const s=u**1.25;i.x=x0+(x-x0)*s;i.y=y0+(y-y0)*s;i.up=.3*(1-u)+(.95+.12*far)*sin(pi*u)+.001;i.turn=u<1?u:null});
 i.up=0;i.turn=null;i.q=r.to;hit.q=-9;shove=[0,K*.09];
 fx.push({at:t,matches:[],cells:[{q:r.to,color:look(hit.v)}]});gains.push({q:r.to,n:r.gain,at:t+.05});snd('match2',.85);snd('landR',.8);buzz([22,20,40]);
 tween(.1,u=>hit.size=1-u).then(()=>tiles=tiles.filter(z=>z!==hit));
 await tween(.2,u=>i.size=1+.22*sin(u*pi)*(1-u*.5));i.size=1;
 await show(r.phases,d);if(wipe)await clear();if(G.coming){count();return roll()}rest(ended())
}

// ---- Touch: the push starts as soon as the finger has clearly moved ----
let hand=null;
function cell(x,y){const b=canvas.getBoundingClientRect();let best=-1,far=.62*K;for(let q=0;q<N*N;q++){const [a,e]=P(...at(q),.14),s=hypot(a+b.left-x,(e+b.top-y)/.8);if(s<far){far=s;best=q}}return best}
function tap(x,y,on){
 if(busy||G.over)return;if(on?.closest('#flip')){if(G.flips&&held<0)say('Tap a tile, then swipe.');return}
 const q=cell(x,y);if(held>=0){for(let d=0;d<4;d++)if(q>=0&&R.target(G.b,N,held,d)===q)return hop(held,d);if(q===held||q<0||G.b[q]<1)return lift(-1)}
 if(q<0||G.b[q]<1)return;if(!G.flips){const n=R.load(G.earned)-G.load;say('No flip yet. '+n+(n===1?' more push loads one.':' more pushes load one.'));buzz(5);return}
 // A tile with nothing to land on is not lifted: it would hold every swipe for a flip that cannot be made.
 if(![0,1,2,3].some(d=>R.target(G.b,N,q,d)>=0)){if(held>=0)lift(-1);buzz(5);return}lift(q)
}
$('#play').addEventListener('pointerdown',e=>{openSound();if(hand||e.target.closest('button')||!$('#over').hidden)return;hand={id:e.pointerId,x:e.clientX,y:e.clientY,on:e.target,done:false};dirty=true});
addEventListener('pointermove',e=>{if(!hand||hand.done||e.pointerId!==hand.id)return;const x=e.clientX-hand.x,y=e.clientY-hand.y;if(hypot(x,y)<22)return;hand.done=true;swipe(abs(x)>abs(y)?(x>0?0:2):(y>0?1:3))});
addEventListener('pointerup',e=>{if(hand&&e.pointerId===hand.id){const p=hand;hand=null;still=t;openSound();if(!p.done)tap(p.x,p.y,p.on)}});
addEventListener('pointercancel',e=>{if(hand&&e.pointerId===hand.id)hand=null});
addEventListener('keydown',e=>{if($('#play').hidden||settings.open||!$('#over').hidden)return;const d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);if(d>=0){e.preventDefault();openSound();swipe(d)}});

// ---- The shell: home, how to play, settings ----
const settings=$('#settings');
function home(v){
 v=typeof v==='string'?v:MODE?.kind==='level'?'levels':MODE?'daily':'endless';MODE=null;N=SIZES.includes(data.size)?data.size:5;
 stop();$('#play').hidden=true;$('#home').hidden=false;$('#home').dataset.view=v;document.documentElement.dataset.look=data.look;shell(v);
 $('#sizes').innerHTML=SIZES.map(n=>`<button type="button" data-n="${n}" aria-pressed="${n===N}">${n}x${n}<small>${data.bests[n]||'New'}</small></button>`).join('');
 const g=mine();$('#homePlay').firstChild.textContent=g&&!g.over&&g.pushes?'CONTINUE':'PLAY'
}
function play(anew){openSound();$('#home').hidden=true;$('#play').hidden=false;if(!MODE)data.size=N;frameMode();deal(anew);size()}
$('#sizes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.n;if(n===N)return play();N=n;data.size=n;keep();home('endless');$(`[data-n="${n}"]`).focus({preventScroll:true})});
$('#homePlay').addEventListener('click',()=>play());$('#back').addEventListener('click',home);$('#overHome').addEventListener('click',home);$('#again').addEventListener('click',again);
for(const id of ['#shellGear','#gear'])$(id).addEventListener('click',()=>{const inGame=!$('#play').hidden;$('#setNew').hidden=!inGame||G.over;unsure();mixer();settings.showModal()});
for(const id of ['#done','#closeSettings'])$(id).addEventListener('click',()=>settings.close());
settings.addEventListener('click',e=>{if(e.target===settings&&e.detail){const b=settings.getBoundingClientRect();if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)settings.close()}});
let from='';$('#howToPlay').addEventListener('click',()=>{from=$('#play').hidden?'home':'play';settings.close();$('#play').hidden=true;$('#home').hidden=false;$('#home').dataset.view='help'});
$('#helpDone').addEventListener('click',()=>{if(from==='play'){$('#home').hidden=true;$('#play').hidden=false;size()}else home('home')});
// Starting over asks once more, on the button itself.
const unsure=()=>{$('#setNew').textContent='START OVER';$('#setNew').dataset.sure=''};
$('#setNew').addEventListener('click',e=>{if(!e.target.dataset.sure&&G.pushes){e.target.dataset.sure=1;e.target.textContent='TAP AGAIN TO START OVER';return}settings.close();deal(true)});
$('#setShare').addEventListener('click',e=>{const s=SIZES.includes(data.size)?data.size:5;shareGame(e.currentTarget,data.bests[s]||0,s+'x'+s)});$('#overShare').addEventListener('click',e=>shareGame(e.currentTarget,G.score,MODE?'today’s board':N+'x'+N));
function mixer(){for(const k of ['music','sfx']){$(`#${k}Toggle`).setAttribute('aria-checked',mix[k+'On']);const v=$(`#${k}Volume`);v.value=mix[k];v.style.setProperty('--value',mix[k]+'%');$(`#${k}Value`).textContent=mix[k]+'%'}levels()}
for(const k of ['music','sfx']){$(`#${k}Toggle`).addEventListener('click',()=>{openSound();mix[k+'On']=!mix[k+'On'];keep();mixer()});$(`#${k}Volume`).addEventListener('input',e=>{mix[k]=+e.target.value;if(mix[k])mix[k+'On']=true;keep();mixer()})}
// ---- The package's screens: home, levels, daily, endless, looks ----
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.2 3 6.5 7 .8-5.200 4.800 1.400 7L12 17.800 5.800 21.300l1.400-7L2 9.500l7-.8Z"/></svg>',ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
const total=()=>Object.values(data.stars).reduce((a,b)=>a+b,0),upTo=()=>{let n=1;while(n<Levels.count&&data.stars[n])n++;return n};
const NAMES=['','red','blue','yellow','green','purple'],stars=(k,of=3)=>Array.from({length:of},(_,i)=>`<i class="star${i<k?' on':''}">${STAR}</i>`).join('');
const dayKey=(off=0)=>{const d=new Date();d.setDate(d.getDate()+off);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')};
const today_=()=>Levels.daily(dayKey(),+dayKey().replace(/-/g,''));
// One tile or a small tray, painted with the game's own brushes on another canvas.
function small(cv,N2,board,look_,tip2,side){
 const keepAll=[N,G,K,cx,cy,c,view,lean,w,h,tinting],d=min(2,devicePixelRatio||1),W=side||cv.clientWidth,H=side||cv.clientHeight;if(!W||!H)return;
 if(cv.width!==near(W*d)||cv.height!==near(H*d)){cv.width=near(W*d);cv.height=near(H*d)}
 const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);x.lineJoin=x.lineCap='round';
 N=N2;G={b:board,d:-1,over:false};c=x;w=W;h=H;lean=tip2||[0,0];
 if(side){K=W*1.02;cx=W/2;cy=H/2+.1*K;N=1}else{K=min(W*.91/(N+.62),H*.9/((N+.62)*.78+.35));cx=W/2;cy=H/2+.08*K}
 view=MatchView.paint({K,ctx:x,P,poly,round:oval,grad,line,face:()=>0});
 if(!side){const f=board.filter(v=>!v).length;if(f<9)G.b=[...board,...Array(9).fill(0)];tinting=looks[look_];drawTray();board.forEach((v,q)=>v<0&&drawMetal(...at(q)));tinting=null}
 board.forEach((v,q)=>v>0&&view.box(...at(q),look(v),1,0,0,0));[N,G,K,cx,cy,c,view,lean,w,h,tinting]=keepAll
}
const SHOW=[2,0,0,3,3, 1,-1,0,0,2, 0,0,0,0,0, 4,0,0,-1,1, 1,1,0,4,4],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let heroAt=0;
(function sway(now){requestAnimationFrame(sway);if($('#home').hidden||$('#home').dataset.view!=='home'||now-heroAt<32||heroAt&&calm)return;heroAt=now||1;const s=(now||0)/1000;small($('#hero canvas'),5,SHOW,data.look,[.13*sin(s*.9),.05*sin(s*.63+1)])})(0);
const waves=n=>18+[16,42,61,56,30,4,0][(n-1)%7]*1.02;
let peek='';
function shell(v){
 const n=upTo(),T=total(),D=today_(),b=data.bests['D'+D.key],soon=Object.values(looks).find(l=>l.need>T);
 $('#stars').innerHTML=`<i class="star on">${STAR}</i><b>${T}</b>`;$('#viewName').textContent=v.toUpperCase();
 $('#next').innerHTML=`<span>LEVEL ${n}</span>${ARROW}`;
 const tab=(k,small_)=>{const e=$(`[data-go=${k}]`);e.innerHTML=`<span>${k.toUpperCase()}</span><small>${small_}</small>`};
 tab('levels',Object.keys(data.stars).length+' of '+Levels.count);tab('daily',b?'Today: '+b:'New board');tab('endless','Best '+max(0,...SIZES.map(s=>data.bests[s]||0)));tab('looks',soon?soon.need-T+(soon.need-T===1?' star to go':' stars to go'):'All yours');
 if(v==='levels'){
  const H=8.6,all=Levels.count,y=k=>(all-k)*H+5,pt=k=>[waves(k)/3.2+2.4,y(k)];
  $('#map').innerHTML=`<div style="height:${all*H+4}rem"><svg viewBox="0 0 32 ${all*H+4}" aria-hidden="true"><path d="${Array.from({length:all},(_,i)=>(i?'L':'M')+pt(i+1).map(z=>z.toFixed(2)).join(' ')).join('')}"/></svg>`+Array.from({length:all},(_,i)=>{const k=i+1,s=data.stars[k],open=k<=n,[a,o]=pt(k);return `<button type="button" data-level="${k}" class="${s?'c'+(Levels.level(k).goals[0].v||''):''} ${s?'past':open?'here':'shut'}" style="left:${a}rem;top:${o}rem" ${open?'':'disabled'} aria-label="Level ${k}${s?', '+s+' stars':open?'':', locked'}"><b>${k}</b>${s?`<span>${stars(s)}</span>`:''}</button>`}).join('')+'</div>';
  $('#map .here,#map [data-level="'+n+'"]')?.scrollIntoView({block:'center'})
 }
 if(v==='daily'){
  $('#week').innerHTML=Array.from({length:7},(_,i)=>{const k=dayKey(i-6),p=data.days[k];return `<div class="${p?'did':''}${i===6?' now':''}"><small>${new Date(k+'T12:00').toLocaleDateString('en',{weekday:'short'})}</small><b>${+k.slice(8)}</b></div>`}).join('');
  const played=Object.keys(data.days).length;
  $('#dayNote').textContent='Everyone gets this same board today. 60 pushes. How high can you go?';$('#dayBest').innerHTML=b?`${b}<small>Your best today</small>`:played?`${played}<small>${played===1?'day':'days'} played. Missing one takes nothing away.</small>`:'';
  const r=data.runs['D'+D.key];$('#dayPlay').innerHTML=`<span>${r&&!r.over&&r.pushes?'CONTINUE':b?'PLAY AGAIN':'PLAY TODAY'}</span>${ARROW}`
 }
 if(v==='looks'){
  if(!looks[peek])peek=data.look;const L=looks[peek];
  $('#lookList').innerHTML=Object.entries(looks).map(([k,l])=>`<button type="button" data-look="${k}" class="l-${k}" aria-pressed="${k===peek}"><i></i><b>${l.name}</b><small>${k===data.look?'In use':T>=l.need?'Yours':l.need+' stars'}</small></button>`).join('');
  $('#lookNote').textContent=T>=L.need?'On your board now. Tiles stay the same in every look.':`${L.need-T} more stars and it is yours. Win levels to earn them.`;
  document.documentElement.dataset.look=peek;requestAnimationFrame(()=>small($('#lookShow canvas'),5,SHOW,peek))
 }
}
function open(m){MODE=m;N=m.N;play()}
const go=(s,f)=>$(s).addEventListener('click',f);
go('#next',()=>open(Levels.level(upTo())));go('#dayPlay',()=>open(today_()));go('#up',()=>{peek='';home('home')});
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)home(b.dataset.go)});
go('#map',e=>{const b=e.target.closest('[data-level]');if(b)open(Levels.level(+b.dataset.level))});
go('#lookList',e=>{const b=e.target.closest('[data-look]');if(!b)return;peek=b.dataset.look;if(total()>=looks[peek].need){data.look=peek;keep()}shell('looks')});
// ---- Around the board ----
function frameMode(){
 $('#overShare').hidden=MODE?.kind==='level';
 $('#flip').classList.remove('new'); const lv=MODE?.kind==='level';$('#sc').hidden=lv;$('#goal').hidden=!lv;$('#pushes').hidden=!MODE;$('#bestChip').hidden=lv;$('#overBack').textContent=lv?'LEVELS':MODE?'DAILY':'BOARDS';
 if(!lv)return;
 $('#goal').innerHTML=`<small>LEVEL ${MODE.n}</small><div>${MODE.goals.map(g=>g.t==='pop'?'<span><canvas></canvas><b></b></span>':`<span class="wide">${g.t==='chain'?'CHAIN x'+g.n:g.t==='clear'?'CLEAR THE BOARD':'SCORE <b></b>'}</span>`).join('')}</div>`;
 const cs=[...$('#goal').querySelectorAll('canvas')];MODE.goals.filter(g=>g.t==='pop').forEach((g,i)=>small(cs[i],1,[g.v],'night',null,40))
}
function goals(){
 const n=max(0,MODE.limit-G.pushes);$('#pushes b').textContent=n;$('#pushes span').textContent=n===1?'push left':'pushes left';$('#pushes').classList.toggle('few',n<6&&!G.over);
 if(MODE.kind!=='level')return;[...$('#goal').querySelectorAll('div>span')].forEach((e,i)=>{const k=left(MODE.goals[i]),b=e.querySelector('b');e.classList.toggle('done',!k);if(b)b.textContent=MODE.goals[i].t==='score'&&!k?MODE.goals[i].n:k||'✓'});
}
function again(){
 if(MODE?.kind==='level'&&G.won){if(MODE.n>=Levels.count)return home('levels');MODE=Levels.level(MODE.n+1);N=MODE.N;frameMode();deal(true);return size()}deal(true)
}
async function finishMode(){
 tally('run-end');const L=MODE.kind==='level',W=L&&won(),full=!W&&!out(),my=turn,rec=!L&&G.score>G.old&&G.score>0;G.over=true;G.won=W||!L&&!full;held=-1;roller=null;
 const s=W?G.pushes<=MODE.s3?3:G.pushes<=MODE.s2?2:1:0,before=total(),had=data.stars[MODE.n]||0;
 if(W)data.stars[MODE.n]=max(s,had);if(!L)data.days[MODE.key]=1;record();save();coach();dirty=true;
 if(W){snd('win',.9);buzz([30,40,60]);big={text:'DONE!',color:'#5ffcdc',at:t,time:1.1};fx.push({at:t+.05,matches:[],cells:tiles.map(i=>({q:i.q,color:look(i.v)})).filter(z=>z.q>=0)});await tween(1)}
 else{if(rec)snd('win',.9);else snd('landL',.9);const all=[...tiles].sort((a,b)=>a.y-b.y||a.x-b.x);await tween(.35);if(my!==turn)return;if(!rec)await tween(.6,u=>all.forEach((i,n)=>i.dead=n<u*all.length))}
 if(my!==turn)return;
 const e=$('#over'),need=MODE.goals.filter(g=>left(g)),T=total(),prize=Object.values(looks).find(l=>l.need>before&&l.need<=T);
 e.querySelector('h2').textContent=W?'LEVEL '+MODE.n:L?full?'BOARD FULL':'SO CLOSE':rec?'NEW BEST!':'THAT IS TODAY';
 $('#won').hidden=!W;$('#won').innerHTML=W?stars(s):'';e.querySelector('strong').textContent=L?'':G.score;e.querySelector('strong').hidden=L;
 $('#why').textContent=W?`${G.pushes} pushes.`+(s<3?` ${MODE.s3} or fewer gives 3 stars.`:' That is all 3 stars.'):L?'Still to do: '+need.map(g=>g.t==='pop'?`${left(g)} ${NAMES[g.v]}`:g.t==='score'?left(g)+' points':g.t==='chain'?'a chain of '+g.n:'an empty board').join(', ')+'. Same start every try, so now you know it.':full?'The board filled up before the pushes ran out.':'60 pushes used. A new board comes tomorrow.';
 $('#sum').textContent=prize?'New look: '+prize.name+'. It is under Looks.':'';$('#again').firstChild.textContent=W?MODE.n<Levels.count?'NEXT LEVEL':'ALL LEVELS':'TRY AGAIN';e.hidden=false
}

home('home');const splash=$('#splash'),leave=()=>{if(splash.classList.contains('out'))return;splash.classList.add('out');setTimeout(()=>splash.remove(),300)};
splash.addEventListener('pointerdown',leave);addEventListener('keydown',leave,{once:true});setTimeout(leave,1400);
new ResizeObserver(size).observe(stage);document.fonts?.ready.then(()=>dirty=true);requestAnimationFrame(frame);
window.__roly={get G(){return G},get N(){return N},get tiles(){return tiles},get busy(){return busy||!!roller},get sliding(){return busy},get roller(){return roller},get held(){return held},data,P,at,set(b,x={}){stop();rings=big=gate=tell=null;Object.assign(G,{b,over:false,coming:null,first:false},x);shown=G.score;sit();dirty=true;panel()}}
}
