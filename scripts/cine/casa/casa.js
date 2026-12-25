// textos de «Es para ti»: suben palabra a palabra, cada uno en su sitio libre del cuarto
const D=window.PLAN,q=s=>document.querySelector(s),c01=x=>Math.max(0,Math.min(1,x)),out=x=>1-Math.pow(1-c01(x),3),so=x=>{x=c01(x);return x*x*(3-2*x)},mue=t=>t<=0?0:1-Math.exp(-8.5*t)*Math.cos(12*t);
const TEL='<svg viewBox="0 0 24 24"><path d="M6.6 2.9l2.6 4.3c.4.7.2 1.6-.4 2.1L7.5 10.400c1.200 2.500 3.300 4.700 6.100 6.100l1.100-1.300c.5-.6 1.400-.8 2.100-.4l4.300 2.600c.8.5 1.100 1.500.6 2.300-1 1.700-2.700 2.700-4.600 2.300C9.400 20.600 3.400 14.600 2 6.900 1.600 5 2.600 3.300 4.300 2.300c.8-.5 1.800-.2 2.300.6z"/></svg>';
D.T.forEach(t=>{const e=document.createElement('div');e.className='t '+(t.al=='c'?'c':'');e.style.cssText=`left:${t.x}px;top:${t.y}px;font-size:${t.fs}px`;e.innerHTML=t.l.map(l=>'<div>'+l.map(w=>`<i class="${w.k?'k':''}">${w.w}</i>`).join('')+'</div>').join('');q('#tx').append(e);t.e=e;t.w=t.l.flat();t.i=[...e.querySelectorAll('i')]});
D.B.forEach(b=>{const e=document.createElement('div');e.className='bu';e.style.left=b.x+'px';e.style.top=b.y+'px';e.innerHTML=`<b>${TEL}</b><div><small>Clienta</small><span>${b.w.map(w=>`<i>${w.w}</i>`).join('')}</span></div>`;q('#bx').append(e);b.e=e;b.i=[...e.querySelectorAll('i')]});
const C=D.C;q('#c .e').innerHTML='<i>Es</i><i>para</i><i class="k">ti.</i>';const F=C.frase;q('#c .f').innerHTML=F.map((w,i)=>`<i class="${w[0]=='trabajo.'?'k':''}">${w[0][0].toUpperCase()==w[0][0]||i?w[0]:w[0][0].toUpperCase()+w[0].slice(1)}</i>${w[0]=='de'?'':''}${w[0]=='constructores'||w[0]=='nos'&&0?'':''}${w[0]=='Mallorca'?'<br>':''}`).join('');
const E=[...document.querySelectorAll('#c .e i')],G=[...document.querySelectorAll('#c .f i')];
const sube=(e,u,d=.24,h=30)=>{const x=out(u/d);e.style.opacity=c01(u/(d*.75));e.style.transform=`translateY(${(1-x)*h}px)`};
// de cuatro esquinas a matriz de CSS
function matriz(w,h,p){const[a,b,c,d]=p,A=[],B=[];[[0,0,a],[w,0,b],[w,h,c],[0,h,d]].forEach(([x,y,r])=>{A.push([x,y,1,0,0,0,-r[0]*x,-r[0]*y]);B.push(r[0]);A.push([0,0,0,x,y,1,-r[1]*x,-r[1]*y]);B.push(r[1])});for(let i=0;i<8;i++){let m=i;for(let j=i+1;j<8;j++)if(Math.abs(A[j][i])>Math.abs(A[m][i]))m=j;[A[i],A[m]]=[A[m],A[i]];[B[i],B[m]]=[B[m],B[i]];for(let j=0;j<8;j++)if(j!=i){const k=A[j][i]/A[i][i];for(let l=i;l<8;l++)A[j][l]-=k*A[i][l];B[j]-=k*B[i]}}const s=B.map((v,i)=>v/A[i][i]);return`matrix3d(${s[0]},${s[3]},0,${s[6]},${s[1]},${s[4]},0,${s[7]},0,0,1,0,${s[2]},${s[5]},0,1)`}
window.ver=async f=>{const t=f/24,b=q('#b');b.src=`b_casa/${String(Math.min(f,D.ult)).padStart(5,'0')}.jpg`;await b.decode();
 for(const g of D.T){const on=t>=g.a-.02&&t<g.z+.22;g.e.style.display=on?'block':'none';if(!on)continue;const o=c01((t-g.z)/.18);g.e.style.opacity=1-o;g.e.style.marginTop=-26*so(o)+'px';g.i.forEach((e,i)=>sube(e,g.a<0?9:t-g.w[i].t+.05))}
 for(const g of D.B){const on=t>=g.a&&t<g.z+.25;g.e.style.display=on?'flex':'none';if(!on)continue;const s=mue(t-g.a),o=so((t-g.z)/.2);g.e.style.transformOrigin=g.o=='bi'?'0% 100%':'100% 100%';g.e.style.transform=`scale(${.6+.4*s-.12*o})`;g.e.style.opacity=c01((t-g.a)/.1)*(1-o);g.i.forEach((e,i)=>{const u=t-g.w[i].t+.05;e.style.opacity=c01(u/.14);e.style.transform=`translateY(${(1-out(u/.2))*14}px)`})}
 q('#gs').style.opacity=so((t-30.2)/.45)*(1-so((t-32.2)/.4));
 q('#gt').style.opacity=so((t-19.30)/.45)*(1-so((t-23.02)/.30));
 const u=t-C.a;q('#gr').style.opacity=so((t-33.083)/.6);
 E.forEach((e,i)=>sube(e,t-C.es[i][1]+.05,i==2?.34:.24,i==2?64:34));
 const m=q('#c .m'),w=t-C.nom;m.style.opacity=c01(w/.3+.2);if(w<-.06)m.style.opacity=0;m.style.transform=`translateY(${(1-out(w/.34))*20}px)`;
 G.forEach((e,i)=>sube(e,t-F[i][1]+.05,.22,24));
 const B=q('#c .b'),v=t-C.entra+.05,s=mue(v);B.style.opacity=c01(v/.1);B.style.transform=`scale(${v<0?.8:.8+.2*s})`;q('#c .b u').style.left=(-140+((v-.35)/.75)*620)+'px';
 const W=q('#c .w');W.style.opacity=c01((t-C.gratis)/.3);W.style.transform=`translateY(${(1-out((t-C.gratis)/.34))*16}px)`;
 const U=q('#ui'),k=D.Q[Math.min(f,D.ult)];if(k&&t>34.703){U.style.display='block';U.style.opacity=c01((t-34.703)/.12);U.style.transform=matriz(440,894,k);const r=[...document.querySelectorAll('#ui .o i')];r.forEach((e,i)=>{const z=((t-34.683)/1.25+i*.5)%1;e.style.transform=`scale(${1+z*1.05})`;e.style.opacity=(1-z)*.8});const p=.5+.5*Math.sin((t-34.583)*7.2);q('#ui .bt').style.transform=`scale(${1+.03*p})`}else U.style.display='none';
};
