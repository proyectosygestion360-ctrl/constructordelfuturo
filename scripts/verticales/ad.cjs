// node fan.cjs <anuncio> <carpeta> <f0> <f1> [lista]
const {chromium}=require('playwright');const fs=require('fs');const [,,v,out,a,z,ls]=process.argv;
(async()=>{fs.mkdirSync(out,{recursive:true});const bw=await chromium.launch({args:['--allow-file-access-from-files']});const L=ls?ls.split(',').map(Number):[...Array(+z-+a)].map((_,i)=>+a+i);let n=0;const AD=JSON.parse(fs.readFileSync(__dirname+'/'+v+'.json'));
await Promise.all([...Array(ls?2:3)].map(async()=>{const p=await bw.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(d=>{window.AD=d},AD);await p.goto('file://'+__dirname+'/ad.html?v='+v);await p.evaluate(()=>document.fonts.ready);await p.evaluate(()=>window.carga());
while(n<L.length){const f=L[n++];await p.evaluate(f=>window.ver(f),f);await p.screenshot({path:`${out}/${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:96});}}));await bw.close();console.log('listos',L.length)})();
