// Real touches on a phone sized page, for each mix of switches. node test.cjs w h throttle mix,mix
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [,,W,H,THR,MIX]=process.argv;
(async()=>{const T={html:'text/html',js:'text/javascript',mp3:'audio/mpeg',woff:'font/woff'};
const sv=http.createServer((q,r)=>{const f=path.join(__dirname,q.url==='/'?'index.html':q.url.slice(1));if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',T[f.split('.').pop()]);r.end(fs.readFileSync(f))}).listen(0);
const b=await chromium.launch(),p=await (await b.newContext({viewport:{width:+W,height:+H},hasTouch:true,isMobile:true,deviceScaleFactor:2})).newPage(),err=[];let g0;p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&!m.text().includes('404')&&err.push(m.text()));
await p.goto('http://localhost:'+sv.address().port);await p.waitForTimeout(500);const cd=await p.context().newCDPSession(p);if(+THR>1)await cd.send('Emulation.setCPUThrottlingRate',{rate:+THR});
const drag=async d=>{const x=W/2,y=H/2,X=[1,0,-1,0][d]*50,Y=[0,1,0,-1][d]*50,ev=(type,pts)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:pts});await ev('touchStart',[{x,y}]);await ev('touchMove',[{x:x+X/2,y:y+Y/2}]);await ev('touchMove',[{x:x+X,y:y+Y}]);await ev('touchEnd',[])};
const idle=()=>p.waitForFunction(()=>!__swipe.busy);
const same=()=>p.evaluate(()=>{const {G,tiles}=__swipe,m=Array(16).fill(0);for(const i of tiles)if(i.q>=0){if(m[i.q])return'two on '+i.q;m[i.q]=i.v}for(let q=0;q<16;q++)if(Math.max(0,G.b[q])!==m[q])return'square '+q+' '+JSON.stringify([G.b,m]);return''});
await p.evaluate(()=>{let l=performance.now();window.gaps=[];const f=n=>{gaps.push(n-l);l=n;requestAnimationFrame(f)};requestAnimationFrame(f)});
for(const mix of MIX.split(',')){const want=k=>mix.includes({join:'J',pop:'P',chain:'C',metal:'M',lean:'L'}[k]);
 for(const k of ['join','pop','join','chain','metal','lean','pop'])if(await p.evaluate(k=>!!__swipe.o[k],k)!==want(k))await p.tap(`[data-k=${k}]`);
 const got=await p.evaluate(()=>Object.entries(__swipe.o).filter(x=>x[1]).map(x=>x[0][0].toUpperCase()).join(''));let bad='',n=0;await p.waitForTimeout(250);const t0=Date.now();
 while(n<130&&Date.now()-t0<6000){n++;await drag(Math.random()*4|0);if(n%3)await idle();if(n===10&&+THR<2)await p.screenshot({path:`s-${W}-${mix}.png`});if(n%3===0)continue;const s=await same();if(s&&!await p.evaluate(()=>__swipe.busy)){bad=s;break}if(await p.evaluate(()=>__swipe.G.over))break}
 await idle();await p.waitForTimeout(700);const over=await p.evaluate(()=>({o:__swipe.G.over,m:__swipe.G.moves,s:__swipe.G.score,c:__swipe.G.chain,vis:!document.querySelector('#over').hidden}));
 if(over.o&&+THR<2)await p.screenshot({path:`s-${W}-over.png`});
 console.log(mix,'got',got,JSON.stringify(over),bad||'board ok',err.splice(0).join('|'));if(over.vis){await p.tap('#go');const m=await p.evaluate(()=>[__swipe.G.moves,document.querySelector('#over').hidden]);if(m[0]||!m[1])console.log('AGAIN BROKEN',m)}}
if(+THR<2){const s0=await p.evaluate(()=>JSON.stringify(__swipe.G.b));g0=await p.evaluate(()=>gaps);await p.reload();await p.waitForTimeout(300);console.log('kept after reload',s0===await p.evaluate(()=>JSON.stringify(__swipe.G.b)));
 await p.evaluate(()=>{if(!__swipe.o.join)document.querySelector('[data-k=join]').click()});await p.evaluate(()=>__swipe.set([1,2,3,4,8,7,6,5,9,10,11,12,1,0,0,13]));await p.waitForTimeout(200);await p.screenshot({path:`s-${W}-ladder.png`})}
const g=(g0||await p.evaluate(()=>gaps)).sort((a,b)=>a-b);console.log('frame ms median',g[g.length>>1].toFixed(1),'95%',g[g.length*.95|0].toFixed(1));await b.close();sv.close()})();
