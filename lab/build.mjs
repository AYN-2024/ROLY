// Makes lab/index.html from the classic game (classic/index.html) plus controls.js and menu.html.
// Run from anywhere: node lab/build.mjs
// Each change must match the game exactly once, so a changed game stops the build
// instead of producing a broken test page.
import {readFileSync,writeFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
let game=read('../classic/index.html');
function swap(from,to){
 const n=game.split(from).length-1;
 if(n!==1)throw new Error(`Expected 1 match, found ${n}: ${from.slice(0,90)}`);
 game=game.replace(from,()=>to)
}
swap('<title>Holy Roly • 20 Decks</title>','<title>Holy Roly tests</title>\n<meta name="robots" content="noindex">');
swap('<div id="stage">',read('menu.html')+'<div id="stage">');
swap(' <button id="howToPlay" type="button">HOW TO PLAY</button>',' <button id="labBack" type="button">CHANGE TEST</button>\n <button id="howToPlay" type="button">HOW TO PLAY</button>');
swap('<div id="guideRow" class="block guideRow">','<div id="guideRow" class="block guideRow" style="display:none">');
// Own saves. The published game shares this address, so its progress must not change.
swap("const soundKey='roly.twenty.mixer.v1'","const soundKey='roly.lab.mixer.v1'");
swap("const progressKey='roly.twenty.ramp.v3',guideKey='roly.twenty.ramp.guide.v3';","let progressKey='roly.lab.none',guideKey='roly.lab.guide';");
swap("const introKey='roly.intro.v1'","const introKey='roly.lab.intro'");
// The solver only knows the normal moves, so Guide, Demo and its warnings are off.
swap("guideDefault=storage.getItem(guideKey)!=='0'","guideDefault=false");
swap('usedGuide=false,guideDefault=true','usedGuide=false,guideDefault=false');
swap('openingTip=deckIndex<3;fastIntro=deckIndex===2','openingTip=labClassic();fastIntro=false');
swap(' noRoute=!canWin(state,dir,heading,score,spinsLeft,deckIndex);rememberRoll();',' labWatch();');
swap('function rewindSafe(){','function rewindSafe(){\n if(!labClassic())return labRewind();');
swap('function lossCopy(){','function lossCopy(){\n if(!labClassic())return labStuckText();');
swap('function toggleGuide(){','function toggleGuide(){\n return;');
swap('function watchDemo(){','function watchDemo(){\n if(!labClassic())return;');
swap('function offer(){','function offer(){\n if(!labClassic())return null;');
// Game loop.
swap(' const {tiles,matches,removed}=path;\n const winning',' labPushed=null;\n const {tiles,matches,removed}=path;\n const winning');
swap(' }else path=move(state,dir,heading);\n scheduleGuide(now)',' }else path=move(state,dir,heading);\n labTurnBegins();\n scheduleGuide(now)');
swap(' beginTurn(t);\n if(audioReady)snd',' labReset();labMoved=0;noRoute=labSkipTeach=false;labRefill();beginTurn(t);\n if(audioReady)snd');
swap(' if(action||spin||t>=startSlide){\n  queued=side;'," if(labMode==='pan')return;\n if(action||spin||path.held!=null||t>=startSlide){\n  queued=side;");
swap('    dir*=-1;beginTurn(waitUntil);continue','    const keep=action.keep,before=angle;\n    if(!keep)dir*=-1;\n    beginTurn(waitUntil);if(keep)labRestart=before;continue');
swap(' if(guideHold)sec=t;\n while(true){',' let labRestart=null;\n if(guideHold)sec=t;\n labHold(sec);\n while(true){');
swap(' K=arenaScale;cx=360;cy=arenaY(t,spin?t-spin.start:null);\n}',' if(labRestart!=null)labSmooth(labRestart);\n labAngle();labFollow();labThink();\n K=arenaScale;cx=360;cy=arenaY(t,spin?t-spin.start:null)+labLift();\n}');
// A flick can land mid-roll. Ease the tray into its next roll instead of snapping.
swap('   if(sec<landAt)break;\n   settle(landAt)',"   if(sec<landAt)break;\n   const tossed=path.toss&&labMode==='mix'?angle:null;\n   settle(landAt);if(tossed!=null&&!action)labRestart=tossed");
// Two budgets on the pan decks.
swap('  if(!spinsLeft&&decks[deckIndex].practice){\n',"  if(labEmpty()&&decks[deckIndex].practice){\n   labRefill();if(labPans())labSay('REFILLED!');\n");
swap('  if(!spinsLeft){queued=0;defeat=now+.34;return}','  if(!labMoves()){queued=0;defeat=now+.34;return}');
swap(' const earned=floor((score+removed)/tilesPerSpin)-floor(score/tilesPerSpin);',' const earned=labEarned(removed,floor((score+removed)/tilesPerSpin)-floor(score/tilesPerSpin));\n const pays=path.pays,pans=pays?pays[1]-pansLeft:0;');
// Moves used, and the best per deck.
swap(' spin={side,start:now,from:heading};'," labMoved++;labDid+=side>0?'R':'L';labSpent(spinsLeft);spin={side,start:now,from:heading};");
swap('function markClear(){\n if(state!==emptyDeck)return;','function markClear(){\n if(state!==emptyDeck)return;\n labBest();');
swap("label(completed.size===decks.length?'All 20 cleared!':score+' tiles  •  '+(usedGuide?'Guided':'Solo'),0,108,36,ice)","label(labResult(),0,108,36,labMode==='mix'&&!usedGuide&&labMoved===labFewest[deckIndex]?gold:ice,'Geo','center',394)");
swap(' turnIcon(-107,0,1,20,gold,7.5);',' labBonusIcon();');
swap('winning,earned,credited:false}','winning,earned,pays,credited:false}');
swap('when:popAt,earned}','when:popAt,earned,pans}');
swap('    spinsLeft+=action.earned;','    labCredit();');
swap(' if(!trail||!trail.earned||t<trail.when',' if(!trail||!(trail.earned||trail.pans)||t<trail.when');
swap('heavy(bonusText(trail.earned),30','heavy(labBonus(),30');
swap("'OUT OF SPINS'","labPans()?'OUT OF MOVES':'OUT OF SPINS'");
swap("lost?'Clear 3 tiles to earn another spin.'","lost?(labPans()?(labLines[deckIndex]?'Next try, watch the move first.':'Every clear gives a move back.'):'Clear 3 tiles to earn another spin.')");
swap("'Spinning 90°':'Clear 3 tiles to earn 1 spin.'","'Spinning 90°':labPans()?'A clear gives that move back. Combos give both.':'Clear 3 tiles to earn 1 spin.'");
swap(" if(finished())msg=displayed===goal"," if(!queued&&!action&&labWarning())msg=labWarning()[1];\n if(finished())msg=displayed===goal");
swap('if(spinsLeft===1&&!queued','if(!labPans()&&spinsLeft===1&&!queued');
swap("label(String(spinsLeft),612,293,34,spinsLeft===0?ice:tint)","label(String(spinsLeft),612,293,34,spinsLeft===0?ice:tint);labPanRow()");
// With flicks left there is no refill, so a queued spin needs a spin to pay for it.
swap(' if(!spinsLeft&&!(action?',' if(!spinsLeft&&labPans()&&!(action&&!action.credited&&action.earned)){labSay(\'NO SPINS LEFT\',\'#ff9382\');return}\n if(!spinsLeft&&!(action?');
swap('  startSpin(d,now)\n }','  if(labPans()&&!spinsLeft)path=move(state,dir,heading);\n  else startSpin(d,now)\n }');
// The deck 4 lesson, help after a failed try, and the ghost that shows each move.
swap('function reset(i,now){\n','function reset(i,now){\n labCount(i);\n');
swap('function guidedMove(side){\n if(!guideHold||paused)return;','function guidedMove(side){\n if(!guideHold||paused)return;\n if(labOwnSpin(side))return;');
swap(' advance(sec);ocean();deck();motion();',' advance(sec);labScene(()=>{ocean();deck();motion()},false);');
swap(' if(guideHold){if(trail?.bonusFrame!=null)render(t);',' if(guideHold){if(trail?.bonusFrame!=null||labGhostSteps())render(t);');
swap('function scheduleGuide(now){','function scheduleGuide(now){\n if(labTeach()){guideStop=now;return}');
swap('function holdGuide(){','function holdGuide(){\n if(labHoldTeach())return;');
swap('function guideControls(){','function guideControls(){\n if(labTeaching){labTeachControls();return}');
swap('function showRoll(){','function showRoll(){\n if(labTeaching){labTeachText();return}');
// Drawing.
swap('  const px=lerp(x,a,slide),py=lerp(y,b,slide);\n  return {x:px,','  const [px,py,lift]=labPose(o,slide,x,y,a,b);\n  return {lift,still:o.from===o.to,x:px,');
// A flicked tile turns over in the air, with no contact shadow stuck to it.
swap('P:(x,y,z=0)=>P(x,y,z+elevation)','face:()=>labFace(),P:(x,y,z=0)=>labPoint(x,y,z)');
swap("    pos(.009,.92,.118,'#0814285e',null,0,.075);\n    pos(.022,","    const face=o.face();\n    if(!face)pos(.009,.92,.118,'#0814285e',null,0,.075);\n    pos(.022,");
swap(' for(let e of ft)if(e.size>.005)box(e.x,e.y,e.color,e.size,false,false,e.flash*.59);',' for(let e of ft)if(e.size>.005)labBox(e);');
swap('  lane[i].lit=elapsed>=i*period/4',"  lane[i].lit=labMode!=='pan'&&elapsed>=i*period/4");
swap("guiding?'GUIDED':'SOLO'","guiding?'GUIDED':labTests[labMode]?.name||'SOLO'");
swap(' opacity((finished()||!spinsLeft)?.47:1,()=>{uiButton(-1);uiButton(1)});',' if(!labControls())opacity((finished()||!spinsLeft)?.47:1,()=>{uiButton(-1);uiButton(1)});');
swap('rollId<=3)msg=decks[deckIndex].hint;','(rollId<=4||labMode===\'pan\'))msg=labHint();');
swap("'One spin left. Waiting is free.'","labMode==='pan'?'One flick left.':'One spin left. Waiting is free.'");
swap('showRoll();controls();paintSpinBonus()','showRoll();labText();controls();labGhostHand();paintSpinBonus()');
// Touch.
swap('   activeTouch={id:e.pointerId,x,y};','   activeTouch={id:e.pointerId,x,y};labGrab=labTileAt(x,y);');
swap(' if(abs(dx)>=44&&abs(dx)>abs(dy)*.9){',` if(labGrab||labFlicks()){
  if(Math.hypot(dx,dy)<30)return;
  activeTouch=null;advance(time());
  if(labGrab)labPushSwipe(dx,dy);
  else labToss(abs(dx)>abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
  render(t);return
 }
 if(abs(dx)>=44&&abs(dx)>abs(dy)*.9){`);
swap("canvas.addEventListener('pointerup',e=>{openSound();swipe(e);activeTouch=null});","canvas.addEventListener('pointerup',e=>{openSound();swipe(e);activeTouch=labGrab=null});");
swap("canvas.addEventListener('pointercancel',()=>activeTouch=null);","canvas.addEventListener('pointercancel',()=>activeTouch=labGrab=null);");
swap(' const tapSide=turnTarget(x,y);',` if(labMode==='pan'){
  const u=x-360,v=y-1095;
  if(max(abs(u)*.7,abs(v))<85){labToss(abs(u)*.7>abs(v)?(u>0?'right':'left'):(v>0?'down':'up'));render(t);return}
 }
 const tapSide=turnTarget(x,y);`);
// Start on the test menu instead of the intro.
swap('if(showIntroAtLaunch){\n advance(0);startIntro(false)\n}\nanimate();','advance(0);labOpen();');
swap('if(!intro)openHome();','');
swap("ui('homePlay').addEventListener('click',()=>{ui('home').hidden=true;resume()});","ui('homePlay').addEventListener('click',()=>labStart('mix'));");
// Pan and spin shares the home page, with one more rule and a way to the other tests.
swap(' </ul>\n <button id="homePlay" type="button">PLAY</button>',read('home.html'));
// The tap symbol people know from their phones, instead of a turning arrow.
swap(`<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="20" y="20" width="24" height="24" rx="5" fill="#203653" stroke="#688aa4" stroke-width="2.5" transform="rotate(20 32 32)"/><path d="M12 38a21 21 0 1 0 4-19" fill="none" stroke="#ffda52" stroke-width="5" stroke-linecap="round"/><path d="M15 8v12h12" fill="none" stroke="#ffda52" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffda52" d="M9 11.24V7.5a2.5 2.5 0 0 1 5 0v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74c-3.6-.76-3.54-.75-3.67-.75-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z"/></svg>`);
swap('You start with 10 spins.','You get 10 spins.');
swap('They clear and earn you a spin.','They clear and earn a move back.');
swap('// The illustrated rules are a separate',read('controls.js')+'\n// The illustrated rules are a separate');
writeFileSync(new URL('./index.html',import.meta.url),game);
console.log('lab/index.html written');
