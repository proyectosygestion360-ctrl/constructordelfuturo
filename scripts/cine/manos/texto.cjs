// node letra.cjs f0 f1 [lista] : la letra sola, sobre transparente
const {chromium}=require('playwright');const fs=require('fs');const [,,a,z,ls]=process.argv;
(async()=>{fs.mkdirSync('l_manos',{recursive:true});const bw=await chromium.launch({args:['--allow-file-access-from-files']});const L=ls?ls.split(',').map(Number):[...Array(+z-+a)].map((_,i)=>+a+i);let n=0;const P=JSON.parse(fs.readFileSync(__dirname+'/letra.json'));
await Promise.all([...Array(ls?2:4)].map(async()=>{const p=await bw.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(d=>{window.PLAN=d},P);await p.goto('file://'+__dirname+'/texto.html');await p.evaluate(()=>document.fonts.ready);
while(n<L.length){const f=L[n++];await p.evaluate(f=>window.ver(f),f);await p.screenshot({path:`l_manos/${String(f).padStart(5,'0')}.png`,omitBackground:true})}}));await bw.close();console.log('letra',L.length)})();
