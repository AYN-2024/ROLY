// Makes shell/index.html, Pan and spin inside the AYN Beirut game shell, from lab/index.html.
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
const faces=[['SemiBold',600],['ExtraBold',800],['Black',900]].map(([name,weight])=>
 `@font-face{font-family:"Barlow Condensed";font-weight:${weight};src:url("data:font/woff2;base64,${readFileSync(at(`fonts/BarlowCondensed-${name}.woff2`)).toString('base64')}") format("woff2")}`).join('\n');
// The notes come from the shared home page, so a change to the rules text lands here too.
const notes=between('<ul id="homeNotes">','</ul>').slice('<ul id="homeNotes">'.length,-'</ul>'.length);

swap('<title>ROLY tests</title>','<title>ROLY by AYN Beirut</title>');
swap('<meta name="theme-color" content="#041226">','<meta name="theme-color" content="#0B0E12">');
swap(between('<style>\n#home{','Other tests</button>\n</div></div>'),
 `<style>\n#settingsButton{z-index:4}\n${faces}\n${read('shell.css')}</style>\n`+read('screens.html').replace('{{notes}}',()=>notes));
// Settings keep the game's own switches and sliders, inside the shell's panel.
swap('<dialog id="settings"','<dialog id="settings" class="ayn"');
swap(' <div class="block">\n  <div class="row"><label for="musicVolume"',' <div class="ayn-panel">\n <div class="block">\n  <div class="row"><label for="musicVolume"');
swap(' <button id="retryAudio"',' </div>\n <button id="retryAudio"');
swap('>CHANGE TEST</button>','>HOME</button>');
// Its own share link and player count. The board looks like Pan and spin's, so it
// shares that link picture.
swap("pageUrl='https://ayn-2024.github.io/ROLY/lab/?try=mix'","pageUrl='https://ayn-2024.github.io/ROLY/shell/'");
swap("countAs='pan'","countAs='shell'");
swap('og:url" content="https://ayn-2024.github.io/ROLY/lab/?try=mix"','og:url" content="https://ayn-2024.github.io/ROLY/shell/"');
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
writeFileSync(at('index.html'),game);
console.log(`shell/index.html written, ${(game.length/1e6).toFixed(2)} MB`);
