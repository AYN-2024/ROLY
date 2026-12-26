// Makes the main page, ../index.html: Flick and spin inside the AYN Beirut game shell,
// from lab/index.html.
// Run from anywhere: node lab/build.mjs && node shell/build.mjs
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
function between(from,to){
 const a=game.indexOf(from),b=game.indexOf(to,a);
 if(a<0||b<0)throw new Error(`Not found: ${from.slice(0,60)} ... ${to.slice(0,60)}`);
 return game.slice(a,b+to.length)
}
// The notes come from the shared home page, so a change to the rules text lands here too.
const notes=between('<ul id="homeNotes">','</ul>').slice('<ul id="homeNotes">'.length,-'</ul>'.length);

swap('<title>ROLY tests</title>','<title>ROLY</title>');
swap('<meta name="robots" content="noindex">\n','');
swap(between('<style>\n#home{','Other tests</button>\n</div></div>'),
 `<style>\n#settingsButton{z-index:4}\n${read('shell.css')}</style>\n`+read('screens.html').replace('{{notes}}',()=>notes));
// The game's own settings, with a way home.
swap('>CHANGE TEST</button>','>HOME</button>');
// Its own share link and player count.
swap("pageUrl='https://ayn-2024.github.io/ROLY/lab/?try=mix'","pageUrl='https://ayn-2024.github.io/ROLY/'");
swap("countAs='pan'","countAs='roly'");
swap('og:url" content="https://ayn-2024.github.io/ROLY/lab/?try=mix"','og:url" content="https://ayn-2024.github.io/ROLY/"');
// Own saves, and only Pan and spin.
swap("'roly.lab.mixer.v1'","'roly.shell.mixer.v1'");
swap("'roly.lab.none'","'roly.shell.none'");
swap("'roly.lab.guide'","'roly.shell.guide'");
swap("'roly.lab.intro'","'roly.shell.intro'");
swap("progressKey='roly.lab.'+mode","progressKey='roly.shell.'+mode");
swap("const only=new URL(window.location.href).searchParams.get('try');","const only='mix';");
// Play opens the deck picked on the home or decks screen.
swap(' selectDeck(first,false)\n}',' selectDeck(shellPick,false)\n}');
swap("ui('labBack').addEventListener('click',labMenu);","ui('labBack').addEventListener('click',shellHome);");
swap(" ui('howToPlay').hidden=ui('guideRow').hidden=!!intro;"," ui('howToPlay').hidden=ui('labBack').hidden=!!intro||!ui('home').hidden;\n ui('guideRow').hidden=!!intro;");
swap("if(e.key==='Enter'&&e.target!==ui('homePlay')&&e.target!==ui('homeShare')&&e.target!==gear","if(e.key==='Enter'&&!e.target.closest?.('button')");
swap('advance(0);labOpen();','advance(0);labOpen();shellOpen();');
swap('// The illustrated rules are a separate',read('view.js')+'\n// The illustrated rules are a separate');
writeFileSync(at('../index.html'),game);
console.log(`index.html written, ${(game.length/1e6).toFixed(2)} MB`);
