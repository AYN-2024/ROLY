// Makes seven/index.html: 7 moves to spin or flick, inside the AYN Beirut game shell, from
// lab/index.html and the rules in seven/. It was the main page until 27 December 2026.
// The main page and the max2, flick and beat tests are built from it.
// Run from anywhere: node lab/build.mjs && node shell/build.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {sevenMoves} from '../seven/rules.mjs';
const at=p=>new URL(p,import.meta.url),read=p=>readFileSync(at(p),'utf8');
let game=sevenMoves(read('../lab/index.html'));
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
// The notes come from the shared home page, so a change to the rules text lands here too.
// They sit under Settings, How to Play. New players start on deck 1, which shows each move.
const notes=between('<ul id="homeNotes">','</ul>').slice('<ul id="homeNotes">'.length,-'</ul>'.length);

swap('<title>Holy Roly tests</title>','<title>Holy Roly</title>');
swap(between('<style>\n#home{','Other tests</button>\n</div></div>'),
 `<style>\n#settingsButton{z-index:4}\n${read('shell.css')}</style>\n`+read('screens.html').replace('{{notes}}',()=>notes));
// The game's own settings, with a way home.
swap('>CHANGE TEST</button>','>HOME</button>');
// Own saves, and only Pan and spin.
swap("'roly.lab.mixer.v1'","'roly.shell.mixer.v1'");
swap("'roly.lab.none'","'roly.shell.none'");
swap("'roly.lab.guide'","'roly.shell.guide'");
swap("'roly.lab.intro'","'roly.shell.intro'");
swap("const only=new URL(window.location.href).searchParams.get('try');","const only='mix';");
// Play opens the deck picked on the home or decks screen.
swap(' selectDeck(first,false)\n}',' selectDeck(shellPick,false)\n}');
swap("ui('labBack').addEventListener('click',labMenu);","ui('labBack').addEventListener('click',shellHome);");
swap(" ui('howToPlay').hidden=ui('guideRow').hidden=!!intro;"," ui('howToPlay').hidden=!!intro;ui('labBack').hidden=!!intro||!ui('home').hidden;\n ui('guideRow').hidden=!!intro;");
// How to Play opens the notes. The older pages only teach spinning.
swap('settings.close();gear.blur();openSound();startIntro(true);animate()','shellHelp()');
swap("if(e.key==='Enter'&&e.target!==ui('homePlay')&&e.target!==gear","if(e.key==='Enter'&&!e.target.closest?.('button')");
// One tap on Play starts the game. An iPhone may ask its own motion question first. Whatever
// the answer, sliding on the board works, so the game says nothing and waits for nothing.
swap(" for(let i=0;i<12&&!labTilt.seen;i++)await new Promise(r=>setTimeout(r,100));\n return labTilt.seen",' return true');
swap("const home=!ui('home').hidden,box=ui('lab'),note=ui(home?'homeNote':'labNote');\n let ok=true;","const box=ui('lab');");
swap(between(" if(labTests[mode].motion){\n  note.textContent=","  return\n }\n")," if(labTests[mode].motion)await labMotion();\n labStarting=false;\n");
swap('advance(0);labOpen();','advance(0);labOpen();shellOpen();');
swap('// The illustrated rules are a separate',read('view.js')+'\n// The illustrated rules are a separate');
writeFileSync(at('../seven/index.html'),game);
console.log(`seven/index.html written, ${(game.length/1e6).toFixed(2)} MB`);
