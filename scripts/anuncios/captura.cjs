const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path');
(async()=>{const [modo,out,...ids]=process.argv.slice(2);const b=await chromium.launch({args:['--allow-file-access-from-files']});
const uno=async id=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log(id,'ERROR',e.message));await p.goto('file://'+path.join(__dirname,'anuncio.html')+'?id='+id);await p.evaluate(()=>window.lista);
const {dur,fx}=await p.evaluate(()=>({dur:A.dur||13.2,fx:A.fx||[]}));require('fs').writeFileSync(`${out}/${id}.json`,JSON.stringify({dur,fx}));
if(modo=='hoja'){for(const [i,t] of [.9,3.1,5.9,8.9,dur-.4].entries()){await p.evaluate(t=>ver(t),t);await p.screenshot({path:`${out}/${id}-${i}.jpg`,type:'jpeg',quality:70})}}
else{const f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p',`${out}/${id}-mudo.mp4`],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<Math.round(dur*30);i++){await p.evaluate(t=>ver(t),i/30);const s=await p.screenshot({type:'jpeg',quality:92});if(!f.stdin.write(s))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r));console.log(id,'ok')}await p.close()};
const todos=ids.length?ids:await(async()=>{const p=await b.newPage();await p.goto('file://'+path.join(__dirname,'anuncio.html')+'?id=integral1');const k=await p.evaluate(()=>Object.keys(ADS));await p.close();return k})();
await Promise.all([0,1,2,3].map(async()=>{let i;while(i=todos.shift())await uno(i)}));await b.close()})();
