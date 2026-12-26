// Makes both/index.html, Flick and spin with decks that need both moves, from lab/index.html.
// Run from anywhere: node lab/build.mjs && node both/build.mjs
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
swap('<title>ROLY tests</title>','<title>ROLY both moves test</title>');
swap('// The illustrated rules are a separate',read('controls.js').replace('DECKS',JSON.stringify(set.map(({line,fewest,...d})=>d)))+'\n// The illustrated rules are a separate');
// Decks 1 to 4 stay. The rest are new and bring their own starting moves.
swap(" order.forEach((d,i)=>decks[i]=mode==='mix'&&i>4&&i<labRefillTo?{...d,practice:true}:d);"," order.forEach((d,i)=>decks[i]=bothDecks[i-4]||d);");
swap("progressKey='roly.lab.'+mode+(mode==='mix'?'.v2':'.v1');","progressKey='roly.both.v1';");
const list=(name,from,values)=>{
 const old=game.match(new RegExp(`const ${name}=(\\[.*\\]);`))[1];
 const now=JSON.parse(old.replace(/'/g,'"'));values.forEach((v,i)=>now[from+i]=v);
 swap(`const ${name}=${old};`,`const ${name}=${JSON.stringify(now)};`)
};
list('labLines',4,set.map(d=>d.line));
list('labFewest',4,set.map(d=>d.fewest));
// Starting moves and refills.
swap(' spinsLeft=startingSpins;refillUntil=-1;',' spinsLeft=bothStart().spins;refillUntil=-1;');
swap('   spinsLeft=startingSpins;refillUntil=now+1.25','   spinsLeft=bothStart().spins;refillUntil=now+1.25');
swap('function labRefill(){if(labPans())pansLeft=labFull}','function labRefill(){if(labPans())pansLeft=bothStart().flicks}');
swap('const labEmpty=()=>labPans()?!spinsLeft||!pansLeft:!spinsLeft;','const labEmpty=()=>labPans()?bothEmpty(spinsLeft,pansLeft):!spinsLeft;');
swap('   if(practice&&(!rest||pans&&!more)){rest=startingSpins;more=pans?labFull:0}',
 '   if(practice&&(pans?bothEmpty(rest,more):!rest)){rest=bothStart().spins;more=pans?bothStart().flicks:0}');
// Counters: one slot for each move the deck starts with, and more when clears earn more.
swap(' const slots=max(startingSpins,spinsLeft);\n for(let i=0;i<slots;i++){\n  const w=340/slots,x=187+(i+.5)*w;',
 ' const slots=max(bothStart().spins,spinsLeft);\n for(let i=0;i<slots;i++){\n  const w=min(68,340/slots),x=187+(i+.5)*w;');
swap(' for(let i=0;i<labFull;i++){\n  const w=340/labFull,x=187+(i+.5)*w,lit=i>=labFull-pansLeft;',
 ' const full=max(bothStart().flicks,pansLeft);\n for(let i=0;i<full;i++){\n  const w=min(68,340/full),x=187+(i+.5)*w,lit=i>=full-pansLeft;');
swap('i===labFull-pansLeft?3:1','i===full-pansLeft?3:1');
// Few moves is the point here, so a low count is not an alarm.
swap('function labSpent(left){','function labSpent(left){\n if(bothFew())return;');
swap('function labLowRow(y,left){','function labLowRow(y,left){\n if(bothFew())return;');
swap('function labWarning(){','function labWarning(){\n if(bothFew())return null;');
swap('low=pansLeft<=1&&!finished()&&!gain;','low=pansLeft<=1&&!finished()&&!gain&&!bothFew();');
swap(' const warning=spinsLeft<=1&&!finished()&&!gain;',' const warning=spinsLeft<=1&&!finished()&&!gain&&!bothFew();');
swap('function labHint(){','function labHint(){\n if(bothFew())return bothHint();');
// Page.
swap('You get 10 spins.','Each deck gives you a few spins.');
swap('You get 10 flicks.','From deck 5 you need both.');
swap('<button id="homeTests" type="button">Other tests</button>','<button id="homeTests" type="button" style="display:none">Other tests</button>');
swap(' <button id="labBack" type="button">CHANGE TEST</button>',' <button id="labBack" type="button" style="display:none">CHANGE TEST</button>');
swap(" if(only&&only!=='mix'&&labTests[only])labMenu();else labHome()"," labHome()");
writeFileSync(at('index.html'),game);
console.log('both/index.html written');
