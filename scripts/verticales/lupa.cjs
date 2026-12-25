// node lupa.cjs plan.json carpeta [lista] : pinta los fotogramas de la lupa
const {chromium}=require('playwright');const fs=require('fs');const [,,pl,out,ls]=process.argv;const P=JSON.parse(fs.readFileSync(pl));
const c01=x=>Math.max(0,Math.min(1,x)),sua=(a,b,t)=>{const x=c01((t-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},mu=(a,b,t)=>a+(b-a)*t;
// el centro sigue los puntos con aceleración suave; muelle para la entrada
const muelle=t=>t<=0?0:1-Math.exp(-7.5*t)*Math.cos(9.5*t)*1;
const en=(K,t)=>{if(t<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++)if(t<=K[i][0]){const u=sua(K[i-1][0],K[i][0],t);return K[i].slice(1).map((v,j)=>mu(K[i-1][j+1],v,u))}return K[K.length-1].slice(1)};
const estado=t=>{const[x,y]=en(P.xy,t);let r=P.r*muelle(t-P.entra);r=r*(1+.012*Math.sin(t*2.3));if(t>P.abre)r=mu(r,2300,Math.pow(sua(P.abre,P.abre+P.dabre,t),1.6));const z=1.02+.035*t/P.dur,dx=5*Math.sin(t*.9),dy=4*Math.sin(t*1.3+1);
 const jx=P.j[0]*1080,jy=P.j[1]*1920,J=[(jx-540)*z+540+dx,(jy-960)*z+960+dy];let g=0,gy=0;for(const k of P.gotas){const u=t-k;if(u>=0&&u<1.15){g=c01(u/.45);gy=u<.55?4*c01(u/.55):4+.5*2600*Math.pow(u-.55,2)*1.;if(gy>900)g=0}}
 return{x,y,r:Math.max(r,1),t,z,on:t>=P.entra?1:0,j:J,g,gy,dx,dy}};
(async()=>{fs.mkdirSync(out,{recursive:true});const bw=await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const n0=P.f0||0,N=Math.round(P.dur*24),L=ls?ls.split(',').map(Number):[...Array(N).keys()];let n=0;
await Promise.all([0,1,2].slice(0,ls?1:3).map(async()=>{const p=await bw.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>{if(m.type()=='error')console.log(m.text())});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/lupa.html');await p.evaluate(([a,b])=>window.lista(a,b),[P.A,P.B]);
while(n<L.length){const f=L[n++];const u=await p.evaluate(o=>{window.pinta(o);return document.getElementById('c').toDataURL('image/jpeg',.96)},estado(f/24));fs.writeFileSync(`${out}/${String(n0+f).padStart(5,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}}));await bw.close();console.log('lupa',L.length)})();
