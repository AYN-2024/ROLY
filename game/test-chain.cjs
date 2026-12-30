// The longest chain is saved with the move that made it. node game/test-chain.cjs size
// Real touches. Leaves in the middle of a move in each way, comes back, and reads both endings.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),Rules=require('./rules.js'),root=path.join(__dirname,'..'),N=+process.argv[2]||5;
const T={html:'text/html',js:'text/javascript',css:'text/css',mp3:'audio/mpeg',woff:'font/woff',jpg:'image/jpeg'};
(async()=>{const sv=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0].slice(1)||'index.html');if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',T[f.split('.').pop()]);r.end(fs.readFileSync(f))}).listen(0);
const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:393,height:780},hasTouch:true,isMobile:true}),p=await ctx.newPage(),bad=[],log=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>bad.push(e.message));
const cd=await ctx.newCDPSession(p),S=(f,a)=>p.evaluate(f,a),t=(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const drag=async d=>{const X=[1,0,-1,0][d]*50,Y=[0,1,0,-1][d]*50;await t('touchStart',196,390);await t('touchMove',196+X/2,390+Y/2);await t('touchMove',196+X,390+Y);await t('touchEnd')};
const tapAt=async q=>{const [x,y]=await S(q=>{const r=document.querySelector('#game').getBoundingClientRect(),[x,y]=__roly.P(...__roly.at(q),.14);return [x+r.left,y+r.top]},q);await p.touchscreen.tap(x,y)};
const idle=()=>p.waitForFunction(()=>!__roly.busy),open=async()=>{await p.waitForTimeout(1700);await p.evaluate(n=>document.querySelector(`[data-n="${n}"]`).click(),N);await S(()=>{if(document.querySelector('#play').hidden)document.querySelector('#homePlay').click()})};
const reload=async()=>{await p.reload();await open()},home=()=>S(()=>{document.querySelector('#back').click();if(document.querySelector('#play').hidden!==true)throw Error('home did not open');document.querySelector('#homePlay').click()});
const state=()=>S(()=>{const {b,score,flips,pushes,chain}=__roly.G;return {b,score,flips,pushes,chain}});
// What the rules say the board and score are once the waiting tile has landed.
const after=()=>S(()=>{const {G,N}=__roly;if(!G.coming)return {b:G.b,score:G.score};const r=Rules.land(G.b,N,G.coming,G.coming.links);return {b:r.b,score:G.score+r.score,links:r.links,wipe:Rules.empty(r.b)}});
const check=(name,want,g,e)=>{log.push(name+' x'+g.chain);if(g.chain!==want)bad.push(name+': longest chain '+g.chain+', not '+want);if(e&&!e.wipe&&(JSON.stringify(e.b)!==JSON.stringify(g.b)||e.score!==g.score))bad.push(name+': board or score changed')};
const seek=(ok,fill=.5)=>{for(let k=0;k<3e5;k++){const b=Array.from({length:N*N},()=>Math.random()<fill?0:1+(Math.random()*3|0));if(Rules.groups(b,N).length)continue;const r=ok(b);if(r)return r}throw Error('no board found')};
const pushes=()=>seek(b=>{for(let d=0;d<4;d++){const r=Rules.push(b,N,d);if(r&&r.links>1&&!Rules.empty(r.b))return {b,d,links:r.links}}});
const lay=(b,x={})=>S(([b,x])=>__roly.set(b,{score:120,chain:0,flips:1,pushes:8,load:8,old:0,...x}),[b,x]);
await p.goto('http://localhost:'+sv.address().port);await open();
// A push that chains, then: nothing, reload while sliding, reload while the tile rolls in, home and back in both.
for(const [name,when,go] of [['normal'],['reload, sliding','slide',reload],['reload, rolling in','roll',reload],['home, sliding','slide',home],['home, rolling in','roll',home]]){
 const c=pushes();await lay(c.b);await drag(c.d);let e=await after();
 if(when==='roll'){await p.waitForFunction(()=>__roly.roller);e=await after()}
 if(when&&!await S(w=>w==='roll'?!!__roly.roller:__roly.sliding,when))bad.push(name+': too late to interrupt');
 if(go)await go();else await idle();
 check(name,Math.max(c.links,e.links>1?e.links:0),await state(),e);if((await state()).pushes!==9)bad.push(name+': pushes');
}
// The tile that lands carries the chain on: x1 on the push, x2 on landing. Landed, reloaded, and from home.
const carry=seek(b=>{b=Rules.slide(b,N,0).b;if(Rules.groups(b,N).length)return;const e=Rules.door(b,N,0,3),l=e&&e.rolled&&Rules.land(b,N,e,1);return l&&l.links>1&&!Rules.empty(l.b)&&{b,e,links:l.links}},.55);
{ // Landed without leaving: the push pops once, and with luck held still the tile that comes in pops too.
 const n=seek(b=>{for(let d=0;d<4;d++){const r=Rules.push(b,N,d);if(!r||r.links!==1||Rules.empty(r.b))continue;const e=Rules.door(r.b,N,d,3,()=>0),l=Rules.land(r.b,N,e,1);if(e.rolled&&l.links>1&&!Rules.empty(l.b))return {b,d,links:l.links}}});
 await S(()=>__roly.data.seen.push=50);await lay(n.b);await S(()=>{window.luck=Math.random;Math.random=()=>0});await drag(n.d);const e=await after();await S(()=>Math.random=luck);await idle();check('landing, normal',n.links,await state(),e)}
for(const [name,go] of [['landing, reload',reload],['landing, home',home]]){
 await lay(carry.b,{coming:{...carry.e,links:1}});const e=await after();
 if(go===home)await home();else{await S(()=>{const s=__roly;s.data.runs[s.N]=s.G;localStorage['roly.push.v1']=JSON.stringify(s.data)});await reload()}await idle();check(name,carry.links,await state(),e)}
// A flip that chains.
const f=seek(b=>{for(let q=0;q<N*N;q++)for(let d=0;d<4;d++){const r=Rules.flip(b,N,q,d);if(r&&r.links>1&&!Rules.empty(r.b))return {b,q,d,links:r.links}}});
for(const [name,go] of [['flip, normal'],['flip, reload',reload],['flip, home',home]]){await lay(f.b);await tapAt(f.q);await drag(f.d);const e=await after();if(go)await go();else await idle();const g=await state();check(name,f.links,g,e);if(g.flips!==0)bad.push(name+': flips '+g.flips)}
// A lower chain or a plain push never lowers it.
{const c=pushes();await lay(c.b,{chain:9});await drag(c.d);await idle();check('higher one kept',9,await state())}
// The ending names it: a run that ends normally, and one left while its last tile rolls in.
const last=[...Array(N*N).keys()].map(q=>q?(q%N+2*(q/N|0))%5+1:0);
for(const [name,go] of [['ending, normal'],['ending, reload',reload]]){
 await S(()=>{if(!document.querySelector('#over').hidden)document.querySelector('#again').click()});const c=pushes();await lay(c.b);await drag(c.d);await p.waitForFunction(()=>__roly.roller);await reload();const x=(await state()).chain;if(x<c.links)bad.push(name+': chain lost before the end');
 await S(b=>__roly.set(b,{flips:0,load:0}),last);await drag(2);await p.waitForFunction(()=>__roly.roller);if(go)await go();
 await p.waitForFunction(()=>!document.querySelector('#over').hidden);const s=await S(()=>document.querySelector('#sum').textContent);log.push(name+' "'+s+'"');if(!s.includes('Longest chain x'+c.links)&&!s.includes('Longest chain x'+x)||x<2)bad.push(name+': summary "'+s+'"')}
// A run saved before this change opens as it was.
{await S(()=>document.querySelector('#again').click());const c=pushes();await lay(c.b,{chain:4,score:777});await S(()=>{const s=__roly;s.data.runs[s.N]=s.G;localStorage['roly.push.v1']=JSON.stringify(s.data)});await reload();const g=await state();if(g.chain!==4||g.score!==777||JSON.stringify(g.b)!==JSON.stringify(c.b))bad.push('older save changed')}
console.log(N+'x'+N,bad.length?'PROBLEMS\n  '+bad.join('\n  '):'all fine','\n  '+log.join(' | '));await b.close();sv.close()})().catch(e=>{console.log('CRASH',N,e.message.slice(0,200),e.stack.split('\n').filter(l=>l.includes('test-chain')).join());process.exit(1)});
