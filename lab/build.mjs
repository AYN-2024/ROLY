// Makes lab/index.html from the published game plus controls.js and menu.html.
// Run from anywhere: node lab/build.mjs
// Each change must match the game exactly once, so a changed game stops the build
// instead of producing a broken test page.
import {readFileSync,writeFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
let game=read('../index.html');
function swap(from,to){
 const n=game.split(from).length-1;
 if(n!==1)throw new Error(`Expected 1 match, found ${n}: ${from.slice(0,90)}`);
 game=game.replace(from,()=>to)
}
swap('<title>ROLY Spin • 20 Decks</title>','<title>ROLY tests</title>\n<meta name="robots" content="noindex">');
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
swap('openingTip=deckIndex<3;fastIntro=deckIndex===2','openingTip=fastIntro=false');
swap(' noRoute=!canWin(state,dir,heading,score,spinsLeft,deckIndex);rememberRoll();',' labWatch();');
swap('function rewindSafe(){','function rewindSafe(){\n return labRewind();');
swap('function lossCopy(){','function lossCopy(){\n return labStuckText();');
swap('function toggleGuide(){','function toggleGuide(){\n return;');
swap('function watchDemo(){','function watchDemo(){\n return;');
swap('function offer(){','function offer(){\n return null;');
// Game loop.
swap(' const {tiles,matches,removed}=path;\n const winning',' labPushed=null;\n const {tiles,matches,removed}=path;\n const winning');
swap(' }else path=move(state,dir,heading);\n scheduleGuide(now)',' }else path=move(state,dir,heading);\n labTurnBegins();\n scheduleGuide(now)');
swap(' beginTurn(t);\n if(audioReady)snd',' labReset();noRoute=false;beginTurn(t);\n if(audioReady)snd');
swap(' if(action||spin||t>=startSlide){\n  queued=side;'," if(labMode==='pan')return;\n if(action||spin||path.held!=null||t>=startSlide){\n  queued=side;");
swap('    dir*=-1;beginTurn(waitUntil);continue','    const keep=action.keep,before=angle;\n    if(!keep)dir*=-1;\n    beginTurn(waitUntil);if(keep)labRestart=before;continue');
swap(' if(guideHold)sec=t;\n while(true){',' let labRestart=null;\n if(guideHold)sec=t;\n labHold(sec);\n while(true){');
swap(' K=arenaScale;cx=360;cy=arenaY(t,spin?t-spin.start:null);\n}',' if(labRestart!=null)labSmooth(labRestart);\n labAngle();labFollow();labThink();\n K=arenaScale;cx=360;cy=arenaY(t,spin?t-spin.start:null)+labLift();\n}');
// A flick can land mid-roll. Ease the tray into its next roll instead of snapping.
swap('   if(sec<landAt)break;\n   settle(landAt)',"   if(sec<landAt)break;\n   const tossed=path.toss&&labMode==='mix'?angle:null;\n   settle(landAt);if(tossed!=null&&!action)labRestart=tossed");
// Drawing.
swap('  const px=lerp(x,a,slide),py=lerp(y,b,slide);\n  return {x:px,','  const [px,py,lift]=labPose(o,slide,x,y,a,b);\n  return {lift,x:px,');
swap(' for(let e of ft)if(e.size>.005)box(e.x,e.y,e.color,e.size,false,false,e.flash*.59);',' for(let e of ft)if(e.size>.005)labBox(e);');
swap('  lane[i].lit=elapsed>=i*period/4',"  lane[i].lit=labMode!=='pan'&&elapsed>=i*period/4");
swap("guiding?'GUIDED':'SOLO'","guiding?'GUIDED':labTests[labMode]?.name||'SOLO'");
swap(' opacity((finished()||!spinsLeft)?.47:1,()=>{uiButton(-1);uiButton(1)});',' if(!labControls())opacity((finished()||!spinsLeft)?.47:1,()=>{uiButton(-1);uiButton(1)});');
swap('rollId<=3)msg=decks[deckIndex].hint;','(rollId<=4||labFlicks()))msg=labHint();');
swap("'One spin left. Waiting is free.'","labMode==='pan'?'One flick left.':'One spin left. Waiting is free.'");
swap('showRoll();controls();paintSpinBonus()','showRoll();labText();controls();paintSpinBonus()');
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
swap('if(showIntroAtLaunch||(!seenIntro&&deckIndex===0&&!completed.has(0))){\n advance(0);startIntro(false)\n}\nanimate();','advance(0);labOpen();');
swap('// The illustrated rules are a separate',read('controls.js')+'\n// The illustrated rules are a separate');
writeFileSync(new URL('./index.html',import.meta.url),game);
console.log('lab/index.html written');
