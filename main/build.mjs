// Makes ../nine/index.html: spin, spin, flick. It was the main page until 30 December 2026. It is the 2 SPINS version of
// coil/, with the choice of version taken out and a lesson put in.
// Run from anywhere, last: node max2/build.mjs && node coil/build.mjs && node main/build.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {boards,lines,fewest} from './lines.mjs';
import {words,spoken} from './words.mjs';
import {screen} from './screen.mjs';
const at=p=>new URL(p,import.meta.url),read=p=>readFileSync(at(p),'utf8');
let game=read('../coil/index.html');
// Each change must match the game exactly once, so a changed game stops the build
// instead of producing a broken page.
function swap(from,to){
 const n=game.split(from).length-1;
 if(n!==1)throw new Error(`Expected 1 match, found ${n}: ${from.slice(0,90)}`);
 game=game.replace(from,()=>to)
}
function between(from,to){
 const a=game.indexOf(from),b=game.indexOf(to,a);
 if(a<0||b<0)throw new Error(`Not found: ${from.slice(0,60)} ... ${to.slice(0,60)}`);
 return game.slice(a,b+to.length)
}
swap('<title>Holy Roly board and spring test</title>\n<meta name="robots" content="noindex">','<title>Holy Roly</title>');
swap('aria-label="Holy Roly test. Four versions of how the board answers a move. ','aria-label="Holy Roly. ');

// One version, no choice.
swap(between('let coilPick=2;\n{','coilPick=n\n}\n'),'const coilPick=2;\n');
swap(between('// Changing version.',"'TitleBar','center',122)\n}\n"),'');
swap(' coilOpen();\n','');
swap("  if(!lesson&&!trial&&!guiding)coilBadge();else round(265,76,6,6,col);\n","  round(265,76,6,6,col);\n");
swap(":'',336,87",":labTests[labMode]?.name||'SOLO',336,87");
swap(' if(y<=123&&x>=262&&x<402&&!lesson){coilChoose((coilPick+1)%4);return}\n','');
swap(between(' <div class="coil-pick on-home"',' </div>\n'),'');
swap(between('/* the four versions */','#0b6f6c}\n\n'),'');

// The lit rim in place of the spring under the tray.
swap('function deck(){\n coilDraw();\n','function deck(){\n mainRim();\n');
swap(between('// The spring and its foot,','2.5)\n }\n}\n'),'');
swap(' labGhostDraw(now,draw);\n labGhostSheet',' mainGhost=true;labGhostDraw(now,draw);mainGhost=false;\n labGhostSheet');
// A taught flick is solid, slower, and moves the tray, so it reads as clearly as a spin.
swap('land=slide+(way?.52:.6)','land=slide+(way?.9:.6)');
swap('opacity(.5*now.shown,','opacity((labWay[now.parts[0].step]?1:.5)*now.shown,');
swap('const keep=[t,phase,','const kicks=[kickA,kickP,kickZ,kickX,coilSlamAt],keep=[t,phase,');
swap('color:e.color}))}]:[];\n draw();\n','color:e.color}))}]:[];\n mainGhostKick(o);draw();[kickA,kickP,kickZ,kickX,coilSlamAt]=kicks;\n');
// The lesson has its own words for a loaded flick.
swap(' if(finished())return;\n if(noRoute&&!spin&&!action)return;',' if(finished()||labTeaching)return;\n if(mainCounts()){mainCount();return}\n if(noRoute&&!spin&&!action)return;');

// The flick ready sign, and the words that shared its place.
swap('success();outOfSpins();deckHeader();','mainSign();success();outOfSpins();deckHeader();mainBulbDraw();');
// The board sits lower from deck 4 on, and everything placed over it goes along.
swap(' const rest=588+1.6*sin',' const rest=588+mainDrop()+1.6*sin');
swap('c.translate(360,603);const s=','c.translate(360,603+mainDrop());const s=');
swap('c.translate(360,606-lift*276);','c.translate(360,606+mainDrop()-lift*(276+mainDrop()));');
swap('c.translate(360,606);let s=.79','c.translate(360,606+mainDrop());let s=.79');
swap('abs(y-606)<170','abs(y-606-mainDrop())<170');
swap('labGhostTall=610','labGhostTall=690');
swap('570+v*300*(k-.5)','570+mainDrop()+v*300*(k-.5)');
swap("heavy(lossCopy(),360,960,47","heavy(lossCopy(),360,960+(mainDrop()?40:0),47");
swap("y>=462&&y<=738","y>=462+mainDrop()&&y<=738+mainDrop()");
// The flick counter takes the place of the spring that held one.
swap(" let used=run%10,wind=floor(run/10)-3;"," if(coilEarns())return mainAfter(run,turn,flick);\n let used=run%10,wind=floor(run/10)-3;");
swap("coilRun=()=>coilEarns()?coilCode(flickRun,coilWind):flickRun","coilRun=()=>mainCode(mainStock,coilWind)");
swap("flickRun=run%10;coilWind=coilEarns()?floor(run/10)-3:0","flickRun=run%10;[mainStock,coilWind]=mainRead(run)");
swap("flickAt=-9;coilTake(coilEarns()?coilCode(maxFlicks,0):0)","mainTop=0;mainLeft=startingSpins;flickAt=mainGainAt=-9;coilTake(mainCode(0,0))");
swap(" const had=coilLoaded();\n coilTake(coilAfter(coilRun(),side,0));"," const had=coilLoaded(),stock=mainStock;\n coilTake(coilAfter(coilRun(),side,0));mainSpun(stock,now);");
swap("labSpent(--spinsLeft);flickRun++;","labSpent(--spinsLeft);coilTake(coilAfter(coilRun(),0,1));");
swap(between("if(coilLoaded())return 'Flick loaded.","'2 spins load a flick.';"),"return mainLine();");
// Leftovers clear, and bigger clears and chains pay more.
swap(" const matches=lines(a),gone=new Set(matches.flatMap(m=>m.cells));\n  for(const tile of tiles)tile.clear=gone.has(tile.to);\n  for(const cell of gone)a[cell]='.';"," const matches=lines(a),gone=new Set(matches.flatMap(m=>m.cells));\n  for(const cell of gone)a[cell]='.';\n  for(const m of mainLeftovers(a)){matches.push(m);for(const cell of m.cells)gone.add(cell)}\n  for(const tile of tiles)tile.clear=gone.has(tile.to);");
swap(between("const labShort=b=>","n>0&&n<3});"),"const labShort=()=>false;");
swap(between(" const count=['B','R','Y'].map(k=>state","left. You need 3.';\n"),"");
swap("[mainStock,coilWind]=mainRead(run)","[mainStock,coilWind,mainChain]=mainRead(run)");
swap("coilRun=()=>mainCode(mainStock,coilWind)","coilRun=()=>mainCode(mainStock,coilWind,mainChain)");
swap("const earned=labEarned(removed,floor((score+removed)/tilesPerSpin)-floor(score/tilesPerSpin));","const earned=mainPaid(),call=mainCall();\n mainPop(now+.148);coilTake(mainLink(coilRun(),true));mainTopKeep();");
swap("action={now,popAt,winning,earned,pays,credited:false};","action={now,popAt,winning,earned,pays,call,link:mainChain,credited:false};");
swap(" snd('match2',popAt-.212,.77);coilPop("," coilPop(");
swap("s.buffer=buffers.sfx;","s.buffer=buffers.sfx;s.playbackRate.value=mainPitch;");
swap(" waitUntil=now+.56;"," waitUntil=now+.52;");
swap("    if(sec<waitUntil)break;\n","    if(sec<waitUntil)break;\n    if(!action.keep&&mainFall(waitUntil))continue;\n");
swap(" if(path.toss&&!action){\n  const k=U("," if(path.fall&&!action){const k=U((t-startSlide)/(landAt-startSlide));px=lerp(x,a,k);py=lerp(y,b,k)}\n if(path.toss&&!action){\n  const k=U(");
swap("coilSlam();V.MatchFX.paint(c,K,onDeck,t,events,false)","coilSlam();V.MatchFX.paint(c,K,onDeck,t,events,false);mainChainDraw()");
swap("coilEarns()&&a>=0&&a<.26?7*(1-a/.26)*sin(a*95):0","coilEarns()&&a>=0&&a<.26?(7+3*min(4,mainChain))*(1-a/.26)*sin(a*95):0");
swap(" if(path.removed===0){\n  state=path.state.board;"," if(path.removed===0){\n  state=path.state.board;if(path.fall){if(mainFall(now))return}else coilTake(mainLink(coilRun(),false));");
swap("v=RollMatch.step({board:b,walls,dir:g<2?1:-1},g%2===1).state.board;","v=mainLand(b,walls,g);");
swap("   const to=slide(b,way);\n   if(to===emptyDeck)","   const [to,worth,links]=slide(b,way);\n   if(to===emptyDeck)");
swap("   else if(has>had)rest=min(startingSpins,rest+1);","   let link=coilAfter(run,turn,flick);\n   if(has>had)rest=min(startingSpins,rest+(mainDemo()?0:worth+links*floor(link/1000)));\n   link=has>had?link+1000*min(9-floor(link/1000),links):link%1000;");
swap("add(to,next,rest,more,coilAfter(run,turn,flick));","add(to,next,rest,more,link);");
swap("'One move left. A clear gives 1 back.'","'One move left. A clear gives moves back.'");
// The decks from 5 on, made for these rules.
swap(between('const sevenDecks=[','}];'),'const sevenDecks='+JSON.stringify(boards.map(b=>({b:b.replaceAll('#','.'),g:b.replace(/[.#]/g,'').length,hint:'',seq:'',practice:false,walls:[...b].flatMap((v,q)=>v==='#'?[q]:[])})))+';');
swap(between('const coilFewest=()=>',':labFewest;'),`const coilFewest=()=>${JSON.stringify(fewest)};`);
// A long chain fills the moves again, so only what was left at the last move is saved.
// Otherwise every chain would end in a whole refill.
swap('function labSpent(left){\n','function labSpent(left){\n mainLeft=left;\n');
swap(' // The last clear pays its move back too, even when that has not reached the counter yet.\n sevenEarned=spinsLeft+(action&&!action.credited?action.earned:0);',' sevenEarned=min(mainLeft,startingSpins);');
// The moves a chain gives show on the counter. The board has room for its number only.
swap('trail={cleared:removed,when:popAt,earned,pans};','trail={cleared:removed,when:popAt,earned,pans,quiet:mainChain>1};');
swap('if(!trail||!(trail.earned||trail.pans)||t<trail.when||paused)return;','if(!trail||trail.quiet||!(trail.earned||trail.pans)||t<trail.when||paused)return;');
// Help is a hint the player asks for. Nothing shows by itself after a lost try.
swap("if(!labTries||!labOnLine||labDid||!step||step==='.')return false;\n return labTries>1||!line.slice(0,rollId-1).replace(/\\./g,'')","return mainHintDeck===deckIndex&&labOnLine&&!labDid&&!!step&&step!=='.'");
swap("labLines[deckIndex]&&!coilEarns()?'Next try, watch the move first.':'Every clear gives 1 move back.'","mainBulb()&&(mainHints||mainHintDeck===deckIndex)?'Or tap the bulb for a hint.':''");
swap(" if(y<=123&&x>=499){selectDeck"," if(y<=123&&x>=314&&x<=402){mainHint();render(t);return}\n if(y<=123&&x>=499){selectDeck");
swap("labSay('FLICK LOADED');labNote.until=now+1.9;",'');
swap("const y=labMode==='tilt'?917:960;","const y=mainDrop()?1002:960;");
swap("heavy('FLICK READY',360,y","heavy('HERE IT COMES',360,y");
swap('if(t>=victory)return;const text=coilMatch();','if(t>=victory||mainSigned())return;const text=coilMatch();');

// The main game's own saves and sound settings. New players start on deck 1.
swap("'roly.coil.mixer.v1'","'roly.shell.mixer.v1'");
swap("progressKey='roly.coil.'+coilSave()+'.v1'","progressKey='roly.main.v1'");
swap(between('function shellCarry(){','\n}\n'),read('main.js'));
swap("labLoad('mix');shellPick=firstOpen();shellShow('home');","mainCarry();mainHintsLoad();mainTopsLoad();labLoad('mix');shellPick=startDeck();shellShow('home');");
swap('decks.findIndex((d,i)=>i>labPanFrom&&!completed.has(i))','decks.findIndex((d,i)=>!completed.has(i))');

// Deck 4 stops the tray for spin, spin, flick. A failed try shows its winning line.
swap(between('const labLines=[','];'),`const labLines=${JSON.stringify(lines)};`);
swap('!coilEarns()&&(deckIndex===labPanFrom&&rollId<3||labHelps())','(mainLesson()||labHelps())');
swap("step:help?labLines[deckIndex][rollId-1]:'d'}",'step:labLines[deckIndex][rollId-1]}');
swap("if(!labAsk.help&&way!=='down'){labRefuse();return}","if(!labAsk.help&&way!==labWay[labAsk.step]){labRefuse();return}");
swap(' if(!labTeaching||!labAsk.help)return false;\n'," if(!labTeaching)return false;\n if(!labAsk.help&&side!=='L.R'.indexOf(labAsk.step)-1){labRefuse();return true}\n");
swap("wrong?'SLIDE DOWN':help?'WATCH, THEN TRY':rollId===1?'SLIDE DOWN':'AND AGAIN'","wrong?mainWrong(way,step):'WATCH, THEN TRY'");
swap(" heavy(wrong?mainWrong"," if(!help){mainCount();label(wrong?'Not yet. '+(way?'Slide '+way+'.':'Tap Spin '+(step==='L'?'Left.':'Right.')):mainNote(),360,1001,33,wrong?'#ff9382':ice);return}\n heavy(wrong?mainWrong");
swap(' if(help){\n  const side='," if(help||!labWay[step]){\n  const side=");
swap("'WATCH, THEN TRY',360,934,51","'WATCH, THEN TRY',360,mainSignY+18,51");
swap("+'.',360,986,33","+'.',360,1001,33");
// Only the button to press is lit. The other one is grey, since it is refused.
swap("  uiButton(-1);uiButton(1);\n  label('Or play","  for(const s of [-1,1])if(help||s===side)uiButton(s);else inactiveTurn(s);\n  label('Or play");
swap("label('Or play your own move.',360,1220,33,ice);return","if(help)label('Or play your own move.',360,1220,33,ice);return");
swap(" inactiveTurn(-1);inactiveTurn(1);\n label('A spin or a flick uses 1 move.',360,1220,33,ice)"," mainSlide(labWay[step])");

// The demo decks give nothing, say nothing about it, and hide the SAVED row.
swap(" return min(startingSpins,spinsLeft+1)-spinsLeft"," return mainDemo()?0:min(startingSpins,spinsLeft+1)-spinsLeft");
swap("if(labMode!=='mix'||completed.has(deckIndex))return;","if(labMode!=='mix'||mainDemo()||completed.has(deckIndex))return;");
swap('if(!lesson)sevenRow();return;','if(!lesson&&!mainDemo())sevenRow();return;');
swap("coachFooter(deckIndex===0?'A clear gives 1 back.':","coachFooter(deckIndex===0?'':");
swap("else if(action&&!finished())label('A clear gives 1 move back.',360,1220,32,ice);","else if(action&&!finished()&&!mainDemo())label('Bigger clears give more moves.',360,1220,32,ice);");
swap("labPans()?flickLine():'A clear gives 1 move back.';","labPans()?flickLine():'';");
// With nothing saved, the win card has only the result to show, so it takes the middle.
swap('label(labResult(),0,108,36,',"if(!sevenEarned&&mainTop>1)heavy(mainTopLine(),0,8,mainTops[deckIndex]>mainTop?44:58,gold,'center',390,ink,3);\n  label(labResult(),0,sevenEarned||mainTop>1?108:42,sevenEarned||mainTop>1?36:50,");
swap("label(ready?'REFILL READY':part+' of '+startingSpins+' to a refill',0,54,34,ready?mint:white,ready?'TitleBar':'Geo','center',380)","if(mainTop>1)label(mainTopLine(),0,58,40,mint,'TitleBar','center',380);\n else label(ready?'REFILL READY':part+' of '+startingSpins+' to a refill',0,54,34,ready?mint:white,ready?'TitleBar':'Geo','center',380)");
swap('A clear gives 1 move back. Moves left at the end','From deck 5, clears give moves back, and chains give more. The last 2 only need to touch. Moves left at the end');

swap('decks[i]=sevenDecks[i-4]||d)','decks[i]=i===labPanFrom?mainDeck4:sevenDecks[i-4]||d)');
// The hand slides beside the three stacks of deck 4, not over them.
swap('at=k=>[360+u*300*(k-.5),','at=k=>[(deckIndex===labPanFrom?455:360)+u*300*(k-.5),');

// How to Play.
swap('The tiles fly that way. From deck 4, up to 2 flicks in a row, then a spin.','From deck 4, any 2 spins load 1 flick. The tiles fly that way.');
swap('<strong>Slide, or flick your phone</strong>','<strong>Spin, spin, flip</strong>Slide on the board, or flick your phone. ');
swap('Tap Spin Left or Spin Right, as often as you like. You get 9 moves.','Tap Spin Left or Spin Right. You get 9 moves.');

// Link preview, Share button and player counter.
const line='Spin, spin, flip. The tiles fly. Line up 3 of a color and clear all 20 decks.';
const site='https://ayn-2024.github.io/ROLY/nine/';
swap('<title>Holy Roly</title>',`<title>Holy Roly, 9 moves</title>
<meta name="robots" content="noindex">
<meta name="description" content="${line}">
<meta property="og:type" content="website">
<meta property="og:title" content="Holy Roly">
<meta property="og:description" content="${line}">
<meta property="og:url" content="${site}">
<meta property="og:image" content="https://ayn-2024.github.io/ROLY/main/preview.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`);
swap('#stage button, #settings button',`#winShare{position:absolute;left:29%;width:42%;top:69.2%;height:6.2%;min-height:40px;padding:0;border:2px solid #5ffcdc;border-radius:16px;background:#0e304b;color:#5ffcdc;font:700 21px/1 TitleBar,Impact,sans-serif}
#winShare[hidden]{display:none}
#stage button, #settings button`);
swap('#settings #howToPlay{','#settings #howToPlay,#settings #setShare{');
swap('<button id="settingsButton" type="button" aria-haspopup','<button id="winShare" type="button" hidden>SHARE</button>\n<button id="settingsButton" type="button" aria-haspopup');
swap('HOW TO PLAY</button>\n','HOW TO PLAY</button>\n <button id="setShare" type="button">SHARE</button>\n');
swap('let progressKey=',read('share.js')+'let progressKey=');
swap(' completed.add(deckIndex);\n if(!usedGuide)solo'," tally('cleared-'+String(deckIndex+1).padStart(2,'0'));\n mainHintClear();completed.add(deckIndex);\n if(!usedGuide)solo");
swap(" if(paused){\n  rect(0,0,W,H,0,'#041529c8');"," ui('winShare').hidden=!!intro||paused||!(victory<Infinity&&t>=victory+.35);\n if(paused){\n  rect(0,0,W,H,0,'#041529c8');");
// Clip links open on the spin, spin, flip lesson.
swap('selectDeck(deckIndex===decks.length-1?firstOpen():deckIndex+1)','selectDeck(nextDeck())');
swap("shellPick||completed.size?'PLAY DECK '","shellPick!==startDeck()||completed.size?'PLAY DECK '");
swap('advance(0);labOpen();shellOpen();','advance(0);labOpen();shellOpen();shareReady();');
swap('coilTake(coilAfter(coilRun(),0,1));flickAt=now;',"coilTake(coilAfter(coilRun(),0,1));flickAt=now;tally('flick');");

// Last, the main game's own words.
for(const [from,to] of words)swap(from,to);
// And the play screen.
swap('let mainGhost=false;',read('screen.js')+'let mainGhost=false;');
screen(swap,between);
swap(between('aria-label="Holy Roly. Clear','"></canvas>'),`aria-label="${spoken}"></canvas>`);
writeFileSync(at('../nine/index.html'),game);
console.log(`nine/index.html written, ${(game.length/1e6).toFixed(2)} MB`);
