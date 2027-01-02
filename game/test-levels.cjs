// Levels, the daily board, looks and old saves, in the real page. node game/test-levels.cjs [width height]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),L=require('./levels.js'),root=path.join(__dirname,'..'),[W,H]=process.argv.slice(2).map(Number),out=process.env.SHOTS||'/tmp';
const T={html:'text/html',js:'text/javascript',css:'text/css',mp3:'audio/mpeg',woff:'font/woff',jpg:'image/jpeg'};
(async()=>{const sv=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0].slice(1)||'index.html');if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',T[f.split('.').pop()]);r.end(fs.readFileSync(f))}).listen(0);
const b=await chromium.launch(),p=await b.newPage({viewport:{width:W||360,height:H||640}}),bad=[];p.setDefaultTimeout(6000);p.on('pageerror',e=>bad.push(e.message));
// Time runs as fast as the page can draw. The save is one from before levels existed.
await p.addInitScript(()=>{let t=0;window.requestAnimationFrame=f=>setTimeout(()=>f(t+=48),1);localStorage['roly.push.v1']??=JSON.stringify({size:6,bests:{5:1840,6:900},seen:{push:400,flip:1},learn:{pop:9,tile:1,catch:1,chain:1},runs:{6:{b:[1,2,...Array(34).fill(0)],d:-1,score:300,pushes:20,chain:3,clears:0,flips:1,load:0,earned:0,over:false,old:900}}})});
await p.goto('http://localhost:'+sv.address().port);await p.waitForTimeout(1800);
const S=(f,a)=>p.evaluate(f,a),idle=()=>p.waitForFunction(()=>!__roly.busy),say=(ok,m)=>ok||bad.push(m),over=()=>p.waitForFunction(()=>!document.querySelector('#over').hidden);
const to=v=>S(v=>{const q=s=>document.querySelector(s);if(q('#home').hidden)q('#back').click();if(q('#home').dataset.view!=='home')q('#up').click();if(v!=='home')q(`[data-go=${v}]`).click()},v),open=async n=>{await to('levels');await S(n=>document.querySelector(`[data-level="${n}"]`).click(),n)};
const state=()=>S(()=>JSON.stringify([__roly.G.b,__roly.G.got,__roly.G.pushes,__roly.G.score]));
const seq=async()=>{for(const k of ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','ArrowLeft','ArrowDown']){await p.keyboard.press(k);await idle()}return state()};
// Old saves: the endless run and best scores are where they were, level 1 is next, the rest is locked.
say(await S(()=>document.querySelector('#next').textContent.trim()==='LEVEL 1'&&document.querySelector('[data-go=endless]').textContent.includes('1840')),'old best or first level');
await to('endless');await S(()=>document.querySelector('#homePlay').click());say(await S(()=>__roly.N===6&&__roly.G.score===300&&__roly.G.pushes===20),'old run lost');await p.keyboard.press('ArrowRight');await idle();say(await S(()=>__roly.G.pushes)===21,'old run does not go on');
await to('levels');say(await S(()=>document.querySelectorAll('#map button:disabled').length)===L.count-1,'locks');
// Winning opens the next level, pays stars, and a win on the last push counts.
await to('home');await p.click('#next');await S(m=>{const N=__roly.N,a=Array(N*N).fill(0);a[0]=1;a[1]=1;a[N+2]=1;a[N*N-1]=2;__roly.set(a,{got:{1:3},pushes:m.limit-1})},L.level(1));await p.keyboard.press('ArrowUp');await over();
say(await S(()=>__roly.data.stars[1])===1,'last push win');await p.screenshot({path:out+'/l-win.png'});await p.click('#again');say(await S(()=>document.querySelector('#goal small').textContent)==='LEVEL 2','next level');
// Out of pushes: no stars, the same start again.
const b0=await S(()=>JSON.stringify(__roly.G.b));await S(m=>__roly.set(__roly.G.b,{pushes:m.limit-1}),L.level(2));for(const k of ['ArrowLeft','ArrowUp','ArrowRight'])await p.keyboard.press(k);await over();say(!await S(()=>__roly.data.stars[2]),'lost level paid');await p.click('#again');say(b0===await S(()=>JSON.stringify(__roly.G.b)),'retry starts differently');
await S(()=>{for(let k=1;k<Levels.count;k++)__roly.data.stars[k]=1});
// The same swipes bring the same tiles, and a level left in the middle waits.
await open(12);const a=await seq();await open(12);say(a===await state(),'level not kept');await S(()=>{const q=s=>document.querySelector(s);q('#gear').click();q('#setNew').click();q('#setNew').click()});say(a===await seq(),'retry brings other tiles');
// Every level opens, fits, and can be played.
for(let n=1;n<=L.count;n++){await open(n);const r=await S(()=>{const r=e=>document.querySelector(e).getBoundingClientRect(),l=r('#back').right,g=r('#gear').left;return [...document.querySelectorAll('#goal span')].map(e=>e.getBoundingClientRect()).some(x=>x.left<l||x.right>g)||r('#coach').bottom>innerHeight?'layout':__roly.G.over||Rules.stuck(__roly.G.b,__roly.N)?'no move':''});if(r)bad.push('level '+n+': '+r)}
await p.waitForTimeout(300);await p.screenshot({path:out+'/l-60.png'});
// Daily: counts the day, same board on a second try, best kept.
await to('daily');await p.click('#dayPlay');const d=await S(()=>JSON.stringify(__roly.G.b));await S(()=>__roly.set(__roly.G.b,{pushes:59,score:500}));for(const k of ['ArrowLeft','ArrowUp','ArrowRight'])await p.keyboard.press(k);await over();await p.screenshot({path:out+'/l-daily.png'});await p.click('#again');say(d===await S(()=>JSON.stringify(__roly.G.b)),'daily board changed');await to('daily');say(await S(()=>document.querySelectorAll('#week .did').length)===1,'day not counted');
// Looks: one can be worn, a locked one cannot.
await to('looks');await p.click('[data-look=ember]');say(await S(()=>__roly.data.look)==='night','locked look worn');await p.click('[data-look=lagoon]');say(await S(()=>__roly.data.look)==='lagoon','look not worn');await p.waitForTimeout(200);await p.screenshot({path:out+'/l-looks.png'});
for(const v of ['home','levels','daily','endless','looks']){await to(v);await p.waitForTimeout(300);if(await S(()=>[...document.querySelectorAll('#home *')].some(e=>e.offsetParent&&!e.closest('#map')&&(e.getBoundingClientRect().bottom>innerHeight+1||e.getBoundingClientRect().right>innerWidth+8))))bad.push('off screen: '+v)}
say(await S(()=>__roly.data.size===6&&__roly.data.bests[5]===1840),'levels changed the endless save');
console.log((W||360)+'x'+(H||640),bad.length?'PROBLEMS '+bad.join(' | '):'all fine');await b.close();sv.close();process.exit(+!!bad.length)})().catch(e=>{console.log('CRASH',e.message.slice(0,300),e.stack.split('\n').filter(l=>l.includes('test-levels')).join());process.exit(1)});
