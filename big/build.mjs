// Makes big/index.html, Pan and spin on 7x7, 9x9 and 11x11 boards, from lab/index.html.
// Run from anywhere: node lab/build.mjs && node big/build.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const at=p=>new URL(p,import.meta.url),read=p=>readFileSync(at(p),'utf8');
let game=read('../lab/index.html');
// Each change must match the game exactly once, so a changed game stops the build
// instead of producing a broken page.
function swap(from,to){
 const n=game.split(from).length-1;
 if(n!==1)throw new Error(`Expected 1 match, found ${n}: ${from.slice(0,90)}`);
 game=game.replace(from,()=>to)
}
swap('<title>ROLY tests</title>','<title>ROLY big board test</title>');
// Rules, for any board width.
swap('const RollMatch=(()=>{\n const inside=(q,delta)=>delta===1?q%5!==4:delta===-1?q%5!==0:delta===5?q<20:q>=5;',
 'let side=9;\nconst RollMatch=(()=>{\n const inside=(q,delta)=>delta===1?q%side!==side-1:delta===-1?q%side!==0:delta===side?q<side*(side-1):q>=side;');
swap(' for(let q=0;q<25;q++){\n   const color=a[q]',' for(let q=0;q<side*side;q++){\n   const color=a[q]');
swap('for(const d of [1,5]){\n    if(inside','for(const d of [1,side]){\n    if(inside');
swap('d===1&&q%5>2)continue;','d===1&&q%side>side-3)continue;');
swap("const delta=dir*(pitch?5:1),a=Array(25).fill('.'),tiles=[];\n  for(let i=0;i<25;i++){\n   const from=dir>0?24-i:i",
 "const last=side*side-1,delta=dir*(pitch?side:1),a=Array(last+1).fill('.'),tiles=[];\n  for(let i=0;i<=last;i++){\n   const from=dir>0?last-i:i");
swap('point=q=>[q%5-2,floor(q/5)-2]','point=q=>[q%side-(side-1)/2,floor(q/side)-(side-1)/2]');
swap("const emptyDeck='.'.repeat(25);","let emptyDeck='';");
// A board is won at its goal.
swap(' if(state!==emptyDeck)return;\n labBest();',' if(score<goal)return;\n labBest();');
swap('const winning=path.state.board===emptyDeck;','const winning=score+removed>=goal;');
swap('if(state===emptyDeck)selectDeck(','if(score>=goal)selectDeck(');
swap('if(spin&&!action&&score+path.removed===goal)return;','if(spin&&!action&&score+path.removed>=goal)return;');
swap('if(finished()||spin&&!action&&score+path.removed===goal){','if(finished()||spin&&!action&&score+path.removed>=goal){');
swap("displayed===goal?'All tiles cleared!'","displayed>=goal?'Goal reached!'");
swap("heavy('DECK CLEAR!'","heavy('GOAL REACHED!'");
swap("label(labResult(),0,108,36,labMode==='mix'&&!usedGuide&&labMoved===labFewest[deckIndex]?gold:ice","label(bigResult(),0,108,36,labMoved===labBests[deckIndex]?gold:ice");
swap('Number.isInteger(n)&&n>=labFewest[i]','Number.isInteger(n)&&n>0');
swap('function labWatch(){','function labWatch(){\n return bigWatch();');
swap('function labStuckText(){',"function labStuckText(){\n return 'Too few tiles can still match.';");
// Both moves from the first board, with no lesson.
swap('const labPanFrom=3,','const labPanFrom=0,');
swap("labLines[deckIndex]?'Next try, watch the move first.':",'');
swap('const labTeach=()=>labPans()','const labTeach=()=>false&&labPans()');
swap('const order=mode===\'mix\'?labOrder.map(n=>labDecks[n-1]):labDecks;\n // Levels 6 and 7 refill like the ones before them, so nobody runs out that early.\n order.forEach((d,i)=>decks[i]=mode===\'mix\'&&(i===5||i===6)?{...d,practice:true}:d);','');
swap("progressKey='roly.lab.'+mode+(mode==='mix'?'.v2':'.v1');","progressKey='roly.big.'+side+'.v2';");
// Drawing.
swap('const {stroke,box}=view;','let {stroke,box}=view;');
swap('along=(slot-Math.sign(slot)*.5)*1.22;\n  lampMounts','along=0;\n  lampMounts');
swap(' K=arenaScale;cx=360;cy=arenaY(t,spin?t-spin.start:null)+labLift();',' K=bigZoom();cx=360;cy=arenaY(t,spin?t-spin.start:null)+12+labLift();');
swap("if(active)rounded(x,y,.006,dx ? .19 : .95,dx ? .95 : .19,","const k=side/5;\n  if(active)rounded(x,y,.006,dx ? .19 : .95*k,dx ? .95*k : .19,");
swap('dx ? w : .88,dx ? .88 : w,','dx ? w : .88*k,dx ? .88*k : w,');
swap('const len=active ? .36 : .33;','const len=(active ? .36 : .33)*k;');
swap('function deck(){\n','function deck(){\n const e=side-5,h=(side-1)/2,m=side/2+.11;\n');
for(const [a,b] of [['-.37,5.48,5.49','-.37,5.48+e,5.49+e'],['-.29,5.51,5.5','-.29,5.51+e,5.5+e'],['-.21,5.54,5.5','-.21,5.54+e,5.5+e'],['-.13,5.53,5.51','-.13,5.53+e,5.51+e'],['-.042,5.52,5.50','-.042,5.52+e,5.50+e'],['-.032,5.48,5.46','-.032,5.48+e,5.46+e'],['-.02,5.10,5.10','-.02,5.10+e,5.10+e']])
 swap('rounded(0,0,'+a+',','rounded(0,0,'+b+',');
swap('for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){','for(let i=-h;i<=h;i++)for(let j=-h;j<=h;j++){');
swap('rounded(sx*2.61,sy*2.61,','rounded(sx*m,sy*m,');
swap('P(sx*2.61,sy*2.61,','P(sx*m,sy*m,');
swap("q=o.from%5+floor(o.from/5);","q=(o.from%side+floor(o.from/side))*5/side;");
swap(".012*(e.from%5+floor(e.from/5))",".012*(e.from%side+floor(e.from/side))*5/side");
swap("' / 20',360","' / '+String(decks.length).padStart(2,'0'),360");
swap("heavy('DECK '+","heavy('BOARD '+");
swap("label('CLEAR ALL',106","label('CLEAR',106");
swap(' for(let i=0;i<goal;i++){\n  const w=goal===20',' bigGoal(count);\n for(let i=0;i<0;i++){\n  const w=goal===20');
swap("label(displayed+' / '+goal","label(count+' / '+goal");
swap("labTests[labMode]?.name||'SOLO'","side+' x '+side");
swap("label(score+' of '+goal+' cleared'","label(score+' of '+goal+' cleared'");
swap("NEXT DECK",'NEXT BOARD');
swap(' decks cleared',' boards cleared');
// Small tiles skip details nobody can see at that size, which keeps drawing quick.
swap('for(let j=-2;j<=2;j++){\n        const u=j*.139*r;','for(let j=-2;j<=2;j+=o.lite?2:1){\n        const u=j*.139*r;');
swap('for(let i of [-1,1])for(let j of [-1,1]){\n     const [u,v]','if(!o.lite)for(let i of [-1,1])for(let j of [-1,1]){\n     const [u,v]');
swap('  stroke(i-.44,j-.465,','  if(side<6)stroke(i-.44,j-.465,');
swap('  stroke(i-.44,j+.46,','  if(side<6)stroke(i-.44,j+.46,');
swap("pos(z+.01,.694,.082,grad(top,bot,p[2],p[1]),p[3],.017);","pos(z+.01,.694,.082,o.lite?p[1]:grad(top,bot,p[2],p[1]),p[3],.017);");
swap(' for(let i=-h;i<=h;i++)for(let j=-h;j<=h;j++){\n',' for(let i=-h;i<=h;i++)for(let j=-h;j<=h;j++){\n  if(bigHidden(i,j))continue;\n');
// Page.
swap('Clear every tile to win.','Reach the number at the top to win.');
swap('From deck 4 the tiles fly that way.','The tiles fly that way.');
swap('<button id="homePlay" type="button">PLAY</button>','<button id="homePlay" type="button">PLAY 9 x 9</button>\n <div id="homeSizes"><button id="homeSmall" type="button">7 x 7</button><button id="homeLarge" type="button">11 x 11</button></div>');
swap('<button id="homeTests" type="button">Other tests</button>','<button id="homeTests" type="button" style="display:none">Other tests</button>');
swap('#homeNote{','#homeSizes{display:flex;gap:12px;margin-top:14px}\n#homeSizes button{flex:1;min-height:58px;border:2px solid #59dcce;border-radius:20px;background:#113c52;color:#f5fbff;font:700 30px/1 TitleBar,Impact,sans-serif;cursor:pointer}\n#homeNote{');
swap(' <button id="labBack" type="button">CHANGE TEST</button>\n <button id="howToPlay" type="button">HOW TO PLAY</button>',' <button id="labBack" type="button">CHANGE BOARD SIZE</button>\n <button id="howToPlay" type="button" style="display:none">HOW TO PLAY</button>');
swap("ui('homePlay').textContent=deckIndex?'PLAY DECK '+(deckIndex+1):'PLAY';","");
swap("ui('homePlay').addEventListener('click',()=>labStart('mix'));","ui('homePlay').addEventListener('click',()=>bigStart(9));");
swap("ui('labBack').addEventListener('click',labMenu);","ui('labBack').addEventListener('click',()=>{labReset();if(settings.open)settings.close();labHome()});");
swap(" if(only&&only!=='mix'&&labTests[only])labMenu();else labHome()"," labHome()");
// Before the first board is dealt.
swap('// The illustrated rules are a separate',read('controls.js').replace('BOARDS',JSON.stringify(JSON.parse(read('boards.json'))))+'\n// The illustrated rules are a separate');
swap('reset(launchDeck(),0);','bigSize(9);reset(launchDeck(),0);');
writeFileSync(at('index.html'),game);
console.log('big/index.html written');
