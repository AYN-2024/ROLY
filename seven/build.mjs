// Makes seven/index.html, Flick and spin with one pool of 7 moves, from lab/index.html.
// Run from anywhere: node lab/build.mjs && node seven/build.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const at=p=>new URL(p,import.meta.url),read=p=>readFileSync(at(p),'utf8');
const set=JSON.parse(read('decks.json'));
let game=read('../lab/index.html');
// Each change must match the game exactly once, so a changed game stops the build
// instead of producing a broken page.
function swap(from,to){
 const n=game.split(from).length-1;
 if(n!==1)throw new Error(`Expected 1 match, found ${n}: ${from.slice(0,90)}`);
 game=game.replace(from,()=>to)
}
swap('<title>ROLY tests</title>','<title>ROLY 7 moves test</title>');
// Decks 1 to 4 keep their boards. The rest are new.
swap('// The illustrated rules are a separate',read('controls.js').replace('DECKS',JSON.stringify(set.map(({line,fewest,...d})=>d)))+'\n// The illustrated rules are a separate');
swap(" order.forEach((d,i)=>decks[i]=mode==='mix'&&i>4&&i<labRefillTo?{...d,practice:true}:d);"," order.forEach((d,i)=>decks[i]=sevenDecks[i-4]||d);");
swap("progressKey='roly.lab.'+mode+(mode==='mix'?'.v2':'.v1');","progressKey='roly.seven.v2';sevenLoad();");
const list=(name,from,values)=>{
 const old=game.match(new RegExp(`const ${name}=(\\[.*\\]);`))[1];
 const now=JSON.parse(old.replace(/'/g,'"'));values.forEach((v,i)=>now[from+i]=v);
 swap(`const ${name}=${old};`,`const ${name}=${JSON.stringify(now)};`)
};
list('labLines',4,set.map(d=>d.line));
list('labFewest',4,set.map(d=>d.fewest));
// One pool. A spin and a flick both take from spinsLeft, and a clear gives 1 back.
swap('const startingSpins=10,','const startingSpins=7,');
swap('let pansLeft=0,labTeaching','let labTeaching');
swap("if((labPans()?pansLeft:spinsLeft)>0)return false;",'if(spinsLeft>0)return false;');
swap("labPans()?'NO FLICKS LEFT':'No spins left for that.'","'NO MOVES LEFT'");
swap('const labMoves=()=>spinsLeft+(labPans()?pansLeft:0);','const labMoves=()=>spinsLeft;');
swap(' if(!labPans())return normal;\n path.pays=labPay(removed,!!path.toss,spinsLeft,pansLeft);\n return path.pays[0]-spinsLeft',' return min(startingSpins,spinsLeft+1)-spinsLeft');
swap(' if(!labPans()){spinsLeft+=action.earned;return}\n if(action.pays)[spinsLeft,pansLeft]=action.pays',' spinsLeft+=action.earned');
swap('pans=pays?pays[1]-pansLeft:0;','pans=0;');
swap('function labRefill(){if(labPans())pansLeft=labFull}','function labRefill(){}');
// Earned refills. The lessons, decks 1 to 4, still refill for free.
swap('  if(labEmpty()&&decks[deckIndex].practice){\n',"  sevenRunOut();\n  if(labEmpty()&&decks[deckIndex].practice){\n");
swap("if(labPans())labSay('REFILLED!');","labSay('REFILLED!');");
swap(' labBest();\n completed.add(deckIndex);',' labBest();sevenEarn();\n completed.add(deckIndex);');
swap("label(labResult(),0,108,36,","if(sevenEarned)label('+1 REFILL',0,-14,40,gold,'TitleBar');\n  label(labResult(),0,108,36,");
swap(' labReset();labMoved=0;noRoute=',' sevenEarned=false;labReset();labMoved=0;noRoute=');
swap('const labEmpty=()=>labPans()?!spinsLeft||!pansLeft:!spinsLeft;','const labEmpty=()=>!spinsLeft;');
swap('if(labPans())labSpent(--pansLeft);else spinsLeft--;','labSpent(--spinsLeft);');
swap('const due=labPans()?path.toss||path.removed>3:path.removed;','const due=path.removed;');
swap('labSkipTeach=true;pansLeft=back.pansLeft;','labSkipTeach=true;sevenKeep(back.refills);');
swap('spinsLeft,rollId,pansLeft};','spinsLeft,rollId,refills:sevenRefills};');
swap('still=labMode===\'pan\';\n const tiles','still=false;\n const tiles');
swap(' const pans=labPans(),best=new Map()',' const pans=false,best=new Map()');
// In the search, the second count is the saved refills.
swap('s.spinsLeft,pans?s.pansLeft:0);','s.spinsLeft,s.refills);');
swap('more=pans?flicks-flick:0;','more=flicks;');
swap('   if(practice&&(!rest||pans&&!more)){rest=startingSpins;more=pans?labFull:0}','   if(!rest&&(practice||more)){rest=startingSpins;if(!practice)more--}');
swap('   else rest+=floor(has/tilesPerSpin)-floor(had/tilesPerSpin);','   else if(has>had)rest=min(startingSpins,rest+1);');
// The counter.
swap("label('SPINS',111,292,29,tint);","label('MOVES',111,292,29,tint);");
swap("  turnIcon(x,281,1,iconSize,paid?ink:lit?'#683909':'#314e69',iconSize*.405)","  round(x,281,iconSize*.8,iconSize*.8,paid?ink:lit?'#8a4b10':'#314e69')");
swap(' if(!labPans()||lesson)return;\n labLowRow(333,pansLeft);',' if(!lesson)sevenRow();return;');
swap("const bonusText=n=>'+'+n+(n===1?' SPIN':' SPINS');","const bonusText=n=>'+'+n+(n===1?' MOVE':' MOVES');");
swap(' if(!labPans())return bonusText(trail.earned);',' return bonusText(trail.earned);');
swap(' const flick=labPans()&&trail.pans,spins=!flick||trail.earned;',' round(-107,0,13,13,gold,white,4);return;');
// Running low.
swap(" if(!pansLeft)return ['NO FLICKS LEFT','Spins still work. Clear 4 tiles to get a flick.'];\n if(!spinsLeft)return ['NO SPINS LEFT','Flicks still work. Clear 4 tiles to get a spin.'];\n",'');
swap(" if(pansLeft===1)return [loud?'ONE FLICK LEFT':'','One flick left. Use it carefully.'];\n",'');
swap("[loud?'ONE SPIN LEFT':'','One spin left. Use it carefully.']","[loud?'ONE MOVE LEFT':'',sevenRefills?'One move left. Then a refill is used.':'One move left. A clear gives 1 back.']");
swap("labSay('NO SPINS LEFT','#ff9382')","labSay('NO MOVES LEFT','#ff9382')");
// Words.
swap("'Practice refill. Keep going!'","decks[deckIndex].practice?'Practice refill. Keep going!':'Refill used. '+sevenRefills+' left.'");
swap("labPans()?'OUT OF MOVES':'OUT OF SPINS'","'OUT OF MOVES'");
swap("labPans()?'A clear gives that move back. Combos give both.':'Clear 3 tiles to earn 1 spin.'","'A clear gives 1 move back.'");
swap("'3 tiles earn 1 spin.'","'A clear gives 1 back.'");
swap("'Clear 3 tiles to earn 1 spin.',360","'A clear gives 1 move back.',360");
swap("(labPans()?(labLines[deckIndex]?'Next try, watch the move first.':'Every clear gives a move back.'):'Clear 3 tiles to earn another spin.')","(labLines[deckIndex]?'Next try, watch the move first.':'Every clear gives 1 move back.')");
swap('Flicks have their own count. You get 10.','A spin or a flick uses 1 move.');
swap("'Not enough moves left to win.':'Not enough spins left to win.'","'Not enough moves left to win.':'Not enough moves left to win.'");
swap("' if(labMode==='mix'&&!labTilt.seen)return 'Tap to turn. Swipe the board to flick.';".slice(1),"if(labPans())return '7 moves. Spin or flick, you choose.';");
swap('Tap Spin Left or Spin Right. You get 10 spins.','Tap Spin Left or Spin Right. You get 7 moves.');
swap('From deck 4 the tiles fly that way. You get 10 flicks.','From deck 4 the tiles fly that way.');
swap('They clear and earn a move back. Clear every tile to win.','A clear gives 1 move back. Clear all the tiles to earn a refill.');
swap('<button id="homeTests" type="button">Other tests</button>','<button id="homeTests" type="button" style="display:none">Other tests</button>');
swap(' <button id="labBack" type="button">CHANGE TEST</button>\n <button id="howToPlay" type="button">HOW TO PLAY</button>',' <button id="labBack" type="button" style="display:none">CHANGE TEST</button>\n <button id="howToPlay" type="button" style="display:none">HOW TO PLAY</button>');
swap(" if(only&&only!=='mix'&&labTests[only])labMenu();else labHome()"," labHome()");
if(game.includes('pansLeft')){
 // What is left sits in code this page never reaches, so it must not name a missing count.
 game=game.replaceAll('pansLeft','spinsLeft')
}
writeFileSync(at('index.html'),game);
console.log('seven/index.html written');
