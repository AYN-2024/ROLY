// Makes flick/index.html, Holy Roly as a flicking game in two versions, from ../seven/index.html.
// Run from anywhere, after the shell: node shell/build.mjs && node flick/build.mjs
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
function between(from,to){
 const a=game.indexOf(from),b=game.indexOf(to,a);
 if(a<0||b<0)throw new Error(`Not found: ${from.slice(0,60)} ... ${to.slice(0,60)}`);
 return game.slice(a,b+to.length)
}
swap('<title>Holy Roly</title>\n<meta name="robots" content="noindex">','<title>Holy Roly flick test</title>\n<meta name="robots" content="noindex">');
// Own saves, one set for each version. Nothing comes over from the main game.
swap("'roly.shell.mixer.v1'","'roly.flick.mixer.v1'");
swap("progressKey='roly.shell.seven.v1'","progressKey='roly.flick.'+(flickAuto?'spin':'only')+'.v1'");
swap(' shellCarry();\n',' flickOpen();\n');

// Flicks from deck 1, and no spin the player can make.
swap('const labPanFrom=3,','const labPanFrom=0,');
swap('function input(side){\n','function input(side){\n return;\n');
swap(' }else path=move(state,dir,heading);\n labTurnBegins();',' }else if(flickDue(now))flickTurn(now);\n else path=move(state,dir,heading);\n labTurnBegins();');
swap('function labReset(){','function labReset(){flickAt=t+flickEvery;');
// "Can this still be won?" must not count spins the player cannot make. The timed turn is
// free and may come at any roll, so the search never calls a winnable deck lost.
swap('for(const turn of [0,1,-1]){\n   const h=mod4(g-turn)','for(const turn of flickOn()?[0,1]:[0]){\n   const h=mod4(g-turn)');
swap('if(go(h,next,abs(turn),0))return true;','if(go(h,next,0,0))return true;');
swap('if(go(w,next,abs(turn),1))return true','if(go(w,next,0,1))return true');

// Decks 1 and 2 stop and ask for one flick each. Winning lines use flicks only.
const lines=JSON.parse(read('lines.json'));
swap(between('const labLines=[','];'),`const labLines=${JSON.stringify(lines.map(l=>l[1]))};`);
swap(between('const labFewest=[','];'),`const labFewest=${JSON.stringify(lines.map(l=>l[0]))};`);
swap('(deckIndex===labPanFrom&&rollId<3||labHelps())','(deckIndex<2&&rollId===1||labHelps())');
swap('const help=deckIndex!==labPanFrom;','const help=deckIndex>1;');
swap("step:help?labLines[deckIndex][rollId-1]:'d'}","step:labLines[deckIndex][rollId-1]}");
swap("if(!labAsk.help&&way!=='down')","if(!labAsk.help&&way!==labWay[labAsk.step])");
swap("wrong?'SLIDE DOWN':help?'WATCH, THEN TRY':rollId===1?'SLIDE DOWN':'AND AGAIN'","help&&!wrong?'WATCH, THEN TRY':'SLIDE '+way.toUpperCase()");
swap("'Or flick your phone toward you.'","'Or flick your phone '+(step==='d'?'toward you.':'away from you.')");
swap(" if(help){\n  const side='L.R'.indexOf(step)-1;\n  if(side===1||side===-1)rect(360+side*161-155,1020,310,149,38,null,mint,5);\n  uiButton(-1);uiButton(1);\n"," flickControls(labWay[step]);\n if(help){\n");
swap(" inactiveTurn(-1);inactiveTurn(1);\n label('A spin or a flick uses 1 move.'"," label('A flick uses 1 move.'");

// The arrows, where the spin buttons were.
swap(" if(finished()||spin&&!action&&score+path.removed===goal){\n  inactiveTurn(-1);inactiveTurn(1);return"," if(finished()||spin&&!action&&score+path.removed===goal){\n  flickControls();return");
swap(" if(labMode!=='pan')return false;\n"," if(labFlicks()){flickControls();return true}\n");
swap(" if(labMode==='pan'){\n  const u=x-360,v=y-1095;"," if(labFlicks()){\n  const u=x-360,v=y-1093;");
swap("const way=(labMode==='pan'?{","const way=(labFlicks()?{");

// A timed turn can make the score lower than the fewest flicks, so only version 1 has a perfect.
swap("if(usedGuide)return 'Guided  •  Perfect is '+moves(fewest);","if(flickAuto)return usedGuide?'Guided':'You '+labMoved+'  •  Best '+labBests[deckIndex];\n if(usedGuide)return 'Guided  •  Perfect is '+moves(fewest);");
swap('!usedGuide&&labMoved===labFewest[deckIndex]?gold:ice','!flickAuto&&!usedGuide&&labMoved===labFewest[deckIndex]?gold:ice');
swap('Number.isInteger(n)&&n>=labFewest[i])','Number.isInteger(n)&&(flickAuto?n>=0:n>=labFewest[i]))');

// Words.
swap("labTests[labMode]?.name||'SOLO'","flickAuto?'AUTO SPIN':'FLICK'");
swap("if(labPans())return '7 moves. Spin or flick, you choose.';","if(labPans())return flickOn()?'The tray spins by itself every 7 seconds.':labTilt.seen?'Flick your phone. The tiles fly that way.':'Swipe the board. The tiles fly that way.';");
swap("'Rolls are free. Only spins count.'","flickOn()?'Rolls and spins are free. Only flicks count.':'Rolls are free. Only flicks count.'");
swap('aria-label="Holy Roly. ','aria-label="Holy Roly flick test. Swipe the board or use the arrow keys to flick every tile that way. ');
swap(between('  <li><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffda52" d="M9 11.24','</li>\n'),'');
swap('<strong>Slide, or flick your phone</strong>From deck 4 the tiles fly that way.','<strong>Slide, or flick your phone</strong>All the tiles fly that way. You get 7 moves.');
swap(' </ul>\n <h2 class="ayn-heading on-decks">',`  <li><svg viewBox="0 0 24 24" fill="none" stroke="#ffda52" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3v4.200h-4.200"/></svg>
   <div><strong>Flick + Spin only</strong>The tray turns by itself every 7 seconds. It costs no move.</div></li>
 </ul>
 <h2 class="ayn-heading on-decks">`);

// The choice, on the home screen.
swap('<div class="ayn-dock">\n',`<div class="flick-pick on-home" role="group" aria-label="Version">
  <button id="flickOnly" class="ayn-btn" type="button"><span>FLICK ONLY</span><small>The tray rolls. You flick.</small></button>
  <button id="flickSpin" class="ayn-btn" type="button"><span>FLICK + SPIN</span><small>It also spins every 7 seconds.</small></button>
 </div>
 <div class="ayn-dock">
`);
swap('/* decks: squares of the board.',`/* the two versions, side by side */
.flick-pick{display:grid;grid-template-columns:1fr 1fr;gap:1.2rem;margin-bottom:1.8rem}
.flick-pick .ayn-btn{flex-direction:column;gap:.7rem;padding:1.4rem .8rem;min-height:9rem;font-size:2.3rem}
.flick-pick small{font:700 1.25rem/1.25 Geo,sans-serif;text-wrap:balance}
.flick-pick .ayn-btn[aria-pressed=true]{color:#04333b;border-color:#d0fff3;background:linear-gradient(#acfff2,#56f8d8,#23dbbe);box-shadow:0 .4rem #0b6f6c}

/* decks: squares of the board.`);
swap("function shellRefresh(){\n","function shellRefresh(){\n flickShow();\n");
swap('// The illustrated rules are a separate',read('flick.js')+'\n// The illustrated rules are a separate');
writeFileSync(at('./index.html'),game);
console.log(`flick/index.html written, ${(game.length/1e6).toFixed(2)} MB`);
