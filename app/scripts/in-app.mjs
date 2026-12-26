// Runs one JavaScript expression inside the test app's page and prints the result.
// Needs the page's debugging port forwarded to localhost:9222.
const pages=await (await fetch('http://localhost:9222/json')).json();
const page=pages.find(p=>p.type==='page');
if(!page)throw Error('No page to test');
const socket=new WebSocket(page.webSocketDebuggerUrl);
await new Promise((ok,fail)=>{socket.onopen=ok;socket.onerror=()=>fail(Error('Could not connect to the page'))});
const reply=new Promise(ok=>socket.onmessage=e=>ok(JSON.parse(e.data)));
socket.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{
 expression:process.argv[2],awaitPromise:true,returnByValue:true,userGesture:true}}));
const {result,error}=await reply;
socket.close();
if(error||result.exceptionDetails)throw Error(JSON.stringify(error||result.exceptionDetails));
console.log(result.result.value);
