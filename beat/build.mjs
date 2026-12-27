// Makes beat/index.html, the main game with its music tied to the roll, from ../seven/index.html.
// Run from anywhere, last: node shell/build.mjs && node beat/build.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const at=p=>new URL(p,import.meta.url),read=p=>readFileSync(at(p),'utf8');
let game=read('../seven/index.html');
// Each change must match the game exactly once, so a changed game stops the build
// instead of producing a broken page.
function swap(from,to){
 const n=game.split(from).length-1;
 if(n!==1)throw new Error(`Expected 1 match, found ${n}: ${from.slice(0,90)}`);
 game=game.replace(from,()=>to)
}
swap('<title>Holy Roly</title>\n<meta name="robots" content="noindex">','<title>Holy Roly on the beat</title>\n<meta name="robots" content="noindex">');
// Own saves. The first visit brings the main game's decks and best scores along.
swap("'roly.shell.mixer.v1'","'roly.beat.mixer.v1'");
swap("progressKey='roly.shell.seven.v1'","progressKey='roly.beat.seven.v1'");
swap("const to='roly.shell.seven.v1'","const to='roly.beat.seven.v1'");
swap("const test='roly.seven.v2'","const test='roly.shell.seven.v1'");
// The switch, under the music volume.
swap('<output for="musicVolume" id="musicValue">100%</output></div>\n',`<output for="musicVolume" id="musicValue">100%</output></div>
  <div class="row"><span class="item">On the beat</span>
   <button id="beatToggle" type="button" role="switch" aria-label="On the beat" aria-checked="true"></button></div>
  <p>Off plays the old music, sounds and timing.</p>
`);
// Timing. Each of these gives the old number back when the switch is off.
swap('const period=1.25, point=','let period=1.25;\nconst point=');
swap(' startAt=now;phase=0;startSlide=now+.65;',' beatPace();startAt=now;phase=0;startSlide=now+beatSlide();');
swap('startSlide=max(startAt+.65,now+turnTime);','startSlide=max(startAt+beatSlide(),now+turnTime);');
swap('landAt=now+.52;','landAt=beatFlight(now);');
swap('const popAt=now+.36;','const popAt=now+beatPop();');
swap('waitUntil=now+.56;','waitUntil=now+beatHold();');
swap('victory=popAt+.54;','victory=popAt+beatWin();');
swap('defeat=now+.34;return}\n  dir*=-1;','defeat=now+beatLose();return}\n  dir*=-1;');
swap('U((age-.205)/.155)','U((age-beatPop()+.155)/.155)');
swap('U((age-.36)/.096)','U((age-beatPop())/.096)');
// The ghost borrows the same drawing, so its tiles pop at the same moment.
swap('const pop=o.land+.36;','const pop=o.land+beatPop();');
// Sounds the beat plays itself.
swap("  snd(dir>0?'landR':'landL',now,.85);","  if(!beatOn)snd(dir>0?'landR':'landL',now,.85);");
swap(" snd('match2',popAt-.212,.77);"," if(!beatOn)snd('match2',popAt-.212,.77);");
swap(" snd(dir>0?'lockR':'lockL',now,.91);"," if(!beatOn)snd(dir>0?'lockR':'lockL',now,.91);");
swap("if(!lesson)snd('spawn3',victory-.01,.85)","if(!lesson&&!beatOn)snd('spawn3',victory-.01,.85)");
swap(' sevenEarned=0;labReset();',' beatRestart();sevenEarned=0;labReset();');
swap(' guideHold=false;tip=null;follow=0;wantDemo=false;advice=null;\n',' guideHold=false;tip=null;follow=0;wantDemo=false;advice=null;beatRestart();\n');
// A way into the mixer: the old loop gets its own volume, and cues can be timed exactly.
swap(' let ac,bed,loop,',' let ac,bed,old,loop,');
swap('bed=ac.createGain();bed.connect(bus.music);','bed=ac.createGain();old=ac.createGain();old.gain.value=beatOn?0:1;bed.connect(old);old.connect(bus.music);');
swap(' return {unlock,play,dip,resume,setLevels,',` function cue(key,when,vol){
  if(!level('sfx')||!buffers.sfx)return;
  const [off,length]=cues[key],s=ac.createBufferSource(),gain=ac.createGain();
  s.buffer=buffers.sfx;gain.gain.value=vol;s.connect(gain);gain.connect(bus.sfx);
  s.start(Math.max(when,ac.currentTime),off+(s.buffer.duration>25.565?1105/48000:0),length)
 }
 return {unlock,play,dip,resume,setLevels,
  rig(){return ac&&ac.state!=='closed'?{ac,music:bus.music,sfx:bus.sfx,old,cue}:null},`);
swap('advance(0);labOpen();shellOpen();','advance(0);labOpen();shellOpen();beatOpen();');
swap('// The illustrated rules are a separate',read('beat.js')+'\n// The illustrated rules are a separate');
writeFileSync(at('./index.html'),game);
console.log(`beat/index.html written, ${(game.length/1e6).toFixed(2)} MB`);
