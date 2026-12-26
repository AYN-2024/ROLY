// Music tied to the roll. build.mjs places this file inside the game's own closure.
// One roll is two beats: a tile landing is always beat 1, the tiles let go on beat 2.
// The band is made here from code and follows the game clock, so it can never drift.
// Turning "On the beat" off in Settings gives back the old loop, sounds and timing.
const beatKey='roly.beat.on.v1',beatSteps=8,beatFirstFast=6,beatTop=110;
let beatOn=true,beatLive=true;
try{beatOn=window.localStorage.getItem(beatKey)!=='0'}catch{}
// 96 beats a minute is the 1.25 second roll the game always had. It holds through
// deck 6, then each deck is one beat a minute faster.
const beatBpm=()=>min(beatTop,96+max(0,deckIndex+1-beatFirstFast));
// Set by measurement so the band is as loud as the old loop, not louder.
const beatLevel=.5;
const beatStep=()=>period/beatSteps;
// Timing only changes as a new roll begins, never in the middle of one.
function beatPace(){beatLive=beatOn;period=beatLive?120/beatBpm():1.25}
const beatSlide=()=>beatLive?period/2:.65;
const beatPop=()=>beatLive?2*beatStep():.36;
const beatHold=()=>beatLive?4*beatStep():.56;
const beatWin=()=>beatLive?4*beatStep():.54;
const beatLose=()=>beatLive?2*beatStep():.34;
// A flick lands on the next half beat that leaves time to fly.
function beatFlight(now){
 if(!beatLive)return now+.52;
 const half=2*beatStep();
 return startAt+Math.ceil((now-startAt+.38)/half-1e-6)*half
}

// Notes are MIDI numbers. D, B minor, G, A: the same key as the old loop.
const beatChords=[
 {bass:38,up:[62,66,69,74,78],top:78},
 {bass:35,up:[62,66,71,74,78],top:74},
 {bass:43,up:[62,67,71,74,79],top:79},
 {bass:45,up:[61,64,69,73,76],top:76}
];
const beatTops=[78,81,78,74,79,74,76,73];
// Two rolls to a chord. Each deck starts again on the home chord.
const beatChord=roll=>beatChords[mod4(floor((roll-1)/2))];

let beatRig=null,beatLast=-Infinity,beatLanded=-Infinity,beatOffset=null,beatStreak=0;
let beatIdle=0,beatIdleStep=0,beatOld=null;

// Every instrument is a short sound worked out once, then replayed at any pitch.
function beatBuild(ac){
 const rate=ac.sampleRate,voice=(sec,fn)=>{
  const b=ac.createBuffer(1,Math.ceil(sec*rate),rate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++){
   const s=i/rate;
   d[i]=fn(s,i)*min(1,s/.002)*min(1,(sec-s)/.02)
  }
  return b
 };
 let seed=7,low=0;
 const noise=()=>{seed=(seed*16807)%2147483647;return seed/1073741823.5-1};
 const hiss=()=>{const n=noise();low+=.6*(n-low);return n-low};
 const note=(f,parts)=>s=>parts.reduce((v,[n,a,d])=>v+a*sin(TAU*f*n*s)*exp(-s/d),0);
 return {
  kick:voice(.3,s=>.95*sin(TAU*(50*s+2.6*(1-exp(-s*34))))*exp(-s/.085)+.12*sin(TAU*1100*s)*exp(-s/.004)),
  tok:voice(.12,s=>(.5*sin(TAU*820*s)+.3*sin(TAU*1310*s))*exp(-s/.02)+.22*hiss()*exp(-s/.03)),
  shake:voice(.09,s=>1.5*hiss()*min(1,s/.012)*exp(-s/.022)),
  // Tuned to middle C, note 60.
  pluck:voice(.8,note(261.626,[[1,.62,.24],[2,.1,.12],[3.98,.2,.06],[9.1,.09,.022]])),
  bell:voice(1.6,note(261.626,[[1,.5,.5],[2,.26,.34],[3,.12,.2],[5.02,.06,.09]])),
  bass:voice(.7,note(130.813,[[1,.55,.26],[2,.34,.2],[3,.16,.12],[4,.06,.06]]))
 }
}
function beatSetup(rig){
 const {ac}=rig,node=(make,to,set)=>{const n=ac[make]();set?.(n);n.connect(to);return n};
 const press=node('createDynamicsCompressor',rig.music,n=>{n.threshold.value=-14;n.ratio.value=3;n.attack.value=.004;n.release.value=.16});
 const band=node('createGain',press,n=>n.gain.value=beatOn?beatLevel:0);
 const ring=node('createGain',rig.sfx,n=>n.gain.value=.38);
 const echo=out=>{
  const back=ac.createGain(),wait=ac.createDelay(1),soft=node('createBiquadFilter',out,n=>{n.type='lowpass';n.frequency.value=2600});
  back.gain.value=.27;back.connect(wait);wait.connect(soft);soft.connect(back);return {back,wait}
 };
 beatRig={ac,old:rig.old,cue:rig.cue,band,ring,bandEcho:echo(band),ringEcho:echo(ring),sounds:beatBuild(ac)};
 beatOffset=null;beatOld=null;beatIdle=0
}
function beatHit(name,at,volume,{midi,root=60,pan=0,echo=false,ring=false}={}){
 const {ac,band,sounds}=beatRig,s=ac.createBufferSource(),g=ac.createGain();
 s.buffer=sounds[name];g.gain.value=volume;
 if(midi!=null)s.playbackRate.value=2**((midi-root)/12);
 s.connect(g);
 let end=g;
 if(pan&&ac.createStereoPanner){end=ac.createStereoPanner();end.pan.value=pan;g.connect(end)}
 end.connect(ring?beatRig.ring:band);
 if(echo)end.connect((ring?beatRig.ringEcho:beatRig.bandEcho).wait);
 s.start(max(at,ac.currentTime))
}
function beatPad(chord,at,long){
 const {ac,band}=beatRig,g=ac.createGain(),f=ac.createBiquadFilter();
 at=max(at,ac.currentTime);
 f.type='lowpass';f.frequency.value=1100;f.connect(g);g.connect(band);
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.055,at+.16);
 g.gain.setValueAtTime(.055,at+long);g.gain.linearRampToValueAtTime(0,at+long+.35);
 for(const [i,m] of chord.up.slice(0,3).entries()){
  const o=ac.createOscillator();o.type='triangle';o.frequency.value=440*2**((m-69)/12);o.detune.value=[-5,4,-2][i];
  o.connect(f);o.start(at);o.stop(at+long+.4)
 }
}
const beatMidi=beat=>beat<45?beat+12:beat;
// The band fills out as the deck empties, and starts fuller on later decks.
const beatLayer=()=>min(3,(deckIndex>2?1:0)+floor(3*score/goal));

// Where the game will be at a moment just ahead: rolling, clearing or on the next roll.
function beatCell(at){
 const near=beatStep()/4,next=(from,flip)=>({kind:'roll',from,roll:rollId+1,dir:flip?-dir:dir});
 const clear=(from,win)=>({kind:win?'win':'clear',from,roll:rollId,dir});
 if(action)return action.winning||at<waitUntil-near?clear(action.now,action.winning):next(waitUntil,!action.keep);
 if(at<landAt-near)return {kind:'roll',from:startAt,roll:rollId,dir,flying:path.toss&&at>=startSlide-near};
 return path.removed?clear(landAt,path.state.board===emptyDeck):next(landAt,true)
}
function beatPlay(at,when){
 // A deck opens the moment it is tapped, so its first beat can only be late. Let the
 // soft sounds in and keep the sharp ones for the next beat, which is on time.
 const late=when<beatRig.ac.currentTime-.03;
 const cell=beatCell(at),n=Math.round((at-cell.from)/beatStep()),chord=beatChord(cell.roll),layer=beatLayer();
 if(n<0)return;
 if(cell.kind!=='roll'){
  if(n===0)beatHit('kick',when,.8);
  if(n%2===0)beatHit('shake',when,.3,{pan:.2});
  return
 }
 const step=n%beatSteps,long=beatStep()*beatSteps;
 if(step===0)beatPad(chord,when,long*.9);
 // Tiles in the air: the drums drop out and a quick run carries them.
 if(cell.flying){
  beatHit('pluck',when,.3,{midi:chord.up[mod4(n)]+12,pan:.5*(mod4(n)-1.5)/1.5,echo:true});return
 }
 if(step===0){
  if(!late)beatHit('kick',when,.85);
  beatHit('bass',when,.62,{midi:beatMidi(chord.bass),root:48})
 }
 if(step===4)beatHit('tok',when,.42);
 if(step===5)beatHit('bass',when,.4,{midi:beatMidi(chord.bass)+12,root:48});
 // The tune climbs and crosses the way the tray leans: up to the right, down to the left.
 const i=[0,2,3,5,6].indexOf(step);
 if(i>=0&&!late)beatHit('pluck',when,i?.38:.46,{midi:chord.up[cell.dir>0?i:4-i],pan:cell.dir*(i-2)*.22,echo:true});
 if(layer>0&&step%4===2)beatHit('shake',when,.42,{pan:-.25});
 if(layer>1&&step%2)beatHit('shake',when,.2,{pan:.3});
 if(layer>1&&step===7)beatHit('kick',when,.4);
 if(layer>2&&step===0)beatHit('bell',when,.2,{midi:beatTops[(cell.roll-1)%8],echo:true})
}
// Landings and clears belong to Sound FX, so they play with the music off too.
function beatLand(sync){
 const hits=path.tiles.some(o=>o.from!==o.to)||path.toss,at=landAt+sync,side=dir>0?'R':'L';
 beatRig.cue((path.removed?'lock':'land')+side,at,path.removed?.91:hits?.85:.5);
 if(!path.removed){beatStreak=0;return}
 const win=path.state.board===emptyDeck,chord=win?beatChords[0]:beatChord(rollId);
 const scale=[...chord.up,...chord.up.map(m=>m+12)].filter((m,i,a)=>a.indexOf(m)===i).sort((a,b)=>a-b);
 // One note for each tile, higher when clears follow each other.
 const first=min(4,2+beatStreak++),step=beatStep(),count=min(path.removed,scale.length-first);
 for(let i=0;i<count;i++)
  beatHit('bell',at+beatPop()+i*step*(count>4?.5:1),.62,{midi:scale[first+i],pan:.3*(i/(count-1||1)-.5),echo:true,ring:true});
 if(!win)return;
 const end=at+beatPop()+beatWin();
 for(const m of [62,69,74,78,86])beatHit('bell',end,.4,{midi:m,echo:true,ring:true})
}
// While the tray waits (a lesson, Settings, a result) the band keeps soft time.
function beatWait(now,ahead){
 const step=beatStep();
 if(beatIdle<now-.05){beatIdle=now+.05;beatIdleStep=0}
 for(;beatIdle<now+ahead;beatIdle+=step,beatIdleStep++){
  const chord=beatChords[mod4(floor(beatIdleStep/16))],n=beatIdleStep%8;
  if(n===0){beatPad(chord,beatIdle,step*7);beatHit('bass',beatIdle,.4,{midi:beatMidi(chord.bass),root:48})}
  if(n===4)beatHit('tok',beatIdle,.2);
  if(n===0||n===3||n===6)beatHit('pluck',beatIdle,.28,{midi:chord.up[n/3+(beatIdleStep%16>7?1:0)],pan:(n-3)*.08,echo:true})
 }
}
function beatTick(){
 if(!audioReady||document.hidden)return;
 const rig=audio.rig();
 if(!rig||rig.ac.state!=='running')return;
 if(beatRig?.ac!==rig.ac)beatSetup(rig);
 const {ac,band,old}=beatRig,now=ac.currentTime;
 if(beatOld!==beatOn){
  beatOld=beatOn;
  old.gain.setTargetAtTime(beatOn?0:1,now,.03);band.gain.setTargetAtTime(beatOn?beatLevel:0,now,.03)
 }
 if(!beatOn)return;
 for(const e of [beatRig.bandEcho,beatRig.ringEcho])e.wait.delayTime.value=3*beatStep();
 // Speakers and headphones answer late. Send each note that much early.
 const lead=min(.2,ac.outputLatency||ac.baseLatency||0),ahead=.1+lead;
 const clock=time(),still=guideHold||settings.open||paused||intro||clock>=resultAt();
 if(still){beatOffset=null;beatWait(now,ahead);return}
 beatIdle=0;
 const gap=now-clock;
 beatOffset=beatOffset==null||abs(gap-beatOffset)>.04?gap:beatOffset+.05*(gap-beatOffset);
 const sync=beatOffset-lead,to=clock+ahead,step=beatStep();
 if(landAt>beatLanded+.01&&landAt<=to&&!action){beatLanded=landAt;beatLand(sync)}
 for(let k=max(0,Math.ceil((max(beatLast,clock-.06)-startAt)/step+(beatLast>clock-.06?.5:0)));;k++){
  const at=startAt+k*step;
  if(at>to||at>=resultAt()-.01)break;
  beatLast=at;beatPlay(at,at+sync)
 }
}
// A new deck or a rewind starts a new count.
function beatRestart(){beatLast=beatLanded=-Infinity;beatStreak=0}
function beatShow(){ui('beatToggle').setAttribute('aria-checked',String(beatOn))}
function beatOpen(){
 beatShow();
 ui('beatToggle').addEventListener('click',()=>{
  beatOn=!beatOn;beatLast=beatLanded=-Infinity;
  try{window.localStorage.setItem(beatKey,beatOn?'1':'0')}catch{}
  openSound();beatShow()
 });
 // A timer, not the drawing loop, so the beat holds when a frame is slow.
 setInterval(beatTick,25)
}
