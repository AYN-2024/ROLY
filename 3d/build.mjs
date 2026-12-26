// Makes 3d/index.html, the Pan and spin test with a real 3D tray, from lab/index.html.
// First time: npm ci --prefix 3d. Then: node lab/build.mjs && node 3d/build.mjs
// Three.js is packed into the page, so it needs no network.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
const at=p=>new URL(p,import.meta.url),read=p=>readFileSync(at(p),'utf8');
let game=read('../lab/index.html');
// Each change must match the game exactly once, so a changed game stops the build
// instead of producing a broken page.
function swap(from,to){
 const n=game.split(from).length-1;
 if(n!==1)throw new Error(`Expected 1 match, found ${n}: ${from.slice(0,90)}`);
 game=game.replace(from,()=>to)
}
const {outputFiles:[scene]}=await build({
 entryPoints:[fileURLToPath(at('scene.js'))],bundle:true,minify:true,write:false,
 format:'iife',globalName:'Roly3D',target:['es2021','safari15'],legalComments:'inline'
});
if(/<\/script/i.test(scene.text))throw new Error('The packed scene would end its script tag early');

swap('<title>ROLY tests</title>','<title>ROLY 3D test</title>');
swap('<div id="stage">',`<style>
#scene{position:fixed;inset:0;width:100%;height:100%;cursor:default;pointer-events:none}
#scene[hidden]{display:none}
#stage{z-index:1}
body{background:#030d26}
#home{background:linear-gradient(#030d26d9,#030d2699 30%,#030d26e6 75%)}
#home li{border-color:#ffffff24}
#home:not([hidden])~#stage #game{visibility:hidden}
#homeTests,#settings #labBack{display:none}
</style>
<canvas id="scene" aria-hidden="true"></canvas>
<div id="stage">`);
swap("<script>\n'use strict';",'<script>\n'+scene.text+"\n</script>\n<script>\n'use strict';");
swap("pageUrl='https://ayn-2024.github.io/ROLY/lab/?try=mix'","pageUrl='https://ayn-2024.github.io/ROLY/3d/'");
swap("countAs='pan'","countAs='pan3d'");
swap('og:url" content="https://ayn-2024.github.io/ROLY/lab/?try=mix"','og:url" content="https://ayn-2024.github.io/ROLY/3d/"');
swap('ROLY/lab/preview.jpg','ROLY/3d/preview.jpg');
// Own saves, and only Pan and spin.
swap("'roly.lab.mixer.v1'","'roly.3d.mixer.v1'");
swap("'roly.lab.none'","'roly.3d.none'");
swap("'roly.lab.guide'","'roly.3d.guide'");
swap("'roly.lab.intro'","'roly.3d.intro'");
swap("progressKey='roly.lab.'+mode","progressKey='roly.3d.'+mode");
swap("const only=new URL(window.location.href).searchParams.get('try');","const only='mix';");
// The flat canvas becomes a clear layer over the scene. The How to play pages stay flat.
swap("getContext('2d',{alpha:false})","getContext('2d')");
swap('arenaScale=90;','arenaScale=86;');
swap('function P(ax,ay,z=0){','function P(ax,ay,z=0){\n if(look&&!intro)return look.project(ax,ay,z);');
swap(' advance(sec);ocean();deck();motion();',' advance(sec);if(look)lookFrame();else{ocean();deck();motion()}');
swap(" if(paused){\n  rect(0,0,W,H,0,'#041529c8');"," if(look&&intro)lookCanvas.style.opacity=0;else if(look)lookPaused();\n if(paused){\n  if(!look||intro)rect(0,0,W,H,0,'#041529c8');");
swap("window.addEventListener('resize',()=>{resize();render(t)});","window.addEventListener('resize',()=>{resize();lookResize(lookPace.now);render(t)});");
swap(" ui('home').hidden=false\n}\nfunction labMenu"," ui('home').hidden=false;lookIdle()\n}\nfunction labMenu");
swap('// The illustrated rules are a separate',read('view.js')+'\n// The illustrated rules are a separate');
writeFileSync(at('index.html'),game);
console.log(`3d/index.html written, ${(game.length/1e6).toFixed(2)} MB, ${(scene.text.length/1e3).toFixed(0)} KB of it 3D`);
