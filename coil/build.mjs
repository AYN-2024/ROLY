// Makes coil/index.html, a page to compare how the board answers each move, from
// ../max2/index.html. Run from anywhere, after max2: node max2/build.mjs && node coil/build.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const at=p=>new URL(p,import.meta.url),read=p=>readFileSync(at(p),'utf8');
let game=read('../max2/index.html');
// Each change must match the game an exact number of times, so a changed game stops the
// build instead of producing a broken page.
function swap(from,to,times=1){
 const n=game.split(from).length-1;
 if(n!==times)throw new Error(`Expected ${times} match, found ${n}: ${from.slice(0,90)}`);
 game=game.split(from).join(to)
}
swap('<title>Holy Roly 2 flicks in a row test</title>','<title>Holy Roly board and spring test</title>');
swap("'roly.max2.mixer.v1'","'roly.coil.mixer.v1'");
swap("progressKey='roly.max2.v1'","progressKey='roly.coil.'+coilSave()+'.v1'");

// Fewest moves per deck under each spring rule, found by exhaustive search.
const fewest=JSON.parse(read('fewest.json'));
const code=read('coil.js').replace('FEWEST2',JSON.stringify(fewest.any2)).replace('FEWEST3',JSON.stringify(fewest.same3));

// The spring's state, where max2 kept a plain count of flicks.
swap('spin={side,start:now,from:heading};flickRun=0;','spin={side,start:now,from:heading};coilSpin(side,now);');
swap('flickRun=0;flickAt=-9;defeat','coilStart();defeat');
swap('flickRun=s.run||0;flickAt=-9;','flickAt=-9;coilTake(s.run||0);');
swap('run:flickRun}','run:coilRun()}',2);
swap('add(to,next,rest,more,(turn?0:run)+flick);','add(to,next,rest,more,coilAfter(run,turn,flick));');
swap('if(turn||run<maxFlicks)','if(coilCan(run,turn))');
swap('const flickRoom=()=>(queued?0:flickRun)<maxFlicks;','const flickRoom=()=>coilCan(coilRun(),queued);');
swap('flickRun===maxFlicks&&!queued&&!finished()','flickRun===maxFlicks&&!queued&&!finished()&&!coilEarns()');
swap('(deckIndex===labPanFrom&&rollId<3||labHelps())','!coilEarns()&&(deckIndex===labPanFrom&&rollId<3||labHelps())');
swap('labFewest[','coilFewest()[',3);

// The board's answer.
swap(' const x=ax*ca-ay*sa, y=ax*sa+ay*ca;\n const a=x*cos(angle)+z*sin(angle),b=z*cos(angle)-x*sin(angle)',
 ' const x=ax*ca-ay*sa, y0=ax*sa+ay*ca,lean=angle+kickA*kickHold,tip=kickP*kickHold,y=y0*cos(tip)+z*sin(tip);\n z=z*cos(tip)-y0*sin(tip)+kickZ*kickHold;\n const a=x*cos(lean)+z*sin(lean),b=z*cos(lean)-x*sin(lean)');
swap(' return [cx+a*p,cy+(',' return [cx+kickX*kickHold+a*p,cy+(');
swap(' labAngle();labFollow();labThink();',' labAngle();coilStep();labFollow();labThink();');
swap(' elevation=e.lift||0;labTurn(e);',' // A tile in the air no longer rides the tray.\n kickHold=1-S((e.lift||0)/.4);elevation=e.lift||0;labTurn(e);');
swap(' elevation=0;labTurning=null;\n',' elevation=0;labTurning=null;kickHold=1;\n');
swap('function deck(){\n','function deck(){\n coilDraw();\n');
swap('const active=lit&&(intro||!finished()&&!action);','const active=lit&&(intro||!finished()&&!action&&!(coilMoves()&&path.toss));');
swap("snd(way>0?'slideR':'slideL',now,.98);labBuzz(12)","snd(way>0?'slideR':'slideL',now,.98);labBuzz(12);coilLaunch(way,now)");
swap('startSlide=now;landAt=now+.52;','startSlide=now;landAt=now+coilAir();');
swap('1.25*sin(pi*U(k*1.12-.012*q))','coilHigh()*sin(pi*U(k*1.12-coilLag()*q))');
swap('*1.12-.012*(e.from%5+','*1.12-coilLag()*(e.from%5+');
swap(' V.MatchFX.paint(c,K,onDeck,t,events,false)',' coilSlam();V.MatchFX.paint(c,K,onDeck,t,events,false)');
swap("advance(sec);labScene(()=>{ocean();deck();motion()},false);","advance(sec);labScene(()=>{ocean();scope(()=>{c.translate(0,coilQuake());deck();motion()})},false);");
swap("function settle(now){\n","function settle(now){\n coilLand(now);\n");
swap("snd(dir>0?'landR':'landL',now,.85);","snd(coilLandSide()?'landR':'landL',now,.85);");
swap("snd('match2',popAt-.212,.77);","snd('match2',popAt-.212,.77);coilPop(popAt,removed,winning);");
swap("labSay('SPIN FIRST','#ff9382');","coilRefuse(t);labSay(coilRefused(),'#ff9382');");
swap("labSay('NO ROOM THAT WAY','#ff9382');","coilRefuse(now);labSay('NO ROOM THAT WAY','#ff9382');");
swap('function labReset(){','function labReset(){coilClear();');

// Words and the choice.
swap("const flickLine=()=>","const flickLine=()=>coilEarns()?coilLine():");
swap("const text='MATCH!';","const text=coilMatch();");
swap("label(lost?(labLines[deckIndex]?","label(lost?(labLines[deckIndex]&&!coilEarns()?");
swap("  round(265,76,6,6,col);\n","  if(!lesson&&!trial&&!guiding)coilBadge();else round(265,76,6,6,col);\n");
swap(":'MAX 2',336,87",":'',336,87");
swap(' if(y<=123&&x>=591){pause();return}',' if(y<=123&&x>=262&&x<402&&!lesson){coilChoose((coilPick+1)%4);return}\n if(y<=123&&x>=591){pause();return}');
swap('aria-label="Holy Roly test. At most 2 flicks in a row, then a spin. ','aria-label="Holy Roly test. Four versions of how the board answers a move. ');
swap('<div class="ayn-dock">\n',`<div class="coil-pick on-home" role="group" aria-label="Version">
  <button id="coil0" class="ayn-btn" type="button"><span>TODAY</span><small>Only the tiles move.</small></button>
  <button id="coil1" class="ayn-btn" type="button"><span>BOARD</span><small>Same rules. The board reacts.</small></button>
  <button id="coil2" class="ayn-btn" type="button"><span>2 SPINS</span><small>Any 2 spins load 1 big flick.</small></button>
  <button id="coil3" class="ayn-btn" type="button"><span>3 SPINS</span><small>3 spins one way load 1 big flick.</small></button>
 </div>
 <div class="ayn-dock">
`);
swap('/* decks: squares of the board.',`/* the four versions */
.coil-pick{display:grid;grid-template-columns:1fr 1fr;gap:1.2rem;margin-bottom:1.8rem}
.coil-pick .ayn-btn{flex-direction:column;gap:.5rem;padding:1.1rem .8rem;min-height:7.6rem;font-size:2.2rem}
.coil-pick small{font:700 1.25rem/1.25 Geo,sans-serif;text-wrap:balance}
.coil-pick .ayn-btn[aria-pressed=true]{color:#04333b;border-color:#d0fff3;background:linear-gradient(#acfff2,#56f8d8,#23dbbe);box-shadow:0 .4rem #0b6f6c}

/* decks: squares of the board.`);
swap('function shellOpen(){\n','function shellOpen(){\n coilOpen();\n');
swap('// The illustrated rules are a separate',code+'\n// The illustrated rules are a separate');
writeFileSync(at('./index.html'),game);
console.log(`coil/index.html written, ${(game.length/1e6).toFixed(2)} MB`);
