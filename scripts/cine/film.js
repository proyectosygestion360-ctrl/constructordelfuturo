// rótulo final de cada película, clavado a la voz. t = segundos de película
const V=new URLSearchParams(location.search).get('v');
const C={tel:{b:'b_tel/',lock:33.7,w:[34.46,34.72,34.99],d:35.5,btn:35.85,u:36.2,fin:38},nft:{b:'b_nft/',lock:34.6,w:[35.62,35.86,36.24],d:0,btn:37.45,u:37.85,fin:40}}[V];
const c01=x=>Math.max(0,Math.min(1,x)),sua=(a,b,t)=>{const x=c01((t-a)/(b-a));return x*x*(3-2*x)},out=(x,p=3)=>1-Math.pow(1-c01(x),p),mix=(a,b,t)=>a+(b-a)*t;
const cap=document.getElementById(V),b=document.getElementById('b'),q=s=>cap.querySelector(s),sp=[...cap.querySelectorAll('.t span')];cap.style.opacity=1;
const sube=(n,t,i,d,px=30)=>{if(!n)return;const x=out((t-i)/d,3);n.style.opacity=x;n.style.transform=`translateY(${(1-x)*px}px)`};
window.ver=async(f)=>{const t=f/24;const src=C.b+String(f).padStart(5,'0')+'.jpg';if(b.dataset.s!==src){b.src=src;b.dataset.s=src;try{await b.decode()}catch(e){}}
 if(q('.som'))q('.som').style.opacity=sua(C.lock-.7,C.lock+.5,t);
 sube(q('.lock'),t,C.lock,.6,22);sp.forEach((n,i)=>{const x=out((t-C.w[i]+.03)/(i==2?.42:.28),2.6);n.style.opacity=x;n.style.transform=`translateY(${(1-x)*(i==2?56:30)}px)`});
 if(q('.d'))sube(q('.d'),t,C.d,.55);const bx=out((t-C.btn)/.6,3),pul=t>C.btn+.7?1+.016*Math.sin((t-C.btn-.7)*4.2):1,B=q('.btn');B.style.opacity=bx;B.style.transform=`translateY(${(1-bx)*34}px) scale(${(.92+.08*bx)*pul})`;q('.bri').style.transform=`translateX(${mix(-160,520,sua(C.btn+.75,C.btn+1.8,t))}px) skewX(-18deg)`;sube(q('.u'),t,C.u,.5);
 document.getElementById('neg').style.opacity=sua(C.fin-.34,C.fin-.02,t)};
