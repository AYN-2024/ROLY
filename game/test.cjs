// Plays the main page with real touches until the run ends. node game/test.cjs width height size [flips]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),out=process.env.SHOTS||'/tmp';
const [W,H,N,FL]=process.argv.slice(2).map(Number),tag=out+'/t-'+W+'-'+N+'-';
(async()=>{const T={html:'text/html',js:'text/javascript',css:'text/css',mp3:'audio/mpeg',woff:'font/woff',jpg:'image/jpeg'};
const sv=http.createServer((q,r)=>{const f=path.join(root,q.url==='/'?'index.html':q.url.split('?')[0].slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',T[f.split('.').pop()]);r.end(fs.readFileSync(f))}).listen(0);
const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:2}),p=await ctx.newPage(),bad=[];p.on('pageerror',e=>bad.push(e.message));p.on('console',m=>m.type()==='error'&&!/favicon/.test(m.location().url)&&bad.push(m.text()+' '+m.location().url));
const cd=await ctx.newCDPSession(p),S=f=>p.evaluate(f),shot=n=>p.screenshot({path:tag+n+'.png'}),idle=()=>p.waitForFunction(()=>!__roly.busy);
// Time runs 3 times faster once window.fast is set.
await p.addInitScript(()=>{const r=requestAnimationFrame.bind(window);let v=0,l=0;window.requestAnimationFrame=f=>r(n=>{v+=(n-l)*(window.fast?3:1);l=n;f(v)})});
const touch=(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const drag=async d=>{const x=W/2,y=H/2,X=[1,0,-1,0][d]*50,Y=[0,1,0,-1][d]*50;await touch('touchStart',x,y);await touch('touchMove',x+X/2,y+Y/2);await touch('touchMove',x+X,y+Y);await touch('touchEnd')};
const tapAt=async q=>{const [x,y]=await p.evaluate(q=>{const r=document.querySelector('#game').getBoundingClientRect(),[x,y]=__roly.P(...__roly.at(q),.14);return [x+r.left,y+r.top]},q);await p.touchscreen.tap(x,y)};
const same=()=>S(()=>{const {G,tiles}=__roly,m=G.b.map(()=>0);for(const i of tiles)if(i.q>=0){if(m[i.q])return 'two on '+i.q;m[i.q]=i.v}return G.b.every((v,q)=>Math.max(0,v)===m[q])?'':'drawn board differs'});
await p.goto('http://localhost:'+sv.address().port);await p.waitForTimeout(1900);await p.tap(`[data-n="${N}"]`).catch(()=>{});if(await S(()=>document.querySelector('#play').hidden)){await shot('home');await p.tap('#homePlay')}
await p.waitForTimeout(1600);await shot('start');
await drag(0);await p.waitForTimeout(270);await shot('newtile');await idle();
const cut=await S(()=>[...document.querySelectorAll('#play *')].filter(e=>e.offsetParent&&e.getBoundingClientRect().width&&(e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().bottom>innerHeight+1)).map(e=>e.id||e.tagName).join());if(cut)bad.push('off screen: '+cut);
let hops=0,n=0,wrong='',lowShot=0;const t0=Date.now();
while(Date.now()-t0<30000&&!await S(()=>__roly.G.over)){n++;await S(()=>window.fast=1);await idle();
 if(n===7){await S(()=>window.fast=0);await p.waitForTimeout(1500);await shot('fliphint');await S(()=>window.fast=1)}
 const j=FL&&n>7&&await S(()=>{const s=__roly;if(!s.G.flips||!(Rules.stuck(s.G.b,s.N)||s.G.pushes%17===9))return null;for(const q of s.G.b.keys())if(s.G.b[q]>0)for(let d=0;d<4;d++){const z=Rules.target(s.G.b,s.N,q,d);if(z>=0)return{q,d,z,f:s.G.flips}}return null});
 if(j){await tapAt(j.q);await p.waitForTimeout(80);if(!hops)await shot('lift');if(await S(()=>__roly.held)!==j.q)bad.push('lift failed');if(hops++%2)await tapAt(j.z);else await drag(j.d);await idle();if(await S(()=>__roly.G.flips)!==j.f-1)bad.push('flip failed')}
 const go=await S(()=>{const s=__roly,a=[0,1,2,3].filter(d=>Rules.push(s.G.b,s.N,d));return a.length?a[Math.random()*a.length|0]:-1});if(go<0){if(!FL)break;continue}
 if(!lowShot&&await S(()=>document.querySelector('#room').classList.contains('low'))){lowShot=1;await shot('low')}
 await drag(go);if(n%5)await idle();if(n%5&&(wrong=await same())&&!await S(()=>__roly.busy)&&!await S(()=>__roly.G.over)){bad.push(wrong);break}}
await S(()=>window.fast=0);await p.waitForTimeout(2300);const e=await S(()=>({over:__roly.G.over,shown:!document.querySelector('#over').hidden,pushes:__roly.G.pushes,score:__roly.G.score,chain:__roly.G.chain,flips:__roly.G.earned,saved:__roly.data.bests[__roly.N]||0}));if(e.shown)await shot('over');
if(e.over){if(!e.shown||e.saved<e.score)bad.push('ending not shown or best not saved');await p.tap('#again');if(await S(()=>__roly.G.pushes||!document.querySelector('#over').hidden))bad.push('again broken')}
// A chain, a cleared board, the settings, and coming back to a run.
const sq=N*N,mk=o=>{const a=Array(sq).fill(0);for(const k in o)a[k]=o[k];return a};
await p.evaluate(b=>__roly.set(b,{d:-1,old:0,score:0}),mk({0:2,1:1,[N]:1,[N+1]:2,[2*N]:1,[2*N+1]:2,[2*N+2]:0}));await drag(2);await p.waitForTimeout(420);await shot('pop');await idle();
await p.evaluate(b=>__roly.set(b,{score:0,clears:0}),mk({0:1,1:1,[N+3]:1}));await drag(3);await idle();const wasClear=await S(()=>[__roly.G.clears,__roly.G.score]);await p.evaluate(b=>__roly.set(b,{score:0,clears:0}),mk({[N-1]:1,[2*N-1]:1,[2*N]:1}));await drag(0);await p.waitForTimeout(800);await shot('clear');await idle();const c=await S(()=>[__roly.G.clears,__roly.G.score]);if(c[0]!==1||c[1]!==60+20*N*N)bad.push('clear prize '+c);
const ch=await S(()=>{const s=__roly;for(let k=0;k<2e5;k++){const b=s.G.b.map(()=>Math.random()<.5?0:1+(Math.random()*3|0));if(Rules.groups(b,s.N).length)continue;for(let d=0;d<4;d++){const r=Rules.push(b,s.N,d);if(r&&r.links>2)return{b,d,links:r.links,score:r.score}}}});
await p.evaluate(b=>__roly.set(b,{score:0,chain:0}),ch.b);await drag(ch.d);await p.waitForFunction(()=>__roly.G.chain>2);await p.waitForTimeout(130);await shot('chain');await idle();if(await S(()=>__roly.G.chain)<ch.links||await S(()=>__roly.G.score)<ch.score)bad.push('chain not paid');
await idle();await p.tap('#gear');await p.waitForTimeout(150);await shot('settings');await p.tap('#howToPlay');await p.waitForTimeout(400);await shot('help');const hc=await S(()=>{const b=document.querySelector('#helpDone').getBoundingClientRect(),n=document.querySelector('#homeNotes');return b.bottom>innerHeight||n.scrollHeight>n.clientHeight+2});if(hc)bad.push('help page does not fit');await p.tap('#helpDone');const k0=await S(()=>JSON.stringify(__roly.G.b));await drag(1);await idle();const k1=await S(()=>JSON.stringify(__roly.G.b));if(k0===k1)await drag(0);await idle();const k=await S(()=>JSON.stringify([__roly.G.b,__roly.G.score]));
await p.reload();await p.waitForTimeout(1900);await p.tap('#homePlay');await p.waitForTimeout(300);if(k!==await S(()=>JSON.stringify([__roly.G.b,__roly.G.score])))bad.push('run not kept after reload');
console.log(N+'x'+N,W+'x'+H,JSON.stringify(e),'hops',hops,bad.length?'PROBLEMS '+[...new Set(bad)].join(' | '):'all fine');await b.close();sv.close()})().catch(e=>{console.log('CRASH',N,e.message.slice(0,300));process.exit(1)});
