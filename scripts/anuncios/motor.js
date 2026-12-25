// Pinta un fotograma exacto: ver(t). Cada pieza dice cuándo entra (a), cuándo sale (z) y cómo (f).
const id=new URLSearchParams(location.search).get('id'),A=ADS[id],R=document.getElementById('r');
R.innerHTML=A.html;
// Titulares: cada palabra entra sola, de abajo arriba. Lo que va entre *asteriscos* es la palabra clave.
document.querySelectorAll('.t').forEach(p=>{let n=0;p.innerHTML=p.innerHTML.replace(/\*([^*]+)\*([.?!…,»]+)/g,'*$1$2*').split(/(\*[^*]+\*)/).map(x=>{const k=x[0]=='*';return (k?x.slice(1,-1):x).split(/(?<= )/).filter(Boolean).map(w=>{const s=`<span data-n="${n++}">${w}</span>`;return k?`<b>${s}</b>`:s}).join('')}).join('')});
const pases=[...document.querySelectorAll('.bg')].filter(b=>+b.dataset.a>0).map(b=>({b,a:+b.dataset.a,f:b.dataset.f}));
const els=[...document.querySelectorAll('[data-a]')].map(el=>{const z=+(el.dataset.z||99),bg=el.classList.contains('bg'),hijo=el.parentElement.closest('[data-a]');let a=+el.dataset.a;
  // lo que entra a la vez que un fondo nuevo viaja encima de él; si el fondo se abre en círculo, espera a que haya sitio
  let monta=!bg&&!hijo&&pases.find(p=>a>=p.a&&a<p.a+.62&&(p.b.compareDocumentPosition(el)&4));if(monta&&monta.f=='circ'){a=Math.max(a,monta.a+.34);monta=null}
  return{el,a,z,monta,disp:el.style.display,f:el.dataset.f||'up',bg,w:el.classList.contains('t')?[...el.querySelectorAll('span')]:null,
  // si justo después entra un fondo nuevo, la escena no se apaga: el fondo la tapa
  tapa:!bg&&!hijo&&pases.find(p=>Math.abs(p.a-z)<.35&&(el.compareDocumentPosition(p.b)&4))}});
const kb=[...document.querySelectorAll('[data-kb]')],dedos=[...document.querySelectorAll('[data-tap]')],brillos=[...document.querySelectorAll('[data-brillo]')],pts=[...document.querySelectorAll('.pts i')];
window.ver=t=>{
  for(const{el,a,z,f,w,bg,tapa,monta,disp}of els){
    const d=bg?.62:.5,vivo=t>=a-.001&&t<(tapa?tapa.a+.62:z+.26);
    el.style.display=vivo?disp:'none'; if(!vivo)continue;
    const p=(t-a)/d,o=tapa?1:1-c01((t-z)/.24),q=a<=0?1:sale(p);
    let mx=0,my=0;if(tapa&&t>tapa.a){const k=io3((t-tapa.a)/.62);if(tapa.f=='pase')my=-k*260;if(tapa.f=='pasex')mx=-k*260}
    if(monta&&t<monta.a+.62){const k=1-io3((t-monta.a)/.62);if(monta.f=='pase')my+=k*1920;else mx+=k*1080}
    if(w){el.style.opacity=o;el.style.transform=`translate(${mx}px,${my-(1-o)*30}px)`;const a0=a<=0?-.3:a,pa=a<=0?.055:.07;for(const s of w){const q=sale((t-a0-s.dataset.n*pa)/.42);s.style.opacity=q;s.style.transform=`translateY(${(1-q)*46}px)`}continue}
    if(bg){const q=a<=0?1:io3(p),v=a<=0?0:Math.sin(Math.PI*c01(p));
      if(f=='circ')el.style.clipPath=a<=0||p>=1?'none':`circle(${q*2100}px at ${el.dataset.x}px ${el.dataset.y}px)`;
      else{el.style.transform=f=='pase'?`translateY(${(1-q)*100}%)`:`translateX(${(1-q)*100}%)`;el.style.filter=v>.02?`brightness(${1-.25*v}) blur(${v*8}px)`:'none'}
      el.querySelectorAll('i').forEach((i,n)=>{i.style.transform=`translate(${Math.sin(t*.6+n*2.4)*300+(n?420:-520)}px,${Math.cos(t*.5+n*2)*280+(n?950:-520)}px)`});continue}
    let tr='';
    if(f=='up')tr=`translateY(${(1-q)*110}px)`;if(f=='izq')tr=`translateX(${(1-q)*-200}px)`;if(f=='der')tr=`translateX(${(1-q)*200}px)`;
    if(f=='pop')tr=`scale(${a<=0?1:.5+.5*rebote(p)})`;if(f=='zoom')tr=`scale(${1.16-.13*c01((t-a)/6)})`;if(f=='sube')tr=`translateY(${(1-sale((t-a)/.9))*520}px)`;
    if(a<=0&&f!='zoom')tr=`scale(${1+.045*(1-sale(t/.9))})`;
    el.style.opacity=(f=='zoom'||f=='sube'?1:q)*o;el.style.transform=`translate(${mx}px,${my}px) ${tr}`+(el.dataset.r?` rotate(${el.dataset.r}deg)`:'');
  }
  for(const i of kb)i.style.transform=`scale(${1.02+.026*Math.max(0,t-i.dataset.kb)})`;
  pts.forEach((i,n)=>i.style.opacity=.3+.7*Math.max(0,Math.sin(t*9-(n%3)*.9)));
  for(const e of dedos){const p=t-e.dataset.tap;e.style.opacity=p<0?c01((p+.45)/.25):1-c01((p-.2)/.3);e.style.scale=p<0?1.7-.7*sale((p+.45)/.45):.84+.16*c01(p/.2);const r=c01(p/.5);e.style.boxShadow=`0 0 0 ${r*70}px rgba(255,255,255,${p<0?0:.4*(1-r)})`}
  for(const e of document.querySelectorAll('[data-pulsa]')){const p=(t-e.dataset.pulsa)/.11;e.style.scale=1-.07*Math.exp(-p*p)}
  for(const e of brillos)e.style.transform=`translateX(${-160+1100*c01((t-e.dataset.brillo)/.75)}px) skewX(-18deg)`;
  A.fn&&A.fn(t,s=>document.querySelector(s),s=>[...document.querySelectorAll(s)]);
};
window.lista=Promise.all([document.fonts.load('800 40px IT'),document.fonts.load('500 40px IT'),...[...document.images].map(i=>i.decode())]).then(()=>ver(0));
