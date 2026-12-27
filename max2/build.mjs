// Makes max2/index.html, Holy Roly with 9 moves and at most 2 flicks in a row, from
// ../seven/index.html. Run from anywhere, after the shell:
// node shell/build.mjs && node max2/build.mjs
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
swap('<title>Holy Roly</title>\n<meta name="robots" content="noindex">','<title>Holy Roly 2 flicks in a row test</title>\n<meta name="robots" content="noindex">');
// Own saves. Nothing comes over from the main game.
swap("'roly.shell.mixer.v1'","'roly.max2.mixer.v1'");
swap("progressKey='roly.shell.seven.v1'","progressKey='roly.max2.v1'");
swap(' shellCarry();\n','');
// Play opens deck 5, the first without a lesson. Decks 1 to 4 stay in the deck list.
swap('decks.findIndex((d,i)=>!completed.has(i))','decks.findIndex((d,i)=>i>labPanFrom&&!completed.has(i))');

// 9 moves, and a refill is 9 saved moves.
swap('const startingSpins=7,','const startingSpins=9,');

// The third flick in a row is refused. A spin starts the count again.
swap(" if(action||path.toss||labMode==='mix'&&t>=startSlide){"," if(!flickRoom()){flickRefuse();return}\n if(action||path.toss||flickRun===maxFlicks||labMode==='mix'&&t>=startSlide){");
swap(' if(labBroke())return;\n if(labStays(way))',' if(flickRun===maxFlicks||labBroke())return;\n if(labStays(way))');
swap(' labSpent(--spinsLeft);\n labMoved++;labDid+={',' labSpent(--spinsLeft);flickRun++;flickAt=now;\n labMoved++;labDid+={');
swap('spin={side,start:now,from:heading};\n heading+=side;','spin={side,start:now,from:heading};flickRun=0;\n heading+=side;');
swap('defeat=victory=Infinity;lastTap=','flickRun=0;flickAt=-9;defeat=victory=Infinity;lastTap=');
swap('state=s.state;dir=s.dir;heading=s.heading;','flickRun=s.run||0;flickAt=-9;state=s.state;dir=s.dir;heading=s.heading;');

// "Can this still be won?" follows the rule too.
swap('refills:sevenRefills,saved:sevenSaved};','refills:sevenRefills,saved:sevenSaved,run:flickRun};');
swap('refills:sevenRefills-1});','refills:sevenRefills-1,run:flickRun});');
swap('const add=(b,g,left,flicks)=>{','const add=(b,g,left,flicks,run)=>{');
swap('const k=b+g,had=best.get(k)||[];','const k=b+g+run,had=best.get(k)||[];');
swap('push([b,g,left,flicks])\n','push([b,g,left,flicks,run])\n');
swap('s.spinsLeft,s.refills);','s.spinsLeft,s.refills,s.run);');
swap('const [b,g,left,flicks]=pile.pop();','const [b,g,left,flicks,run]=pile.pop();');
swap('best.get(b+g).some','best.get(b+g+run).some');
swap('add(to,next,rest,more);','add(to,next,rest,more,(turn?0:run)+flick);');
swap('   for(let w=0;w<4;w++)if(go(w,next,abs(turn),1))return true','   if(turn||run<maxFlicks)for(let w=0;w<4;w++)if(go(w,next,abs(turn),1))return true');

// Winning lines that keep to the rule.
const lines=JSON.parse(read('lines.json'));
swap(between('const labLines=[','];'),`const labLines=${JSON.stringify(lines.map(l=>l[1]))};`);
swap(between('const labFewest=[','];'),`const labFewest=${JSON.stringify(lines.map(l=>l[0]))};`);

// What the player sees and reads.
swap('()=>{uiButton(-1);uiButton(1)});\n if(showRetryHint())','()=>{uiButton(-1);uiButton(1)});\n if(!noRoute)flickGlow();\n if(showRetryHint())');
swap(" else if(!action&&labWarning()?.[0])heavy("," else if(!action&&flickLoud())heavy('NOW SPIN',360,y,50,mint,'center',622,ink,3);\n else if(!action&&labWarning()?.[0])heavy(");
swap("labTests[labMode]?.name||'SOLO'","'MAX 2'");
swap("'Spinning 90°':'A clear gives 1 move back.'","'Spinning 90°':labPans()?flickLine():'A clear gives 1 move back.'");
swap("if(labPans())return '7 moves. Spin or flick, you choose.';","if(labPans())return flickLine();");
swap("'Rolls are free. Only spins count.'","'Rolls are free. Only your moves count.'");
swap("'One move left. A clear gives 1 back.'","flickSpent()?'One move left, and it must be a spin.':'One move left. A clear gives 1 back.'");
swap('aria-label="Holy Roly. ','aria-label="Holy Roly test. At most 2 flicks in a row, then a spin. ');
swap('Tap Spin Left or Spin Right. You get 7 moves.','Tap Spin Left or Spin Right, as often as you like. You get 9 moves.');
swap('From deck 4 the tiles fly that way.','The tiles fly that way. From deck 4, up to 2 flicks in a row, then a spin.');
swap('Moves left at the end are saved, and 7 make a refill.','Moves left at the end are saved, and 9 make a refill.');
swap('// The illustrated rules are a separate',read('max2.js')+'\n// The illustrated rules are a separate');
writeFileSync(at('./index.html'),game);
console.log(`max2/index.html written, ${(game.length/1e6).toFixed(2)} MB`);
